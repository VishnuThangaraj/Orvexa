import type { NextFunction, Request, Response } from "express";
import AppError from "../../common/errors/AppError.js";
import { sendResponse } from "../../common/utils/response.js";
import AdminService from "./admin.service.js";
import type {
  ListAuditLogsQuery,
  ListMembersQuery,
  ListSessionsQuery,
  StorageOverviewQuery,
} from "./admin.types.js";

export class AdminController {
  private adminService: AdminService;

  constructor() {
    this.adminService = new AdminService();
  }

  getOverview = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const overview = await this.adminService.getOverview();
      return sendResponse(
        res,
        200,
        "Workspace overview retrieved successfully",
        overview,
      );
    } catch (error) {
      next(error);
    }
  };

  listMembers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = req.query as unknown as ListMembersQuery;
      const result = await this.adminService.listMembers(query);
      return sendResponse(
        res,
        200,
        "Members retrieved successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  };

  getMemberById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const member = await this.adminService.getMemberById(
        BigInt(String(req.params.id)),
      );
      return sendResponse(res, 200, "Member retrieved successfully", member);
    } catch (error) {
      next(error);
    }
  };

  createMember = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const member = await this.adminService.createMember(req.body);
      return sendResponse(res, 201, "Member created successfully", member);
    } catch (error) {
      next(error);
    }
  };

  updateMember = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.id) {
        throw new AppError("Authentication required", 401);
      }

      const member = await this.adminService.updateMember(
        BigInt(req.user.id),
        BigInt(String(req.params.id)),
        req.body,
      );
      return sendResponse(res, 200, "Member updated successfully", member);
    } catch (error) {
      next(error);
    }
  };

  updateMemberRole = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user?.id) {
        throw new AppError("Authentication required", 401);
      }

      const member = await this.adminService.updateMemberRole(
        BigInt(req.user.id),
        BigInt(String(req.params.id)),
        req.body.role,
      );
      return sendResponse(
        res,
        200,
        "Member role updated successfully",
        member,
      );
    } catch (error) {
      next(error);
    }
  };

  updateMemberStatus = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user?.id) {
        throw new AppError("Authentication required", 401);
      }

      const member = await this.adminService.updateMemberStatus(
        BigInt(req.user.id),
        BigInt(String(req.params.id)),
        req.body.isActive,
      );
      return sendResponse(
        res,
        200,
        "Member status updated successfully",
        member,
      );
    } catch (error) {
      next(error);
    }
  };

  deleteMember = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.id) {
        throw new AppError("Authentication required", 401);
      }

      await this.adminService.deleteMember(
        BigInt(req.user.id),
        BigInt(String(req.params.id)),
      );
      return sendResponse(res, 200, "Member deleted successfully");
    } catch (error) {
      next(error);
    }
  };

  unlockMember = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const member = await this.adminService.unlockMember(
        BigInt(String(req.params.id)),
      );
      return sendResponse(res, 200, "Member unlocked successfully", member);
    } catch (error) {
      next(error);
    }
  };

  resetMemberPassword = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const result = await this.adminService.resetMemberPassword(
        BigInt(String(req.params.id)),
        req.body.newPassword,
      );
      return sendResponse(
        res,
        200,
        "Member password reset successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  };

  listSessions = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = req.query as unknown as ListSessionsQuery;
      const result = await this.adminService.listSessions(query);
      return sendResponse(res, 200, "Sessions retrieved successfully", result);
    } catch (error) {
      next(error);
    }
  };

  revokeSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.adminService.revokeSession(
        BigInt(String(req.params.sessionId)),
      );
      return sendResponse(res, 200, "Session revoked successfully");
    } catch (error) {
      next(error);
    }
  };

  revokeUserSessions = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const result = await this.adminService.revokeUserSessions(
        BigInt(String(req.params.id)),
      );
      return sendResponse(
        res,
        200,
        "User sessions revoked successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  };

  listAuditLogs = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = req.query as unknown as ListAuditLogsQuery;
      const result = await this.adminService.listAuditLogs(query);
      return sendResponse(
        res,
        200,
        "Audit logs retrieved successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  };

  getStorageOverview = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const query = req.query as unknown as StorageOverviewQuery;
      const result = await this.adminService.getStorageOverview(query);
      return sendResponse(
        res,
        200,
        "Storage overview retrieved successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  };
}

export default AdminController;
