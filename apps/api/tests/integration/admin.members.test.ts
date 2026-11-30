import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import app from "../../src/app.js";
import prisma from "../../src/infrastructure/database/prisma.js";
import env from "../../src/config/env.js";
import { generateAccessToken } from "../../src/common/utils/jwt.js";

test("Admin Overview & Member Management API Integration Tests", async (t) => {
  const adminUser = await prisma.user.findUnique({
    where: { email: env.ADMIN_EMAIL },
  });
  assert.ok(adminUser, "Admin user must exist");

  const memberUser = await prisma.user.findFirst({
    where: { role: "MEMBER", isActive: true },
  });
  assert.ok(memberUser, "Active member user must exist");

  const adminToken = generateAccessToken({
    id: adminUser.id,
    role: adminUser.role,
  });
  const memberToken = generateAccessToken({
    id: memberUser.id,
    role: memberUser.role,
  });

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}/api/admin`;

  const createdIds: bigint[] = [];

  t.after(async () => {
    if (createdIds.length > 0) {
      await prisma.user.deleteMany({
        where: { id: { in: createdIds } },
      });
    }
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  await t.test("rejects unauthenticated and non-admin requests", async () => {
    const unauthRes = await fetch(`${baseUrl}/overview`);
    assert.equal(unauthRes.status, 401);

    const forbiddenRes = await fetch(`${baseUrl}/overview`, {
      headers: { Authorization: `Bearer ${memberToken}` },
    });
    assert.equal(forbiddenRes.status, 403);

    const forbiddenMembers = await fetch(`${baseUrl}/members`, {
      headers: { Authorization: `Bearer ${memberToken}` },
    });
    assert.equal(forbiddenMembers.status, 403);
  });

  await t.test("GET /api/admin/overview returns workspace stats", async () => {
    const res = await fetch(`${baseUrl}/overview`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 200);
    const body = (await res.json()) as any;
    assert.equal(body.success, true);
    assert.equal(typeof body.data.users.total, "number");
    assert.ok(body.data.users.admins >= 1);
    assert.equal(typeof body.data.storage.totalBytes, "number");
    assert.equal(typeof body.data.activity.mailMessages, "number");
  });

  const uniqueSuffix = Date.now();
  let createdMemberId = "";
  let createdMemberToken = "";

  await t.test("POST /api/admin/members creates a new member and rejects duplicates", async () => {
    const res = await fetch(`${baseUrl}/members`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${adminToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName: "Admin Test User",
        username: `admintest_${uniqueSuffix}`,
        email: `admintest_${uniqueSuffix}@example.com`,
        password: "StrongPassword123!",
        role: "MEMBER",
      }),
    });
    assert.equal(res.status, 201);
    const body = (await res.json()) as any;
    assert.equal(body.success, true);
    assert.equal(body.data.username, `admintest_${uniqueSuffix}`);
    assert.equal(body.data.role, "MEMBER");
    assert.equal(body.data.isActive, true);
    createdMemberId = body.data.id;
    createdIds.push(BigInt(createdMemberId));

    createdMemberToken = generateAccessToken({
      id: BigInt(createdMemberId),
      role: "MEMBER",
    });

    const dupRes = await fetch(`${baseUrl}/members`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${adminToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName: "Duplicate User",
        username: `admintest_${uniqueSuffix}`,
        email: `other_${uniqueSuffix}@example.com`,
        password: "StrongPassword123!",
      }),
    });
    assert.equal(dupRes.status, 409);
  });

  await t.test("GET /api/admin/members filters and finds created member", async () => {
    const res = await fetch(
      `${baseUrl}/members?search=admintest_${uniqueSuffix}&role=MEMBER&status=ACTIVE`,
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      },
    );
    assert.equal(res.status, 200);
    const body = (await res.json()) as any;
    assert.equal(body.data.items.length, 1);
    assert.equal(body.data.items[0].id, createdMemberId);
  });

  await t.test("PATCH /api/admin/members/:id updates details, role, and status", async () => {
    const updateRes = await fetch(`${baseUrl}/members/${createdMemberId}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${adminToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName: "Admin Test Updated",
        phone: "+15551234567",
      }),
    });
    assert.equal(updateRes.status, 200);
    const updatedBody = (await updateRes.json()) as any;
    assert.equal(updatedBody.data.fullName, "Admin Test Updated");

    const roleRes = await fetch(`${baseUrl}/members/${createdMemberId}/role`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${adminToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ role: "ADMIN" }),
    });
    assert.equal(roleRes.status, 200);
    assert.equal(((await roleRes.json()) as any).data.role, "ADMIN");

    const statusRes = await fetch(
      `${baseUrl}/members/${createdMemberId}/status`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: false }),
      },
    );
    assert.equal(statusRes.status, 200);
    assert.equal(((await statusRes.json()) as any).data.isActive, false);

    // Deactivated member's existing JWT is immediately rejected by authenticate
    const profileRes = await fetch(`http://127.0.0.1:${port}/api/profile`, {
      headers: { Authorization: `Bearer ${createdMemberToken}` },
    });
    assert.equal(profileRes.status, 403);
  });

  await t.test("prevents self-demotion, self-deactivation, and self-deletion", async () => {
    const selfDemote = await fetch(`${baseUrl}/members/${adminUser.id}/role`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${adminToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ role: "MEMBER" }),
    });
    assert.equal(selfDemote.status, 400);

    const selfDeactivate = await fetch(
      `${baseUrl}/members/${adminUser.id}/status`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: false }),
      },
    );
    assert.equal(selfDeactivate.status, 400);

    const selfDelete = await fetch(`${baseUrl}/members/${adminUser.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(selfDelete.status, 400);
  });

  await t.test("DELETE /api/admin/members/:id deletes created member", async () => {
    const res = await fetch(`${baseUrl}/members/${createdMemberId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 200);

    const getRes = await fetch(`${baseUrl}/members/${createdMemberId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(getRes.status, 404);
  });
});
