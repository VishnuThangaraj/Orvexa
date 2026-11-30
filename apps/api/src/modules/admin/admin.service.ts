import AppError from "../../common/errors/AppError.js";
import { hashPassword } from "../../common/utils/password.js";
import type { UserRole } from "../../generated/prisma/client.js";
import AdminRepository from "./admin.repository.js";
import type {
  AdminAuditLogDto,
  AdminMemberDto,
  AdminOverviewStats,
  AdminSessionDto,
  AdminStorageOverviewDto,
  CreateMemberInput,
  ListAuditLogsQuery,
  ListMembersQuery,
  ListSessionsQuery,
  PaginatedResult,
  StorageOverviewQuery,
  UpdateMemberInput,
} from "./admin.types.js";

export class AdminService {
  private adminRepository: AdminRepository;

  constructor() {
    this.adminRepository = new AdminRepository();
  }

  async getOverview(): Promise<AdminOverviewStats> {
    return this.adminRepository.getOverviewStats();
  }

  async listMembers(
    query: ListMembersQuery,
  ): Promise<PaginatedResult<AdminMemberDto>> {
    return this.adminRepository.listMembers(query);
  }

  async getMemberById(id: bigint): Promise<AdminMemberDto> {
    const member = await this.adminRepository.findMemberById(id);
    if (!member) {
      throw new AppError("Member not found", 404);
    }
    return member;
  }

  async createMember(data: CreateMemberInput): Promise<AdminMemberDto> {
    const conflict = await this.adminRepository.findConflictingUser({
      email: data.email,
      username: data.username,
    });

    if (conflict) {
      if (conflict.email === data.email) {
        throw new AppError("Email is already in use", 409);
      }
      throw new AppError("Username is already in use", 409);
    }

    const passwordHash = await hashPassword(data.password);
    return this.adminRepository.createMember(data, passwordHash);
  }

  private async ensureCanModifyAdminPrivileges(
    actorId: bigint,
    target: AdminMemberDto,
    nextRole?: UserRole,
    nextIsActive?: boolean,
  ): Promise<void> {
    const targetId = BigInt(target.id);
    const isSelf = actorId === targetId;

    if (isSelf && nextRole && nextRole !== "ADMIN") {
      throw new AppError("You cannot remove your own admin role", 400);
    }

    if (isSelf && nextIsActive === false) {
      throw new AppError("You cannot deactivate your own account", 400);
    }

    const isCurrentlyActiveAdmin = target.role === "ADMIN" && target.isActive;
    const willRemainActiveAdmin =
      (nextRole ?? target.role) === "ADMIN" &&
      (nextIsActive ?? target.isActive) === true;

    if (isCurrentlyActiveAdmin && !willRemainActiveAdmin) {
      const otherActiveAdmins =
        await this.adminRepository.countActiveAdmins(targetId);
      if (otherActiveAdmins === 0) {
        throw new AppError(
          "Cannot demote or deactivate the last active administrator",
          409,
        );
      }
    }
  }

  async updateMember(
    actorId: bigint,
    targetId: bigint,
    data: UpdateMemberInput,
  ): Promise<AdminMemberDto> {
    const existing = await this.getMemberById(targetId);

    await this.ensureCanModifyAdminPrivileges(
      actorId,
      existing,
      data.role,
      data.isActive,
    );

    if (data.email || data.username) {
      const conflict = await this.adminRepository.findConflictingUser(
        {
          email: data.email,
          username: data.username,
        },
        targetId,
      );

      if (conflict) {
        if (data.email && conflict.email === data.email) {
          throw new AppError("Email is already in use", 409);
        }
        throw new AppError("Username is already in use", 409);
      }
    }

    const updated = await this.adminRepository.updateMember(targetId, data);

    if (data.isActive === false) {
      await this.adminRepository.revokeAllUserSessions(targetId);
    }

    return updated;
  }

  async updateMemberRole(
    actorId: bigint,
    targetId: bigint,
    role: UserRole,
  ): Promise<AdminMemberDto> {
    const existing = await this.getMemberById(targetId);

    await this.ensureCanModifyAdminPrivileges(
      actorId,
      existing,
      role,
      existing.isActive,
    );

    return this.adminRepository.updateMemberRole(targetId, role);
  }

  async updateMemberStatus(
    actorId: bigint,
    targetId: bigint,
    isActive: boolean,
  ): Promise<AdminMemberDto> {
    const existing = await this.getMemberById(targetId);

    await this.ensureCanModifyAdminPrivileges(
      actorId,
      existing,
      existing.role,
      isActive,
    );

    const updated = await this.adminRepository.updateMemberStatus(
      targetId,
      isActive,
    );

    if (!isActive) {
      await this.adminRepository.revokeAllUserSessions(targetId);
    }

    return updated;
  }

  async deleteMember(actorId: bigint, targetId: bigint): Promise<void> {
    if (actorId === targetId) {
      throw new AppError("You cannot delete your own account", 400);
    }

    const existing = await this.getMemberById(targetId);

    if (existing.role === "ADMIN" && existing.isActive) {
      const otherActiveAdmins =
        await this.adminRepository.countActiveAdmins(targetId);
      if (otherActiveAdmins === 0) {
        throw new AppError(
          "Cannot delete the last active administrator",
          409,
        );
      }
    }

    await this.adminRepository.revokeAllUserSessions(targetId);
    await this.adminRepository.deleteMember(targetId);
  }

  async unlockMember(targetId: bigint): Promise<AdminMemberDto> {
    await this.getMemberById(targetId);
    await this.adminRepository.unlockMember(targetId);
    return this.getMemberById(targetId);
  }

  async resetMemberPassword(
    targetId: bigint,
    newPassword: string,
  ): Promise<{ sessionsRevoked: number }> {
    await this.getMemberById(targetId);
    const passwordHash = await hashPassword(newPassword);
    await this.adminRepository.resetMemberPassword(targetId, passwordHash);
    const sessionsRevoked =
      await this.adminRepository.revokeAllUserSessions(targetId);
    return { sessionsRevoked };
  }

  async listSessions(
    query: ListSessionsQuery,
  ): Promise<PaginatedResult<AdminSessionDto>> {
    return this.adminRepository.listSessions(query);
  }

  async revokeSession(sessionId: bigint): Promise<void> {
    const session = await this.adminRepository.findSessionById(sessionId);
    if (!session) {
      throw new AppError("Session not found", 404);
    }
    if (!session.revokedAt) {
      await this.adminRepository.revokeSession(sessionId);
    }
  }

  async revokeUserSessions(
    targetId: bigint,
  ): Promise<{ sessionsRevoked: number }> {
    await this.getMemberById(targetId);
    const sessionsRevoked =
      await this.adminRepository.revokeAllUserSessions(targetId);
    return { sessionsRevoked };
  }

  async listAuditLogs(
    query: ListAuditLogsQuery,
  ): Promise<PaginatedResult<AdminAuditLogDto>> {
    return this.adminRepository.listAuditLogs(query);
  }

  async getStorageOverview(
    query: StorageOverviewQuery,
  ): Promise<AdminStorageOverviewDto> {
    return this.adminRepository.getStorageOverview(query);
  }
}

export default AdminService;
