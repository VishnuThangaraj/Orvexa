import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import app from "../../src/app.js";
import { prisma } from "../../src/config/prisma.js";
import env from "../../src/config/env.js";
import cloudinary from "../../src/config/cloudinary.js";
import { generateAccessToken } from "../../src/common/utils/jwt.js";
import {
  purgeDeletedMailAttachments,
  stopMailAttachmentPurgeWorker,
} from "../../src/modules/mail/mail.worker.js";

test("Mail Deletion Scheduled Cloudinary Attachment Cleanup Tests", async (t) => {
  const originalDelay = process.env.MAIL_ATTACHMENT_DELETE_DELAY_MS;
  process.env.MAIL_ATTACHMENT_DELETE_DELAY_MS = "80";

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));

  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}/api/mail`;

  const adminUser = await prisma.user.findUnique({
    where: { email: env.ADMIN_EMAIL },
  });
  assert.ok(adminUser, "Admin user must exist");

  const memberUser = await prisma.user.findFirst({
    where: { email: "vignesh@gmail.com" },
  });
  assert.ok(memberUser, "Member user must exist");

  const adminToken = generateAccessToken({
    id: adminUser.id,
    role: adminUser.role,
  });
  const memberToken = generateAccessToken({
    id: memberUser.id,
    role: memberUser.role,
  });

  const createdMessageIds: bigint[] = [];
  const createdAssetIds: bigint[] = [];
  const createdDriveFileIds: bigint[] = [];

  t.after(async () => {
    stopMailAttachmentPurgeWorker();
    if (originalDelay === undefined) {
      delete process.env.MAIL_ATTACHMENT_DELETE_DELAY_MS;
    } else {
      process.env.MAIL_ATTACHMENT_DELETE_DELAY_MS = originalDelay;
    }

    if (createdDriveFileIds.length > 0) {
      await prisma.driveFile.deleteMany({
        where: { id: { in: createdDriveFileIds } },
      });
    }
    if (createdMessageIds.length > 0) {
      await prisma.mailAttachment.deleteMany({
        where: { messageId: { in: createdMessageIds } },
      });
      await prisma.mailUserState.deleteMany({
        where: { messageId: { in: createdMessageIds } },
      });
      await prisma.mailRecipient.deleteMany({
        where: { messageId: { in: createdMessageIds } },
      });
      await prisma.mailMessage.deleteMany({
        where: { id: { in: createdMessageIds } },
      });
    }
    if (createdAssetIds.length > 0) {
      await prisma.fileAsset.deleteMany({
        where: { id: { in: createdAssetIds } },
      });
    }
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  await t.test(
    "1. Schedules Cloudinary deletion only after all participants trash the mail",
    async (subTest) => {
      const destroyCalls: Array<{ publicId: string; options: unknown }> = [];
      subTest.mock.method(
        cloudinary.uploader,
        "destroy",
        async (publicId: string, options?: unknown) => {
          destroyCalls.push({ publicId, options });
          return { result: "ok" };
        },
      );

      const suffix = Date.now();
      const asset = await prisma.fileAsset.create({
        data: {
          publicId: `orvexa/mail/attachments/test-cleanup-${suffix}`,
          resourceType: "RAW",
          deliveryType: "UPLOAD",
          originalFilename: "cleanup.txt",
          mimeType: "text/plain",
          bytes: BigInt(128),
          secureUrl: "https://res.cloudinary.com/demo/raw/upload/cleanup.txt",
          uploadedBy: adminUser.id,
          storageBackend: "CLOUDINARY",
        },
      });
      createdAssetIds.push(asset.id);

      const sendRes = await fetch(`${baseUrl}/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          to: [memberUser.email],
          subject: `Cleanup Test ${suffix}`,
          body: "Attachment cleanup verification",
          attachmentIds: [asset.id.toString()],
        }),
      });
      assert.equal(sendRes.status, 201);
      const sendBody = await sendRes.json();
      const msgId = BigInt(sendBody.data.id);
      createdMessageIds.push(msgId);

      // Sender trashes the message; recipient still has it in inbox
      const trashSenderRes = await fetch(`${baseUrl}/messages/${msgId}/state`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ isTrashed: true }),
      });
      assert.equal(trashSenderRes.status, 200);

      // Wait past scheduled delay
      await new Promise((r) => setTimeout(r, 150));

      let refreshedAsset = await prisma.fileAsset.findUnique({
        where: { id: asset.id },
      });
      assert.equal(destroyCalls.length, 0);
      assert.equal(refreshedAsset?.cloudDeletedAt, null);

      // Now recipient also trashes the message via batch-state
      const trashRecipientRes = await fetch(`${baseUrl}/messages/batch-state`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${memberToken}`,
        },
        body: JSON.stringify({
          messageIds: [msgId.toString()],
          isTrashed: true,
        }),
      });
      assert.equal(trashRecipientRes.status, 200);

      // Wait for scheduled cleanup timer to fire
      await new Promise((r) => setTimeout(r, 200));

      refreshedAsset = await prisma.fileAsset.findUnique({
        where: { id: asset.id },
      });
      assert.equal(destroyCalls.length, 1);
      assert.equal(destroyCalls[0]?.publicId, asset.publicId);
      assert.ok(refreshedAsset?.cloudDeletedAt instanceof Date);
      assert.equal(refreshedAsset?.secureUrl, null);
    },
  );

  await t.test(
    "2. Cancels scheduled deletion when mail is restored from Trash",
    async (subTest) => {
      const destroyCalls: string[] = [];
      subTest.mock.method(
        cloudinary.uploader,
        "destroy",
        async (publicId: string) => {
          destroyCalls.push(publicId);
          return { result: "ok" };
        },
      );

      const suffix = Date.now() + 1;
      const asset = await prisma.fileAsset.create({
        data: {
          publicId: `orvexa/mail/attachments/test-restore-${suffix}`,
          resourceType: "IMAGE",
          deliveryType: "UPLOAD",
          originalFilename: "restore.png",
          mimeType: "image/png",
          bytes: BigInt(256),
          secureUrl: "https://res.cloudinary.com/demo/image/upload/restore.png",
          uploadedBy: adminUser.id,
          storageBackend: "CLOUDINARY",
        },
      });
      createdAssetIds.push(asset.id);

      const sendRes = await fetch(`${baseUrl}/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          to: [adminUser.email],
          subject: `Restore Test ${suffix}`,
          body: "Should not delete if restored",
          attachmentIds: [asset.id.toString()],
        }),
      });
      assert.equal(sendRes.status, 201);
      const sendBody = await sendRes.json();
      const msgId = BigInt(sendBody.data.id);
      createdMessageIds.push(msgId);

      // Trash then immediately restore
      const trashRes = await fetch(`${baseUrl}/messages/${msgId}/state`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ isTrashed: true }),
      });
      assert.equal(trashRes.status, 200);

      const restoreRes = await fetch(`${baseUrl}/messages/${msgId}/state`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ isTrashed: false }),
      });
      assert.equal(restoreRes.status, 200);

      await new Promise((r) => setTimeout(r, 150));

      const refreshedAsset = await prisma.fileAsset.findUnique({
        where: { id: asset.id },
      });
      assert.equal(destroyCalls.length, 0);
      assert.equal(refreshedAsset?.cloudDeletedAt, null);
    },
  );

  await t.test(
    "3. Does not delete Cloudinary asset if still referenced by a Drive file",
    async (subTest) => {
      const destroyCalls: string[] = [];
      subTest.mock.method(
        cloudinary.uploader,
        "destroy",
        async (publicId: string) => {
          destroyCalls.push(publicId);
          return { result: "ok" };
        },
      );

      const suffix = Date.now() + 2;
      const asset = await prisma.fileAsset.create({
        data: {
          publicId: `orvexa/drive/test-shared-${suffix}`,
          resourceType: "RAW",
          deliveryType: "UPLOAD",
          originalFilename: "drive-shared.pdf",
          mimeType: "application/pdf",
          bytes: BigInt(512),
          secureUrl: "https://res.cloudinary.com/demo/raw/upload/drive-shared.pdf",
          uploadedBy: adminUser.id,
          storageBackend: "CLOUDINARY",
        },
      });
      createdAssetIds.push(asset.id);

      const driveFile = await prisma.driveFile.create({
        data: {
          name: `drive-shared-${suffix}.pdf`,
          ownerId: adminUser.id,
          assetId: asset.id,
        },
      });
      createdDriveFileIds.push(driveFile.id);

      const sendRes = await fetch(`${baseUrl}/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          to: [adminUser.email],
          subject: `Drive Shared Attachment ${suffix}`,
          body: "Shared with Drive",
          attachmentIds: [asset.id.toString()],
        }),
      });
      assert.equal(sendRes.status, 201);
      const sendBody = await sendRes.json();
      const msgId = BigInt(sendBody.data.id);
      createdMessageIds.push(msgId);

      await fetch(`${baseUrl}/messages/${msgId}/state`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ isTrashed: true }),
      });

      const result = await purgeDeletedMailAttachments({ messageIds: [msgId] });
      assert.equal(result.deletedAssets, 0);
      assert.equal(destroyCalls.length, 0);

      const refreshedAsset = await prisma.fileAsset.findUnique({
        where: { id: asset.id },
      });
      assert.equal(refreshedAsset?.cloudDeletedAt, null);
    },
  );
});
