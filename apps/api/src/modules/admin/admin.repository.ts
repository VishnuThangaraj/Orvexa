import prisma from "../../infrastructure/database/prisma.js";
import type { Prisma, UserRole } from "../../generated/prisma/client.js";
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

const memberSelect = (now: Date) =>
  ({
    id: true,
    fullName: true,
    username: true,
    email: true,
    phone: true,
    dob: true,
    gender: true,
    address: true,
    role: true,
    isActive: true,
    lastLoginAt: true,
    createdAt: true,
    updatedAt: true,
    profileImage: {
      select: { secureUrl: true },
    },
    credentials: {
      select: {
        lockedUntil: true,
        failedLoginAttempts: true,
      },
    },
    _count: {
      select: {
        sessions: {
          where: {
            revokedAt: null,
            expiresAt: { gt: now },
          },
        },
      },
    },
  }) satisfies Prisma.UserSelect;

type SelectedMemberRow = Prisma.UserGetPayload<{
  select: ReturnType<typeof memberSelect>;
}>;

const mapMemberRow = (row: SelectedMemberRow, now: Date): AdminMemberDto => {
  const lockedUntil = row.credentials?.lockedUntil ?? null;
  const isLocked = Boolean(lockedUntil && lockedUntil > now);

  return {
    id: row.id.toString(),
    fullName: row.fullName,
    username: row.username,
    email: row.email,
    phone: row.phone,
    dob: row.dob,
    gender: row.gender,
    address: row.address,
    role: row.role,
    isActive: row.isActive,
    lastLoginAt: row.lastLoginAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    profileImageUrl: row.profileImage?.secureUrl ?? null,
    isLocked,
    lockedUntil,
    failedLoginAttempts: row.credentials?.failedLoginAttempts ?? 0,
    activeSessionsCount: row._count.sessions,
  };
};

export class AdminRepository {
  async getOverviewStats(): Promise<AdminOverviewStats> {
    const now = new Date();

    const [
      totalUsers,
      activeUsers,
      adminUsers,
      lockedUsers,
      storageAgg,
      mailMessages,
      chatMessages,
      driveFiles,
      calendarEvents,
      meetings,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.credentials.count({ where: { lockedUntil: { gt: now } } }),
      prisma.fileAsset.aggregate({
        where: { cloudDeletedAt: null },
        _sum: { bytes: true },
        _count: { id: true },
      }),
      prisma.mailMessage.count(),
      prisma.chatMessage.count(),
      prisma.driveFile.count({ where: { deletedAt: null } }),
      prisma.calendarEvent.count(),
      prisma.meeting.count(),
    ]);

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: totalUsers - activeUsers,
        admins: adminUsers,
        members: totalUsers - adminUsers,
        locked: lockedUsers,
      },
      storage: {
        totalBytes: Number(storageAgg._sum.bytes ?? 0n),
        totalAssets: storageAgg._count.id,
      },
      activity: {
        mailMessages,
        chatMessages,
        driveFiles,
        calendarEvents,
        meetings,
      },
    };
  }

  async listMembers(
    query: ListMembersQuery,
  ): Promise<PaginatedResult<AdminMemberDto>> {
    const now = new Date();
    const where: Prisma.UserWhereInput = {};

    if (query.search) {
      where.OR = [
        { fullName: { contains: query.search, mode: "insensitive" } },
        { username: { contains: query.search, mode: "insensitive" } },
        { email: { contains: query.search, mode: "insensitive" } },
      ];
    }

    if (query.role !== "ALL") {
      where.role = query.role;
    }

    if (query.status === "ACTIVE") {
      where.isActive = true;
    } else if (query.status === "INACTIVE") {
      where.isActive = false;
    }

    if (query.locked === "LOCKED") {
      where.credentials = {
        is: {
          lockedUntil: { gt: now },
        },
      };
    } else if (query.locked === "UNLOCKED") {
      where.OR = [
        ...(where.OR ? [{ OR: where.OR }] : []),
        { credentials: { is: null } },
        { credentials: { is: { lockedUntil: null } } },
        { credentials: { is: { lockedUntil: { lte: now } } } },
      ];
      if (query.search) {
        delete where.OR;
        where.AND = [
          {
            OR: [
              { fullName: { contains: query.search, mode: "insensitive" } },
              { username: { contains: query.search, mode: "insensitive" } },
              { email: { contains: query.search, mode: "insensitive" } },
            ],
          },
          {
            OR: [
              { credentials: { is: null } },
              { credentials: { is: { lockedUntil: null } } },
              { credentials: { is: { lockedUntil: { lte: now } } } },
            ],
          },
        ];
      }
    }

    const skip = (query.page - 1) * query.limit;

    const [rows, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        select: memberSelect(now),
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take: query.limit,
      }),
      prisma.user.count({ where }),
    ]);

    return {
      items: rows.map((row) => mapMemberRow(row, now)),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  }

  async findMemberById(id: bigint): Promise<AdminMemberDto | null> {
    const now = new Date();
    const row = await prisma.user.findUnique({
      where: { id },
      select: memberSelect(now),
    });
    return row ? mapMemberRow(row, now) : null;
  }

  async findConflictingUser(
    fields: { email?: string; username?: string },
    excludeUserId?: bigint,
  ) {
    const conditions: Prisma.UserWhereInput[] = [];
    if (fields.email) conditions.push({ email: fields.email });
    if (fields.username) conditions.push({ username: fields.username });
    if (conditions.length === 0) return null;

    return prisma.user.findFirst({
      where: {
        OR: conditions,
        ...(excludeUserId !== undefined ? { id: { not: excludeUserId } } : {}),
      },
      select: {
        id: true,
        email: true,
        username: true,
      },
    });
  }

  async countActiveAdmins(excludeUserId?: bigint): Promise<number> {
    return prisma.user.count({
      where: {
        role: "ADMIN",
        isActive: true,
        ...(excludeUserId !== undefined ? { id: { not: excludeUserId } } : {}),
      },
    });
  }

  async createMember(
    data: CreateMemberInput,
    passwordHash: string,
  ): Promise<AdminMemberDto> {
    const now = new Date();
    const created = await prisma.user.create({
      data: {
        fullName: data.fullName,
        username: data.username,
        email: data.email,
        role: data.role,
        isActive: data.isActive,
        phone: data.phone ?? null,
        gender: data.gender ?? null,
        address: data.address ?? null,
        credentials: {
          create: {
            passwordHash,
          },
        },
        preferences: {
          create: {
            theme: "system",
            language: "en",
            timezone: "UTC",
          },
        },
      },
      select: memberSelect(now),
    });

    return mapMemberRow(created, now);
  }

  async updateMember(
    id: bigint,
    data: UpdateMemberInput,
  ): Promise<AdminMemberDto> {
    const now = new Date();
    const updateData: Prisma.UserUpdateInput = {};

    if (data.fullName !== undefined) updateData.fullName = data.fullName;
    if (data.username !== undefined) updateData.username = data.username;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.dob !== undefined) {
      updateData.dob = data.dob ? new Date(`${data.dob}T00:00:00.000Z`) : null;
    }
    if (data.gender !== undefined) updateData.gender = data.gender;
    if (data.address !== undefined) updateData.address = data.address;

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: memberSelect(now),
    });

    return mapMemberRow(updated, now);
  }

  async updateMemberRole(
    id: bigint,
    role: UserRole,
  ): Promise<AdminMemberDto> {
    const now = new Date();
    const updated = await prisma.user.update({
      where: { id },
      data: { role },
      select: memberSelect(now),
    });
    return mapMemberRow(updated, now);
  }

  async updateMemberStatus(
    id: bigint,
    isActive: boolean,
  ): Promise<AdminMemberDto> {
    const now = new Date();
    const updated = await prisma.user.update({
      where: { id },
      data: { isActive },
      select: memberSelect(now),
    });
    return mapMemberRow(updated, now);
  }

  async revokeAllUserSessions(userId: bigint): Promise<number> {
    const result = await prisma.userSession.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
    return result.count;
  }

  async deleteMember(id: bigint): Promise<void> {
    await prisma.user.delete({
      where: { id },
    });
  }

  async unlockMember(id: bigint): Promise<void> {
    await prisma.credentials.updateMany({
      where: { userId: id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
  }

  async resetMemberPassword(
    id: bigint,
    passwordHash: string,
  ): Promise<void> {
    const now = new Date();
    await prisma.credentials.upsert({
      where: { userId: id },
      create: {
        userId: id,
        passwordHash,
        passwordChangedAt: now,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
      update: {
        passwordHash,
        passwordChangedAt: now,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
  }

  async listSessions(
    query: ListSessionsQuery,
  ): Promise<PaginatedResult<AdminSessionDto>> {
    const now = new Date();
    const where: Prisma.UserSessionWhereInput = {};

    if (query.userId) {
      where.userId = BigInt(query.userId);
    }

    if (query.status === "ACTIVE") {
      where.revokedAt = null;
      where.expiresAt = { gt: now };
    } else if (query.status === "REVOKED") {
      where.revokedAt = { not: null };
    } else if (query.status === "EXPIRED") {
      where.revokedAt = null;
      where.expiresAt = { lte: now };
    }

    if (query.search) {
      where.OR = [
        { deviceName: { contains: query.search, mode: "insensitive" } },
        { ipAddress: { contains: query.search, mode: "insensitive" } },
        {
          user: {
            OR: [
              { fullName: { contains: query.search, mode: "insensitive" } },
              { username: { contains: query.search, mode: "insensitive" } },
              { email: { contains: query.search, mode: "insensitive" } },
            ],
          },
        },
      ];
    }

    const skip = (query.page - 1) * query.limit;

    const [rows, total] = await prisma.$transaction([
      prisma.userSession.findMany({
        where,
        select: {
          id: true,
          userId: true,
          deviceName: true,
          userAgent: true,
          ipAddress: true,
          lastUsedAt: true,
          expiresAt: true,
          revokedAt: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              fullName: true,
              username: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: [{ lastUsedAt: "desc" }, { createdAt: "desc" }],
        skip,
        take: query.limit,
      }),
      prisma.userSession.count({ where }),
    ]);

    return {
      items: rows.map((row) => ({
        id: row.id.toString(),
        userId: row.userId.toString(),
        user: {
          id: row.user.id.toString(),
          fullName: row.user.fullName,
          username: row.user.username,
          email: row.user.email,
          role: row.user.role,
        },
        deviceName: row.deviceName,
        userAgent: row.userAgent,
        ipAddress: row.ipAddress,
        lastUsedAt: row.lastUsedAt,
        expiresAt: row.expiresAt,
        revokedAt: row.revokedAt,
        createdAt: row.createdAt,
        status: row.revokedAt
          ? "REVOKED"
          : row.expiresAt <= now
            ? "EXPIRED"
            : "ACTIVE",
      })),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  }

  async findSessionById(sessionId: bigint) {
    return prisma.userSession.findUnique({
      where: { id: sessionId },
      select: {
        id: true,
        userId: true,
        revokedAt: true,
      },
    });
  }

  async revokeSession(sessionId: bigint): Promise<void> {
    await prisma.userSession.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });
  }

  async listAuditLogs(
    query: ListAuditLogsQuery,
  ): Promise<PaginatedResult<AdminAuditLogDto>> {
    const where: Prisma.AuditLogWhereInput = {};

    if (query.userId) {
      where.userId = BigInt(query.userId);
    }

    if (query.action) {
      where.action = query.action.toUpperCase();
    }

    if (query.entityType) {
      where.entityType = { contains: query.entityType, mode: "insensitive" };
    }

    if (query.statusCode !== undefined) {
      where.details = {
        path: ["statusCode"],
        equals: query.statusCode,
      };
    }

    if (query.from || query.to) {
      where.createdAt = {
        ...(query.from ? { gte: new Date(query.from) } : {}),
        ...(query.to ? { lte: new Date(query.to) } : {}),
      };
    }

    if (query.search) {
      where.OR = [
        { entityType: { contains: query.search, mode: "insensitive" } },
        { action: { contains: query.search, mode: "insensitive" } },
        { ipAddress: { contains: query.search, mode: "insensitive" } },
        {
          user: {
            OR: [
              { fullName: { contains: query.search, mode: "insensitive" } },
              { username: { contains: query.search, mode: "insensitive" } },
              { email: { contains: query.search, mode: "insensitive" } },
            ],
          },
        },
      ];
    }

    const skip = (query.page - 1) * query.limit;

    const [rows, total] = await prisma.$transaction([
      prisma.auditLog.findMany({
        where,
        select: {
          id: true,
          userId: true,
          action: true,
          entityType: true,
          entityId: true,
          ipAddress: true,
          userAgent: true,
          details: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              fullName: true,
              username: true,
              email: true,
            },
          },
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take: query.limit,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      items: rows.map((row) => ({
        id: row.id.toString(),
        userId: row.userId ? row.userId.toString() : null,
        user: row.user
          ? {
              id: row.user.id.toString(),
              fullName: row.user.fullName,
              username: row.user.username,
              email: row.user.email,
            }
          : null,
        action: row.action,
        entityType: row.entityType,
        entityId: row.entityId ? row.entityId.toString() : null,
        ipAddress: row.ipAddress,
        userAgent: row.userAgent,
        details: row.details,
        createdAt: row.createdAt,
      })),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  }

  async getStorageOverview(
    query: StorageOverviewQuery,
  ): Promise<AdminStorageOverviewDto> {
    const baseWhere: Prisma.FileAssetWhereInput = { cloudDeletedAt: null };
    const assetsWhere: Prisma.FileAssetWhereInput = { ...baseWhere };

    if (query.resourceType !== "ALL") {
      assetsWhere.resourceType = query.resourceType;
    }

    if (query.uploadedBy) {
      assetsWhere.uploadedBy = BigInt(query.uploadedBy);
    }

    if (query.search) {
      assetsWhere.OR = [
        { originalFilename: { contains: query.search, mode: "insensitive" } },
        { mimeType: { contains: query.search, mode: "insensitive" } },
      ];
    }

    const skip = (query.page - 1) * query.limit;

    const [
      totalAgg,
      byType,
      byBackend,
      topGrouped,
      assetRows,
      assetTotal,
    ] = await Promise.all([
      prisma.fileAsset.aggregate({
        where: baseWhere,
        _sum: { bytes: true },
        _count: { id: true },
      }),
      prisma.fileAsset.groupBy({
        by: ["resourceType"],
        where: baseWhere,
        _sum: { bytes: true },
        _count: { id: true },
      }),
      prisma.fileAsset.groupBy({
        by: ["storageBackend"],
        where: baseWhere,
        _sum: { bytes: true },
        _count: { id: true },
      }),
      prisma.fileAsset.groupBy({
        by: ["uploadedBy"],
        where: { ...baseWhere, uploadedBy: { not: null } },
        _sum: { bytes: true },
        _count: { id: true },
        orderBy: { _sum: { bytes: "desc" } },
        take: 10,
      }),
      prisma.fileAsset.findMany({
        where: assetsWhere,
        select: {
          id: true,
          originalFilename: true,
          mimeType: true,
          resourceType: true,
          storageBackend: true,
          bytes: true,
          secureUrl: true,
          createdAt: true,
          uploader: {
            select: {
              id: true,
              fullName: true,
              username: true,
              email: true,
            },
          },
        },
        orderBy:
          query.sortBy === "bytes"
            ? [{ bytes: "desc" }, { createdAt: "desc" }]
            : [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take: query.limit,
      }),
      prisma.fileAsset.count({ where: assetsWhere }),
    ]);

    const consumerIds = topGrouped
      .map((g) => g.uploadedBy)
      .filter((id): id is bigint => id !== null);

    const consumers =
      consumerIds.length > 0
        ? await prisma.user.findMany({
            where: { id: { in: consumerIds } },
            select: {
              id: true,
              fullName: true,
              username: true,
              email: true,
            },
          })
        : [];

    const consumerMap = new Map(consumers.map((u) => [u.id.toString(), u]));

    return {
      summary: {
        totalBytes: Number(totalAgg._sum.bytes ?? 0n),
        totalAssets: totalAgg._count.id,
        byResourceType: byType.map((item) => ({
          resourceType: item.resourceType,
          bytes: Number(item._sum.bytes ?? 0n),
          count: item._count.id,
        })),
        byStorageBackend: byBackend.map((item) => ({
          storageBackend: item.storageBackend,
          bytes: Number(item._sum.bytes ?? 0n),
          count: item._count.id,
        })),
      },
      topConsumers: topGrouped
        .map((group) => {
          const user = group.uploadedBy
            ? consumerMap.get(group.uploadedBy.toString())
            : undefined;
          if (!user) return null;
          return {
            userId: user.id.toString(),
            fullName: user.fullName,
            username: user.username,
            email: user.email,
            bytes: Number(group._sum.bytes ?? 0n),
            assetCount: group._count.id,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null),
      assets: {
        items: assetRows.map((row) => ({
          id: row.id.toString(),
          originalFilename: row.originalFilename,
          mimeType: row.mimeType,
          resourceType: row.resourceType,
          storageBackend: row.storageBackend,
          bytes: Number(row.bytes),
          secureUrl: row.secureUrl,
          createdAt: row.createdAt,
          uploader: row.uploader
            ? {
                id: row.uploader.id.toString(),
                fullName: row.uploader.fullName,
                username: row.uploader.username,
                email: row.uploader.email,
              }
            : null,
        })),
        pagination: {
          page: query.page,
          limit: query.limit,
          total: assetTotal,
          totalPages: Math.max(1, Math.ceil(assetTotal / query.limit)),
        },
      },
    };
  }
}

export default AdminRepository;
