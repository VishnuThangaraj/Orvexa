import prisma from "../../config/prisma.js";
import type { UpdateDashboardPreferencesDto } from "./home.validation.js";

const DEFAULT_WIDGET_ORDER = [
  "mail",
  "chat",
  "calendar",
  "meet",
  "drive",
  "tasks",
  "activity",
];

export class HomeRepository {
  async getPreferences(userId: bigint) {
    const pref = await prisma.userDashboardPreference.findUnique({
      where: { userId },
    });

    if (!pref) {
      return {
        widgetOrder: DEFAULT_WIDGET_ORDER,
        hiddenWidgets: [],
        collapsedWidgets: [],
        widgetSizes: {},
        summaryStrip: true,
      };
    }

    return {
      widgetOrder: (pref.widgetOrder as string[]) || DEFAULT_WIDGET_ORDER,
      hiddenWidgets: (pref.hiddenWidgets as string[]) || [],
      collapsedWidgets: (pref.collapsedWidgets as string[]) || [],
      widgetSizes: (pref.widgetSizes as Record<string, string>) || {},
      summaryStrip: pref.summaryStrip,
    };
  }

  async upsertPreferences(userId: bigint, dto: UpdateDashboardPreferencesDto) {
    const existing = await prisma.userDashboardPreference.findUnique({
      where: { userId },
    });

    const widgetOrder =
      dto.widgetOrder ??
      ((existing?.widgetOrder as string[]) || DEFAULT_WIDGET_ORDER);
    const hiddenWidgets =
      dto.hiddenWidgets ??
      ((existing?.hiddenWidgets as string[]) || []);
    const collapsedWidgets =
      dto.collapsedWidgets ??
      ((existing?.collapsedWidgets as string[]) || []);
    const widgetSizes =
      dto.widgetSizes ??
      ((existing?.widgetSizes as Record<string, string>) || {});
    const summaryStrip = dto.summaryStrip ?? existing?.summaryStrip ?? true;

    return prisma.userDashboardPreference.upsert({
      where: { userId },
      create: {
        userId,
        widgetOrder,
        hiddenWidgets,
        collapsedWidgets,
        widgetSizes,
        summaryStrip,
      },
      update: {
        widgetOrder,
        hiddenWidgets,
        collapsedWidgets,
        widgetSizes,
        summaryStrip,
      },
    });
  }

  async getRecentNotifications(userId: bigint, limit = 10) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        actor: {
          select: {
            id: true,
            fullName: true,
            username: true,
            profileImage: { select: { secureUrl: true } },
          },
        },
      },
    });
  }

  async getRecentActivitySources(userId: bigint, perSourceLimit = 4) {
    const actorSelect = {
      id: true,
      fullName: true,
      username: true,
      profileImage: { select: { secureUrl: true } },
    };

    const [
      notifications,
      mails,
      chats,
      driveFiles,
      calendarEvents,
      tasks,
      meetings,
    ] = await Promise.all([
      this.getRecentNotifications(userId, perSourceLimit),
      prisma.mailMessage.findMany({
        where: {
          recipients: { some: { userId } },
          userStates: { some: { userId, isTrashed: false } },
        },
        orderBy: { sentAt: "desc" },
        take: perSourceLimit,
        select: {
          id: true,
          threadId: true,
          subject: true,
          body: true,
          sentAt: true,
          createdAt: true,
          sender: { select: actorSelect },
        },
      }),
      prisma.chatMessage.findMany({
        where: {
          deletedAt: null,
          senderId: { not: userId },
          conversation: {
            participants: { some: { userId } },
          },
        },
        orderBy: { createdAt: "desc" },
        take: perSourceLimit,
        select: {
          id: true,
          conversationId: true,
          content: true,
          createdAt: true,
          sender: { select: actorSelect },
          conversation: {
            select: { id: true, name: true, type: true },
          },
        },
      }),
      prisma.driveFile.findMany({
        where: {
          deletedAt: null,
          OR: [
            { ownerId: userId },
            { permissions: { some: { userId } } },
          ],
        },
        orderBy: { updatedAt: "desc" },
        take: perSourceLimit,
        select: {
          id: true,
          name: true,
          updatedAt: true,
          owner: { select: actorSelect },
        },
      }),
      prisma.calendarEvent.findMany({
        where: {
          cancelledAt: null,
          OR: [
            { createdBy: userId },
            { participants: { some: { userId } } },
          ],
        },
        orderBy: { updatedAt: "desc" },
        take: perSourceLimit,
        select: {
          id: true,
          title: true,
          startTime: true,
          updatedAt: true,
          creator: { select: actorSelect },
        },
      }),
      prisma.calendarTask.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        take: perSourceLimit,
        select: {
          id: true,
          title: true,
          isCompleted: true,
          updatedAt: true,
        },
      }),
      prisma.meeting.findMany({
        where: {
          OR: [
            { hostId: userId },
            { participants: { some: { userId } } },
          ],
        },
        orderBy: { createdAt: "desc" },
        take: perSourceLimit,
        select: {
          id: true,
          title: true,
          meetingCode: true,
          status: true,
          createdAt: true,
          host: { select: actorSelect },
        },
      }),
    ]);

    return {
      notifications,
      mails,
      chats,
      driveFiles,
      calendarEvents,
      tasks,
      meetings,
    };
  }
}

export default HomeRepository;
