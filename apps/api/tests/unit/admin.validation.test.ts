import test from "node:test";
import assert from "node:assert/strict";
import {
  createMemberSchema,
  listAuditLogsQuerySchema,
  listMembersQuerySchema,
  listSessionsQuerySchema,
  memberIdParamSchema,
  resetMemberPasswordSchema,
  sessionIdParamSchema,
  storageOverviewQuerySchema,
  updateMemberRoleSchema,
  updateMemberSchema,
  updateMemberStatusSchema,
} from "../../src/modules/admin/admin.validation.js";

test("memberIdParamSchema: accepts numeric string and rejects non-numeric", () => {
  assert.deepEqual(memberIdParamSchema.parse({ id: "42" }), { id: "42" });
  assert.equal(memberIdParamSchema.safeParse({ id: "abc" }).success, false);
  assert.equal(memberIdParamSchema.safeParse({ id: "-1" }).success, false);
});

test("listMembersQuerySchema: applies defaults and coerces page/limit", () => {
  const parsed = listMembersQuerySchema.parse({
    page: "2",
    limit: "15",
    search: "  alice  ",
    role: "ADMIN",
    status: "ACTIVE",
    locked: "LOCKED",
  });

  assert.equal(parsed.page, 2);
  assert.equal(parsed.limit, 15);
  assert.equal(parsed.search, "alice");
  assert.equal(parsed.role, "ADMIN");
  assert.equal(parsed.status, "ACTIVE");
  assert.equal(parsed.locked, "LOCKED");

  const defaults = listMembersQuerySchema.parse({});
  assert.equal(defaults.page, 1);
  assert.equal(defaults.limit, 20);
  assert.equal(defaults.role, "ALL");
  assert.equal(defaults.status, "ALL");
  assert.equal(defaults.locked, "ALL");
});

test("createMemberSchema: normalizes username/email and enforces password length", () => {
  const valid = createMemberSchema.parse({
    fullName: "  Jane Doe  ",
    username: "  Jane.Doe ",
    email: "  JANE@Example.COM ",
    password: "Password123!",
  });

  assert.equal(valid.fullName, "Jane Doe");
  assert.equal(valid.username, "jane.doe");
  assert.equal(valid.email, "jane@example.com");
  assert.equal(valid.role, "MEMBER");
  assert.equal(valid.isActive, true);

  assert.equal(
    createMemberSchema.safeParse({
      fullName: "Jane Doe",
      username: "jane",
      email: "jane@example.com",
      password: "short",
    }).success,
    false,
  );
});

test("updateMemberSchema: requires at least one field and validates dob", () => {
  assert.equal(updateMemberSchema.safeParse({}).success, false);
  assert.equal(
    updateMemberSchema.safeParse({ dob: "2099-01-01" }).success,
    false,
  );
  const valid = updateMemberSchema.parse({
    fullName: "Updated Name",
    phone: "",
  });
  assert.equal(valid.fullName, "Updated Name");
  assert.equal(valid.phone, null);
});

test("updateMemberRoleSchema & updateMemberStatusSchema: validate enums and booleans", () => {
  assert.deepEqual(updateMemberRoleSchema.parse({ role: "ADMIN" }), {
    role: "ADMIN",
  });
  assert.equal(
    updateMemberRoleSchema.safeParse({ role: "SUPERADMIN" }).success,
    false,
  );
  assert.deepEqual(updateMemberStatusSchema.parse({ isActive: false }), {
    isActive: false,
  });
});

test("Phase 2 schemas: resetMemberPassword, sessions, auditLogs, storage", () => {
  assert.equal(
    resetMemberPasswordSchema.safeParse({ newPassword: "123" }).success,
    false,
  );
  assert.deepEqual(
    resetMemberPasswordSchema.parse({ newPassword: "ValidPassword123!" }),
    { newPassword: "ValidPassword123!" },
  );

  assert.deepEqual(sessionIdParamSchema.parse({ sessionId: "99" }), {
    sessionId: "99",
  });
  assert.equal(
    sessionIdParamSchema.safeParse({ sessionId: "bad" }).success,
    false,
  );

  const sessions = listSessionsQuerySchema.parse({});
  assert.equal(sessions.status, "ACTIVE");
  assert.equal(sessions.page, 1);

  const logs = listAuditLogsQuerySchema.parse({
    statusCode: "403",
    action: "post",
  });
  assert.equal(logs.statusCode, 403);
  assert.equal(logs.action, "post");

  const storage = storageOverviewQuerySchema.parse({});
  assert.equal(storage.resourceType, "ALL");
  assert.equal(storage.sortBy, "bytes");
});
