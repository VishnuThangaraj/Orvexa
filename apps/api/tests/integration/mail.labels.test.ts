import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import app from "../../src/app.js";
import { prisma } from "../../src/config/prisma.js";
import env from "../../src/config/env.js";
import { generateAccessToken } from "../../src/common/utils/jwt.js";

test("Mail Labels API Integration Tests", async (t) => {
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

  const outsiderUser = await prisma.user.findFirst({
    where: {
      email: { notIn: [env.ADMIN_EMAIL, "vignesh@gmail.com"] },
      isActive: true,
    },
  });
  assert.ok(outsiderUser, "Outsider user must exist");

  const adminToken = generateAccessToken({
    id: adminUser.id,
    role: adminUser.role,
  });

  const memberToken = generateAccessToken({
    id: memberUser.id,
    role: memberUser.role,
  });

  const outsiderToken = generateAccessToken({
    id: outsiderUser.id,
    role: outsiderUser.role,
  });

  const createdMessageIds: bigint[] = [];
  const createdLabelIds: bigint[] = [];

  t.after(async () => {
    if (createdLabelIds.length > 0) {
      await prisma.mailLabel.deleteMany({
        where: { id: { in: createdLabelIds } },
      });
    }
    if (createdMessageIds.length > 0) {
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
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  const suffix = Date.now().toString().slice(-6);
  let labelId = "";
  let secondLabelId = "";
  let rootMessageId = "";
  let replyMessageId = "";
  let threadId = "";

  await t.test("1. Create a new label and enforce duplicate name rejection", async () => {
    const createRes = await fetch(`${baseUrl}/labels`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${memberToken}`,
      },
      body: JSON.stringify({
        name: `Clients-${suffix}`,
        color: "#1a73e8",
      }),
    });

    assert.equal(createRes.status, 201);
    const createBody = await createRes.json();
    assert.equal(createBody.success, true);
    assert.equal(createBody.data.label.name, `Clients-${suffix}`);
    assert.equal(createBody.data.label.color, "#1a73e8");
    assert.equal(createBody.data.label.unreadCount, 0);
    assert.equal(createBody.data.label.totalCount, 0);

    labelId = createBody.data.label.id;
    createdLabelIds.push(BigInt(labelId));

    // Case-insensitive duplicate should fail with 409
    const dupRes = await fetch(`${baseUrl}/labels`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${memberToken}`,
      },
      body: JSON.stringify({
        name: `clients-${suffix}`,
      }),
    });
    assert.equal(dupRes.status, 409);

    // Create a second label for multi-label checks
    const secondRes = await fetch(`${baseUrl}/labels`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${memberToken}`,
      },
      body: JSON.stringify({
        name: `Priority-${suffix}`,
        color: "#d93025",
      }),
    });
    assert.equal(secondRes.status, 201);
    const secondBody = await secondRes.json();
    secondLabelId = secondBody.data.label.id;
    createdLabelIds.push(BigInt(secondLabelId));
  });

  await t.test("2. Update label name and color, and verify cross-user isolation", async () => {
    const patchRes = await fetch(`${baseUrl}/labels/${labelId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${memberToken}`,
      },
      body: JSON.stringify({
        name: `VIP Clients-${suffix}`,
        color: "#188038",
      }),
    });

    assert.equal(patchRes.status, 200);
    const patchBody = await patchRes.json();
    assert.equal(patchBody.data.label.name, `VIP Clients-${suffix}`);
    assert.equal(patchBody.data.label.color, "#188038");

    // Another user cannot update or delete member's label
    const outsiderPatch = await fetch(`${baseUrl}/labels/${labelId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${outsiderToken}`,
      },
      body: JSON.stringify({ name: "Hijacked" }),
    });
    assert.equal(outsiderPatch.status, 404);
  });

  await t.test("3. Send a 2-message conversation thread between admin and member", async () => {
    const res1 = await fetch(`${baseUrl}/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        to: memberUser.email,
        subject: `Label Thread Test ${suffix}`,
        body: "First message in labeled thread",
      }),
    });
    assert.equal(res1.status, 201);
    const body1 = await res1.json();
    rootMessageId = body1.data.id.toString();
    threadId = body1.data.threadId
      ? body1.data.threadId.toString()
      : rootMessageId;
    createdMessageIds.push(BigInt(rootMessageId));

    const res2 = await fetch(`${baseUrl}/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${memberToken}`,
      },
      body: JSON.stringify({
        to: adminUser.email,
        subject: `Re: Label Thread Test ${suffix}`,
        body: "Reply message in labeled thread",
        parentMessageId: rootMessageId,
      }),
    });
    assert.equal(res2.status, 201);
    const body2 = await res2.json();
    replyMessageId = body2.data.id.toString();
    createdMessageIds.push(BigInt(replyMessageId));
  });

  await t.test("4. Batch label applies to entire thread by default and updates unread counts", async () => {
    const batchRes = await fetch(`${baseUrl}/messages/batch-labels`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${memberToken}`,
      },
      body: JSON.stringify({
        messageIds: [rootMessageId],
        addLabelIds: [labelId],
      }),
    });

    assert.equal(batchRes.status, 200);
    const batchBody = await batchRes.json();
    assert.equal(batchBody.success, true);
    assert.equal(batchBody.data.targetMessageCount, 2);
    assert.equal(batchBody.data.added, 2);

    // GET /labels should reflect unreadCount = 1 (rootMessage is unread for member, reply is read) and totalCount = 2
    const listLabelsRes = await fetch(`${baseUrl}/labels`, {
      headers: { Authorization: `Bearer ${memberToken}` },
    });
    assert.equal(listLabelsRes.status, 200);
    const listLabelsBody = await listLabelsRes.json();
    const matched = listLabelsBody.data.labels.find(
      (l: { id: string }) => l.id === labelId,
    );
    assert.ok(matched);
    assert.equal(matched.unreadCount, 1);
    assert.equal(matched.totalCount, 2);

    // GET /labels/:id/messages returns the labeled messages with labels array attached
    const labelMsgsRes = await fetch(`${baseUrl}/labels/${labelId}/messages`, {
      headers: { Authorization: `Bearer ${memberToken}` },
    });
    assert.equal(labelMsgsRes.status, 200);
    const labelMsgsBody = await labelMsgsRes.json();
    assert.equal(labelMsgsBody.data.pagination.total, 2);
    assert.ok(
      labelMsgsBody.data.messages[0].labels.some(
        (l: { id: string }) => l.id === labelId,
      ),
    );

    // Admin (other user) must NOT see member's labels when fetching the thread
    const adminThreadRes = await fetch(`${baseUrl}/threads/${threadId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminThreadRes.status, 200);
    const adminThreadBody = await adminThreadRes.json();
    assert.equal(adminThreadBody.data.messages[0].labels.length, 0);
  });

  await t.test("5. PATCH /threads/:threadId/labels updates thread labels and outsider is forbidden", async () => {
    const outsiderAttempt = await fetch(`${baseUrl}/threads/${threadId}/labels`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${outsiderToken}`,
      },
      body: JSON.stringify({ addLabelIds: [labelId] }),
    });
    // Outsider owns neither the label nor the thread
    assert.equal(outsiderAttempt.status, 404);

    const threadUpdateRes = await fetch(`${baseUrl}/threads/${threadId}/labels`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${memberToken}`,
      },
      body: JSON.stringify({
        addLabelIds: [secondLabelId],
        removeLabelIds: [labelId],
      }),
    });

    assert.equal(threadUpdateRes.status, 200);
    const threadUpdateBody = await threadUpdateRes.json();
    assert.equal(threadUpdateBody.data.added, 2);
    assert.equal(threadUpdateBody.data.removed, 2);
    assert.equal(threadUpdateBody.data.labels.length, 1);
    assert.equal(threadUpdateBody.data.labels[0].id, secondLabelId);
  });

  await t.test("6. Replying to a labeled thread inherits participant labels and supports label message filters", async () => {
    const replyRes = await fetch(`${baseUrl}/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        to: memberUser.email,
        subject: `Re: Label Thread Test ${suffix}`,
        body: `Follow-up inheritance keyword-${suffix}`,
        parentMessageId: replyMessageId,
      }),
    });
    assert.equal(replyRes.status, 201);
    const replyBody = await replyRes.json();
    const thirdMessageId = replyBody.data.id.toString();
    createdMessageIds.push(BigInt(thirdMessageId));

    // Member's unread count for secondLabelId should now be 2 (rootMessage + inherited unread reply)
    const labelsRes = await fetch(`${baseUrl}/labels`, {
      headers: { Authorization: `Bearer ${memberToken}` },
    });
    assert.equal(labelsRes.status, 200);
    const labelsBody = await labelsRes.json();
    const secondLbl = labelsBody.data.labels.find(
      (l: { id: string }) => l.id === secondLabelId,
    );
    assert.ok(secondLbl);
    assert.equal(secondLbl.unreadCount, 2);
    assert.equal(secondLbl.totalCount, 3);

    // Filter by isRead=false and search keyword
    const filteredRes = await fetch(
      `${baseUrl}/labels/${secondLabelId}/messages?isRead=false&search=${encodeURIComponent(`keyword-${suffix}`)}`,
      { headers: { Authorization: `Bearer ${memberToken}` } },
    );
    assert.equal(filteredRes.status, 200);
    const filteredBody = await filteredRes.json();
    assert.equal(filteredBody.data.pagination.total, 1);
    assert.equal(filteredBody.data.messages[0].id, thirdMessageId);
    assert.ok(
      filteredBody.data.messages[0].labels.some(
        (l: { id: string }) => l.id === secondLabelId,
      ),
    );

    // Admin still has zero labels on the thread
    const adminThreadRes = await fetch(`${baseUrl}/threads/${threadId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminThreadRes.status, 200);
    const adminThreadBody = await adminThreadRes.json();
    assert.equal(
      adminThreadBody.data.messages.every(
        (m: { labels: unknown[] }) => m.labels.length === 0,
      ),
      true,
    );
  });

  await t.test("7. Conflict validation, duplicate rename, color clearing, and applyToThread=false", async () => {
    // Conflicting add + remove on same label returns 400
    const conflictRes = await fetch(`${baseUrl}/messages/batch-labels`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${memberToken}`,
      },
      body: JSON.stringify({
        messageIds: [rootMessageId],
        addLabelIds: [labelId],
        removeLabelIds: [labelId],
      }),
    });
    assert.equal(conflictRes.status, 400);

    // Non-participant outsider cannot label member's message (owns label or not -> outsider fails label ownership 404 or message 403)
    const outsiderCreateRes = await fetch(`${baseUrl}/labels`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${outsiderToken}`,
      },
      body: JSON.stringify({ name: `Outsider-${suffix}` }),
    });
    assert.equal(outsiderCreateRes.status, 201);
    const outsiderLabelId = (await outsiderCreateRes.json()).data.label.id;
    createdLabelIds.push(BigInt(outsiderLabelId));

    const outsiderMsgRes = await fetch(`${baseUrl}/messages/batch-labels`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${outsiderToken}`,
      },
      body: JSON.stringify({
        messageIds: [rootMessageId],
        addLabelIds: [outsiderLabelId],
      }),
    });
    assert.equal(outsiderMsgRes.status, 403);

    // Duplicate rename check returns 409
    const dupRenameRes = await fetch(`${baseUrl}/labels/${labelId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${memberToken}`,
      },
      body: JSON.stringify({ name: `priority-${suffix}` }),
    });
    assert.equal(dupRenameRes.status, 409);

    // Clear color with null
    const clearColorRes = await fetch(`${baseUrl}/labels/${labelId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${memberToken}`,
      },
      body: JSON.stringify({ color: null }),
    });
    assert.equal(clearColorRes.status, 200);
    const clearColorBody = await clearColorRes.json();
    assert.equal(clearColorBody.data.label.color, null);

    // applyToThread: false adds label to only 1 message instead of all 3
    const singleMsgLabelRes = await fetch(`${baseUrl}/messages/batch-labels`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${memberToken}`,
      },
      body: JSON.stringify({
        messageIds: [rootMessageId],
        addLabelIds: [labelId],
        applyToThread: false,
      }),
    });
    assert.equal(singleMsgLabelRes.status, 200);
    const singleMsgBody = await singleMsgLabelRes.json();
    assert.equal(singleMsgBody.data.targetMessageCount, 1);
    assert.equal(singleMsgBody.data.added, 1);
  });

  await t.test("8. Deleting a label removes it and cascades message label links", async () => {
    const delRes = await fetch(`${baseUrl}/labels/${secondLabelId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${memberToken}` },
    });
    assert.equal(delRes.status, 200);

    // Fetching messages for deleted label returns 404
    const afterDelMsgs = await fetch(
      `${baseUrl}/labels/${secondLabelId}/messages`,
      {
        headers: { Authorization: `Bearer ${memberToken}` },
      },
    );
    assert.equal(afterDelMsgs.status, 404);

    // Messages themselves still exist in thread and secondLabelId is gone
    const threadRes = await fetch(`${baseUrl}/threads/${threadId}`, {
      headers: { Authorization: `Bearer ${memberToken}` },
    });
    assert.equal(threadRes.status, 200);
    const threadBody = await threadRes.json();
    assert.equal(threadBody.data.messageCount, 3);
    assert.equal(
      threadBody.data.messages[0].labels.some(
        (l: { id: string }) => l.id === secondLabelId,
      ),
      false,
    );
    assert.equal(threadBody.data.messages[0].labels.length, 1);
    assert.equal(threadBody.data.messages[0].labels[0].id, labelId);
    assert.equal(threadBody.data.messages[1].labels.length, 0);
  });
});
