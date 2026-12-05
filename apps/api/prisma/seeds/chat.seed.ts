import prisma from "../../src/config/prisma.js";
import {
  ensureSeedFileAssets,
  findKeySeedUsers,
  type SeedAssetRecord,
  type SeedUser,
} from "./assets.seed.js";

type SpaceRole = "OWNER" | "ADMIN" | "MEMBER";

interface SpaceMessageBlueprint {
  sender: string;
  content: string;
  offsetMinutesFromStart: number;
  messageType?: "TEXT" | "IMAGE" | "FILE" | "SYSTEM";
  attachmentKeys?: string[];
  reactions?: Array<{ user: string; emoji: string }>;
  replyToIndex?: number;
  mentions?: string[];
  mentionAll?: boolean;
  isEdited?: boolean;
  isPinned?: boolean;
  isDeleted?: boolean;
}

interface SpaceBlueprint {
  name: string;
  description: string;
  type: "GROUP" | "CHANNEL";
  visibility: "PUBLIC" | "PRIVATE";
  imageKey?: string;
  hoursAgoStart: number;
  owner: string;
  admins: string[];
  members: string[];
  pinnedFor?: string[];
  mutedFor?: string[];
  archivedFor?: string[];
  unreadFor?: string[];
  messages: SpaceMessageBlueprint[];
}

interface DirectMessageBlueprint {
  sender: "A" | "B";
  content: string;
  offsetMinutesFromStart: number;
  attachmentKey?: string;
  reactions?: Array<{ by: "A" | "B"; emoji: string }>;
  replyToIndex?: number;
  isEdited?: boolean;
  isPinned?: boolean;
}

const SPACE_BLUEPRINTS: SpaceBlueprint[] = [
  {
    name: "#general",
    description:
      "Company-wide announcements, milestones, all-hands updates, and celebrations.",
    type: "CHANNEL",
    visibility: "PUBLIC",
    imageKey: "img-team-offsite",
    hoursAgoStart: 120,
    owner: "vishnuthangaraj",
    admins: ["thilakeshwaran", "ananya"],
    members: [
      "vignesh",
      "aravind",
      "priya",
      "karthik",
      "rahul",
      "sneha",
      "deepak",
      "divya",
      "manoj",
      "pooja",
      "suresh",
      "kavitha",
      "rohit",
      "shreya",
      "arun",
      "meera",
      "harish",
      "swetha",
    ],
    pinnedFor: ["vishnuthangaraj", "thilakeshwaran"],
    unreadFor: ["thilakeshwaran"],
    messages: [
      {
        sender: "vishnuthangaraj",
        content:
          "@all Welcome to Orvexa 2.0! Huge thank you to every team for shipping the unified Mail, Chat, Drive, Calendar, and Meet workspace ahead of schedule.",
        offsetMinutesFromStart: 0,
        mentionAll: true,
        isPinned: true,
        attachmentKeys: ["img-product-banner"],
        reactions: [
          { user: "thilakeshwaran", emoji: "🚀" },
          { user: "vignesh", emoji: "🎉" },
          { user: "priya", emoji: "❤️" },
          { user: "ananya", emoji: "🔥" },
          { user: "karthik", emoji: "👏" },
        ],
      },
      {
        sender: "ananya",
        content:
          "Sharing the updated 2026 Hybrid Work Policy & Onboarding Handbook PDF for everyone. Feel free to ping HR if you need anything!",
        offsetMinutesFromStart: 45,
        attachmentKeys: ["pdf-hr-hybrid-policy"],
        reactions: [
          { user: "vishnuthangaraj", emoji: "👍" },
          { user: "swetha", emoji: "✅" },
        ],
      },
      {
        sender: "thilakeshwaran",
        content:
          "Quick highlight: Mail thread-scoped labels and inline PDF/image modal previews are live across staging and production.",
        offsetMinutesFromStart: 90,
        replyToIndex: 0,
        reactions: [
          { user: "priya", emoji: "✨" },
          { user: "meera", emoji: "🚀" },
        ],
      },
      {
        sender: "aravind",
        content:
          "Reminder: All-Hands Demo starts Friday at 4:00 PM IST. @thilakeshwaran will showcase Mail + Save-to-Drive and @vignesh will walk through LiveKit SFU metrics.",
        offsetMinutesFromStart: 3600,
        mentions: ["thilakeshwaran", "vignesh"],
        reactions: [
          { user: "thilakeshwaran", emoji: "🙌" },
          { user: "vishnuthangaraj", emoji: "👍" },
        ],
      },
    ],
  },
  {
    name: "#engineering",
    description:
      "Architecture discussions, PR reviews, ADR proposals, and technical deep-dives.",
    type: "CHANNEL",
    visibility: "PUBLIC",
    imageKey: "img-architecture-preview",
    hoursAgoStart: 72,
    owner: "vishnuthangaraj",
    admins: ["thilakeshwaran", "vignesh"],
    members: [
      "aravind",
      "priya",
      "karthik",
      "rahul",
      "sneha",
      "deepak",
      "divya",
      "rohit",
      "arun",
      "meera",
      "harish",
    ],
    pinnedFor: ["vishnuthangaraj", "thilakeshwaran"],
    unreadFor: ["vishnuthangaraj"],
    messages: [
      {
        sender: "thilakeshwaran",
        content:
          "Published ADR-014 for Mail Threading & Draft Syncing V2. Attached the PDF spec and the cluster architecture diagram for review.",
        offsetMinutesFromStart: 0,
        isPinned: true,
        attachmentKeys: ["pdf-mail-v2-adr", "img-architecture-preview"],
        reactions: [
          { user: "vishnuthangaraj", emoji: "🔥" },
          { user: "karthik", emoji: "👍" },
          { user: "vignesh", emoji: "✅" },
        ],
      },
      {
        sender: "harish",
        content:
          "Composite index migration on `mail_messages(sender_id, sent_at)` and `chat_messages(conversation_id, created_at)` cut query p95 by 80%.",
        offsetMinutesFromStart: 60,
        isEdited: true,
        reactions: [{ user: "thilakeshwaran", emoji: "⚡" }],
      },
      {
        sender: "rohit",
        content: "Accidentally pasted staging credentials snippet here — deleting!",
        offsetMinutesFromStart: 95,
        isDeleted: true,
      },
      {
        sender: "karthik",
        content:
          "Tested Drive `saveAssetToDrive` with both Mail attachments and Chat uploads — zero duplicate blobs created.",
        offsetMinutesFromStart: 130,
        replyToIndex: 0,
      },
      {
        sender: "deepak",
        content:
          "@vishnuthangaraj @thilakeshwaran Redis failover patch is live — latency stayed under 12ms during replica promotion. Snapshot attached.",
        offsetMinutesFromStart: 4200,
        mentions: ["vishnuthangaraj", "thilakeshwaran"],
        attachmentKeys: ["img-redis-metrics"],
        reactions: [
          { user: "thilakeshwaran", emoji: "🚀" },
          { user: "arun", emoji: "👏" },
        ],
      },
    ],
  },
  {
    name: "Orvexa Core Product Squad",
    description:
      "Cross-functional product, engineering, and design coordination for Sprint 48.",
    type: "GROUP",
    visibility: "PRIVATE",
    imageKey: "img-sprint-demo",
    hoursAgoStart: 48,
    owner: "vishnuthangaraj",
    admins: ["thilakeshwaran", "vignesh"],
    members: ["priya", "aravind", "karthik", "ananya", "sneha", "divya", "rohit"],
    pinnedFor: ["vishnuthangaraj", "thilakeshwaran"],
    unreadFor: ["thilakeshwaran", "vishnuthangaraj"],
    messages: [
      {
        sender: "vishnuthangaraj",
        content:
          "Morning squad! Here is our Sprint 48 & Q4 Roadmap reference PDF. Let's track Mail, Chat, and Meet polish items in this group.",
        offsetMinutesFromStart: 0,
        isPinned: true,
        attachmentKeys: ["pdf-q4-roadmap"],
        reactions: [
          { user: "thilakeshwaran", emoji: "👍" },
          { user: "priya", emoji: "🚀" },
        ],
      },
      {
        sender: "priya",
        content:
          "Shared the latest Sprint 48 UI capture from Figma — hover elevation and badge contrast look super clean now.",
        offsetMinutesFromStart: 50,
        attachmentKeys: ["img-sprint-demo"],
        reactions: [
          { user: "sneha", emoji: "😍" },
          { user: "vishnuthangaraj", emoji: "✨" },
        ],
      },
      {
        sender: "thilakeshwaran",
        content:
          "Nice! Synced the unread counter logic between `ChatNavigationSidebar` and `chat.repository.ts` so both match down to the exact message ID.",
        offsetMinutesFromStart: 120,
        replyToIndex: 1,
      },
      {
        sender: "vignesh",
        content:
          "@vishnuthangaraj @thilakeshwaran Can we get a quick thumbs-up on the Sprint 48 release notes PDF before 5 PM?",
        offsetMinutesFromStart: 2790,
        mentions: ["vishnuthangaraj", "thilakeshwaran"],
        attachmentKeys: ["pdf-sprint48-notes"],
        reactions: [{ user: "aravind", emoji: "👀" }],
      },
    ],
  },
  {
    name: "Backend & Infrastructure",
    description:
      "PostgreSQL, Redis, Cloudinary/Local storage, LiveKit SFU, and production SRE.",
    type: "GROUP",
    visibility: "PRIVATE",
    hoursAgoStart: 96,
    owner: "deepak",
    admins: ["vishnuthangaraj", "thilakeshwaran"],
    members: ["rahul", "arun", "harish", "karthik", "rohit"],
    messages: [
      {
        sender: "deepak",
        content:
          "Deepak Kumar configured automated Sunday 02:00 UTC maintenance notifications.",
        offsetMinutesFromStart: 0,
        messageType: "SYSTEM",
      },
      {
        sender: "rahul",
        content:
          "November SLA uptime closed at 99.98% across all regions. Full report PDF attached for archival.",
        offsetMinutesFromStart: 35,
        isPinned: true,
        attachmentKeys: ["pdf-sla-uptime"],
        reactions: [
          { user: "vishnuthangaraj", emoji: "🎉" },
          { user: "thilakeshwaran", emoji: "💪" },
        ],
      },
      {
        sender: "arun",
        content:
          "Adjusted `ioredis` retry strategy and verified zero dropped Socket.IO presence heartbeats under load.",
        offsetMinutesFromStart: 85,
        replyToIndex: 1,
      },
      {
        sender: "thilakeshwaran",
        content:
          "Confirmed on staging — Mail attachment cleanup worker respects cross-module `DriveFile` and `ChatAttachment` references.",
        offsetMinutesFromStart: 140,
        reactions: [{ user: "deepak", emoji: "✅" }],
      },
    ],
  },
  {
    name: "Frontend & Design System",
    description:
      "Orvexa M3 components, Tailwind tokens, Figma handoffs, and responsive UX.",
    type: "GROUP",
    visibility: "PRIVATE",
    hoursAgoStart: 84,
    owner: "priya",
    admins: ["sneha"],
    members: [
      "thilakeshwaran",
      "vishnuthangaraj",
      "ananya",
      "divya",
      "pooja",
      "shreya",
      "swetha",
    ],
    messages: [
      {
        sender: "priya",
        content:
          "Design System 2.0 tokens PDF and the new Inbox Header Mockup are uploaded! Let's review dark mode surface contrast.",
        offsetMinutesFromStart: 0,
        isPinned: true,
        attachmentKeys: ["pdf-design-specs", "img-design-mockup"],
        reactions: [
          { user: "thilakeshwaran", emoji: "🎨" },
          { user: "divya", emoji: "❤️" },
        ],
      },
      {
        sender: "sneha",
        content:
          "Verified `#c2e7ff` active pill tokens and `#d93025` PDF badge contrast across both themes.",
        offsetMinutesFromStart: 45,
      },
      {
        sender: "thilakeshwaran",
        content:
          "Updated `MailAttachmentList` and `MessageBubble` to use the exact token spacing. Looks super crisp!",
        offsetMinutesFromStart: 110,
        replyToIndex: 0,
        reactions: [{ user: "priya", emoji: "🙏" }],
      },
      {
        sender: "vishnuthangaraj",
        content:
          "Tested both light and dark modes on Chrome and Safari — shipping these tokens in Sprint 48!",
        offsetMinutesFromStart: 155,
        reactions: [{ user: "sneha", emoji: "🚀" }],
      },
    ],
  },
  {
    name: "#release-ops",
    description:
      "Deployments, release candidates, QA sign-offs, and rollback coordination.",
    type: "CHANNEL",
    visibility: "PUBLIC",
    hoursAgoStart: 36,
    owner: "vignesh",
    admins: ["thilakeshwaran", "vishnuthangaraj"],
    members: [
      "deepak",
      "rahul",
      "kavitha",
      "meera",
      "suresh",
      "aravind",
      "manoj",
      "rohit",
    ],
    mutedFor: ["vishnuthangaraj"],
    messages: [
      {
        sender: "vignesh",
        content:
          "@all Code freeze for Release Candidate 48 begins at 6:00 PM IST. Please tag blocker PRs with `rc-48`.",
        offsetMinutesFromStart: 0,
        mentionAll: true,
        isPinned: true,
        reactions: [{ user: "meera", emoji: "🫡" }],
      },
      {
        sender: "meera",
        content:
          "Regression suite green (88.4% coverage)! Screenshot attached.",
        offsetMinutesFromStart: 75,
        attachmentKeys: ["img-qa-screenshot"],
        reactions: [
          { user: "vishnuthangaraj", emoji: "✅" },
          { user: "thilakeshwaran", emoji: "🔥" },
        ],
      },
      {
        sender: "thilakeshwaran",
        content:
          "Release v2.4.8 promoted to production cleanly. Attached the final release notes PDF.",
        offsetMinutesFromStart: 145,
        attachmentKeys: ["pdf-sprint48-notes"],
        reactions: [{ user: "vignesh", emoji: "🚀" }],
      },
    ],
  },
  {
    name: "Security & Compliance",
    description:
      "Penetration tests, RBAC audits, NDAs, and SOC2 readiness tracking.",
    type: "GROUP",
    visibility: "PRIVATE",
    hoursAgoStart: 140,
    owner: "deepak",
    admins: ["vishnuthangaraj", "thilakeshwaran"],
    members: ["karthik", "kavitha", "suresh", "harish"],
    messages: [
      {
        sender: "deepak",
        content:
          "Sharing the Q4 Penetration Test Summary PDF — zero critical issues! Three medium hardening items are tracked in Linear.",
        offsetMinutesFromStart: 0,
        isPinned: true,
        attachmentKeys: ["pdf-security-audit"],
        reactions: [{ user: "vishnuthangaraj", emoji: "🛡️" }],
      },
      {
        sender: "kavitha",
        content:
          "Also uploaded the 2026 Vendor NDA template PDF for contractor onboarding.",
        offsetMinutesFromStart: 60,
        attachmentKeys: ["pdf-nda-renewal"],
      },
      {
        sender: "vishnuthangaraj",
        content:
          "@thilakeshwaran @karthik Great work closing the storage path sanitization and rate-limiter checks so quickly.",
        offsetMinutesFromStart: 130,
        mentions: ["thilakeshwaran", "karthik"],
        reactions: [{ user: "thilakeshwaran", emoji: "🙏" }],
      },
    ],
  },
  {
    name: "#random-watercooler",
    description:
      "Off-topic chat, team photos, hackathon memories, coffee runs, and weekend plans.",
    type: "CHANNEL",
    visibility: "PUBLIC",
    imageKey: "img-hackathon-lunch",
    hoursAgoStart: 60,
    owner: "aravind",
    admins: ["sneha"],
    members: [
      "vishnuthangaraj",
      "thilakeshwaran",
      "vignesh",
      "priya",
      "karthik",
      "ananya",
      "rahul",
      "deepak",
      "divya",
      "manoj",
      "pooja",
      "suresh",
      "kavitha",
      "rohit",
      "shreya",
      "meera",
      "swetha",
    ],
    messages: [
      {
        sender: "aravind",
        content:
          "Throwback to the Chennai Hackathon lunch table! Still thinking about that biryani.",
        offsetMinutesFromStart: 0,
        attachmentKeys: ["img-hackathon-lunch"],
        reactions: [
          { user: "vishnuthangaraj", emoji: "😋" },
          { user: "thilakeshwaran", emoji: "🔥" },
          { user: "sneha", emoji: "❤️" },
        ],
      },
      {
        sender: "divya",
        content:
          "Orvexa 2.0 swag kits just arrived at the Coimbatore hub — preview attached!",
        offsetMinutesFromStart: 90,
        attachmentKeys: ["img-sneaker-swag"],
        reactions: [
          { user: "thilakeshwaran", emoji: "🎁" },
          { user: "priya", emoji: "🙌" },
        ],
      },
      {
        sender: "thilakeshwaran",
        content:
          "Who's joining filter coffee at 4:30 PM near the terrace? ☕",
        offsetMinutesFromStart: 150,
        reactions: [
          { user: "manoj", emoji: "🙋" },
          { user: "vignesh", emoji: "☕" },
          { user: "vishnuthangaraj", emoji: "👍" },
        ],
      },
    ],
  },
  {
    name: "HR, Onboarding & Culture",
    description:
      "Hiring panels, campus drives, employee onboarding, and workplace operations.",
    type: "GROUP",
    visibility: "PRIVATE",
    hoursAgoStart: 110,
    owner: "ananya",
    admins: ["kavitha", "vishnuthangaraj"],
    members: ["thilakeshwaran", "pooja", "meera", "swetha", "sneha"],
    messages: [
      {
        sender: "ananya",
        content:
          "December onboarding checklist PDF is ready! Please confirm staging accounts for our 4 new hires.",
        offsetMinutesFromStart: 0,
        isPinned: true,
        attachmentKeys: ["pdf-offer-confirmation"],
      },
      {
        sender: "swetha",
        content:
          "Coimbatore hub desks B1–B6 are set up with dual monitors. Photo attached!",
        offsetMinutesFromStart: 55,
        attachmentKeys: ["img-office-workspace"],
        reactions: [{ user: "thilakeshwaran", emoji: "👏" }],
      },
      {
        sender: "vishnuthangaraj",
        content:
          "Thanks team! @thilakeshwaran and I will handle the KPR campus drive technical interviews next week.",
        offsetMinutesFromStart: 115,
        mentions: ["thilakeshwaran"],
      },
    ],
  },
  {
    name: "Customer Escalations & Support",
    description:
      "Enterprise customer tickets, bug triage, and SLA follow-ups.",
    type: "GROUP",
    visibility: "PRIVATE",
    hoursAgoStart: 20,
    owner: "shreya",
    admins: ["thilakeshwaran", "vishnuthangaraj"],
    members: ["vignesh", "suresh", "rohit", "meera", "manoj"],
    unreadFor: ["thilakeshwaran"],
    messages: [
      {
        sender: "shreya",
        content:
          "Ticket #9182: Customer reported horizontal overflow on mobile Safari attachment cards. Screenshot attached.",
        offsetMinutesFromStart: 0,
        attachmentKeys: ["img-mobile-bug"],
      },
      {
        sender: "rohit",
        content:
          "Fixed the `min-w-0` container wrapper and pushed to staging.",
        offsetMinutesFromStart: 30,
        replyToIndex: 0,
      },
      {
        sender: "meera",
        content:
          "@thilakeshwaran @vishnuthangaraj Verified on iOS Safari & Android Chrome — customer confirmed fix looks great! QA pass screenshot attached.",
        offsetMinutesFromStart: 95,
        mentions: ["thilakeshwaran", "vishnuthangaraj"],
        attachmentKeys: ["img-qa-screenshot"],
        reactions: [{ user: "shreya", emoji: "🎉" }],
      },
    ],
  },
  {
    name: "Finance & Procurement",
    description:
      "Cloud infrastructure invoices, reimbursements, vendor payouts, and budgets.",
    type: "GROUP",
    visibility: "PRIVATE",
    hoursAgoStart: 160,
    owner: "suresh",
    admins: ["vishnuthangaraj"],
    members: ["pooja", "kavitha", "arun", "thilakeshwaran"],
    messages: [
      {
        sender: "suresh",
        content:
          "November cloud infrastructure invoice PDF uploaded — 9% under quarterly forecast.",
        offsetMinutesFromStart: 0,
        isPinned: true,
        attachmentKeys: ["pdf-finance-invoice"],
      },
      {
        sender: "thilakeshwaran",
        content:
          "Uploaded my Chennai offsite & hardware reimbursement PDF for this cycle.",
        offsetMinutesFromStart: 45,
        attachmentKeys: ["pdf-expense-reimbursement"],
      },
      {
        sender: "pooja",
        content: "Verified and queued for Friday disbursement!",
        offsetMinutesFromStart: 95,
        reactions: [{ user: "thilakeshwaran", emoji: "🙏" }],
      },
    ],
  },
  {
    name: "#ai-and-automation",
    description:
      "Multi-agent tooling, LiveKit audio experiments, and internal productivity bots.",
    type: "CHANNEL",
    visibility: "PUBLIC",
    imageKey: "img-brand-badge",
    hoursAgoStart: 180,
    owner: "aravind",
    admins: ["thilakeshwaran"],
    members: [
      "vishnuthangaraj",
      "vignesh",
      "karthik",
      "priya",
      "deepak",
      "rahul",
      "harish",
      "sneha",
      "divya",
      "arun",
    ],
    messages: [
      {
        sender: "aravind",
        content:
          "Sharing the LiveKit SFU + real-time audio transcription benchmark PDF from our Lunch & Learn.",
        offsetMinutesFromStart: 0,
        attachmentKeys: ["pdf-livekit-telemetry"],
        reactions: [{ user: "thilakeshwaran", emoji: "🧠" }],
      },
      {
        sender: "thilakeshwaran",
        content:
          "Loved the session! Also dropping our Engineering Summit team photo here.",
        offsetMinutesFromStart: 50,
        attachmentKeys: ["img-brand-badge"],
        reactions: [{ user: "vishnuthangaraj", emoji: "🔥" }],
      },
    ],
  },
  {
    name: "#open-source-guild",
    description:
      "Public community channel for sharing Orvexa OSS packages, blogs, and talks.",
    type: "CHANNEL",
    visibility: "PUBLIC",
    hoursAgoStart: 200,
    owner: "aravind",
    admins: ["karthik"],
    // Intentionally excludes vishnuthangaraj and thilakeshwaran so "Browse public spaces" shows a discoverable space to join!
    members: ["vignesh", "priya", "divya", "rohit"],
    messages: [
      {
        sender: "aravind",
        content:
          "Welcome to #open-source-guild! Drop blog drafts and conference CFP ideas here.",
        offsetMinutesFromStart: 0,
      },
      {
        sender: "karthik",
        content:
          "Drafting an engineering post on our dual Local/Cloudinary storage adapter pattern.",
        offsetMinutesFromStart: 40,
      },
    ],
  },
  {
    name: "Q3 Migration War Room (Archived)",
    description:
      "Completed Q3 schema migration from legacy mail tables to unified FileAsset storage.",
    type: "GROUP",
    visibility: "PRIVATE",
    hoursAgoStart: 420,
    owner: "vishnuthangaraj",
    admins: ["thilakeshwaran", "deepak"],
    members: ["vignesh", "karthik", "harish", "rahul"],
    archivedFor: ["vishnuthangaraj", "thilakeshwaran"],
    messages: [
      {
        sender: "deepak",
        content:
          "Zero-downtime migration completed cleanly across all shards. Archiving this war room!",
        offsetMinutesFromStart: 0,
        reactions: [
          { user: "vishnuthangaraj", emoji: "🎉" },
          { user: "thilakeshwaran", emoji: "✅" },
        ],
      },
    ],
  },
];

// Tailored, realistic 1-on-1 DM topics for colleagues (cycled/matched by username)
const DM_SCRIPTS_BY_PEER: Record<
  string,
  {
    withVishnu: DirectMessageBlueprint[];
    withThilak: DirectMessageBlueprint[];
  }
> = {
  thilakeshwaran: {
    withVishnu: [
      {
        sender: "A",
        content:
          "Hey Thilak! Just reviewed your ADR-014 PR for Mail threading and label inheritance — really clean implementation.",
        offsetMinutesFromStart: 0,
        reactions: [{ by: "B", emoji: "🙏" }],
      },
      {
        sender: "B",
        content:
          "Thanks Vishnu! Here is the updated PDF spec with the cursor pagination benchmarks.",
        offsetMinutesFromStart: 12,
        attachmentKey: "pdf-mail-v2-adr",
        isPinned: true,
      },
      {
        sender: "A",
        content:
          "Awesome, 19ms p95 looks solid. Did we also verify `saveAssetToDrive` on multi-attachment emails?",
        offsetMinutesFromStart: 25,
        replyToIndex: 1,
      },
      {
        sender: "B",
        content:
          "Yes! Tested with both PDFs and PNGs — captured a quick UI screenshot from staging too.",
        offsetMinutesFromStart: 38,
        attachmentKey: "img-sprint-demo",
        reactions: [{ by: "A", emoji: "🚀" }],
      },
      {
        sender: "A",
        content:
          "Perfect. Let's demo this together during Friday's All-Hands!",
        offsetMinutesFromStart: 55,
        isEdited: true,
        reactions: [{ by: "B", emoji: "👍" }],
      },
    ],
    withThilak: [],
  },
  vignesh: {
    withVishnu: [
      {
        sender: "B",
        content:
          "Hi Vishnu, LiveKit SFU stress test finished with 150 concurrent participants at 34ms average latency.",
        offsetMinutesFromStart: 0,
        attachmentKey: "pdf-livekit-telemetry",
      },
      {
        sender: "A",
        content: "Those numbers are phenomenal, Vignesh! Ready for RC-48?",
        offsetMinutesFromStart: 18,
      },
      {
        sender: "B",
        content:
          "Yep, code freeze starts at 6 PM. I'll keep an eye on the release pipeline.",
        offsetMinutesFromStart: 32,
        reactions: [{ by: "A", emoji: "✅" }],
      },
    ],
    withThilak: [
      {
        sender: "B",
        content:
          "Hey Thilak, left a minor suggestion on your `MailRepository.fetchThread` query.",
        offsetMinutesFromStart: 0,
      },
      {
        sender: "A",
        content: "Saw it and pushed the index fix! Looks much faster now.",
        offsetMinutesFromStart: 14,
      },
      {
        sender: "B",
        content: "Approved and merged! Also check this hub desk layout photo.",
        offsetMinutesFromStart: 28,
        attachmentKey: "img-office-workspace",
        reactions: [{ by: "A", emoji: "👍" }],
      },
    ],
  },
  priya: {
    withVishnu: [
      {
        sender: "B",
        content:
          "Hi Vishnu, published Design System 2.0 tokens! Attached the spec PDF for leadership review.",
        offsetMinutesFromStart: 0,
        attachmentKey: "pdf-design-specs",
      },
      {
        sender: "A",
        content: "Looks super clean, Priya! Dark mode contrast is spot on.",
        offsetMinutesFromStart: 22,
        reactions: [{ by: "B", emoji: "✨" }],
      },
    ],
    withThilak: [
      {
        sender: "B",
        content:
          "Hey Thilak, uploaded the updated Inbox attachment header mockup — let me know if the card width works for mobile.",
        offsetMinutesFromStart: 0,
        attachmentKey: "img-design-mockup",
        isPinned: true,
      },
      {
        sender: "A",
        content:
          "Just tested it on 375px viewport — fits cleanly with zero horizontal scroll!",
        offsetMinutesFromStart: 19,
        replyToIndex: 0,
        reactions: [{ by: "B", emoji: "🎉" }],
      },
      {
        sender: "B",
        content: "Yay! Marking the Figma task as Done.",
        offsetMinutesFromStart: 30,
      },
    ],
  },
  aravind: {
    withVishnu: [
      {
        sender: "B",
        content:
          "Hey Vishnu, finalized the Lunch & Learn deck on multi-agent AI workflows and shared summit photos!",
        offsetMinutesFromStart: 0,
        attachmentKey: "img-team-offsite",
      },
      {
        sender: "A",
        content: "Love the team photo! See you at 1 PM Thursday.",
        offsetMinutesFromStart: 24,
        reactions: [{ by: "B", emoji: "🙌" }],
      },
    ],
    withThilak: [
      {
        sender: "B",
        content:
          "Thilak, want to co-present the KPR campus drive system design round next Tuesday?",
        offsetMinutesFromStart: 0,
      },
      {
        sender: "A",
        content:
          "Definitely! I'll prepare two real-world TypeScript + PostgreSQL debugging scenarios.",
        offsetMinutesFromStart: 16,
        reactions: [{ by: "B", emoji: "🔥" }],
      },
    ],
  },
  karthik: {
    withVishnu: [
      {
        sender: "B",
        content:
          "Vishnu, Drive chunked upload storage parity tests all pass on both Local and Cloudinary backends.",
        offsetMinutesFromStart: 0,
      },
      {
        sender: "A",
        content: "Great! Let's merge before tonight's staging deploy.",
        offsetMinutesFromStart: 15,
      },
    ],
    withThilak: [
      {
        sender: "A",
        content:
          "Karthik, verified `MailAttachment` -> `DriveFile` saving doesn't break when a message is trashed.",
        offsetMinutesFromStart: 0,
      },
      {
        sender: "B",
        content:
          "Awesome! Here is the summit banner photo from our hackathon track too.",
        offsetMinutesFromStart: 20,
        attachmentKey: "img-brand-badge",
        reactions: [{ by: "A", emoji: "🚀" }],
      },
    ],
  },
  ananya: {
    withVishnu: [
      {
        sender: "B",
        content:
          "Hi Vishnu, attached the December Onboarding Checklist PDF for Monday's new hires.",
        offsetMinutesFromStart: 0,
        attachmentKey: "pdf-offer-confirmation",
      },
      {
        sender: "A",
        content: "Thanks Ananya! I'll host the 10 AM welcome session.",
        offsetMinutesFromStart: 20,
      },
    ],
    withThilak: [
      {
        sender: "B",
        content:
          "Hey Thilak, quick reminder to submit peer nominations for the Q4 review cycle by Friday.",
        offsetMinutesFromStart: 0,
      },
      {
        sender: "A",
        content: "Will do this evening, thanks for the heads up!",
        offsetMinutesFromStart: 14,
        reactions: [{ by: "B", emoji: "👍" }],
      },
    ],
  },
  deepak: {
    withVishnu: [
      {
        sender: "B",
        content:
          "Vishnu, Q4 Penetration Test Summary PDF is ready — zero critical findings!",
        offsetMinutesFromStart: 0,
        attachmentKey: "pdf-security-audit",
        isPinned: true,
      },
      {
        sender: "A",
        content: "Fantastic news, Deepak. Great work by the security squad.",
        offsetMinutesFromStart: 18,
      },
    ],
    withThilak: [
      {
        sender: "B",
        content:
          "Thilak, Redis latency dropped back under 10ms after the failover config fix. Graph attached.",
        offsetMinutesFromStart: 0,
        attachmentKey: "img-redis-metrics",
      },
      {
        sender: "A",
        content:
          "Verified on Socket.IO presence monitor too — zero disconnects!",
        offsetMinutesFromStart: 15,
        reactions: [{ by: "B", emoji: "✅" }],
      },
    ],
  },
  rahul: {
    withVishnu: [
      {
        sender: "B",
        content:
          "Hi Vishnu, November SLA report is out (99.98% uptime). Staging backup restore drill also passed.",
        offsetMinutesFromStart: 0,
        attachmentKey: "pdf-sla-uptime",
      },
      {
        sender: "A",
        content: "Solid reliability numbers, Rahul!",
        offsetMinutesFromStart: 25,
      },
    ],
    withThilak: [
      {
        sender: "B",
        content:
          "Thilak, enabled WebP negotiation on Cloudinary demo/prod transforms — payload size cut by 64%.",
        offsetMinutesFromStart: 0,
      },
      {
        sender: "A",
        content: "That helps mobile Chat image loading massively!",
        offsetMinutesFromStart: 12,
      },
    ],
  },
};

const buildFallbackDmScript = (
  peer: SeedUser,
  keyUser: SeedUser,
  index: number,
  assets: { pdfs: SeedAssetRecord[]; images: SeedAssetRecord[] },
): DirectMessageBlueprint[] => {
  const samplePdf = assets.pdfs[index % assets.pdfs.length]!;
  const sampleImg = assets.images[index % assets.images.length]!;
  const includePdf = index % 2 === 0;

  return [
    {
      sender: "B",
      content: `Hi ${keyUser.fullName.split(" ")[0]}, quick update on my Sprint 48 tasks — just wrapped up verification and ${includePdf ? "attached the summary PDF" : "shared a quick screenshot"}.`,
      offsetMinutesFromStart: 0,
      attachmentKey: includePdf ? samplePdf.key : sampleImg.key,
    },
    {
      sender: "A",
      content: `Thanks ${peer.fullName.split(" ")[0]}! Looks great — let me know if you need any review before EOD.`,
      offsetMinutesFromStart: 18,
      reactions: [{ by: "B", emoji: "👍" }],
    },
    {
      sender: "B",
      content: `Will ping you once the final staging check completes. Appreciate the quick turnaround!`,
      offsetMinutesFromStart: 36,
    },
  ];
};

export const seedChats = async (users: SeedUser[]) => {
  if (users.length < 2) {
    console.log("[SEED] Need at least 2 users for chat seeding.");
    return;
  }

  const { admin: vishnu, thilak, byUsername } = findKeySeedUsers(users);
  const resolveUser = (username: string): SeedUser =>
    byUsername.get(username.toLowerCase()) ?? users[0]!;

  console.log(
    `[SEED] Starting realistic chat seeding (Admin: ${vishnu.username}, Featured: ${thilak.username}, Total users: ${users.length})...`,
  );

  // 1. Clean existing chat records & chat notifications idempotently without disturbing other modules
  await prisma.notification.deleteMany({
    where: { type: "CHAT" },
  });
  await prisma.conversation.deleteMany();

  // 2. Ensure verified small PDF & image FileAssets exist
  const assets = await ensureSeedFileAssets(users);
  const now = Date.now();

  // Helper to seed a DIRECT conversation cleanly
  const createDirectConversationWithMessages = async (
    userA: SeedUser,
    userB: SeedUser,
    script: DirectMessageBlueprint[],
    opts: {
      hoursAgoStart: number;
      unreadForA?: boolean;
      unreadForB?: boolean;
      pinnedForA?: boolean;
      pinnedForB?: boolean;
      mutedForA?: boolean;
      archivedForA?: boolean;
      archivedForB?: boolean;
    },
  ) => {
    const lowId = userA.id < userB.id ? userA.id : userB.id;
    const highId = userA.id < userB.id ? userB.id : userA.id;
    const startMs = now - opts.hoursAgoStart * 3600 * 1000;

    const conv = await prisma.conversation.create({
      data: {
        type: "DIRECT",
        directUserLowId: lowId,
        directUserHighId: highId,
        createdBy: userA.id,
        createdAt: new Date(startMs),
      },
    });

    await prisma.conversationParticipant.createMany({
      data: [
        {
          conversationId: conv.id,
          userId: userA.id,
          memberRole: "MEMBER",
          joinedAt: new Date(startMs),
          isPinned: Boolean(opts.pinnedForA),
          isMuted: Boolean(opts.mutedForA),
          isArchived: Boolean(opts.archivedForA),
        },
        {
          conversationId: conv.id,
          userId: userB.id,
          memberRole: "MEMBER",
          joinedAt: new Date(startMs),
          isPinned: Boolean(opts.pinnedForB),
          isArchived: Boolean(opts.archivedForB),
        },
      ],
    });

    const createdMessages: Array<{
      id: bigint;
      senderId: bigint;
      createdAt: Date;
    }> = [];

    for (let mIdx = 0; mIdx < script.length; mIdx++) {
      const item = script[mIdx]!;
      const sender = item.sender === "A" ? userA : userB;
      const msgTime = new Date(
        startMs + item.offsetMinutesFromStart * 60 * 1000,
      );
      const asset = item.attachmentKey
        ? assets.byKey.get(item.attachmentKey)
        : undefined;

      const messageType = asset
        ? asset.category === "IMAGE"
          ? "IMAGE"
          : "FILE"
        : "TEXT";

      const parentMsg =
        item.replyToIndex !== undefined
          ? createdMessages[item.replyToIndex]
          : undefined;

      const msg = await prisma.chatMessage.create({
        data: {
          conversationId: conv.id,
          senderId: sender.id,
          parentMessageId: parentMsg?.id ?? null,
          content: item.content,
          messageType,
          isEdited: Boolean(item.isEdited),
          editedAt: item.isEdited ? new Date(msgTime.getTime() + 60_000) : null,
          createdAt: msgTime,
          updatedAt: msgTime,
        },
      });

      createdMessages.push({
        id: msg.id,
        senderId: sender.id,
        createdAt: msgTime,
      });

      if (asset) {
        await prisma.chatAttachment.create({
          data: {
            messageId: msg.id,
            assetId: asset.id,
            createdAt: msgTime,
          },
        });
      }

      if (item.reactions && item.reactions.length > 0) {
        await prisma.chatReaction.createMany({
          data: item.reactions.map((r) => ({
            messageId: msg.id,
            userId: r.by === "A" ? userA.id : userB.id,
            emoji: r.emoji,
            createdAt: new Date(msgTime.getTime() + 90_000),
          })),
          skipDuplicates: true,
        });
      }

      if (item.isPinned) {
        await prisma.chatPinnedMessage.create({
          data: {
            conversationId: conv.id,
            messageId: msg.id,
            pinnedBy: sender.id,
            createdAt: msgTime,
          },
        });
      }
    }

    const lastMsg = createdMessages[createdMessages.length - 1];
    const prevMsg =
      createdMessages.length > 1
        ? createdMessages[createdMessages.length - 2]
        : undefined;

    if (lastMsg) {
      await prisma.conversation.update({
        where: { id: conv.id },
        data: { lastMessageAt: lastMsg.createdAt },
      });

      // Set realistic read cursors; if unreadForA is true and lastMsg was sent by B, point cursor to prevMsg
      const cursorA =
        opts.unreadForA && lastMsg.senderId !== userA.id ? prevMsg : lastMsg;
      const cursorB =
        opts.unreadForB && lastMsg.senderId !== userB.id ? prevMsg : lastMsg;

      if (cursorA) {
        await prisma.conversationParticipant.update({
          where: {
            conversationId_userId: {
              conversationId: conv.id,
              userId: userA.id,
            },
          },
          data: {
            lastReadMessageId: cursorA.id,
            lastReadAt: cursorA.createdAt,
          },
        });
      }

      if (cursorB) {
        await prisma.conversationParticipant.update({
          where: {
            conversationId_userId: {
              conversationId: conv.id,
              userId: userB.id,
            },
          },
          data: {
            lastReadMessageId: cursorB.id,
            lastReadAt: cursorB.createdAt,
          },
        });
      }
    }

    return conv;
  };

  // 3. Seed Direct Chats between vishnuthangaraj & ALL 20 employees
  const createdDmPairKeys = new Set<string>();
  const makePairKey = (a: bigint, b: bigint) =>
    a < b ? `${a}_${b}` : `${b}_${a}`;

  const peersForVishnu = users.filter((u) => u.id !== vishnu.id);
  let dmCount = 0;

  for (let i = 0; i < peersForVishnu.length; i++) {
    const peer = peersForVishnu[i]!;
    const pairKey = makePairKey(vishnu.id, peer.id);
    if (createdDmPairKeys.has(pairKey)) continue;
    createdDmPairKeys.add(pairKey);

    const custom = DM_SCRIPTS_BY_PEER[peer.username.toLowerCase()]?.withVishnu;
    const script =
      custom && custom.length > 0
        ? custom
        : buildFallbackDmScript(peer, vishnu, i, assets);

    const isThilak = peer.id === thilak.id;
    await createDirectConversationWithMessages(vishnu, peer, script, {
      hoursAgoStart: isThilak ? 2 : 4 + i * 3,
      unreadForA: i === 2 || i === 5 || i === 9,
      unreadForB: isThilak ? false : i % 6 === 1,
      pinnedForA: isThilak || i === 1 || i === 3,
      pinnedForB: isThilak,
      mutedForA: i === 14,
      archivedForA: i === peersForVishnu.length - 1,
    });
    dmCount++;
  }

  // 4. Seed Direct Chats between thilakeshwaran & ALL remaining 19 employees
  const peersForThilak = users.filter(
    (u) => u.id !== thilak.id && u.id !== vishnu.id,
  );
  for (let i = 0; i < peersForThilak.length; i++) {
    const peer = peersForThilak[i]!;
    const pairKey = makePairKey(thilak.id, peer.id);
    if (createdDmPairKeys.has(pairKey)) continue;
    createdDmPairKeys.add(pairKey);

    const custom = DM_SCRIPTS_BY_PEER[peer.username.toLowerCase()]?.withThilak;
    const script =
      custom && custom.length > 0
        ? custom
        : buildFallbackDmScript(peer, thilak, i + 4, assets);

    await createDirectConversationWithMessages(thilak, peer, script, {
      hoursAgoStart: 3 + i * 3,
      unreadForA: i === 1 || i === 4 || i === 8,
      pinnedForA: i === 0 || i === 2,
      mutedForA: i === 12,
      archivedForA: i === peersForThilak.length - 1,
    });
    dmCount++;
  }

  // 5. Seed 6 realistic peer-to-peer DMs among other colleagues
  const PEER_DM_PAIRS: Array<[string, string]> = [
    ["vignesh", "priya"],
    ["aravind", "karthik"],
    ["ananya", "kavitha"],
    ["deepak", "rahul"],
    ["sneha", "divya"],
    ["shreya", "meera"],
  ];

  for (let p = 0; p < PEER_DM_PAIRS.length; p++) {
    const [unameA, unameB] = PEER_DM_PAIRS[p]!;
    const userA = resolveUser(unameA);
    const userB = resolveUser(unameB);
    const pairKey = makePairKey(userA.id, userB.id);
    if (userA.id === userB.id || createdDmPairKeys.has(pairKey)) continue;
    createdDmPairKeys.add(pairKey);

    const script = buildFallbackDmScript(userB, userA, p + 7, assets);
    await createDirectConversationWithMessages(userA, userB, script, {
      hoursAgoStart: 12 + p * 5,
    });
    dmCount++;
  }

  console.log(
    `[SEED] Created ${dmCount} Direct conversations (full employer coverage for ${vishnu.username} & ${thilak.username}).`,
  );

  // 6. Seed Multiple Company Groups & Channels
  let spaceCount = 0;
  for (const space of SPACE_BLUEPRINTS) {
    const startMs = now - space.hoursAgoStart * 3600 * 1000;
    const ownerUser = resolveUser(space.owner);
    const spaceImage = space.imageKey
      ? assets.byKey.get(space.imageKey)
      : undefined;

    const conv = await prisma.conversation.create({
      data: {
        type: space.type,
        visibility: space.type === "CHANNEL" ? space.visibility : null,
        name: space.name,
        description: space.description,
        imageId: spaceImage?.id ?? null,
        createdBy: ownerUser.id,
        createdAt: new Date(startMs),
      },
    });

    // Build deduplicated participant roster with roles (OWNER > ADMIN > MEMBER)
    const roleMap = new Map<bigint, SpaceRole>();
    roleMap.set(ownerUser.id, "OWNER");
    for (const adm of space.admins) {
      const u = resolveUser(adm);
      if (!roleMap.has(u.id)) roleMap.set(u.id, "ADMIN");
    }
    for (const mem of space.members) {
      const u = resolveUser(mem);
      if (!roleMap.has(u.id)) roleMap.set(u.id, "MEMBER");
    }

    const pinnedSet = new Set(
      (space.pinnedFor ?? []).map((u) => resolveUser(u).id.toString()),
    );
    const mutedSet = new Set(
      (space.mutedFor ?? []).map((u) => resolveUser(u).id.toString()),
    );
    const archivedSet = new Set(
      (space.archivedFor ?? []).map((u) => resolveUser(u).id.toString()),
    );
    const unreadSet = new Set(
      (space.unreadFor ?? []).map((u) => resolveUser(u).id.toString()),
    );

    await prisma.conversationParticipant.createMany({
      data: Array.from(roleMap.entries()).map(([userId, memberRole]) => ({
        conversationId: conv.id,
        userId,
        memberRole,
        joinedAt: new Date(startMs),
        isPinned: pinnedSet.has(userId.toString()),
        isMuted: mutedSet.has(userId.toString()),
        isArchived: archivedSet.has(userId.toString()),
      })),
      skipDuplicates: true,
    });

    const createdMsgs: Array<{
      id: bigint;
      senderId: bigint;
      createdAt: Date;
    }> = [];

    for (let mIdx = 0; mIdx < space.messages.length; mIdx++) {
      const msgBp = space.messages[mIdx]!;
      const sender = resolveUser(msgBp.sender);
      const msgTime = new Date(
        startMs + msgBp.offsetMinutesFromStart * 60 * 1000,
      );

      const resolvedAssets = (msgBp.attachmentKeys ?? [])
        .map((k) => assets.byKey.get(k))
        .filter((a): a is SeedAssetRecord => Boolean(a));

      let messageType = msgBp.messageType ?? "TEXT";
      if (!msgBp.messageType && resolvedAssets.length > 0) {
        const allImages = resolvedAssets.every((a) => a.category === "IMAGE");
        messageType = allImages ? "IMAGE" : "FILE";
      }

      const parentMsg =
        msgBp.replyToIndex !== undefined
          ? createdMsgs[msgBp.replyToIndex]
          : undefined;

      const createdMsg = await prisma.chatMessage.create({
        data: {
          conversationId: conv.id,
          senderId: sender.id,
          parentMessageId: parentMsg?.id ?? null,
          content: msgBp.isDeleted
            ? "This message was deleted"
            : msgBp.content,
          messageType,
          isEdited: Boolean(msgBp.isEdited),
          editedAt: msgBp.isEdited ? new Date(msgTime.getTime() + 90_000) : null,
          deletedAt: msgBp.isDeleted
            ? new Date(msgTime.getTime() + 45_000)
            : null,
          deletedBy: msgBp.isDeleted ? sender.id : null,
          createdAt: msgTime,
          updatedAt: msgTime,
        },
      });

      createdMsgs.push({
        id: createdMsg.id,
        senderId: sender.id,
        createdAt: msgTime,
      });

      if (resolvedAssets.length > 0 && !msgBp.isDeleted) {
        await prisma.chatAttachment.createMany({
          data: resolvedAssets.map((a) => ({
            messageId: createdMsg.id,
            assetId: a.id,
            createdAt: msgTime,
          })),
          skipDuplicates: true,
        });
      }

      if (msgBp.reactions && msgBp.reactions.length > 0 && !msgBp.isDeleted) {
        await prisma.chatReaction.createMany({
          data: msgBp.reactions.map((r) => ({
            messageId: createdMsg.id,
            userId: resolveUser(r.user).id,
            emoji: r.emoji,
            createdAt: new Date(msgTime.getTime() + 120_000),
          })),
          skipDuplicates: true,
        });
      }

      if (msgBp.isPinned && !msgBp.isDeleted) {
        await prisma.chatPinnedMessage.create({
          data: {
            conversationId: conv.id,
            messageId: createdMsg.id,
            pinnedBy: sender.id,
            createdAt: msgTime,
          },
        });
      }

      // Space-only mentions (@username and @all) + CHAT_MENTION notification for unread mentions
      if ((msgBp.mentions?.length || msgBp.mentionAll) && !msgBp.isDeleted) {
        const mentionRows: Array<{
          messageId: bigint;
          conversationId: bigint;
          userId?: bigint;
          isAll: boolean;
          createdAt: Date;
        }> = [];

        if (msgBp.mentionAll) {
          mentionRows.push({
            messageId: createdMsg.id,
            conversationId: conv.id,
            isAll: true,
            createdAt: msgTime,
          });
        }

        const mentionedIds: bigint[] = [];
        for (const uname of msgBp.mentions ?? []) {
          const u = resolveUser(uname);
          if (roleMap.has(u.id) && !mentionedIds.includes(u.id)) {
            mentionedIds.push(u.id);
            mentionRows.push({
              messageId: createdMsg.id,
              conversationId: conv.id,
              userId: u.id,
              isAll: false,
              createdAt: msgTime,
            });
          }
        }

        if (mentionRows.length > 0) {
          await prisma.chatMention.createMany({ data: mentionRows });

          const notifyTargets = msgBp.mentionAll
            ? Array.from(roleMap.keys()).filter((uid) => uid !== sender.id)
            : mentionedIds.filter((uid) => uid !== sender.id);

          const unreadTargets = notifyTargets.filter((uid) =>
            unreadSet.has(uid.toString()),
          );

          if (unreadTargets.length > 0) {
            await prisma.notification.createMany({
              data: unreadTargets.map((uid) => ({
                userId: uid,
                actorId: sender.id,
                title: msgBp.mentionAll
                  ? `${sender.fullName} mentioned @all in ${space.name}`
                  : `${sender.fullName} mentioned you in ${space.name}`,
                message: msgBp.content.slice(0, 200),
                type: "CHAT" as const,
                referenceId: createdMsg.id,
                referenceType: "CHAT_MENTION",
                actionUrl: `/chat?c=${conv.id}&m=${createdMsg.id}`,
                createdAt: msgTime,
              })),
            });
          }
        }
      }
    }

    const lastMsg = createdMsgs[createdMsgs.length - 1];
    const prevMsg =
      createdMsgs.length > 1
        ? createdMsgs[createdMsgs.length - 2]
        : undefined;

    if (lastMsg) {
      await prisma.conversation.update({
        where: { id: conv.id },
        data: { lastMessageAt: lastMsg.createdAt },
      });

      for (const participantId of roleMap.keys()) {
        const isUnread =
          unreadSet.has(participantId.toString()) &&
          lastMsg.senderId !== participantId;

        const cursor = isUnread ? prevMsg : lastMsg;
        if (cursor) {
          await prisma.conversationParticipant.update({
            where: {
              conversationId_userId: {
                conversationId: conv.id,
                userId: participantId,
              },
            },
            data: {
              lastReadMessageId: cursor.id,
              lastReadAt: cursor.createdAt,
            },
          });
        }
      }
    }

    spaceCount++;
  }

  console.log(
    `[SEED] Chat seeding complete! Created ${dmCount} Direct chats and ${spaceCount} Groups/Channels.`,
  );
};
