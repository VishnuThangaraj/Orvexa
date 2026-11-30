import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import app from "../../src/app.js";
import prisma from "../../src/infrastructure/database/prisma.js";
import env from "../../src/config/env.js";
import { generateAccessToken } from "../../src/common/utils/jwt.js";
import { hashPassword } from "../../src/common/utils/password.js";

test("Admin Security, Sessions, Audit Logs & Storage API Integration Tests", async (t) => {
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

  const suffix = Date.now();
  const testUser = await prisma.user.create({
    data: {
      fullName: "Security Test User",
      username: `sectest_${suffix}`,
      email: `sectest_${suffix}@example.com`,
      role: "MEMBER",
      isActive: true,
      credentials: {
        create: {
          passwordHash: await hashPassword("InitialPass123!"),
          failedLoginAttempts: 5,
          lockedUntil: new Date(Date.now() + 15 * 60 * 1000),
        },
      },
    },
  });

  const testSession1 = await prisma.userSession.create({
    data: {
      userId: testUser.id,
      refreshTokenHash: `hash1_${suffix}`,
      deviceName: "Chrome on Linux",
      ipAddress: "127.0.0.1",
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  const testSession2 = await prisma.userSession.create({
    data: {
      userId: testUser.id,
      refreshTokenHash: `hash2_${suffix}`,
      deviceName: "Firefox on macOS",
      ipAddress: "127.0.0.2",
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  t.after(async () => {
    await prisma.user.delete({ where: { id: testUser.id } }).catch(() => {});
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  await t.test("rejects non-admin access to security, audit-logs, and storage", async () => {
    for (const path of ["/sessions", "/audit-logs", "/storage"]) {
      const res = await fetch(`${baseUrl}${path}`, {
        headers: { Authorization: `Bearer ${memberToken}` },
      });
      assert.equal(res.status, 403);
    }
  });

  await t.test("POST /api/admin/members/:id/unlock unlocks locked account", async () => {
    const res = await fetch(`${baseUrl}/members/${testUser.id}/unlock`, {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 200);
    const body = (await res.json()) as any;
    assert.equal(body.data.isLocked, false);
    assert.equal(body.data.failedLoginAttempts, 0);
  });

  await t.test("GET /api/admin/sessions lists and DELETE /api/admin/sessions/:sessionId revokes", async () => {
    const listRes = await fetch(
      `${baseUrl}/sessions?userId=${testUser.id}&status=ACTIVE`,
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      },
    );
    assert.equal(listRes.status, 200);
    const listBody = (await listRes.json()) as any;
    assert.equal(listBody.data.items.length, 2);

    const revokeRes = await fetch(
      `${baseUrl}/sessions/${testSession1.id}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${adminToken}` },
      },
    );
    assert.equal(revokeRes.status, 200);

    const afterRes = await fetch(
      `${baseUrl}/sessions?userId=${testUser.id}&status=ACTIVE`,
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      },
    );
    const afterBody = (await afterRes.json()) as any;
    assert.equal(afterBody.data.items.length, 1);
    assert.equal(afterBody.data.items[0].id, testSession2.id.toString());
  });

  await t.test("POST /api/admin/members/:id/reset-password updates password and revokes sessions", async () => {
    const oldToken = generateAccessToken({
      id: testUser.id,
      role: "MEMBER",
    });

    // Wait 1.1s so passwordChangedAt > oldToken.iat (JWT iat has 1s granularity)
    await new Promise((r) => setTimeout(r, 1100));

    const resetRes = await fetch(
      `${baseUrl}/members/${testUser.id}/reset-password`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ newPassword: "NewAdminPassword123!" }),
      },
    );
    assert.equal(resetRes.status, 200);
    const resetBody = (await resetRes.json()) as any;
    assert.equal(resetBody.data.sessionsRevoked, 1);

    // Old JWT should now be rejected
    const profileRes = await fetch(`http://127.0.0.1:${port}/api/profile`, {
      headers: { Authorization: `Bearer ${oldToken}` },
    });
    assert.equal(profileRes.status, 401);
  });

  await t.test("GET /api/admin/audit-logs returns paginated audit logs", async () => {
    const res = await fetch(`${baseUrl}/audit-logs?limit=10`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 200);
    const body = (await res.json()) as any;
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data.items));
    assert.equal(body.data.pagination.limit, 10);
  });

  await t.test("GET /api/admin/storage returns storage summary, topConsumers, and assets", async () => {
    const res = await fetch(`${baseUrl}/storage?sortBy=bytes&limit=10`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 200);
    const body = (await res.json()) as any;
    assert.equal(body.success, true);
    assert.equal(typeof body.data.summary.totalBytes, "number");
    assert.ok(Array.isArray(body.data.summary.byResourceType));
    assert.ok(Array.isArray(body.data.topConsumers));
    assert.ok(Array.isArray(body.data.assets.items));
  });
});
