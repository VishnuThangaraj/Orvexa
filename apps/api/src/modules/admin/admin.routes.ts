import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/authorize.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import AdminController from "./admin.controller.js";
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
} from "./admin.validation.js";

const router: Router = Router();
const adminController = new AdminController();

// Every admin route requires an authenticated ADMIN user
router.use(authenticate, authorize("ADMIN"));

router.get("/overview", adminController.getOverview);

router.get(
  "/members",
  validate(listMembersQuerySchema, "query"),
  adminController.listMembers,
);

router.get(
  "/members/:id",
  validate(memberIdParamSchema, "params"),
  adminController.getMemberById,
);

router.post(
  "/members",
  validate(createMemberSchema),
  adminController.createMember,
);

router.patch(
  "/members/:id",
  validate(memberIdParamSchema, "params"),
  validate(updateMemberSchema),
  adminController.updateMember,
);

router.patch(
  "/members/:id/role",
  validate(memberIdParamSchema, "params"),
  validate(updateMemberRoleSchema),
  adminController.updateMemberRole,
);

router.patch(
  "/members/:id/status",
  validate(memberIdParamSchema, "params"),
  validate(updateMemberStatusSchema),
  adminController.updateMemberStatus,
);

router.delete(
  "/members/:id",
  validate(memberIdParamSchema, "params"),
  adminController.deleteMember,
);

router.post(
  "/members/:id/unlock",
  validate(memberIdParamSchema, "params"),
  adminController.unlockMember,
);

router.post(
  "/members/:id/reset-password",
  validate(memberIdParamSchema, "params"),
  validate(resetMemberPasswordSchema),
  adminController.resetMemberPassword,
);

router.delete(
  "/members/:id/sessions",
  validate(memberIdParamSchema, "params"),
  adminController.revokeUserSessions,
);

router.get(
  "/sessions",
  validate(listSessionsQuerySchema, "query"),
  adminController.listSessions,
);

router.delete(
  "/sessions/:sessionId",
  validate(sessionIdParamSchema, "params"),
  adminController.revokeSession,
);

router.get(
  "/audit-logs",
  validate(listAuditLogsQuerySchema, "query"),
  adminController.listAuditLogs,
);

router.get(
  "/storage",
  validate(storageOverviewQuerySchema, "query"),
  adminController.getStorageOverview,
);

export default router;
