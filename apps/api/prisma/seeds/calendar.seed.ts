import prisma from "../../src/infrastructure/database/prisma.js";
import { ALL_PUBLIC_HOLIDAYS } from "../../src/modules/calendar/calendar.holidays.js";

export const seedPublicHolidaysCalendar = async () => {
  await prisma.userCalendar.deleteMany({
    where: { systemType: "HOLIDAYS", isPublic: false },
  });

  let publicCal = await prisma.userCalendar.findFirst({
    where: { isPublic: true, systemType: "HOLIDAYS" },
  });

  if (!publicCal) {
    publicCal = await prisma.userCalendar.create({
      data: {
        name: "Public Holidays",
        color: "#0b8043",
        isVisible: true,
        isPrimary: false,
        isSystem: true,
        isPublic: true,
        systemType: "HOLIDAYS",
      },
    });
  }

  await prisma.calendarEvent.deleteMany({
    where: { calendarId: publicCal.id },
  });

  await prisma.calendarEvent.createMany({
    data: ALL_PUBLIC_HOLIDAYS.map((h) => ({
      title: h.title,
      description: h.description ?? null,
      calendarId: publicCal.id,
      color: "#0b8043",
      startTime: new Date(`${h.date}T00:00:00.000Z`),
      endTime: new Date(`${h.date}T23:59:59.999Z`),
      isAllDay: true,
      timezone: "Asia/Kolkata",
      eventType: "HOLIDAY" as const,
      visibility: "PUBLIC" as const,
      recurrenceRule: h.recurrenceRule ?? null,
    })),
  });

  return publicCal;
};

export const seedCalendarForUser = async (userId: bigint, userName?: string) => {
  let primaryCal = await prisma.userCalendar.findFirst({
    where: { userId, isPrimary: true },
  });

  if (!primaryCal) {
    primaryCal = await prisma.userCalendar.create({
      data: {
        userId,
        name: userName || "Primary Calendar",
        color: "#039be5",
        isVisible: true,
        isPrimary: true,
        isSystem: false,
        systemType: "PRIMARY",
      },
    });
  }

  let birthdaysCal = await prisma.userCalendar.findFirst({
    where: { userId, systemType: "BIRTHDAYS" },
  });

  if (!birthdaysCal) {
    birthdaysCal = await prisma.userCalendar.create({
      data: {
        userId,
        name: "Birthdays",
        color: "#0b8043",
        isVisible: true,
        isPrimary: false,
        isSystem: true,
        systemType: "BIRTHDAYS",
      },
    });
  }

  let tasksCal = await prisma.userCalendar.findFirst({
    where: { userId, systemType: "TASKS" },
  });

  if (!tasksCal) {
    tasksCal = await prisma.userCalendar.create({
      data: {
        userId,
        name: "Tasks",
        color: "#3f51b5",
        isVisible: true,
        isPrimary: false,
        isSystem: true,
        systemType: "TASKS",
      },
    });
  }

  let setting = await prisma.calendarSetting.findUnique({
    where: { userId },
  });

  if (!setting) {
    setting = await prisma.calendarSetting.create({
      data: {
        userId,
        defaultView: "week",
        showWeekends: true,
        showDeclinedEvents: true,
        showCompletedTasks: true,
        timezone: "Asia/Kolkata",
      },
    });
  }

  return { primaryCal, birthdaysCal, tasksCal, setting };
};

interface EventSeedBlueprint {
  title: string;
  description: string;
  creator: string;
  calendarKind?: "PRIMARY" | "RELEASES" | "FOCUS";
  color: string;
  dayOffset: number; // relative to today in UTC/IST
  startHourUtc: number;
  startMinute?: number;
  durationMinutes: number;
  isAllDay?: boolean;
  location: string;
  eventType: "PERSONAL" | "SHARED";
  visibility: "PRIVATE" | "PUBLIC";
  recurrenceRule?: string | null;
  guests: Array<{
    username: string;
    status: "ACCEPTED" | "TENTATIVE" | "PENDING" | "DECLINED";
  }>;
  reminderMinutes?: number[];
  attachDriveFileName?: string;
  meeting?: {
    roomName: string;
    meetingCode: string;
    status: "SCHEDULED" | "ENDED";
  };
}

interface TaskSeedBlueprint {
  title: string;
  details: string;
  dueDayOffset: number | null; // null = no due date
  dueHourUtc?: number;
  priority: "HIGH" | "MEDIUM" | "LOW";
  isCompleted: boolean;
}

/**
 * Helper to create a UTC Date offset by days and set to an exact hour/minute.
 */
const makeRelativeDate = (
  baseNow: Date,
  dayOffset: number,
  hourUtc: number,
  minute = 0,
): Date => {
  return new Date(
    Date.UTC(
      baseNow.getUTCFullYear(),
      baseNow.getUTCMonth(),
      baseNow.getUTCDate() + dayOffset,
      hourUtc,
      minute,
      0,
      0,
    ),
  );
};

const EVENT_BLUEPRINTS: EventSeedBlueprint[] = [
  // --- TODAY'S EVENTS (dayOffset: 0) ---
  {
    title: "Daily Engineering Standup",
    description:
      "15-minute daily sync across Mail, Chat, Drive, and Meet squads. Review blockers and staging deploy status.",
    creator: "vishnuthangaraj",
    color: "#039be5",
    dayOffset: -14,
    startHourUtc: 4, // 09:30 IST
    startMinute: 30,
    durationMinutes: 20,
    location: "Orvexa Meet — Core Engineering Room",
    eventType: "SHARED",
    visibility: "PUBLIC",
    recurrenceRule: "RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
    guests: [
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "vignesh", status: "ACCEPTED" },
      { username: "aravind", status: "ACCEPTED" },
      { username: "karthik", status: "ACCEPTED" },
      { username: "priya", status: "ACCEPTED" },
      { username: "rohit", status: "TENTATIVE" },
    ],
    reminderMinutes: [10],
    meeting: {
      roomName: "orvexa-seed-meet-standup",
      meetingCode: "orv-standup-48",
      status: "SCHEDULED",
    },
  },
  {
    title: "ADR-014 Architecture Review & Mail V2 Walkthrough",
    description:
      "Deep dive with Thilak and backend leads on thread label inheritance, draft sync, and cursor pagination.",
    creator: "thilakeshwaran",
    calendarKind: "PRIMARY",
    color: "#1a73e8",
    dayOffset: 0,
    startHourUtc: 11, // 16:30 IST
    startMinute: 30,
    durationMinutes: 60,
    location: "Coimbatore Hub — Conf Room A / LiveKit",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "vignesh", status: "ACCEPTED" },
      { username: "karthik", status: "ACCEPTED" },
      { username: "deepak", status: "ACCEPTED" },
      { username: "priya", status: "TENTATIVE" },
    ],
    reminderMinutes: [15, 30],
    attachDriveFileName: "ADR_014_Mail_Threading_V2.pdf",
    meeting: {
      roomName: "orvexa-seed-meet-adr014",
      meetingCode: "orv-adr-014",
      status: "SCHEDULED",
    },
  },
  {
    title: "Orvexa 2.0 Launch Readiness & QA Sign-Off",
    description:
      "Verify production checklist, RC-48 regression coverage, and customer pilot readiness.",
    creator: "vishnuthangaraj",
    calendarKind: "RELEASES",
    color: "#d93025",
    dayOffset: 0,
    startHourUtc: 17, // 22:30 IST
    startMinute: 0,
    durationMinutes: 45,
    location: "Orvexa Meet — Release War Room",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "vignesh", status: "ACCEPTED" },
      { username: "meera", status: "ACCEPTED" },
      { username: "rahul", status: "ACCEPTED" },
      { username: "shreya", status: "PENDING" },
    ],
    reminderMinutes: [15],
    attachDriveFileName: "Sprint_48_Release_Notes.pdf",
    meeting: {
      roomName: "orvexa-seed-meet-release48",
      meetingCode: "orv-rc-48",
      status: "SCHEDULED",
    },
  },
  {
    title: "Deep Work: Drive & Calendar Seed Verification",
    description: "Focus block for reviewing database queries and dashboard performance.",
    creator: "thilakeshwaran",
    calendarKind: "FOCUS",
    color: "#8e24aa",
    dayOffset: 0,
    startHourUtc: 15,
    startMinute: 0,
    durationMinutes: 60,
    location: "Focus Block",
    eventType: "PERSONAL",
    visibility: "PRIVATE",
    guests: [],
    reminderMinutes: [10],
  },

  // --- TOMORROW & THIS WEEK (dayOffset: 1..6) ---
  {
    title: "1:1 Sync — Vishnu & Thilakeshwaran",
    description: "Weekly leadership & engineering alignment on Sprint 48 goals and mentoring.",
    creator: "vishnuthangaraj",
    color: "#039be5",
    dayOffset: 1,
    startHourUtc: 6,
    startMinute: 0,
    durationMinutes: 45,
    location: "Orvexa Meet",
    eventType: "SHARED",
    visibility: "PRIVATE",
    recurrenceRule: "RRULE:FREQ=WEEKLY;BYDAY=MO",
    guests: [{ username: "thilakeshwaran", status: "ACCEPTED" }],
    reminderMinutes: [10],
    meeting: {
      roomName: "orvexa-seed-meet-1on1-vt",
      meetingCode: "orv-1on1-vt",
      status: "SCHEDULED",
    },
  },
  {
    title: "Design System 2.0 Critique & Dark Mode Audit",
    description: "Review updated Mail attachment cards, Chat bubbles, and Home widget surfaces.",
    creator: "priya",
    color: "#e67c73",
    dayOffset: 1,
    startHourUtc: 9,
    startMinute: 30,
    durationMinutes: 60,
    location: "Figma + Orvexa Meet",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "sneha", status: "ACCEPTED" },
      { username: "divya", status: "ACCEPTED" },
      { username: "swetha", status: "TENTATIVE" },
    ],
    reminderMinutes: [15],
    attachDriveFileName: "Design_System_2_Tokens_Spec.pdf",
  },
  {
    title: "Weekly Mail & Chat Squad Sync",
    description: "Sprint velocity check, backlog grooming, and unread-badge edge case triage.",
    creator: "thilakeshwaran",
    color: "#0b8043",
    dayOffset: 2,
    startHourUtc: 5,
    startMinute: 30,
    durationMinutes: 45,
    location: "Orvexa Meet — Squad Room",
    eventType: "SHARED",
    visibility: "PUBLIC",
    recurrenceRule: "RRULE:FREQ=WEEKLY;BYDAY=TU",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "vignesh", status: "ACCEPTED" },
      { username: "rohit", status: "ACCEPTED" },
      { username: "meera", status: "ACCEPTED" },
      { username: "priya", status: "ACCEPTED" },
    ],
    reminderMinutes: [15],
  },
  {
    title: "Acme Corp Enterprise Pilot Kickoff",
    description: "Onboarding walkthrough with Acme Corp IT leads — SSO, Drive sharing, and Mail labels.",
    creator: "shreya",
    color: "#f4511e",
    dayOffset: 2,
    startHourUtc: 10,
    startMinute: 30,
    durationMinutes: 60,
    location: "Client Bridge / Orvexa Meet",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "manoj", status: "ACCEPTED" },
      { username: "suresh", status: "PENDING" },
    ],
    reminderMinutes: [30],
    attachDriveFileName: "Vendor_NDA_Agreement_2026.pdf",
  },
  {
    title: "KPR Institute Campus Drive — Technical Panel Prep",
    description: "Finalize TypeScript, DSA, and system design interview rubrics for campus recruitment.",
    creator: "ananya",
    color: "#188038",
    dayOffset: 3,
    startHourUtc: 6,
    startMinute: 30,
    durationMinutes: 50,
    location: "HR Lounge / Coimbatore Hub",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "vignesh", status: "ACCEPTED" },
      { username: "aravind", status: "ACCEPTED" },
      { username: "kavitha", status: "ACCEPTED" },
    ],
    reminderMinutes: [15],
    attachDriveFileName: "Orvexa_Onboarding_Checklist_2026.pdf",
  },
  {
    title: "Redis & Postgres Performance Tuning Review",
    description: "Review pg_trgm search indexes, connection pool metrics, and Sunday maintenance plan.",
    creator: "deepak",
    color: "#9333ea",
    dayOffset: 4,
    startHourUtc: 7,
    startMinute: 30,
    durationMinutes: 45,
    location: "Infra War Room",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "rahul", status: "ACCEPTED" },
      { username: "arun", status: "ACCEPTED" },
      { username: "harish", status: "ACCEPTED" },
    ],
    reminderMinutes: [15],
    attachDriveFileName: "Nov_2026_SLA_Uptime_Report.pdf",
  },
  {
    title: "All-Hands Company Demo & Q4 Milestones",
    description: "Company-wide showcase: Mail threading, Chat @mentions, Drive permissions, and Meet grid.",
    creator: "vishnuthangaraj",
    calendarKind: "PRIMARY",
    color: "#1a73e8",
    dayOffset: 5,
    startHourUtc: 10,
    startMinute: 30,
    durationMinutes: 75,
    location: "Main Auditorium + LiveKit Stream",
    eventType: "SHARED",
    visibility: "PUBLIC",
    recurrenceRule: "RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=FR",
    guests: [
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "vignesh", status: "ACCEPTED" },
      { username: "aravind", status: "ACCEPTED" },
      { username: "priya", status: "ACCEPTED" },
      { username: "karthik", status: "ACCEPTED" },
      { username: "ananya", status: "ACCEPTED" },
      { username: "rahul", status: "ACCEPTED" },
      { username: "sneha", status: "ACCEPTED" },
      { username: "deepak", status: "ACCEPTED" },
      { username: "divya", status: "ACCEPTED" },
      { username: "manoj", status: "TENTATIVE" },
      { username: "pooja", status: "ACCEPTED" },
      { username: "suresh", status: "ACCEPTED" },
      { username: "kavitha", status: "ACCEPTED" },
      { username: "rohit", status: "ACCEPTED" },
      { username: "shreya", status: "ACCEPTED" },
      { username: "arun", status: "ACCEPTED" },
      { username: "meera", status: "ACCEPTED" },
      { username: "harish", status: "ACCEPTED" },
      { username: "swetha", status: "ACCEPTED" },
    ],
    reminderMinutes: [30],
    attachDriveFileName: "Q4_2026_Engineering_Roadmap.pdf",
  },

  // --- NEXT 1-3 WEEKS (dayOffset: 7..25) ---
  {
    title: "Sunday Database Cluster Patch Window",
    description: "PostgreSQL 17 minor maintenance upgrade — automated failover & smoke verification.",
    creator: "deepak",
    calendarKind: "RELEASES",
    color: "#d93025",
    dayOffset: 8,
    startHourUtc: 2,
    startMinute: 0,
    durationMinutes: 60,
    location: "Production Infra Bridge",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "rahul", status: "ACCEPTED" },
      { username: "arun", status: "ACCEPTED" },
    ],
    reminderMinutes: [60],
  },
  {
    title: "Q4 Finance & Cloud Spend Forecast Review",
    description: "Review AWS, Neon, and Cloudinary billing vs Q4 budget + reimbursement batch.",
    creator: "suresh",
    color: "#f6bf26",
    dayOffset: 9,
    startHourUtc: 8,
    startMinute: 0,
    durationMinutes: 45,
    location: "Finance Room B",
    eventType: "SHARED",
    visibility: "PRIVATE",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "pooja", status: "ACCEPTED" },
      { username: "kavitha", status: "ACCEPTED" },
      { username: "thilakeshwaran", status: "TENTATIVE" },
    ],
    reminderMinutes: [15],
    attachDriveFileName: "Cloud_Infra_Invoice_Nov_2026.pdf",
  },
  {
    title: "KPR Institute Campus Recruitment Drive (Full Day)",
    description: "On-campus technical interviews and fullstack system design panels at KPR Institute.",
    creator: "vishnuthangaraj",
    color: "#0b8043",
    dayOffset: 11,
    startHourUtc: 3,
    startMinute: 30,
    durationMinutes: 480,
    isAllDay: true,
    location: "KPR Institute of Engineering & Technology, Coimbatore",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "vignesh", status: "ACCEPTED" },
      { username: "aravind", status: "ACCEPTED" },
      { username: "ananya", status: "ACCEPTED" },
      { username: "priya", status: "DECLINED" },
    ],
    reminderMinutes: [60],
  },
  {
    title: "Lunch & Learn: Multi-Agent AI Workflows",
    description: "Interactive session on agent orchestration, tool-calling patterns, and live demos.",
    creator: "aravind",
    color: "#00796b",
    dayOffset: 12,
    startHourUtc: 7,
    startMinute: 30,
    durationMinutes: 60,
    location: "Cafeteria Lounge + LiveKit",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "karthik", status: "ACCEPTED" },
      { username: "sneha", status: "ACCEPTED" },
      { username: "divya", status: "ACCEPTED" },
      { username: "harish", status: "PENDING" },
    ],
    reminderMinutes: [15],
  },
  {
    title: "Monthly Security & Compliance Audit Sync",
    description: "Quarterly SOC2 readiness, RBAC audit export, and penetration test remediation check.",
    creator: "deepak",
    color: "#9333ea",
    dayOffset: 15,
    startHourUtc: 9,
    startMinute: 0,
    durationMinutes: 45,
    location: "Security Ops Room",
    eventType: "SHARED",
    visibility: "PRIVATE",
    recurrenceRule: "RRULE:FREQ=MONTHLY",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "kavitha", status: "ACCEPTED" },
      { username: "karthik", status: "ACCEPTED" },
    ],
    reminderMinutes: [30],
    attachDriveFileName: "Q4_Security_PenTest_Summary.pdf",
  },
  {
    title: "Sprint 49 Planning & Capacity Allocation",
    description: "Scope Q1 2027 backlog items, Drive real-time comments, and Mail scheduled send.",
    creator: "vishnuthangaraj",
    calendarKind: "RELEASES",
    color: "#d93025",
    dayOffset: 17,
    startHourUtc: 5,
    startMinute: 0,
    durationMinutes: 90,
    location: "Orvexa Meet — Planning Hall",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "vignesh", status: "ACCEPTED" },
      { username: "priya", status: "ACCEPTED" },
      { username: "aravind", status: "ACCEPTED" },
      { username: "karthik", status: "ACCEPTED" },
      { username: "meera", status: "ACCEPTED" },
    ],
    reminderMinutes: [15],
    attachDriveFileName: "Q4_2026_Engineering_Roadmap.pdf",
  },
  {
    title: "Annual Performance Reviews — Calibration",
    description: "People team & engineering leads calibration session for Q4 annual reviews.",
    creator: "ananya",
    color: "#188038",
    dayOffset: 19,
    startHourUtc: 6,
    startMinute: 30,
    durationMinutes: 60,
    location: "HR Conf Room / Private Meet",
    eventType: "SHARED",
    visibility: "PRIVATE",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "kavitha", status: "ACCEPTED" },
      { username: "vignesh", status: "ACCEPTED" },
    ],
    reminderMinutes: [30],
    attachDriveFileName: "Hybrid_Work_Policy_2026.pdf",
  },
  {
    title: "Year-End Coimbatore & Chennai Team Offsite",
    description: "Two-day team celebration, hackathon showcase, and 2027 vision kickoff.",
    creator: "vishnuthangaraj",
    color: "#f4511e",
    dayOffset: 22,
    startHourUtc: 3,
    startMinute: 30,
    durationMinutes: 1440,
    isAllDay: true,
    location: "Coimbatore Engineering Hub",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "vignesh", status: "ACCEPTED" },
      { username: "aravind", status: "ACCEPTED" },
      { username: "priya", status: "ACCEPTED" },
      { username: "ananya", status: "ACCEPTED" },
      { username: "sneha", status: "ACCEPTED" },
      { username: "swetha", status: "ACCEPTED" },
    ],
    reminderMinutes: [60],
  },

  // --- PAST EVENTS (dayOffset: -12..-1) ---
  {
    title: "Sprint 47 Retrospective & Velocity Review",
    description: "Reviewed 24 completed story points and agreed on CI build cache improvements.",
    creator: "vignesh",
    color: "#039be5",
    dayOffset: -7,
    startHourUtc: 10,
    startMinute: 0,
    durationMinutes: 60,
    location: "Orvexa Meet",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "priya", status: "ACCEPTED" },
      { username: "meera", status: "ACCEPTED" },
    ],
    meeting: {
      roomName: "orvexa-seed-meet-retro47",
      meetingCode: "orv-retro-47",
      status: "ENDED",
    },
  },
  {
    title: "LiveKit SFU 150-Participant Load Test",
    description: "Verified 34ms average latency and 0.12% packet loss across simulcast video feeds.",
    creator: "aravind",
    color: "#00796b",
    dayOffset: -4,
    startHourUtc: 8,
    startMinute: 30,
    durationMinutes: 45,
    location: "Media Infra Lab",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "vignesh", status: "ACCEPTED" },
      { username: "harish", status: "ACCEPTED" },
    ],
    attachDriveFileName: "LiveKit_SFU_Benchmark_Q4.pdf",
  },
  {
    title: "Customer Escalation #9182 Postmortem",
    description: "Root-cause analysis on iOS Safari attachment card overflow & regression test sign-off.",
    creator: "shreya",
    color: "#d93025",
    dayOffset: -2,
    startHourUtc: 11,
    startMinute: 0,
    durationMinutes: 30,
    location: "Orvexa Meet — Triage",
    eventType: "SHARED",
    visibility: "PUBLIC",
    guests: [
      { username: "vishnuthangaraj", status: "ACCEPTED" },
      { username: "thilakeshwaran", status: "ACCEPTED" },
      { username: "rohit", status: "ACCEPTED" },
      { username: "meera", status: "ACCEPTED" },
    ],
  },
  {
    title: "Personal Focus: Code Review & Inbox Zero",
    description: "Clear starred email threads and review pending PRs.",
    creator: "vishnuthangaraj",
    calendarKind: "FOCUS",
    color: "#8e24aa",
    dayOffset: 2,
    startHourUtc: 14,
    startMinute: 0,
    durationMinutes: 60,
    location: "Desk / Quiet Time",
    eventType: "PERSONAL",
    visibility: "PRIVATE",
    guests: [],
  },
];

const VISHNU_TASKS: TaskSeedBlueprint[] = [
  {
    title: "Approve Q4 2026 Engineering Roadmap final PDF",
    details: "Review squad headcount and Sprint 48–49 deliverables before All-Hands.",
    dueDayOffset: 0,
    dueHourUtc: 12,
    priority: "HIGH",
    isCompleted: false,
  },
  {
    title: "Review Thilak's ADR-014 Mail Threading PR",
    details: "Check composite indexes and batch label update transaction boundaries.",
    dueDayOffset: 0,
    dueHourUtc: 15,
    priority: "HIGH",
    isCompleted: false,
  },
  {
    title: "Sign off November Cloud Infrastructure Invoice",
    details: "Confirm AWS, Neon, and Cloudinary spend with Suresh & Pooja.",
    dueDayOffset: 1,
    dueHourUtc: 10,
    priority: "MEDIUM",
    isCompleted: false,
  },
  {
    title: "Approve Pooja's Finance Drive folder editor request",
    details: "Pending DriveAccessRequest in Finance & Invoices.",
    dueDayOffset: 1,
    dueHourUtc: 11,
    priority: "MEDIUM",
    isCompleted: false,
  },
  {
    title: "Prepare All-Hands 2.0 Launch Demo Deck",
    details: "Include LiveKit SFU metrics and Mail/Chat/Drive walkthrough slides.",
    dueDayOffset: 3,
    dueHourUtc: 9,
    priority: "HIGH",
    isCompleted: false,
  },
  {
    title: "Confirm KPR Institute Campus Drive Interview Panel",
    details: "Coordinate travel & technical prompt rubrics with Thilak, Vignesh, and Ananya.",
    dueDayOffset: 4,
    dueHourUtc: 12,
    priority: "MEDIUM",
    isCompleted: false,
  },
  {
    title: "Review Acme Corp 60-seat Pilot Security Questionnaire",
    details: "Verify Section 4 encryption & Cloudinary signed delivery responses with Deepak.",
    dueDayOffset: -1,
    dueHourUtc: 13,
    priority: "HIGH",
    isCompleted: false,
  },
  {
    title: "Submit Q1 2027 Engineering Hiring Plan draft",
    details: "Finalize 2 Senior Backend + 1 Product Designer headcount budget.",
    dueDayOffset: 6,
    dueHourUtc: 14,
    priority: "MEDIUM",
    isCompleted: false,
  },
  {
    title: "Monitor Sunday PostgreSQL 17 patch failover window",
    details: "Join Infra bridge at 02:00 UTC with Deepak and Rahul.",
    dueDayOffset: 8,
    dueHourUtc: 2,
    priority: "HIGH",
    isCompleted: false,
  },
  {
    title: "Review Q4 RBAC & Admin Audit Logs with Kavitha",
    details: "Confirm co-admin role permissions across engineering channels.",
    dueDayOffset: 10,
    dueHourUtc: 11,
    priority: "LOW",
    isCompleted: false,
  },
  {
    title: "Book Coimbatore Offsite team dinner venue",
    details: "Coordinate headcount of 21 team members with Swetha & Ananya.",
    dueDayOffset: 12,
    dueHourUtc: 12,
    priority: "LOW",
    isCompleted: false,
  },
  {
    title: "Explore AI thread-summarizer hackathon prototype",
    details: "Evaluate promoting Thilak & Karthik's prototype to Q1 roadmap.",
    dueDayOffset: null,
    priority: "LOW",
    isCompleted: false,
  },
  {
    title: "Verify Design System 2.0 dark mode contrast tokens",
    details: "Check Mail & Chat surface colors on staging.",
    dueDayOffset: -2,
    dueHourUtc: 11,
    priority: "MEDIUM",
    isCompleted: true,
  },
  {
    title: "Approve Sprint 47 Retrospective action items",
    details: "CI pnpm cache optimization and automated seed validation.",
    dueDayOffset: -5,
    dueHourUtc: 14,
    priority: "MEDIUM",
    isCompleted: true,
  },
  {
    title: "Sign off Q4 Penetration Test remediation report",
    details: "Verified storage path sanitization fix with Deepak & Karthik.",
    dueDayOffset: -3,
    dueHourUtc: 10,
    priority: "HIGH",
    isCompleted: true,
  },
  {
    title: "Welcome new December onboarding cohort",
    details: "Hosted 10 AM kickoff session and shared onboarding checklist.",
    dueDayOffset: -6,
    dueHourUtc: 6,
    priority: "LOW",
    isCompleted: true,
  },
];

const THILAK_TASKS: TaskSeedBlueprint[] = [
  {
    title: "Present ADR-014 Mail Threading V2 in today's architecture sync",
    details: "Walk through label inheritance on replies and inline attachment modal preview.",
    dueDayOffset: 0,
    dueHourUtc: 11,
    priority: "HIGH",
    isCompleted: false,
  },
  {
    title: "Verify RC-48 staging smoke checks for Mail & Chat",
    details: "Test unread badge counts, @mentions, and Save-to-Drive flow before 6 PM freeze.",
    dueDayOffset: 0,
    dueHourUtc: 13,
    priority: "HIGH",
    isCompleted: false,
  },
  {
    title: "Reply to Customer Escalation #9182 follow-up draft",
    details: "Confirm mobile Safari fix verified on staging with Shreya and Meera.",
    dueDayOffset: 0,
    dueHourUtc: 16,
    priority: "MEDIUM",
    isCompleted: false,
  },
  {
    title: "Approve Shreya's Client Pilots Drive access request",
    details: "Grant editor permission on Client Pilots & Proposals folder.",
    dueDayOffset: 1,
    dueHourUtc: 9,
    priority: "MEDIUM",
    isCompleted: false,
  },
  {
    title: "Add pg_trgm GIN index migration for global Chat/Mail search",
    details: "Follow up on Harish's benchmark (260ms -> 14ms) for Sunday migration window.",
    dueDayOffset: 2,
    dueHourUtc: 11,
    priority: "HIGH",
    isCompleted: false,
  },
  {
    title: "Prepare 2 TypeScript debugging prompts for KPR Campus Drive",
    details: "Coordinate fullstack interview panel format with Vishnu and Aravind.",
    dueDayOffset: 3,
    dueHourUtc: 12,
    priority: "MEDIUM",
    isCompleted: false,
  },
  {
    title: "Submit Q4 Annual Performance Self-Assessment",
    details: "Include Mail/Chat v2 delivery, latency tuning, and mentoring highlights.",
    dueDayOffset: 5,
    dueHourUtc: 14,
    priority: "HIGH",
    isCompleted: false,
  },
  {
    title: "Update Production Incident Runbook for Redis Failover",
    details: "Document `enableReadyCheck` and Socket.IO presence recovery steps.",
    dueDayOffset: -1,
    dueHourUtc: 12,
    priority: "MEDIUM",
    isCompleted: false,
  },
  {
    title: "Rehearse Mail + Save-to-Drive live demo for All-Hands",
    details: "5-minute demo slot during Friday's All-Hands meeting.",
    dueDayOffset: 4,
    dueHourUtc: 11,
    priority: "MEDIUM",
    isCompleted: false,
  },
  {
    title: "Verify Coimbatore Hub desk allocation for visiting Chennai devs",
    details: "Pods B4 and B5 reserved with Swetha for next Thursday.",
    dueDayOffset: 6,
    dueHourUtc: 8,
    priority: "LOW",
    isCompleted: false,
  },
  {
    title: "Benchmark Drive chunked upload resume after network drop",
    details: "Verify `LocalStorageProvider` and `CloudinaryStorageProvider` parity.",
    dueDayOffset: null,
    priority: "LOW",
    isCompleted: false,
  },
  {
    title: "Organize AI thread-summarizer hackathon repo cleanup",
    details: "Prepare clean demo branch for Q1 roadmap review.",
    dueDayOffset: null,
    priority: "LOW",
    isCompleted: false,
  },
  {
    title: "Ship Inbox attachment lightbox PDF & image preview",
    details: "Verified iframe PDF preview and Escape-to-close across Chrome/Firefox.",
    dueDayOffset: -3,
    dueHourUtc: 12,
    priority: "HIGH",
    isCompleted: true,
  },
  {
    title: "Submit Chennai offsite travel reimbursement statement",
    details: "Uploaded GST receipts PDF to Finance & Invoices folder.",
    dueDayOffset: -4,
    dueHourUtc: 10,
    priority: "MEDIUM",
    isCompleted: true,
  },
  {
    title: "Fix Socket.IO read-receipt cursor out-of-order race",
    details: "Ensured `lastReadMessageId` never moves backwards.",
    dueDayOffset: -2,
    dueHourUtc: 15,
    priority: "HIGH",
    isCompleted: true,
  },
  {
    title: "Run architecture walkthrough for December onboarding batch",
    details: "Covered Prisma multi-file schema and Mail/Chat modules.",
    dueDayOffset: -6,
    dueHourUtc: 6,
    priority: "LOW",
    isCompleted: true,
  },
];

const MEMBER_TASK_TEMPLATES: TaskSeedBlueprint[] = [
  {
    title: "Complete Sprint 48 module verification & PR review",
    details: "Ensure unit and integration tests pass before RC-48 freeze.",
    dueDayOffset: 0,
    dueHourUtc: 12,
    priority: "HIGH",
    isCompleted: false,
  },
  {
    title: "Update squad status doc in Shared Drive",
    details: "Add latest benchmarks and blocker notes.",
    dueDayOffset: 1,
    dueHourUtc: 11,
    priority: "MEDIUM",
    isCompleted: false,
  },
  {
    title: "Submit Q4 peer review nominations",
    details: "Select up to 4 cross-functional reviewers before Friday EOD.",
    dueDayOffset: 3,
    dueHourUtc: 13,
    priority: "MEDIUM",
    isCompleted: false,
  },
  {
    title: "Prepare All-Hands demo talking points",
    details: "Share highlights in #general before Friday 4 PM.",
    dueDayOffset: 5,
    dueHourUtc: 9,
    priority: "LOW",
    isCompleted: false,
  },
  {
    title: "Review 2026 Hybrid Work Policy updates",
    details: "Confirm Coimbatore/Chennai workspace preferences with HR.",
    dueDayOffset: -2,
    dueHourUtc: 10,
    priority: "LOW",
    isCompleted: true,
  },
  {
    title: "Verify Sprint 47 retrospective action items",
    details: "Closed assigned Linear issues.",
    dueDayOffset: -5,
    dueHourUtc: 12,
    priority: "MEDIUM",
    isCompleted: true,
  },
];

export const seedAllCalendars = async () => {
  console.log("Seeding global Public Holidays calendar and recurring events...");
  const publicCal = await seedPublicHolidaysCalendar();

  const users = await prisma.user.findMany({
    select: {
      id: true,
      fullName: true,
      username: true,
      email: true,
      role: true,
      dob: true,
    },
  });

  if (users.length === 0) {
    console.log("No users found for calendar seeding.");
    return;
  }

  console.log(`Provisioning personal calendars for ${users.length} users...`);
  const userCalMap = new Map<
    string,
    {
      primaryCalId: bigint;
      birthdaysCalId: bigint;
      tasksCalId: bigint;
      releasesCalId?: bigint;
      focusCalId?: bigint;
    }
  >();

  // Clean previous non-holiday events, tasks, shares, custom secondary calendars, and seeded meetings
  await prisma.calendarEvent.deleteMany({
    where: { calendarId: { not: publicCal.id } },
  });
  await prisma.calendarTask.deleteMany();
  await prisma.calendarShare.deleteMany();
  await prisma.userCalendar.deleteMany({
    where: { isPublic: false, isPrimary: false, isSystem: false },
  });
  await prisma.meeting.deleteMany({
    where: { roomName: { startsWith: "orvexa-seed-meet-" } },
  });

  const vishnu =
    users.find(
      (u) =>
        u.username.toLowerCase() === "vishnuthangaraj" ||
        u.email.toLowerCase().includes("vishnuthangaraj"),
    ) ||
    users.find((u) => u.role === "ADMIN") ||
    users[0]!;
  const thilak =
    users.find((u) => u.username.toLowerCase() === "thilakeshwaran") ||
    users.find((u) => u.id !== vishnu.id) ||
    vishnu;

  const userByUsername = new Map<string, (typeof users)[number]>();
  for (const u of users) {
    userByUsername.set(u.username.toLowerCase(), u);
    const { primaryCal, birthdaysCal, tasksCal } = await seedCalendarForUser(
      u.id,
      u.fullName,
    );

    let releasesCalId: bigint | undefined;
    let focusCalId: bigint | undefined;

    if (u.id === vishnu.id || u.id === thilak.id) {
      const releasesCal = await prisma.userCalendar.create({
        data: {
          userId: u.id,
          name: "Engineering Releases",
          color: "#d93025",
          isVisible: true,
          isPrimary: false,
          isSystem: false,
        },
        select: { id: true },
      });
      const focusCal = await prisma.userCalendar.create({
        data: {
          userId: u.id,
          name: "Personal & Focus",
          color: "#8e24aa",
          isVisible: true,
          isPrimary: false,
          isSystem: false,
        },
        select: { id: true },
      });
      releasesCalId = releasesCal.id;
      focusCalId = focusCal.id;
    }

    userCalMap.set(u.id.toString(), {
      primaryCalId: primaryCal.id,
      birthdaysCalId: birthdaysCal.id,
      tasksCalId: tasksCal.id,
      releasesCalId,
      focusCalId,
    });
  }

  const resolveUser = (uname: string) =>
    userByUsername.get(uname.toLowerCase()) ?? users[0]!;

  // Look up active DriveFiles so calendar event attachments link directly to seeded Drive files
  const driveFiles = await prisma.driveFile.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true, ownerId: true, assetId: true },
  });
  const driveFileByName = new Map<string, (typeof driveFiles)[number]>();
  for (const df of driveFiles) {
    if (!driveFileByName.has(df.name)) {
      driveFileByName.set(df.name, df);
    }
  }

  // 1. Seed Birthdays into vishnu's and thilak's BIRTHDAYS calendars
  const birthdayEventsData: Array<{
    title: string;
    description: string;
    createdBy: bigint;
    calendarId: bigint;
    color: string;
    startTime: Date;
    endTime: Date;
    isAllDay: boolean;
    timezone: string;
    eventType: "PERSONAL";
    visibility: "PRIVATE";
    recurrenceRule: string;
  }> = [];

  for (const calOwner of [vishnu, thilak]) {
    const bCalId = userCalMap.get(calOwner.id.toString())!.birthdaysCalId;
    for (const member of users) {
      if (!member.dob) continue;
      const d = new Date(member.dob);
      const startTime = new Date(
        Date.UTC(2026, d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0),
      );
      const endTime = new Date(
        Date.UTC(2026, d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 0),
      );
      birthdayEventsData.push({
        title: `🎂 ${member.fullName}'s Birthday`,
        description: `Company birthday reminder for ${member.fullName} (@${member.username})`,
        createdBy: calOwner.id,
        calendarId: bCalId,
        color: "#0b8043",
        startTime,
        endTime,
        isAllDay: true,
        timezone: "Asia/Kolkata",
        eventType: "PERSONAL",
        visibility: "PRIVATE",
        recurrenceRule: "RRULE:FREQ=YEARLY",
      });
    }
  }
  if (birthdayEventsData.length > 0) {
    await prisma.calendarEvent.createMany({ data: birthdayEventsData });
  }

  // 2. Seed rich Calendar Events, Participants, Reminders, Meetings, and Drive Attachments
  const now = new Date();

  for (const evBp of EVENT_BLUEPRINTS) {
    const creator = resolveUser(evBp.creator);
    const creatorCals = userCalMap.get(creator.id.toString())!;
    const calendarId =
      evBp.calendarKind === "RELEASES" && creatorCals.releasesCalId
        ? creatorCals.releasesCalId
        : evBp.calendarKind === "FOCUS" && creatorCals.focusCalId
          ? creatorCals.focusCalId
          : creatorCals.primaryCalId;

    const startTime = evBp.isAllDay
      ? makeRelativeDate(now, evBp.dayOffset, 0, 0)
      : makeRelativeDate(
          now,
          evBp.dayOffset,
          evBp.startHourUtc,
          evBp.startMinute ?? 0,
        );
    const endTime = evBp.isAllDay
      ? new Date(startTime.getTime() + (evBp.durationMinutes >= 1440 ? evBp.durationMinutes : 1439) * 60_000)
      : new Date(startTime.getTime() + evBp.durationMinutes * 60_000);

    let meetingId: bigint | null = null;
    if (evBp.meeting) {
      const m = await prisma.meeting.create({
        data: {
          title: evBp.title,
          description: evBp.description,
          hostId: creator.id,
          roomName: evBp.meeting.roomName,
          meetingCode: evBp.meeting.meetingCode,
          scheduledStart: startTime,
          scheduledEnd: endTime,
          startedAt: evBp.meeting.status === "ENDED" ? startTime : null,
          endedAt: evBp.meeting.status === "ENDED" ? endTime : null,
          status: evBp.meeting.status,
          requireApproval: false,
        },
        select: { id: true },
      });
      meetingId = m.id;
    }

    const event = await prisma.calendarEvent.create({
      data: {
        title: evBp.title,
        description: evBp.description,
        createdBy: creator.id,
        calendarId,
        color: evBp.color,
        startTime,
        endTime,
        isAllDay: Boolean(evBp.isAllDay),
        timezone: "Asia/Kolkata",
        location: evBp.location,
        eventType: evBp.eventType,
        visibility: evBp.visibility,
        recurrenceRule: evBp.recurrenceRule ?? null,
        meetingId,
      },
      select: { id: true },
    });

    // Participants (creator ACCEPTED + guests)
    const participantMap = new Map<
      bigint,
      "ACCEPTED" | "TENTATIVE" | "PENDING" | "DECLINED"
    >();
    participantMap.set(creator.id, "ACCEPTED");
    for (const g of evBp.guests) {
      const guestUser = resolveUser(g.username);
      if (guestUser.id !== creator.id) {
        participantMap.set(guestUser.id, g.status);
      }
    }

    await prisma.calendarParticipant.createMany({
      data: Array.from(participantMap.entries()).map(([userId, responseStatus]) => ({
        eventId: event.id,
        userId,
        responseStatus,
      })),
      skipDuplicates: true,
    });

    // Reminders
    if (evBp.reminderMinutes && evBp.reminderMinutes.length > 0) {
      const isPast = endTime.getTime() < now.getTime();
      const reminderRows: Array<{
        eventId: bigint;
        userId: bigint;
        minutesBefore: number;
        remindAt: Date;
        isSent: boolean;
        sentAt: Date | null;
      }> = [];

      for (const mins of evBp.reminderMinutes) {
        const remindAt = new Date(startTime.getTime() - mins * 60_000);
        for (const uid of [creator.id, vishnu.id, thilak.id]) {
          if (!participantMap.has(uid)) continue;
          reminderRows.push({
            eventId: event.id,
            userId: uid,
            minutesBefore: mins,
            remindAt,
            isSent: isPast,
            sentAt: isPast ? remindAt : null,
          });
        }
      }
      if (reminderRows.length > 0) {
        await prisma.calendarReminder.createMany({ data: reminderRows });
      }
    }

    // Event attachment linked to DriveFile
    if (evBp.attachDriveFileName) {
      const df = driveFileByName.get(evBp.attachDriveFileName);
      if (df) {
        await prisma.calendarEventAttachment.create({
          data: {
            eventId: event.id,
            driveFileId: df.id,
            assetId: df.assetId,
          },
        });
      }
    }
  }

  // 3. Seed Calendar Shares (Vishnu <-> Thilak + key leads)
  const sharePairs: Array<{
    owner: string;
    target: string;
    permission: "VIEWER" | "EDITOR";
  }> = [
    { owner: "vishnuthangaraj", target: "thilakeshwaran", permission: "EDITOR" },
    { owner: "thilakeshwaran", target: "vishnuthangaraj", permission: "EDITOR" },
    { owner: "vishnuthangaraj", target: "vignesh", permission: "VIEWER" },
    { owner: "vishnuthangaraj", target: "ananya", permission: "EDITOR" },
    { owner: "thilakeshwaran", target: "priya", permission: "VIEWER" },
    { owner: "thilakeshwaran", target: "aravind", permission: "VIEWER" },
  ];

  const shareRows = sharePairs
    .map((s) => {
      const ownerUser = resolveUser(s.owner);
      const targetUser = resolveUser(s.target);
      if (ownerUser.id === targetUser.id) return null;
      return {
        ownerId: ownerUser.id,
        sharedWithUserId: targetUser.id,
        permission: s.permission,
      };
    })
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  if (shareRows.length > 0) {
    await prisma.calendarShare.createMany({
      data: shareRows,
      skipDuplicates: true,
    });
  }

  // 4. Seed Tasks (CalendarTask) for Vishnu, Thilak, and all other 19 employees
  const taskRows: Array<{
    userId: bigint;
    title: string;
    details: string;
    dueDate: Date | null;
    priority: string;
    isCompleted: boolean;
    completedAt: Date | null;
  }> = [];

  const pushTasks = (userId: bigint, list: TaskSeedBlueprint[]) => {
    for (const t of list) {
      const dueDate =
        t.dueDayOffset !== null
          ? makeRelativeDate(now, t.dueDayOffset, t.dueHourUtc ?? 12, 0)
          : null;
      taskRows.push({
        userId,
        title: t.title,
        details: t.details,
        dueDate,
        priority: t.priority,
        isCompleted: t.isCompleted,
        completedAt: t.isCompleted
          ? makeRelativeDate(now, t.dueDayOffset ?? -1, 16, 0)
          : null,
      });
    }
  };

  pushTasks(vishnu.id, VISHNU_TASKS);
  pushTasks(thilak.id, THILAK_TASKS);

  for (const member of users) {
    if (member.id === vishnu.id || member.id === thilak.id) continue;
    pushTasks(member.id, MEMBER_TASK_TEMPLATES);
  }

  await prisma.calendarTask.createMany({ data: taskRows });

  console.log(
    `Calendar seeding completed: ${EVENT_BLUEPRINTS.length} events (+ ${birthdayEventsData.length} birthday entries), ${shareRows.length} calendar shares, and ${taskRows.length} tasks.`,
  );
};
