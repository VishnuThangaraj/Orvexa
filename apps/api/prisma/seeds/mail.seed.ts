import prisma from "../../src/config/prisma.js";
import {
  ensureSeedFileAssets,
  findKeySeedUsers,
  type SeedAssetRecord,
  type SeedUser,
} from "./assets.seed.js";

const LABELS_CONFIG = [
  { name: "Work", color: "#2563EB" },
  { name: "Engineering", color: "#1A73E8" },
  { name: "Important", color: "#DC2626" },
  { name: "Finance", color: "#D97706" },
  { name: "HR & People", color: "#16A34A" },
  { name: "Security", color: "#9333EA" },
  { name: "Release", color: "#00796B" },
  { name: "Urgent", color: "#D81B60" },
];

const FOLDERS_CONFIG = [
  "Projects",
  "Engineering",
  "HR & Operations",
  "Finance",
  "Client Escalations",
];

interface ThreadTurnBlueprint {
  sender: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  offsetMinutesFromStart: number;
  body: string;
  attachmentKeys?: string[];
  starredFor?: string[];
  unreadFor?: string[];
}

interface MailThreadBlueprint {
  subject: string;
  hoursAgoStart: number;
  labels: string[];
  folder: string;
  turns: ThreadTurnBlueprint[];
}

const COMPANY_MAIL_THREADS: MailThreadBlueprint[] = [
  {
    subject: "ADR-014: Mail Threading, Labels & Draft Syncing V2",
    hoursAgoStart: 18,
    labels: ["Engineering", "Work"],
    folder: "Engineering",
    turns: [
      {
        sender: "thilakeshwaran",
        to: ["vishnuthangaraj", "vignesh", "aravind", "karthik"],
        cc: ["priya", "deepak"],
        offsetMinutesFromStart: 0,
        body: "Hi team,\n\nI have drafted ADR-014 covering our thread grouping strategy, label inheritance on replies, and optimistic draft syncing.\n\nPlease review the attached specification PDF and the cluster architecture diagram before tomorrow's architecture sync.\n\nBest,\nThilakeshwaran",
        attachmentKeys: ["pdf-mail-v2-adr", "img-architecture-preview"],
        starredFor: ["vishnuthangaraj"],
      },
      {
        sender: "vignesh",
        to: ["thilakeshwaran", "vishnuthangaraj", "aravind", "karthik"],
        cc: ["priya", "deepak"],
        offsetMinutesFromStart: 42,
        body: "Thanks Thilak! Looked over Section 3 — inheriting `MailMessageLabel` across thread participants on reply makes the sidebar counts match Gmail's behavior cleanly.\n\nOne note on the cursor index: let's keep `@@index([threadId])` alongside `(senderId, sentAt)`.\n\n— Vignesh",
      },
      {
        sender: "priya",
        to: ["thilakeshwaran", "vishnuthangaraj", "vignesh", "aravind", "karthik"],
        cc: ["deepak"],
        offsetMinutesFromStart: 115,
        body: "From the UI side, I uploaded the updated attachment chip & header mockup so we can verify how multi-attachment threads collapse in mobile view.\n\nLet me know if the spacing around the badge looks right.\n\nThanks,\nPriya",
        attachmentKeys: ["img-design-mockup"],
        unreadFor: ["vishnuthangaraj"],
      },
      {
        sender: "vishnuthangaraj",
        to: ["thilakeshwaran", "vignesh", "priya", "aravind", "karthik"],
        cc: ["deepak"],
        offsetMinutesFromStart: 180,
        body: "Great alignment everyone. Let's freeze ADR-014 as Accepted and schedule the migration rollout for Sprint 48.\n\n@Thilak — please link the PR once the repository tests pass.\n\nBest,\nVishnu",
        starredFor: ["thilakeshwaran"],
        unreadFor: ["thilakeshwaran"],
      },
    ],
  },
  {
    subject: "Q4 2026 Engineering Roadmap & Milestone Sign-off",
    hoursAgoStart: 36,
    labels: ["Important", "Work"],
    folder: "Projects",
    turns: [
      {
        sender: "vishnuthangaraj",
        to: ["thilakeshwaran", "vignesh", "priya", "aravind", "ananya", "rahul"],
        cc: ["suresh", "kavitha"],
        offsetMinutesFromStart: 0,
        body: "Hi leads,\n\nAttached is the consolidated Q4 2026 Engineering Roadmap PDF. Please verify your squad deliverables for Mail, Chat, Drive chunked uploads, and LiveKit Meet.\n\nReply with any capacity blockers by EOD.\n\nRegards,\nVishnu Thangaraj",
        attachmentKeys: ["pdf-q4-roadmap"],
        starredFor: ["thilakeshwaran"],
      },
      {
        sender: "aravind",
        to: ["vishnuthangaraj", "thilakeshwaran", "vignesh", "priya", "ananya", "rahul"],
        cc: ["suresh", "kavitha"],
        offsetMinutesFromStart: 65,
        body: "Reviewed the Meet & Calendar targets. LiveKit SFU load tests are looking healthy — we can commit to the screen-share layout and host controls in Milestone 2.\n\n— Aravind",
      },
      {
        sender: "thilakeshwaran",
        to: ["vishnuthangaraj", "vignesh", "priya", "aravind", "ananya", "rahul"],
        cc: ["suresh", "kavitha"],
        offsetMinutesFromStart: 130,
        body: "Mail & Chat deliverables are on track. I've attached the Sprint 48 release notes draft as well so everyone can verify the feature flags.\n\nBest,\nThilakeshwaran",
        attachmentKeys: ["pdf-sprint48-notes"],
        unreadFor: ["vishnuthangaraj"],
      },
      {
        sender: "rahul",
        to: ["vishnuthangaraj", "thilakeshwaran", "vignesh", "priya", "aravind", "ananya"],
        cc: ["suresh", "kavitha"],
        offsetMinutesFromStart: 210,
        body: "Infra capacity for staging + prod is provisioned and verified. No blockers from DevOps.\n\nRegards,\nRahul Verma",
        unreadFor: ["vishnuthangaraj", "thilakeshwaran"],
      },
    ],
  },
  {
    subject: "Sprint 48 UI Polish & Design System 2.0 Tokens",
    hoursAgoStart: 28,
    labels: ["Work", "Release"],
    folder: "Projects",
    turns: [
      {
        sender: "priya",
        to: ["ananya", "sneha", "divya", "thilakeshwaran", "vishnuthangaraj"],
        cc: ["vignesh", "pooja", "swetha"],
        offsetMinutesFromStart: 0,
        body: "Hi everyone,\n\nDesign System 2.0 tokens (surface containers, M3 elevation, and label color swatches) are finalized! Attached the token spec PDF and the Sprint 48 UI capture.\n\nPlease verify dark mode contrast across Mail and Chat.\n\nBest,\nPriya Raman",
        attachmentKeys: ["pdf-design-specs", "img-sprint-demo"],
        starredFor: ["vishnuthangaraj", "thilakeshwaran"],
      },
      {
        sender: "sneha",
        to: ["priya", "ananya", "divya", "thilakeshwaran", "vishnuthangaraj"],
        cc: ["vignesh", "pooja", "swetha"],
        offsetMinutesFromStart: 50,
        body: "Checked the dark mode contrast on `#1e1f20` and `#282a2c` cards — WCAG AA passes across all label pills.\n\n— Sneha",
      },
      {
        sender: "thilakeshwaran",
        to: ["priya", "ananya", "sneha", "divya", "vishnuthangaraj"],
        cc: ["vignesh", "pooja", "swetha"],
        offsetMinutesFromStart: 95,
        body: "Pulled the updated CSS variables into the Chat message bubble and Mail row components. Looks super crisp!\n\n— Thilak",
      },
      {
        sender: "ananya",
        to: ["priya", "sneha", "divya", "thilakeshwaran", "vishnuthangaraj"],
        cc: ["vignesh", "pooja", "swetha"],
        offsetMinutesFromStart: 155,
        body: "QA visual regression passed across desktop and mobile viewports. Screenshot attached.\n\nBest,\nAnanya",
        attachmentKeys: ["img-qa-screenshot"],
        unreadFor: ["vishnuthangaraj", "thilakeshwaran"],
      },
    ],
  },
  {
    subject: "Customer Escalation #9182: Mobile Attachment Preview Regression",
    hoursAgoStart: 12,
    labels: ["Urgent", "Important"],
    folder: "Client Escalations",
    turns: [
      {
        sender: "shreya",
        to: ["vishnuthangaraj", "thilakeshwaran", "vignesh", "rohit"],
        cc: ["meera", "suresh", "manoj"],
        offsetMinutesFromStart: 0,
        body: "Hi team,\n\nAn enterprise customer reported that inline PDF and image attachment cards clip on Safari iOS (375px viewport) inside ticket #9182. Screenshot attached.\n\nCan someone from frontend take a quick look?\n\nThanks,\nShreya Iyer",
        attachmentKeys: ["img-mobile-bug"],
        starredFor: ["vishnuthangaraj", "thilakeshwaran"],
      },
      {
        sender: "rohit",
        to: ["shreya", "vishnuthangaraj", "thilakeshwaran", "vignesh"],
        cc: ["meera", "suresh", "manoj"],
        offsetMinutesFromStart: 25,
        body: "Reproduced on iOS 18 Simulator — `w-56 shrink-0` inside the flex container overflows when `flex-wrap` isn't bounded by `min-w-0` on the parent card.\n\nPreparing a fix now.\n\n— Rohit",
      },
      {
        sender: "thilakeshwaran",
        to: ["shreya", "vishnuthangaraj", "vignesh", "rohit"],
        cc: ["meera", "suresh", "manoj"],
        offsetMinutesFromStart: 55,
        body: "Reviewed Rohit's patch and added a test case for long attachment filenames on narrow screens. Merging to staging shortly.\n\n— Thilakeshwaran",
      },
      {
        sender: "meera",
        to: ["shreya", "vishnuthangaraj", "thilakeshwaran", "vignesh", "rohit"],
        cc: ["suresh", "manoj"],
        offsetMinutesFromStart: 95,
        body: "Verified on staging with real iPhone Safari and Android Chrome — attachments open and download cleanly. Ready to close ticket #9182.\n\nBest,\nMeera",
        unreadFor: ["vishnuthangaraj", "thilakeshwaran"],
      },
    ],
  },
  {
    subject: "Q4 Security Assessment & Penetration Test Findings",
    hoursAgoStart: 48,
    labels: ["Security", "Important"],
    folder: "Engineering",
    turns: [
      {
        sender: "deepak",
        to: ["vishnuthangaraj", "thilakeshwaran", "karthik", "kavitha"],
        cc: ["harish", "suresh", "rahul"],
        offsetMinutesFromStart: 0,
        body: "Team,\n\nOur external Q4 security assessment concluded with zero critical findings. There are 3 medium hardening recommendations around rate-limiter headers and local storage path sanitization.\n\nFull summary PDF is attached.\n\nRegards,\nDeepak Kumar",
        attachmentKeys: ["pdf-security-audit"],
        starredFor: ["vishnuthangaraj"],
      },
      {
        sender: "karthik",
        to: ["deepak", "vishnuthangaraj", "thilakeshwaran", "kavitha"],
        cc: ["harish", "suresh", "rahul"],
        offsetMinutesFromStart: 80,
        body: "Thanks Deepak. We already patched the `resolveSafePath` check in `LocalStorageProvider` and added unit tests for zip-slip / traversal payloads.\n\n— Karthik",
      },
      {
        sender: "vishnuthangaraj",
        to: ["deepak", "thilakeshwaran", "karthik", "kavitha"],
        cc: ["harish", "suresh", "rahul"],
        offsetMinutesFromStart: 140,
        body: "Awesome turnaround. @Thilak and @Kavitha, let's ensure the CSP headers for attachment previews are documented in our compliance binder.\n\n— Vishnu",
      },
      {
        sender: "kavitha",
        to: ["deepak", "vishnuthangaraj", "thilakeshwaran", "karthik"],
        cc: ["harish", "suresh", "rahul"],
        offsetMinutesFromStart: 195,
        body: "Updated the compliance folder and attached the renewed vendor NDA checklist as well.\n\nBest,\nKavitha",
        attachmentKeys: ["pdf-nda-renewal"],
        unreadFor: ["thilakeshwaran"],
      },
    ],
  },
  {
    subject: "Redis Failover & Auth Token Refresh Latency Investigation",
    hoursAgoStart: 62,
    labels: ["Engineering", "Urgent"],
    folder: "Engineering",
    turns: [
      {
        sender: "rahul",
        to: ["deepak", "vishnuthangaraj", "thilakeshwaran", "arun", "harish"],
        cc: ["karthik", "vignesh"],
        offsetMinutesFromStart: 0,
        body: "Folks,\n\nWe observed a brief spike in token refresh p99 latency during yesterday's Redis replica promotion. Attached the latency snapshot PNG.\n\nLooking into connection pool retry backoff.\n\n— Rahul",
        attachmentKeys: ["img-redis-metrics"],
      },
      {
        sender: "arun",
        to: ["rahul", "deepak", "vishnuthangaraj", "thilakeshwaran", "harish"],
        cc: ["karthik", "vignesh"],
        offsetMinutesFromStart: 35,
        body: "Found it: `maxRetriesPerRequest` was falling back to default 20s timeout on stale sockets. Lowering `connectTimeout` + enabling `enableReadyCheck` resolves it.\n\n— Arun Prakash",
      },
      {
        sender: "thilakeshwaran",
        to: ["rahul", "deepak", "vishnuthangaraj", "arun", "harish"],
        cc: ["karthik", "vignesh"],
        offsetMinutesFromStart: 90,
        body: "Tested the Socket.IO presence adapter with the new Redis config under 500 concurrent connections — zero dropped heartbeats.\n\n— Thilak",
      },
      {
        sender: "deepak",
        to: ["rahul", "vishnuthangaraj", "thilakeshwaran", "arun", "harish"],
        cc: ["karthik", "vignesh"],
        offsetMinutesFromStart: 140,
        body: "Patch deployed to production. Monitoring looks rock solid (99.98% uptime SLA maintained). Report attached.\n\n— Deepak",
        attachmentKeys: ["pdf-sla-uptime"],
        starredFor: ["vishnuthangaraj", "thilakeshwaran"],
      },
    ],
  },
  {
    subject: "November 2026 Cloud Infrastructure Invoice & Budget Review",
    hoursAgoStart: 75,
    labels: ["Finance", "Important"],
    folder: "Finance",
    turns: [
      {
        sender: "suresh",
        to: ["vishnuthangaraj", "kavitha", "arun", "pooja"],
        cc: ["thilakeshwaran", "deepak"],
        offsetMinutesFromStart: 0,
        body: "Hi Vishnu & Finance team,\n\nAttached the November 2026 Cloud Infrastructure Invoice PDF. Overall spend came in 9% under forecast thanks to Cloudinary image transformations and DB query indexing.\n\nPlease review for final approval.\n\nRegards,\nSuresh",
        attachmentKeys: ["pdf-finance-invoice"],
        starredFor: ["vishnuthangaraj"],
      },
      {
        sender: "pooja",
        to: ["suresh", "vishnuthangaraj", "kavitha", "arun"],
        cc: ["thilakeshwaran", "deepak"],
        offsetMinutesFromStart: 70,
        body: "Verified line items against our AWS & Neon billing exports. All numbers reconcile.\n\n— Pooja",
      },
      {
        sender: "vishnuthangaraj",
        to: ["suresh", "kavitha", "arun", "pooja"],
        cc: ["thilakeshwaran", "deepak"],
        offsetMinutesFromStart: 120,
        body: "Approved for payment. Also please include Thilak's Coimbatore summit travel reimbursement in this cycle.\n\nThanks,\nVishnu",
      },
      {
        sender: "thilakeshwaran",
        to: ["suresh", "vishnuthangaraj", "kavitha", "arun", "pooja"],
        cc: ["deepak"],
        offsetMinutesFromStart: 165,
        body: "Thanks Vishnu! Attaching my travel expense statement PDF for Finance records.\n\nBest,\nThilakeshwaran",
        attachmentKeys: ["pdf-expense-reimbursement"],
      },
    ],
  },
  {
    subject: "2026 Hybrid Work Guidelines & Coimbatore Hub Seating Plan",
    hoursAgoStart: 90,
    labels: ["HR & People", "Work"],
    folder: "HR & Operations",
    turns: [
      {
        sender: "ananya",
        to: ["vishnuthangaraj", "thilakeshwaran", "vignesh", "priya", "manoj", "swetha"],
        cc: ["kavitha", "pooja", "meera"],
        offsetMinutesFromStart: 0,
        body: "Hello everyone,\n\nWe have updated the 2026 Hybrid Work Policy and finalized the new desk layout at the Coimbatore engineering hub. Both the policy PDF and hub photo are attached!\n\nLet HR know if you need ergonomic monitor stands.\n\nWarm regards,\nAnanya Sharma",
        attachmentKeys: ["pdf-hr-hybrid-policy", "img-office-workspace"],
      },
      {
        sender: "manoj",
        to: ["ananya", "vishnuthangaraj", "thilakeshwaran", "vignesh", "priya", "swetha"],
        cc: ["kavitha", "pooja", "meera"],
        offsetMinutesFromStart: 55,
        body: "The new pods near the collaboration room look great! Could we reserve two desks for visiting Chennai engineers next Thursday?\n\n— Manoj",
      },
      {
        sender: "swetha",
        to: ["ananya", "vishnuthangaraj", "thilakeshwaran", "vignesh", "priya", "manoj"],
        cc: ["kavitha", "pooja", "meera"],
        offsetMinutesFromStart: 110,
        body: "Reserved pods B4 and B5 for the Chennai folks. Also the welcome swag kits arrived — sneak peek attached!\n\nCheers,\nSwetha",
        attachmentKeys: ["img-sneaker-swag"],
      },
      {
        sender: "thilakeshwaran",
        to: ["ananya", "vishnuthangaraj", "vignesh", "priya", "manoj", "swetha"],
        cc: ["kavitha", "pooja", "meera"],
        offsetMinutesFromStart: 170,
        body: "Looking forward to hosting everyone in Coimbatore next week!\n\n— Thilak",
      },
    ],
  },
  {
    subject: "LiveKit SFU Cluster Benchmark & Audio Room Quality Report",
    hoursAgoStart: 105,
    labels: ["Engineering", "Release"],
    folder: "Engineering",
    turns: [
      {
        sender: "vignesh",
        to: ["vishnuthangaraj", "thilakeshwaran", "aravind", "harish"],
        cc: ["rahul", "deepak"],
        offsetMinutesFromStart: 0,
        body: "Hi team,\n\nRan a 150-participant stress test on the LiveKit SFU cluster. Average latency held at 34ms with 0.12% packet loss.\n\nFull benchmark PDF attached.\n\n— Vignesh",
        attachmentKeys: ["pdf-livekit-telemetry"],
      },
      {
        sender: "harish",
        to: ["vignesh", "vishnuthangaraj", "thilakeshwaran", "aravind"],
        cc: ["rahul", "deepak"],
        offsetMinutesFromStart: 48,
        body: "That's well below our 80ms target. Simulcast layer switching on screen-share looks super smooth too.\n\n— Harish",
      },
      {
        sender: "vishnuthangaraj",
        to: ["vignesh", "thilakeshwaran", "aravind", "harish"],
        cc: ["rahul", "deepak"],
        offsetMinutesFromStart: 105,
        body: "Great numbers. Let's showcase the new grid layout and Meet chat persistence during Friday's all-hands demo.\n\n— Vishnu",
      },
      {
        sender: "aravind",
        to: ["vignesh", "vishnuthangaraj", "thilakeshwaran", "harish"],
        cc: ["rahul", "deepak"],
        offsetMinutesFromStart: 150,
        body: "Demo deck is ready. Looping Thilak in for the Mail-to-Meet deep link walkthrough.\n\n— Aravind",
      },
    ],
  },
  {
    subject: "New Engineer Onboarding Batch — Dec 2026 Checklist",
    hoursAgoStart: 120,
    labels: ["HR & People", "Work"],
    folder: "HR & Operations",
    turns: [
      {
        sender: "kavitha",
        to: ["vishnuthangaraj", "thilakeshwaran", "ananya", "divya"],
        cc: ["pooja", "meera"],
        offsetMinutesFromStart: 0,
        body: "Hi team,\n\nOur December onboarding batch starts Monday. Please review the attached onboarding checklist PDF and ensure GitHub, Prisma staging DB, and Orvexa workspace accounts are provisioned.\n\nBest,\nKavitha",
        attachmentKeys: ["pdf-offer-confirmation"],
      },
      {
        sender: "divya",
        to: ["kavitha", "vishnuthangaraj", "thilakeshwaran", "ananya"],
        cc: ["pooja", "meera"],
        offsetMinutesFromStart: 40,
        body: "All developer onboarding repositories and devcontainer setups are tested on Ubuntu and macOS.\n\n— Divya",
      },
      {
        sender: "thilakeshwaran",
        to: ["kavitha", "vishnuthangaraj", "ananya", "divya"],
        cc: ["pooja", "meera"],
        offsetMinutesFromStart: 85,
        body: "I'll run the 11 AM architecture walkthrough for the Mail and Chat modules on Tuesday.\n\n— Thilakeshwaran",
      },
      {
        sender: "vishnuthangaraj",
        to: ["kavitha", "thilakeshwaran", "ananya", "divya"],
        cc: ["pooja", "meera"],
        offsetMinutesFromStart: 135,
        body: "Perfect, I'll host the welcome kickoff at 10 AM.\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "Chennai Engineering Offsite & Hackathon 2026 Recap",
    hoursAgoStart: 144,
    labels: ["HR & People", "Work"],
    folder: "Projects",
    turns: [
      {
        sender: "aravind",
        to: ["vishnuthangaraj", "thilakeshwaran", "vignesh", "priya", "sneha", "karthik"],
        cc: ["ananya", "rahul", "divya", "rohit"],
        offsetMinutesFromStart: 0,
        body: "What an incredible weekend! Huge thanks to everyone who participated in the Orvexa AI & Collaboration Hackathon in Chennai. Sharing a few team photos!\n\nCheers,\nAravind",
        attachmentKeys: ["img-team-offsite", "img-hackathon-lunch"],
        starredFor: ["vishnuthangaraj", "thilakeshwaran"],
      },
      {
        sender: "sneha",
        to: ["aravind", "vishnuthangaraj", "thilakeshwaran", "vignesh", "priya", "karthik"],
        cc: ["ananya", "rahul", "divya", "rohit"],
        offsetMinutesFromStart: 45,
        body: "So much fun! Still amazed by the live AI thread-summarizer prototype Thilak and Karthik built in 18 hours.\n\n— Sneha",
      },
      {
        sender: "karthik",
        to: ["aravind", "vishnuthangaraj", "thilakeshwaran", "vignesh", "priya", "sneha"],
        cc: ["ananya", "rahul", "divya", "rohit"],
        offsetMinutesFromStart: 95,
        body: "Here's the summit banner photo from the closing awards too!\n\n— Karthik",
        attachmentKeys: ["img-brand-badge"],
      },
      {
        sender: "vishnuthangaraj",
        to: ["aravind", "thilakeshwaran", "vignesh", "priya", "sneha", "karthik"],
        cc: ["ananya", "rahul", "divya", "rohit"],
        offsetMinutesFromStart: 150,
        body: "Proud of the entire squad. Let's promote the winning hackathon plugins onto our Q1 roadmap.\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "Drive Chunked Upload Pipeline & Local/Cloudinary Storage Parity",
    hoursAgoStart: 168,
    labels: ["Engineering", "Work"],
    folder: "Engineering",
    turns: [
      {
        sender: "karthik",
        to: ["vishnuthangaraj", "thilakeshwaran", "deepak", "vignesh"],
        cc: ["rohit", "arun"],
        offsetMinutesFromStart: 0,
        body: "Hi team,\n\nCompleted storage provider parity between `LocalStorageProvider` and `CloudinaryStorageProvider` for large Drive uploads and Mail/Chat attachment saving.\n\nLet's review the byte-range streaming tests.\n\n— Karthik",
      },
      {
        sender: "rohit",
        to: ["karthik", "vishnuthangaraj", "thilakeshwaran", "deepak", "vignesh"],
        cc: ["arun"],
        offsetMinutesFromStart: 50,
        body: "Tested `saveAssetToDrive` from Mail attachments and Chat bubbles — both resolve `secureUrl` cleanly and preserve original filenames.\n\n— Rohit",
      },
      {
        sender: "thilakeshwaran",
        to: ["karthik", "vishnuthangaraj", "deepak", "vignesh", "rohit"],
        cc: ["arun"],
        offsetMinutesFromStart: 100,
        body: "Confirmed! Also verified that trashed mail cleanup skips assets still referenced by Drive or Chat.\n\n— Thilakeshwaran",
      },
      {
        sender: "vishnuthangaraj",
        to: ["karthik", "thilakeshwaran", "deepak", "vignesh", "rohit"],
        cc: ["arun"],
        offsetMinutesFromStart: 145,
        body: "Great catch on cross-module reference counting. Approved for merge.\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "Orvexa 2.0 Launch Readiness & Marketing Assets",
    hoursAgoStart: 192,
    labels: ["Release", "Important"],
    folder: "Projects",
    turns: [
      {
        sender: "pooja",
        to: ["vishnuthangaraj", "thilakeshwaran", "priya", "ananya", "shreya"],
        cc: ["vignesh", "sneha", "swetha"],
        offsetMinutesFromStart: 0,
        body: "Hi team,\n\nAttached the Orvexa 2.0 launch banner and press-kit summary PDF for final review before next week's product launch.\n\nBest,\nPooja Sundaram",
        attachmentKeys: ["img-product-banner", "pdf-q4-roadmap"],
      },
      {
        sender: "priya",
        to: ["pooja", "vishnuthangaraj", "thilakeshwaran", "ananya", "shreya"],
        cc: ["vignesh", "sneha", "swetha"],
        offsetMinutesFromStart: 60,
        body: "Typography and spacing on the launch banner look balanced! Ready to export at 2x.\n\n— Priya",
      },
      {
        sender: "thilakeshwaran",
        to: ["pooja", "vishnuthangaraj", "priya", "ananya", "shreya"],
        cc: ["vignesh", "sneha", "swetha"],
        offsetMinutesFromStart: 115,
        body: "Updated the changelog endpoints and landing page preview link. Looks good from engineering.\n\n— Thilakeshwaran",
      },
      {
        sender: "vishnuthangaraj",
        to: ["pooja", "thilakeshwaran", "priya", "ananya", "shreya"],
        cc: ["vignesh", "sneha", "swetha"],
        offsetMinutesFromStart: 165,
        body: "Green light from me. Let's coordinate the launch announcement across `#general` and email.\n\n— Vishnu",
        starredFor: ["vishnuthangaraj"],
      },
    ],
  },
  {
    subject: "PostgreSQL Composite Index Tuning on mail_messages & chat_messages",
    hoursAgoStart: 215,
    labels: ["Engineering"],
    folder: "Engineering",
    turns: [
      {
        sender: "harish",
        to: ["vishnuthangaraj", "thilakeshwaran", "arun", "deepak"],
        cc: ["rahul", "karthik"],
        offsetMinutesFromStart: 0,
        body: "Hey team,\n\nAnalyzed `EXPLAIN ANALYZE` on inbox pagination and conversation message loading. With `(conversationId, createdAt)` and `(senderId, sentAt)` indexes, p95 dropped from 140ms to 19ms.\n\n— Harish",
      },
      {
        sender: "arun",
        to: ["harish", "vishnuthangaraj", "thilakeshwaran", "deepak"],
        cc: ["rahul", "karthik"],
        offsetMinutesFromStart: 40,
        body: "Nice! Did we also check `mail_user_states (userId, isRead)` for the unread counter query?\n\n— Arun",
      },
      {
        sender: "thilakeshwaran",
        to: ["harish", "vishnuthangaraj", "arun", "deepak"],
        cc: ["rahul", "karthik"],
        offsetMinutesFromStart: 85,
        body: "Yes, `fetchCounts` runs in <8ms across 10k rows with the existing composite index.\n\n— Thilak",
      },
      {
        sender: "deepak",
        to: ["harish", "vishnuthangaraj", "thilakeshwaran", "arun"],
        cc: ["rahul", "karthik"],
        offsetMinutesFromStart: 130,
        body: "Awesome. Telemetry logged in the SLA report.\n\n— Deepak",
        attachmentKeys: ["pdf-sla-uptime"],
      },
    ],
  },
  {
    subject: "Enterprise Client Pilot: Acme Corp Workspace Provisioning",
    hoursAgoStart: 240,
    labels: ["Work", "Important"],
    folder: "Client Escalations",
    turns: [
      {
        sender: "manoj",
        to: ["vishnuthangaraj", "thilakeshwaran", "shreya", "suresh"],
        cc: ["vignesh", "meera"],
        offsetMinutesFromStart: 0,
        body: "Hi all,\n\nAcme Corp signed off on a 60-seat pilot starting next Monday! Attaching their signed NDA and technical requirements summary.\n\nPlease help verify SSO and custom mail labels for their admin user.\n\nBest,\nManoj Prabhakar",
        attachmentKeys: ["pdf-nda-renewal"],
      },
      {
        sender: "shreya",
        to: ["manoj", "vishnuthangaraj", "thilakeshwaran", "suresh"],
        cc: ["vignesh", "meera"],
        offsetMinutesFromStart: 50,
        body: "Onboarding playbook is ready on the Customer Success side. We'll run a live kickoff call on Tuesday.\n\n— Shreya",
      },
      {
        sender: "vishnuthangaraj",
        to: ["manoj", "thilakeshwaran", "shreya", "suresh"],
        cc: ["vignesh", "meera"],
        offsetMinutesFromStart: 110,
        body: "Great milestone! @Thilak and @Vignesh, please confirm their seed tenant health checks before Friday.\n\n— Vishnu",
      },
      {
        sender: "thilakeshwaran",
        to: ["manoj", "vishnuthangaraj", "shreya", "suresh"],
        cc: ["vignesh", "meera"],
        offsetMinutesFromStart: 160,
        body: "Health checks and custom label presets verified green!\n\n— Thilakeshwaran",
      },
    ],
  },
  {
    subject: "Socket.IO Presence & Real-Time Read Receipts Verification",
    hoursAgoStart: 265,
    labels: ["Engineering", "Work"],
    folder: "Engineering",
    turns: [
      {
        sender: "thilakeshwaran",
        to: ["vignesh", "rohit", "vishnuthangaraj", "meera"],
        cc: ["aravind", "karthik"],
        offsetMinutesFromStart: 0,
        body: "Hi team,\n\nPushed the read-receipt cursor protection so out-of-order socket events never move `lastReadMessageId` backwards.\n\nPlease run a quick multi-tab smoke test on Chat.\n\n— Thilakeshwaran",
      },
      {
        sender: "meera",
        to: ["thilakeshwaran", "vignesh", "rohit", "vishnuthangaraj"],
        cc: ["aravind", "karthik"],
        offsetMinutesFromStart: 45,
        body: "Tested with 3 concurrent browser profiles — DND, Away, and Active presence badges update within 200ms and read ticks stay consistent.\n\n— Meera",
        attachmentKeys: ["img-qa-screenshot"],
      },
      {
        sender: "vignesh",
        to: ["thilakeshwaran", "rohit", "vishnuthangaraj", "meera"],
        cc: ["aravind", "karthik"],
        offsetMinutesFromStart: 95,
        body: "Verified the `@mention` notification payload and unread badge decrement too. Clean!\n\n— Vignesh",
      },
      {
        sender: "vishnuthangaraj",
        to: ["thilakeshwaran", "vignesh", "rohit", "meera"],
        cc: ["aravind", "karthik"],
        offsetMinutesFromStart: 135,
        body: "Nice work everyone. Ready for release.\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "Annual Performance Review Cycle — Guidelines & Self-Assessment",
    hoursAgoStart: 290,
    labels: ["HR & People", "Important"],
    folder: "HR & Operations",
    turns: [
      {
        sender: "ananya",
        to: ["vishnuthangaraj", "thilakeshwaran", "vignesh", "priya", "karthik", "rahul"],
        cc: ["kavitha", "swetha"],
        offsetMinutesFromStart: 0,
        body: "Hi everyone,\n\nOur Q4 annual review window opens next week. Please review the attached HR evaluation rubric PDF and submit your self-assessments by Dec 18.\n\nWarmly,\nAnanya",
        attachmentKeys: ["pdf-hr-hybrid-policy"],
      },
      {
        sender: "priya",
        to: ["ananya", "vishnuthangaraj", "thilakeshwaran", "vignesh", "karthik", "rahul"],
        cc: ["kavitha", "swetha"],
        offsetMinutesFromStart: 70,
        body: "Thanks Ananya! Are peer nominations capped at 3 colleagues this year?\n\n— Priya",
      },
      {
        sender: "kavitha",
        to: ["priya", "ananya", "vishnuthangaraj", "thilakeshwaran", "vignesh", "karthik", "rahul"],
        cc: ["swetha"],
        offsetMinutesFromStart: 110,
        body: "Up to 4 peer reviewers this cycle — ideally 2 inside your squad and 2 cross-functional.\n\n— Kavitha",
      },
      {
        sender: "thilakeshwaran",
        to: ["kavitha", "priya", "ananya", "vishnuthangaraj", "vignesh", "karthik", "rahul"],
        cc: ["swetha"],
        offsetMinutesFromStart: 155,
        body: "Got it, thanks for clarifying!\n\n— Thilak",
      },
    ],
  },
  {
    subject: "API Rate Limiting Policy & Webhook Retry Backoff",
    hoursAgoStart: 320,
    labels: ["Engineering", "Security"],
    folder: "Engineering",
    turns: [
      {
        sender: "deepak",
        to: ["vishnuthangaraj", "thilakeshwaran", "arun", "karthik"],
        cc: ["rahul", "harish"],
        offsetMinutesFromStart: 0,
        body: "Developers,\n\nWe tightened API rate limits on `/auth` and `/mail/send` endpoints and standardized `Retry-After` headers. Details in the attached technical summary.\n\n— Deepak",
        attachmentKeys: ["pdf-security-audit"],
      },
      {
        sender: "thilakeshwaran",
        to: ["deepak", "vishnuthangaraj", "arun", "karthik"],
        cc: ["rahul", "harish"],
        offsetMinutesFromStart: 55,
        body: "Updated our Axios interceptor on the frontend to surface friendly toast messages when 429 is returned.\n\n— Thilak",
      },
      {
        sender: "arun",
        to: ["deepak", "vishnuthangaraj", "thilakeshwaran", "karthik"],
        cc: ["rahul", "harish"],
        offsetMinutesFromStart: 105,
        body: "Integration tests updated and passing in CI.\n\n— Arun",
      },
      {
        sender: "vishnuthangaraj",
        to: ["deepak", "thilakeshwaran", "arun", "karthik"],
        cc: ["rahul", "harish"],
        offsetMinutesFromStart: 160,
        body: "Great defensive improvement. Thanks everyone.\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "KPR Institute Campus Drive 2026 — Interview Panel Schedule",
    hoursAgoStart: 350,
    labels: ["HR & People", "Work"],
    folder: "HR & Operations",
    turns: [
      {
        sender: "vishnuthangaraj",
        to: ["thilakeshwaran", "vignesh", "priya", "ananya", "aravind"],
        cc: ["kavitha", "pooja"],
        offsetMinutesFromStart: 0,
        body: "Hi panel,\n\nWe are visiting KPR Institute of Engineering and Technology for the 2026 Campus Recruitment Drive! Attached is the candidate shortlist & schedule PDF.\n\nLet's finalize technical rounds.\n\nBest,\nVishnu Thangaraj",
        attachmentKeys: ["pdf-offer-confirmation"],
        starredFor: ["thilakeshwaran"],
      },
      {
        sender: "thilakeshwaran",
        to: ["vishnuthangaraj", "vignesh", "priya", "ananya", "aravind"],
        cc: ["kavitha", "pooja"],
        offsetMinutesFromStart: 55,
        body: "Count me in for the Fullstack & Backend system design rounds! I'll prepare two practical TypeScript debugging prompts.\n\n— Thilakeshwaran",
      },
      {
        sender: "vignesh",
        to: ["vishnuthangaraj", "thilakeshwaran", "priya", "ananya", "aravind"],
        cc: ["kavitha", "pooja"],
        offsetMinutesFromStart: 95,
        body: "I'll cover the DSA & SQL problem-solving panel alongside Aravind.\n\n— Vignesh",
      },
      {
        sender: "ananya",
        to: ["vishnuthangaraj", "thilakeshwaran", "vignesh", "priya", "aravind"],
        cc: ["kavitha", "pooja"],
        offsetMinutesFromStart: 145,
        body: "Travel itinerary and hotel bookings are confirmed. Have a great drive!\n\n— Ananya",
      },
    ],
  },
  {
    subject: "Calendar Public Holidays & Recurring Tasks Sync Fix",
    hoursAgoStart: 380,
    labels: ["Engineering", "Release"],
    folder: "Projects",
    turns: [
      {
        sender: "divya",
        to: ["vishnuthangaraj", "thilakeshwaran", "aravind", "rohit"],
        cc: ["meera", "priya"],
        offsetMinutesFromStart: 0,
        body: "Hi team,\n\nFixed an edge case where Asia/Kolkata all-day public holidays shifted by 1 day in week view when timezone preference differed.\n\nScreenshot of the corrected week grid attached.\n\n— Divya",
        attachmentKeys: ["img-sprint-demo"],
      },
      {
        sender: "aravind",
        to: ["divya", "vishnuthangaraj", "thilakeshwaran", "rohit"],
        cc: ["meera", "priya"],
        offsetMinutesFromStart: 45,
        body: "Checked IST, UTC, and PST — all-day holiday events stay pinned to the exact calendar date now.\n\n— Aravind",
      },
      {
        sender: "thilakeshwaran",
        to: ["divya", "vishnuthangaraj", "aravind", "rohit"],
        cc: ["meera", "priya"],
        offsetMinutesFromStart: 90,
        body: "Nice fix! Also verified the right-sidebar Tasks widget refreshes cleanly.\n\n— Thilak",
      },
      {
        sender: "vishnuthangaraj",
        to: ["divya", "thilakeshwaran", "aravind", "rohit"],
        cc: ["meera", "priya"],
        offsetMinutesFromStart: 130,
        body: "Shipped to production. Great attention to detail!\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "Q4 Travel & Equipment Reimbursement Approvals",
    hoursAgoStart: 410,
    labels: ["Finance"],
    folder: "Finance",
    turns: [
      {
        sender: "thilakeshwaran",
        to: ["suresh", "pooja", "vishnuthangaraj"],
        cc: ["kavitha"],
        offsetMinutesFromStart: 0,
        body: "Hi Finance team,\n\nSubmitting the consolidated Q4 hardware & Chennai offsite travel receipts for our Coimbatore pod. Statement PDF attached.\n\nThanks,\nThilakeshwaran",
        attachmentKeys: ["pdf-expense-reimbursement"],
      },
      {
        sender: "pooja",
        to: ["thilakeshwaran", "suresh", "vishnuthangaraj"],
        cc: ["kavitha"],
        offsetMinutesFromStart: 60,
        body: "Received and verified all GST receipts. Queueing for Friday's NEFT batch.\n\n— Pooja",
      },
      {
        sender: "vishnuthangaraj",
        to: ["thilakeshwaran", "suresh", "pooja"],
        cc: ["kavitha"],
        offsetMinutesFromStart: 110,
        body: "Approved from my side.\n\n— Vishnu",
      },
      {
        sender: "suresh",
        to: ["thilakeshwaran", "pooja", "vishnuthangaraj"],
        cc: ["kavitha"],
        offsetMinutesFromStart: 170,
        body: "Disbursement scheduled! Reference ID will be emailed automatically.\n\n— Suresh",
      },
    ],
  },
  {
    subject: "Cloudinary Asset Pipeline & Image Compression Standards",
    hoursAgoStart: 440,
    labels: ["Engineering"],
    folder: "Engineering",
    turns: [
      {
        sender: "rahul",
        to: ["vishnuthangaraj", "thilakeshwaran", "karthik", "priya"],
        cc: ["sneha", "vignesh"],
        offsetMinutesFromStart: 0,
        body: "Team,\n\nEnabled automatic WebP/AVIF negotiation and thumbnail caching for profile avatars and chat images. Sample transformed asset attached.\n\n— Rahul",
        attachmentKeys: ["img-product-banner"],
      },
      {
        sender: "sneha",
        to: ["rahul", "vishnuthangaraj", "thilakeshwaran", "karthik", "priya"],
        cc: ["vignesh"],
        offsetMinutesFromStart: 50,
        body: "Average chat image payload dropped by 64% without visible quality loss!\n\n— Sneha",
      },
      {
        sender: "thilakeshwaran",
        to: ["rahul", "vishnuthangaraj", "karthik", "priya", "sneha"],
        cc: ["vignesh"],
        offsetMinutesFromStart: 95,
        body: "Awesome win for mobile users on slower networks.\n\n— Thilak",
      },
      {
        sender: "vishnuthangaraj",
        to: ["rahul", "thilakeshwaran", "karthik", "priya", "sneha"],
        cc: ["vignesh"],
        offsetMinutesFromStart: 140,
        body: "Agreed — keep the fallback to raw upload for exotic file formats as well.\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "Weekly Engineering Standup Notes — Sprint 47 Retrospective",
    hoursAgoStart: 480,
    labels: ["Work"],
    folder: "Projects",
    turns: [
      {
        sender: "vignesh",
        to: ["vishnuthangaraj", "thilakeshwaran", "aravind", "priya", "karthik", "divya"],
        cc: ["meera", "rohit", "manoj"],
        offsetMinutesFromStart: 0,
        body: "Hi squad,\n\nSprint 47 closed 24 story points ahead of schedule! Attached the retro summary PDF with our top 3 action items for Sprint 48.\n\n— Vignesh",
        attachmentKeys: ["pdf-sprint48-notes"],
      },
      {
        sender: "meera",
        to: ["vignesh", "vishnuthangaraj", "thilakeshwaran", "aravind", "priya", "karthik", "divya"],
        cc: ["rohit", "manoj"],
        offsetMinutesFromStart: 45,
        body: "Action item #2 (automated E2E seed validation) is already drafted in CI.\n\n— Meera",
      },
      {
        sender: "thilakeshwaran",
        to: ["vignesh", "vishnuthangaraj", "aravind", "priya", "karthik", "divya"],
        cc: ["meera", "rohit", "manoj"],
        offsetMinutesFromStart: 90,
        body: "Added the thread-label sync integration tests under Action Item #1 too.\n\n— Thilak",
      },
      {
        sender: "vishnuthangaraj",
        to: ["vignesh", "thilakeshwaran", "aravind", "priya", "karthik", "divya"],
        cc: ["meera", "rohit", "manoj"],
        offsetMinutesFromStart: 135,
        body: "Great velocity this sprint, everyone!\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "Support Triage: Search & Global Chat Indexing Performance",
    hoursAgoStart: 520,
    labels: ["Engineering", "Work"],
    folder: "Client Escalations",
    turns: [
      {
        sender: "shreya",
        to: ["thilakeshwaran", "vishnuthangaraj", "harish", "manoj"],
        cc: ["rohit", "vignesh"],
        offsetMinutesFromStart: 0,
        body: "Hi team,\n\nOne customer with 15k chat messages asked about search latency when filtering `type=MESSAGES`.\n\n— Shreya",
      },
      {
        sender: "harish",
        to: ["shreya", "thilakeshwaran", "vishnuthangaraj", "manoj"],
        cc: ["rohit", "vignesh"],
        offsetMinutesFromStart: 35,
        body: "Recommended adding a pg_trgm GIN index on `chat_messages.content` and `mail_messages.subject` for instant `ILIKE` lookups.\n\n— Harish",
      },
      {
        sender: "thilakeshwaran",
        to: ["shreya", "vishnuthangaraj", "harish", "manoj"],
        cc: ["rohit", "vignesh"],
        offsetMinutesFromStart: 75,
        body: "Tested `pg_trgm` locally — global search dropped from 260ms to 14ms! Adding it to our next migration.\n\n— Thilakeshwaran",
      },
      {
        sender: "vishnuthangaraj",
        to: ["shreya", "thilakeshwaran", "harish", "manoj"],
        cc: ["rohit", "vignesh"],
        offsetMinutesFromStart: 120,
        body: "Let's ship that in the maintenance window this Sunday.\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "Sunday Database Cluster Upgrade & Maintenance Window",
    hoursAgoStart: 560,
    labels: ["Important", "Security"],
    folder: "Engineering",
    turns: [
      {
        sender: "deepak",
        to: ["vishnuthangaraj", "thilakeshwaran", "rahul", "arun", "suresh"],
        cc: ["vignesh", "karthik", "kavitha"],
        offsetMinutesFromStart: 0,
        body: "All,\n\nScheduled PostgreSQL 17 minor patch upgrade this Sunday 02:00–02:30 UTC. Read replicas will failover cleanly with <30s write pause.\n\n— Deepak",
      },
      {
        sender: "rahul",
        to: ["deepak", "vishnuthangaraj", "thilakeshwaran", "arun", "suresh"],
        cc: ["vignesh", "karthik", "kavitha"],
        offsetMinutesFromStart: 45,
        body: "Pre-upgrade snapshot verified and status page banner scheduled.\n\n— Rahul",
      },
      {
        sender: "thilakeshwaran",
        to: ["deepak", "vishnuthangaraj", "rahul", "arun", "suresh"],
        cc: ["vignesh", "karthik", "kavitha"],
        offsetMinutesFromStart: 90,
        body: "I'll be on call during the window to run Mail & Chat smoke checks immediately after failover.\n\n— Thilakeshwaran",
      },
      {
        sender: "vishnuthangaraj",
        to: ["deepak", "thilakeshwaran", "rahul", "arun", "suresh"],
        cc: ["vignesh", "karthik", "kavitha"],
        offsetMinutesFromStart: 135,
        body: "Thanks for owning the on-call verification, Thilak and Deepak.\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "Design Critique: Inbox Attachment Lightbox & PDF Preview",
    hoursAgoStart: 600,
    labels: ["Work", "Engineering"],
    folder: "Projects",
    turns: [
      {
        sender: "sneha",
        to: ["priya", "thilakeshwaran", "vishnuthangaraj", "swetha"],
        cc: ["divya", "ananya"],
        offsetMinutesFromStart: 0,
        body: "Hey team,\n\nSharing the updated lightbox modal design for Mail attachments — supports inline PDF iframe preview, image zoom, Escape-to-close, and Save to Drive.\n\nMockup & spec attached.\n\n— Sneha",
        attachmentKeys: ["img-design-mockup", "pdf-design-specs"],
      },
      {
        sender: "swetha",
        to: ["sneha", "priya", "thilakeshwaran", "vishnuthangaraj"],
        cc: ["divya", "ananya"],
        offsetMinutesFromStart: 40,
        body: "Love the dog-ear card fold on the attachment thumbnails! Keyboard accessibility looks solid too.\n\n— Swetha",
      },
      {
        sender: "thilakeshwaran",
        to: ["sneha", "priya", "vishnuthangaraj", "swetha"],
        cc: ["divya", "ananya"],
        offsetMinutesFromStart: 85,
        body: "Implemented `MailAttachmentModal.tsx` and verified inline PDF rendering across Chrome and Firefox.\n\n— Thilak",
      },
      {
        sender: "vishnuthangaraj",
        to: ["sneha", "priya", "thilakeshwaran", "swetha"],
        cc: ["divya", "ananya"],
        offsetMinutesFromStart: 130,
        body: "Tested it just now — super snappy! Great collab between Design and Frontend.\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "Orvexa Workspace Admin Audit & Role Permissions Review",
    hoursAgoStart: 640,
    labels: ["Security", "Important"],
    folder: "HR & Operations",
    turns: [
      {
        sender: "kavitha",
        to: ["vishnuthangaraj", "thilakeshwaran", "suresh", "deepak"],
        cc: ["ananya"],
        offsetMinutesFromStart: 0,
        body: "Hi Vishnu,\n\nCompleting the quarterly workspace RBAC audit. Please confirm the current list of Admins and Channel Owners.\n\n— Kavitha",
      },
      {
        sender: "vishnuthangaraj",
        to: ["kavitha", "thilakeshwaran", "suresh", "deepak"],
        cc: ["ananya"],
        offsetMinutesFromStart: 50,
        body: "Confirmed: Admin role remains restricted, with Thilak, Vignesh, and Deepak as co-admins across core engineering spaces.\n\n— Vishnu",
      },
      {
        sender: "thilakeshwaran",
        to: ["kavitha", "vishnuthangaraj", "suresh", "deepak"],
        cc: ["ananya"],
        offsetMinutesFromStart: 95,
        body: "Verified audit logs capture all role updates and soft-deletes cleanly.\n\n— Thilak",
      },
      {
        sender: "deepak",
        to: ["kavitha", "vishnuthangaraj", "thilakeshwaran", "suresh"],
        cc: ["ananya"],
        offsetMinutesFromStart: 140,
        body: "Audit export archived in Drive compliance vault.\n\n— Deepak",
      },
    ],
  },
  {
    subject: "Lunch & Learn: Orchestrating Multi-Agent AI Workflows",
    hoursAgoStart: 690,
    labels: ["Work"],
    folder: "Projects",
    turns: [
      {
        sender: "aravind",
        to: ["vishnuthangaraj", "thilakeshwaran", "vignesh", "priya", "karthik", "rahul"],
        cc: ["ananya", "sneha", "divya", "rohit"],
        offsetMinutesFromStart: 0,
        body: "Hey everyone!\n\nThis Thursday at 1:00 PM IST we're hosting a Lunch & Learn on building reliable multi-agent workflows and tool-calling pipelines. Pizza & coffee in the lounge + LiveKit stream!\n\n— Aravind",
        attachmentKeys: ["img-hackathon-lunch"],
      },
      {
        sender: "thilakeshwaran",
        to: ["aravind", "vishnuthangaraj", "vignesh", "priya", "karthik", "rahul"],
        cc: ["ananya", "sneha", "divya", "rohit"],
        offsetMinutesFromStart: 40,
        body: "Excited for this! Can you share the slide deck PDF ahead of time?\n\n— Thilak",
      },
      {
        sender: "aravind",
        to: ["thilakeshwaran", "vishnuthangaraj", "vignesh", "priya", "karthik", "rahul"],
        cc: ["ananya", "sneha", "divya", "rohit"],
        offsetMinutesFromStart: 80,
        body: "Sure thing — attached the walkthrough outline PDF!\n\n— Aravind",
        attachmentKeys: ["pdf-mail-v2-adr"],
      },
      {
        sender: "vishnuthangaraj",
        to: ["aravind", "thilakeshwaran", "vignesh", "priya", "karthik", "rahul"],
        cc: ["ananya", "sneha", "divya", "rohit"],
        offsetMinutesFromStart: 120,
        body: "Great session — see everyone at 1 PM!\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "GitHub Actions CI Caching & Monorepo Build Speedup",
    hoursAgoStart: 730,
    labels: ["Engineering"],
    folder: "Engineering",
    turns: [
      {
        sender: "rohit",
        to: ["thilakeshwaran", "vishnuthangaraj", "vignesh", "rahul"],
        cc: ["arun", "harish", "meera"],
        offsetMinutesFromStart: 0,
        body: "Team,\n\nSwitched our pnpm store and Vite build cache in CI — average PR check duration dropped from 6m 40s to 2m 05s.\n\n— Rohit",
      },
      {
        sender: "arun",
        to: ["rohit", "thilakeshwaran", "vishnuthangaraj", "vignesh", "rahul"],
        cc: ["harish", "meera"],
        offsetMinutesFromStart: 35,
        body: "Huge quality-of-life improvement! Prisma generate step also caches cleanly now.\n\n— Arun",
      },
      {
        sender: "thilakeshwaran",
        to: ["rohit", "vishnuthangaraj", "vignesh", "rahul", "arun"],
        cc: ["harish", "meera"],
        offsetMinutesFromStart: 75,
        body: "Saw the speedup on my latest Mail PR — 1m 58s end-to-end!\n\n— Thilak",
      },
      {
        sender: "vishnuthangaraj",
        to: ["rohit", "thilakeshwaran", "vignesh", "rahul", "arun"],
        cc: ["harish", "meera"],
        offsetMinutesFromStart: 115,
        body: "Awesome optimization, Rohit.\n\n— Vishnu",
      },
    ],
  },
  {
    subject: "Monthly All-Hands Deck & Product Demo Lineup (Dec 2026)",
    hoursAgoStart: 780,
    labels: ["Important", "Work"],
    folder: "Projects",
    turns: [
      {
        sender: "vishnuthangaraj",
        to: ["thilakeshwaran", "vignesh", "priya", "ananya", "suresh", "manoj"],
        cc: ["kavitha", "pooja", "shreya"],
        offsetMinutesFromStart: 0,
        body: "Hi everyone,\n\nDrafting the December All-Hands agenda. We'll cover Q4 growth metrics, Orvexa 2.0 launch highlights, and live demos from Mail, Chat, and Meet.\n\nPlease drop your demo slides in the shared folder.\n\nBest,\nVishnu",
        attachmentKeys: ["pdf-q4-roadmap"],
      },
      {
        sender: "priya",
        to: ["vishnuthangaraj", "thilakeshwaran", "vignesh", "ananya", "suresh", "manoj"],
        cc: ["kavitha", "pooja", "shreya"],
        offsetMinutesFromStart: 50,
        body: "Added the Design System 2.0 showcase slides and updated screenshots.\n\n— Priya",
        attachmentKeys: ["img-sprint-demo"],
      },
      {
        sender: "thilakeshwaran",
        to: ["vishnuthangaraj", "vignesh", "priya", "ananya", "suresh", "manoj"],
        cc: ["kavitha", "pooja", "shreya"],
        offsetMinutesFromStart: 95,
        body: "I'll demo the multi-person Mail threads + instant Chat attachment Save-to-Drive flow.\n\n— Thilakeshwaran",
      },
      {
        sender: "ananya",
        to: ["vishnuthangaraj", "thilakeshwaran", "vignesh", "priya", "suresh", "manoj"],
        cc: ["kavitha", "pooja", "shreya"],
        offsetMinutesFromStart: 140,
        body: "Calendar invite sent to the entire company!\n\n— Ananya",
      },
    ],
  },
];

interface AnnouncementBlueprint {
  subject: string;
  sender: string;
  hoursAgo: number;
  body: string;
  labels: string[];
  folder: string;
  attachmentKeys?: string[];
  starredFor?: string[];
  unreadFor?: string[];
  includeBcc?: boolean;
}

const COMPANY_ANNOUNCEMENTS: AnnouncementBlueprint[] = [
  {
    subject: "Welcome to Orvexa 2.0 — Company-Wide Rollout Complete",
    sender: "vishnuthangaraj",
    hoursAgo: 4,
    body: "Team,\n\nWe are live on Orvexa 2.0! Thank you to every engineer, designer, QA, and ops member who contributed to this milestone.\n\nAttached is the official launch banner and Q4 engineering roadmap.\n\nWarmly,\nVishnu Thangaraj",
    labels: ["Important", "Release"],
    folder: "Projects",
    attachmentKeys: ["img-product-banner", "pdf-q4-roadmap"],
    starredFor: ["thilakeshwaran"],
    unreadFor: ["thilakeshwaran"],
  },
  {
    subject: "Production Release v2.4.8 — Mail Labels & Chat Mentions",
    sender: "thilakeshwaran",
    hoursAgo: 7,
    body: "Hi everyone,\n\nRelease v2.4.8 has been promoted to production with thread-scoped Mail labels, Chat @mentions, and faster attachment previews.\n\nRelease notes PDF attached.\n\nBest,\nThilakeshwaran",
    labels: ["Release", "Engineering"],
    folder: "Engineering",
    attachmentKeys: ["pdf-sprint48-notes"],
    starredFor: ["vishnuthangaraj"],
    unreadFor: ["vishnuthangaraj"],
  },
  {
    subject: "Stripe Payout Processed — November Partner Settlement",
    sender: "suresh",
    hoursAgo: 15,
    body: "Finance Notice:\n\nNovember enterprise partner settlement ($42,850.00) has cleared into the primary treasury account. Statement PDF attached for leadership records.\n\nRegards,\nSuresh",
    labels: ["Finance"],
    folder: "Finance",
    attachmentKeys: ["pdf-finance-invoice"],
    unreadFor: ["vishnuthangaraj"],
    includeBcc: true,
  },
  {
    subject: "AWS CloudWatch: Zero P1 Incidents in November 2026",
    sender: "deepak",
    hoursAgo: 22,
    body: "Operations Update:\n\nNovember closed with 99.98% uptime and zero Sev-1 incidents across API, WebSockets, and LiveKit SFU nodes. SLA compliance report attached.\n\n— Infrastructure Team",
    labels: ["Engineering", "Important"],
    folder: "Engineering",
    attachmentKeys: ["pdf-sla-uptime"],
    unreadFor: ["vishnuthangaraj", "thilakeshwaran"],
  },
  {
    subject: "Office Facilities: New Coimbatore Hub Access Badges Ready",
    sender: "swetha",
    hoursAgo: 31,
    body: "Hi team,\n\nRFID access badges for the expanded Coimbatore floor are ready at the front desk. Photo of the new workspace pods attached!\n\nCheers,\nSwetha",
    labels: ["HR & People"],
    folder: "HR & Operations",
    attachmentKeys: ["img-office-workspace"],
    unreadFor: ["thilakeshwaran"],
  },
  {
    subject: "Quarterly Vendor Compliance & NDA Renewal Reminder",
    sender: "pooja",
    hoursAgo: 52,
    body: "Dear leads,\n\nPlease ensure any external contractor renewals use the updated 2026 Vendor NDA template attached below.\n\nBest,\nPooja",
    labels: ["Security", "Finance"],
    folder: "Finance",
    attachmentKeys: ["pdf-nda-renewal"],
    includeBcc: true,
  },
  {
    subject: "Code Freeze Window — Sprint 48 Release Candidate",
    sender: "vignesh",
    hoursAgo: 68,
    body: "Engineering,\n\nCode freeze for RC-48 starts tomorrow at 18:00 IST. Only blocker fixes reviewed by 2 leads will be cherry-picked.\n\n— Vignesh",
    labels: ["Release", "Urgent"],
    folder: "Engineering",
    unreadFor: ["thilakeshwaran"],
  },
  {
    subject: "Customer Delight: 96% CSAT Score in Q4 Beta Survey",
    sender: "shreya",
    hoursAgo: 84,
    body: "Team,\n\nCustomers rated the new Mail attachment lightbox and Drive integration 4.8/5 in our Q4 beta feedback survey! Huge kudos to everyone.\n\n— Shreya",
    labels: ["Work", "Important"],
    folder: "Client Escalations",
    attachmentKeys: ["img-qa-screenshot"],
    starredFor: ["vishnuthangaraj", "thilakeshwaran"],
  },
  {
    subject: "Orvexa Engineering Summit 2026 — Photo Album & Highlights",
    sender: "aravind",
    hoursAgo: 112,
    body: "Folks,\n\nSharing two favorite snapshots from the Engineering Summit in Chennai! Thanks for making it memorable.\n\n— Aravind",
    labels: ["HR & People"],
    folder: "Projects",
    attachmentKeys: ["img-team-offsite", "img-brand-badge"],
  },
  {
    subject: "Updated Travel & Per-Diem Policy for 2027 Offsites",
    sender: "kavitha",
    hoursAgo: 132,
    body: "Hi everyone,\n\nPlease find attached the updated 2027 travel & hybrid policy handbook for upcoming engineering offsites and campus drives.\n\nRegards,\nKavitha",
    labels: ["HR & People", "Finance"],
    folder: "HR & Operations",
    attachmentKeys: ["pdf-hr-hybrid-policy"],
  },
  {
    subject: "Redis & Postgres Backup Restore Drill — Passed",
    sender: "rahul",
    hoursAgo: 156,
    body: "Team,\n\nCompleted our monthly point-in-time recovery drill on staging. Full restore + Prisma schema integrity verified in 4m 12s.\n\n— Rahul",
    labels: ["Security", "Engineering"],
    folder: "Engineering",
    attachmentKeys: ["img-redis-metrics"],
  },
  {
    subject: "Design System Figma Library v2.1 Component Audit",
    sender: "priya",
    hoursAgo: 185,
    body: "Hi frontend devs,\n\nPublished v2.1 with updated focus rings, mail row density tokens, and chat reaction pills. Spec PDF attached.\n\n— Priya",
    labels: ["Work"],
    folder: "Projects",
    attachmentKeys: ["pdf-design-specs", "img-design-mockup"],
  },
  {
    subject: "Welcome Swag Kits Shipped to All Remote Engineers!",
    sender: "ananya",
    hoursAgo: 210,
    body: "Hey team,\n\nYour Orvexa 2.0 hoodies and desk mats have shipped! Sneak peek attached.\n\nEnjoy!\nAnanya",
    labels: ["HR & People"],
    folder: "HR & Operations",
    attachmentKeys: ["img-sneaker-swag"],
    starredFor: ["thilakeshwaran"],
  },
  {
    subject: "Q4 Architecture Review Board — Upcoming Proposals",
    sender: "karthik",
    hoursAgo: 250,
    body: "Hello architects,\n\nSubmitting two RFCs for next week's ARB: Drive collaborative comments v2 and Mail scheduled send worker.\n\n— Karthik",
    labels: ["Engineering"],
    folder: "Engineering",
    attachmentKeys: ["pdf-mail-v2-adr"],
  },
  {
    subject: "Automated QA Suite Coverage Crossed 88% Across API Modules",
    sender: "meera",
    hoursAgo: 280,
    body: "Happy Friday!\n\nIntegration test coverage across Mail, Chat, Calendar, and Drive reached 88.4%. Report screenshot attached.\n\n— Meera",
    labels: ["Engineering", "Release"],
    folder: "Engineering",
    attachmentKeys: ["img-qa-screenshot"],
  },
];

export const seedMails = async (users: SeedUser[]) => {
  if (users.length === 0) {
    console.log("[SEED] No users provided for mail seeding.");
    return;
  }

  const { admin: vishnu, thilak, byUsername } = findKeySeedUsers(users);
  const resolveUser = (username: string): SeedUser =>
    byUsername.get(username.toLowerCase()) ?? users[0]!;

  console.log(
    `[SEED] Starting rich company mail seeding (Admin: ${vishnu.username}, Featured: ${thilak.username}, Total users: ${users.length})...`,
  );

  // 1. Clean existing mail records idempotently without disturbing FileAssets or other modules
  await prisma.mailMessage.deleteMany();
  await prisma.mailDraft.deleteMany();
  await prisma.mailFolder.deleteMany();
  await prisma.mailLabel.deleteMany();

  // 2. Ensure verified small PDF & image FileAssets exist
  const assets = await ensureSeedFileAssets(users);
  console.log(
    `[SEED] Ready with ${assets.pdfs.length} PDFs and ${assets.images.length} images (all verified small internet assets).`,
  );

  // 3. Seed Labels and Folders for every user
  const userLabelsMap = new Map<string, Map<string, bigint>>();
  const userFoldersMap = new Map<string, Map<string, bigint>>();

  for (const user of users) {
    const labelMap = new Map<string, bigint>();
    for (const lbl of LABELS_CONFIG) {
      const created = await prisma.mailLabel.create({
        data: {
          userId: user.id,
          name: lbl.name,
          color: lbl.color,
        },
      });
      labelMap.set(lbl.name, created.id);
    }
    userLabelsMap.set(user.id.toString(), labelMap);

    const folderMap = new Map<string, bigint>();
    for (const folderName of FOLDERS_CONFIG) {
      const created = await prisma.mailFolder.create({
        data: {
          userId: user.id,
          name: folderName,
        },
      });
      folderMap.set(folderName, created.id);
    }
    userFoldersMap.set(user.id.toString(), folderMap);
  }

  const now = Date.now();
  const createdThreadRootIds: bigint[] = [];
  const createdSampleMessagesForDraftReplies: Array<{
    id: bigint;
    subject: string;
    senderId: bigint;
    recipientIds: bigint[];
  }> = [];

  const attachLabelsAndFolder = async (
    messageId: bigint,
    participantIds: bigint[],
    labelNames: string[],
    folderName: string,
    sentAt: Date,
  ) => {
    const labelRows: Array<{
      userId: bigint;
      messageId: bigint;
      labelId: bigint;
      createdAt: Date;
    }> = [];
    const folderRows: Array<{
      folderId: bigint;
      messageId: bigint;
      createdAt: Date;
    }> = [];

    for (const uid of participantIds) {
      const uLabels = userLabelsMap.get(uid.toString());
      if (uLabels) {
        for (const lName of labelNames) {
          const lid = uLabels.get(lName);
          if (lid) {
            labelRows.push({
              userId: uid,
              messageId,
              labelId: lid,
              createdAt: sentAt,
            });
          }
        }
      }

      const uFolders = userFoldersMap.get(uid.toString());
      const fid = uFolders?.get(folderName);
      if (fid) {
        folderRows.push({
          folderId: fid,
          messageId,
          createdAt: sentAt,
        });
      }
    }

    if (labelRows.length > 0) {
      await prisma.mailMessageLabel.createMany({
        data: labelRows,
        skipDuplicates: true,
      });
    }
    if (folderRows.length > 0) {
      await prisma.mailFolderMessage.createMany({
        data: folderRows,
        skipDuplicates: true,
      });
    }
  };

  // 4. Seed 29 multi-person realistic company conversation threads (~116 messages)
  for (let tIdx = 0; tIdx < COMPANY_MAIL_THREADS.length; tIdx++) {
    const thread = COMPANY_MAIL_THREADS[tIdx]!;
    const threadStartMs = now - thread.hoursAgoStart * 3600 * 1000;
    let threadId: bigint | null = null;
    let prevMessageId: bigint | null = null;

    for (let turnIdx = 0; turnIdx < thread.turns.length; turnIdx++) {
      const turn = thread.turns[turnIdx]!;
      const sender = resolveUser(turn.sender);
      const sentAt = new Date(
        threadStartMs + turn.offsetMinutesFromStart * 60 * 1000,
      );
      const subject =
        turnIdx === 0 ? thread.subject : `Re: ${thread.subject}`;

      // Deduplicate recipients (TO > CC > BCC) and exclude sender
      const recipientMap = new Map<bigint, "TO" | "CC" | "BCC">();
      for (const u of turn.to) {
        const usr = resolveUser(u);
        if (usr.id !== sender.id) recipientMap.set(usr.id, "TO");
      }
      for (const u of turn.cc ?? []) {
        const usr = resolveUser(u);
        if (usr.id !== sender.id && !recipientMap.has(usr.id)) {
          recipientMap.set(usr.id, "CC");
        }
      }
      for (const u of turn.bcc ?? []) {
        const usr = resolveUser(u);
        if (usr.id !== sender.id && !recipientMap.has(usr.id)) {
          recipientMap.set(usr.id, "BCC");
        }
      }

      const msg: { id: bigint } = await prisma.mailMessage.create({
        data: {
          senderId: sender.id,
          threadId,
          parentMessageId: prevMessageId,
          subject,
          body: turn.body,
          sentAt,
          createdAt: sentAt,
          updatedAt: sentAt,
        },
        select: { id: true },
      });

      if (!threadId) {
        const rootThreadId = msg.id;
        threadId = rootThreadId;
        await prisma.mailMessage.update({
          where: { id: msg.id },
          data: { threadId: rootThreadId },
        });
        createdThreadRootIds.push(rootThreadId);
      }
      prevMessageId = msg.id;

      const recipientEntries = Array.from(recipientMap.entries()).map(
        ([userId, recipientType]) => ({
          messageId: msg.id,
          userId,
          recipientType,
          createdAt: sentAt,
        }),
      );

      if (recipientEntries.length > 0) {
        await prisma.mailRecipient.createMany({
          data: recipientEntries,
          skipDuplicates: true,
        });
      }

      const starredSet = new Set(
        (turn.starredFor ?? []).map((u) => resolveUser(u).id.toString()),
      );
      const unreadSet = new Set(
        (turn.unreadFor ?? []).map((u) => resolveUser(u).id.toString()),
      );

      const states = [
        {
          messageId: msg.id,
          userId: sender.id,
          isRead: true,
          readAt: sentAt,
          isStarred: starredSet.has(sender.id.toString()),
          isArchived: false,
          isTrashed: false,
          trashedAt: null,
          createdAt: sentAt,
          updatedAt: sentAt,
        },
        ...recipientEntries.map((r) => {
          const isUnread = unreadSet.has(r.userId.toString());
          return {
            messageId: msg.id,
            userId: r.userId,
            isRead: !isUnread,
            readAt: isUnread ? null : new Date(sentAt.getTime() + 180_000),
            isStarred: starredSet.has(r.userId.toString()),
            isArchived: false,
            isTrashed: false,
            trashedAt: null,
            createdAt: sentAt,
            updatedAt: sentAt,
          };
        }),
      ];

      await prisma.mailUserState.createMany({
        data: states,
        skipDuplicates: true,
      });

      if (turn.attachmentKeys && turn.attachmentKeys.length > 0) {
        const attachmentData = turn.attachmentKeys
          .map((key) => assets.byKey.get(key))
          .filter((a): a is SeedAssetRecord => Boolean(a))
          .map((a) => ({
            messageId: msg.id,
            assetId: a.id,
            createdAt: sentAt,
          }));

        if (attachmentData.length > 0) {
          await prisma.mailAttachment.createMany({
            data: attachmentData,
            skipDuplicates: true,
          });
        }
      }

      const allParticipantIds = [
        sender.id,
        ...recipientEntries.map((r) => r.userId),
      ];
      await attachLabelsAndFolder(
        msg.id,
        allParticipantIds,
        thread.labels,
        thread.folder,
        sentAt,
      );

      if (turnIdx === thread.turns.length - 1) {
        createdSampleMessagesForDraftReplies.push({
          id: msg.id,
          subject: thread.subject,
          senderId: sender.id,
          recipientIds: recipientEntries.map((r) => r.userId),
        });
      }
    }
  }

  // 5. Seed 15 Company-Wide Announcements (reaches Vishnu, Thilak & all employees)
  for (let aIdx = 0; aIdx < COMPANY_ANNOUNCEMENTS.length; aIdx++) {
    const ann = COMPANY_ANNOUNCEMENTS[aIdx]!;
    const sender = resolveUser(ann.sender);
    const sentAt = new Date(now - ann.hoursAgo * 3600 * 1000);

    const msg = await prisma.mailMessage.create({
      data: {
        senderId: sender.id,
        subject: ann.subject,
        body: ann.body,
        sentAt,
        createdAt: sentAt,
        updatedAt: sentAt,
      },
    });
    await prisma.mailMessage.update({
      where: { id: msg.id },
      data: { threadId: msg.id },
    });

    const otherEmployees = users.filter((u) => u.id !== sender.id);
    const recipientRows = otherEmployees.map((u, idx) => ({
      messageId: msg.id,
      userId: u.id,
      recipientType: (ann.includeBcc && idx >= otherEmployees.length - 3
        ? "BCC"
        : idx < 8
          ? "TO"
          : "CC") as "TO" | "CC" | "BCC",
      createdAt: sentAt,
    }));

    await prisma.mailRecipient.createMany({
      data: recipientRows,
      skipDuplicates: true,
    });

    const starredSet = new Set(
      (ann.starredFor ?? []).map((u) => resolveUser(u).id.toString()),
    );
    const unreadSet = new Set(
      (ann.unreadFor ?? []).map((u) => resolveUser(u).id.toString()),
    );

    await prisma.mailUserState.createMany({
      data: [
        {
          messageId: msg.id,
          userId: sender.id,
          isRead: true,
          readAt: sentAt,
          isStarred: starredSet.has(sender.id.toString()),
          isArchived: false,
          isTrashed: false,
          trashedAt: null,
          createdAt: sentAt,
          updatedAt: sentAt,
        },
        ...recipientRows.map((r) => {
          const isUnread = unreadSet.has(r.userId.toString());
          return {
            messageId: msg.id,
            userId: r.userId,
            isRead: !isUnread,
            readAt: isUnread ? null : new Date(sentAt.getTime() + 300_000),
            isStarred: starredSet.has(r.userId.toString()),
            isArchived: false,
            isTrashed: false,
            trashedAt: null,
            createdAt: sentAt,
            updatedAt: sentAt,
          };
        }),
      ],
      skipDuplicates: true,
    });

    if (ann.attachmentKeys && ann.attachmentKeys.length > 0) {
      const attRows = ann.attachmentKeys
        .map((k) => assets.byKey.get(k))
        .filter((a): a is SeedAssetRecord => Boolean(a))
        .map((a) => ({
          messageId: msg.id,
          assetId: a.id,
          createdAt: sentAt,
        }));
      if (attRows.length > 0) {
        await prisma.mailAttachment.createMany({
          data: attRows,
          skipDuplicates: true,
        });
      }
    }

    await attachLabelsAndFolder(
      msg.id,
      users.map((u) => u.id),
      ann.labels,
      ann.folder,
      sentAt,
    );
  }

  // 6. Seed additional multi-person squad threads so BOTH vishnuthangaraj and thilakeshwaran
  // comfortably exceed 80+ inbox messages (targeting ~110+ inbox mails each) with rich attachments
  const SQUAD_PROJECTS = [
    {
      topic: "Orvexa Drive Permission Sharing & Link Expiry",
      folder: "Projects",
      labels: ["Engineering", "Work"],
      members: ["vignesh", "priya", "karthik", "divya", "rohit"],
      pdfKey: "pdf-q4-roadmap",
      imgKey: "img-sprint-demo",
    },
    {
      topic: "Mail Compose Inline Attachment Upload Progress",
      folder: "Engineering",
      labels: ["Engineering", "Release"],
      members: ["sneha", "ananya", "meera", "arun", "swetha"],
      pdfKey: "pdf-mail-v2-adr",
      imgKey: "img-design-mockup",
    },
    {
      topic: "Meet Host Moderation & Lobby Approval Queue",
      folder: "Projects",
      labels: ["Work", "Release"],
      members: ["aravind", "manoj", "harish", "pooja", "shreya"],
      pdfKey: "pdf-livekit-telemetry",
      imgKey: "img-qa-screenshot",
    },
    {
      topic: "Production Telemetry & Alert Threshold Calibration",
      folder: "Engineering",
      labels: ["Security", "Engineering"],
      members: ["deepak", "rahul", "suresh", "kavitha", "arun"],
      pdfKey: "pdf-sla-uptime",
      imgKey: "img-redis-metrics",
    },
    {
      topic: "Enterprise Billing & Annual Subscription Invoices",
      folder: "Finance",
      labels: ["Finance", "Important"],
      members: ["suresh", "pooja", "kavitha", "manoj", "shreya"],
      pdfKey: "pdf-finance-invoice",
      imgKey: "img-product-banner",
    },
    {
      topic: "Team Onboarding Documentation & Architecture Diagrams",
      folder: "HR & Operations",
      labels: ["HR & People", "Work"],
      members: ["ananya", "kavitha", "divya", "swetha", "vignesh"],
      pdfKey: "pdf-offer-confirmation",
      imgKey: "img-architecture-preview",
    },
    {
      topic: "Mobile Web Responsive Layout & Touch Gestures",
      folder: "Projects",
      labels: ["Work", "Urgent"],
      members: ["priya", "rohit", "sneha", "meera", "shreya"],
      pdfKey: "pdf-design-specs",
      imgKey: "img-mobile-bug",
    },
    {
      topic: "Vendor Security Questionnaire & SOC2 Readiness",
      folder: "Client Escalations",
      labels: ["Security", "Important"],
      members: ["deepak", "karthik", "kavitha", "suresh", "harish"],
      pdfKey: "pdf-security-audit",
      imgKey: "img-brand-badge",
    },
  ];

  // 8 squad threads x 4 messages = 32 messages (both vishnu & thilak receive 3 in each = 24+ more inbox each)
  for (let sIdx = 0; sIdx < SQUAD_PROJECTS.length; sIdx++) {
    const proj = SQUAD_PROJECTS[sIdx]!;
    const squadUsers = proj.members.map(resolveUser);
    const participants = [vishnu, thilak, ...squadUsers];
    const startMs = now - (45 + sIdx * 28) * 3600 * 1000;

    // Rotation of 4 speakers so both Vishnu and Thilak receive 3 messages & send 1 (or colleagues send 2, Vishnu sends 1, Thilak sends 1)
    const speakers: SeedUser[] = [
      squadUsers[0]!,
      thilak,
      squadUsers[1]!,
      vishnu,
      squadUsers[2]!,
    ];

    let threadId: bigint | null = null;
    let prevId: bigint | null = null;

    for (let turn = 0; turn < speakers.length; turn++) {
      const speaker = speakers[turn]!;
      const sentAt = new Date(startMs + turn * 48 * 60 * 1000);
      const subject = turn === 0 ? proj.topic : `Re: ${proj.topic}`;

      const toList = participants.filter((p) => p.id !== speaker.id).slice(0, 4);
      const ccList = participants.filter(
        (p) => p.id !== speaker.id && !toList.some((t) => t.id === p.id),
      );

      const bodyByTurn = [
        `Hi team,\n\nKicking off our review thread for "${proj.topic}". Please check the attached document and share any feedback from your module.\n\nBest,\n${speaker.fullName}`,
        `Thanks for initiating this! I reviewed the implementation details and attached the visual reference so everyone is aligned on the expected behavior.\n\nBest,\n${speaker.fullName}`,
        `Looks solid from my side. Verified edge cases against our staging environment and left minor notes for the final pass.\n\nRegards,\n${speaker.fullName}`,
        `Great collaboration here, team. Let's wrap up the remaining checklist items before our Friday sync.\n\nBest,\n${speaker.fullName}`,
        `All checks passed and PR is merged into main. Marking this thread ready for Sprint 48 sign-off.\n\nCheers,\n${speaker.fullName}`,
      ][turn]!;

      const msg: { id: bigint } = await prisma.mailMessage.create({
        data: {
          senderId: speaker.id,
          threadId,
          parentMessageId: prevId,
          subject,
          body: bodyByTurn,
          sentAt,
          createdAt: sentAt,
          updatedAt: sentAt,
        },
        select: { id: true },
      });

      if (!threadId) {
        const rootThreadId = msg.id;
        threadId = rootThreadId;
        await prisma.mailMessage.update({
          where: { id: msg.id },
          data: { threadId: rootThreadId },
        });
      }
      prevId = msg.id;

      const recips = [
        ...toList.map((u) => ({
          messageId: msg.id,
          userId: u.id,
          recipientType: "TO" as const,
          createdAt: sentAt,
        })),
        ...ccList.map((u) => ({
          messageId: msg.id,
          userId: u.id,
          recipientType: "CC" as const,
          createdAt: sentAt,
        })),
      ];

      await prisma.mailRecipient.createMany({
        data: recips,
        skipDuplicates: true,
      });

      const states = [
        {
          messageId: msg.id,
          userId: speaker.id,
          isRead: true,
          readAt: sentAt,
          isStarred: turn === 3 && sIdx % 2 === 0,
          isArchived: false,
          isTrashed: false,
          trashedAt: null,
          createdAt: sentAt,
          updatedAt: sentAt,
        },
        ...recips.map((r) => {
          const markUnread =
            sIdx < 3 &&
            turn >= 3 &&
            (r.userId === vishnu.id || r.userId === thilak.id);
          const markStarred =
            turn === 0 &&
            sIdx % 3 === 0 &&
            (r.userId === vishnu.id || r.userId === thilak.id);
          return {
            messageId: msg.id,
            userId: r.userId,
            isRead: !markUnread,
            readAt: markUnread ? null : new Date(sentAt.getTime() + 240_000),
            isStarred: markStarred,
            isArchived: false,
            isTrashed: false,
            trashedAt: null,
            createdAt: sentAt,
            updatedAt: sentAt,
          };
        }),
      ];

      await prisma.mailUserState.createMany({
        data: states,
        skipDuplicates: true,
      });

      // Attach PDF on turn 0, Image on turn 1, and both PDF+Image on turn 4 for rich coverage
      const attAssetIds: bigint[] = [];
      const pdfAsset = assets.byKey.get(proj.pdfKey);
      const imgAsset = assets.byKey.get(proj.imgKey);
      if (turn === 0 && pdfAsset) attAssetIds.push(pdfAsset.id);
      if (turn === 1 && imgAsset) attAssetIds.push(imgAsset.id);
      if (turn === 4) {
        if (pdfAsset) attAssetIds.push(pdfAsset.id);
        if (imgAsset) attAssetIds.push(imgAsset.id);
      }

      if (attAssetIds.length > 0) {
        await prisma.mailAttachment.createMany({
          data: attAssetIds.map((assetId) => ({
            messageId: msg.id,
            assetId,
            createdAt: sentAt,
          })),
          skipDuplicates: true,
        });
      }

      await attachLabelsAndFolder(
        msg.id,
        participants.map((p) => p.id),
        proj.labels,
        proj.folder,
        sentAt,
      );
    }
  }

  // 7. Seed Snoozed / Archived messages (10 each for Vishnu & Thilak, plus colleagues)
  const SNOOZED_SUBJECTS = [
    "Follow up: Annual Domain & SSL Certificate Renewal",
    "Review: Q1 2027 Internship Mentorship Allocation",
    "Action Required: Update Team Emergency Contact Directory",
    "Pending Approval: Design Tooling Seat Expansion",
    "Reminder: Architecture Guild Lightning Talk Proposals",
    "Follow up: Staging Database Anonymization Script",
    "Scheduled Review: Accessibility Audit Checklist v2",
    "Reminder: Holiday Coverage Roster for December",
    "Pending: Third-Party Webhook Signing Key Rotation",
    "Follow up: Customer Beta Testimonial Video Release",
  ];

  for (const targetUser of [vishnu, thilak]) {
    const otherPeers = users.filter((u) => u.id !== targetUser.id);
    for (let z = 0; z < SNOOZED_SUBJECTS.length; z++) {
      const sender = otherPeers[(z * 2) % otherPeers.length]!;
      const ccPeer = otherPeers[(z * 2 + 5) % otherPeers.length]!;
      const sentAt = new Date(now - (z + 2) * 14 * 3600 * 1000);

      const msg = await prisma.mailMessage.create({
        data: {
          senderId: sender.id,
          subject: SNOOZED_SUBJECTS[z]!,
          body: `Hi ${targetUser.fullName},\n\nSharing this for follow-up later this week. Let me know once you've had a chance to review.\n\nBest regards,\n${sender.fullName}`,
          sentAt,
          createdAt: sentAt,
          updatedAt: sentAt,
        },
      });
      await prisma.mailMessage.update({
        where: { id: msg.id },
        data: { threadId: msg.id },
      });

      await prisma.mailRecipient.createMany({
        data: [
          {
            messageId: msg.id,
            userId: targetUser.id,
            recipientType: "TO",
            createdAt: sentAt,
          },
          ...(ccPeer.id !== targetUser.id
            ? [
                {
                  messageId: msg.id,
                  userId: ccPeer.id,
                  recipientType: "CC" as const,
                  createdAt: sentAt,
                },
              ]
            : []),
        ],
        skipDuplicates: true,
      });

      await prisma.mailUserState.createMany({
        data: [
          {
            messageId: msg.id,
            userId: sender.id,
            isRead: true,
            readAt: sentAt,
            isStarred: false,
            isArchived: false,
            isTrashed: false,
            createdAt: sentAt,
            updatedAt: sentAt,
          },
          {
            messageId: msg.id,
            userId: targetUser.id,
            isRead: z % 2 === 0,
            readAt: z % 2 === 0 ? sentAt : null,
            isStarred: z === 0,
            isArchived: true,
            isTrashed: false,
            createdAt: sentAt,
            updatedAt: sentAt,
          },
          ...(ccPeer.id !== targetUser.id
            ? [
                {
                  messageId: msg.id,
                  userId: ccPeer.id,
                  isRead: true,
                  readAt: sentAt,
                  isStarred: false,
                  isArchived: false,
                  isTrashed: false,
                  createdAt: sentAt,
                  updatedAt: sentAt,
                },
              ]
            : []),
        ],
        skipDuplicates: true,
      });

      // Attach a small PDF or image on half of archived mails
      if (z % 2 === 0) {
        const asset =
          z % 4 === 0
            ? assets.pdfs[z % assets.pdfs.length]!
            : assets.images[z % assets.images.length]!;
        await prisma.mailAttachment.create({
          data: {
            messageId: msg.id,
            assetId: asset.id,
            createdAt: sentAt,
          },
        });
      }
    }
  }

  // 8. Seed Trashed messages (8 each for Vishnu & Thilak)
  const TRASH_SUBJECTS = [
    "Automated CI Notice: Superseded Preview Build #412",
    "Old Calendar Hold: Cancelled Vendor Demo",
    "Duplicate Notification: Staging Webhook Test",
    "Archived Draft Copy: Old Sprint Velocity Sheet",
    "Expired Invite: October Security Briefing",
    "Superseded Spec: Legacy Mail Polling Diagram",
    "Old Newsletter: DevTools Digest Issue #19",
    "Test Verification Email: SMTP Sandbox Check",
  ];

  for (const targetUser of [vishnu, thilak]) {
    const otherPeers = users.filter((u) => u.id !== targetUser.id);
    for (let t = 0; t < TRASH_SUBJECTS.length; t++) {
      const sender = otherPeers[(t + 3) % otherPeers.length]!;
      const sentAt = new Date(now - (t + 5) * 18 * 3600 * 1000);

      const msg = await prisma.mailMessage.create({
        data: {
          senderId: sender.id,
          subject: TRASH_SUBJECTS[t]!,
          body: `Hi ${targetUser.fullName},\n\nThis automated or superseded notice is no longer needed.\n\nRegards,\n${sender.fullName}`,
          sentAt,
          createdAt: sentAt,
          updatedAt: sentAt,
        },
      });
      await prisma.mailMessage.update({
        where: { id: msg.id },
        data: { threadId: msg.id },
      });

      await prisma.mailRecipient.create({
        data: {
          messageId: msg.id,
          userId: targetUser.id,
          recipientType: "TO",
          createdAt: sentAt,
        },
      });

      // Keep sender isTrashed: false so background trash-attachment cleanup never marks shared seed assets deleted
      await prisma.mailUserState.createMany({
        data: [
          {
            messageId: msg.id,
            userId: sender.id,
            isRead: true,
            readAt: sentAt,
            isStarred: false,
            isArchived: false,
            isTrashed: false,
            createdAt: sentAt,
            updatedAt: sentAt,
          },
          {
            messageId: msg.id,
            userId: targetUser.id,
            isRead: true,
            readAt: sentAt,
            isStarred: false,
            isArchived: false,
            isTrashed: true,
            trashedAt: sentAt,
            createdAt: sentAt,
            updatedAt: sentAt,
          },
        ],
        skipDuplicates: true,
      });
    }
  }

  // 9. Seed Drafts (8 rich drafts for Vishnu, 8 for Thilak, 3 for every other employee)
  // Includes both brand-new compose drafts AND in-thread reply drafts (`parentMessageId`) with TO/CC/BCC & attachments!
  const KEY_USER_DRAFT_TEMPLATES = [
    {
      subject: "Q1 2027 Engineering Hiring Plan & Squad Allocation",
      body: "Hi Leadership,\n\nHere is our proposed Q1 headcount expansion across Platform, Mail/Chat, and AI Automation squads:\n- 2 Senior Backend Engineers\n- 1 Product Designer\n\nAttaching the roadmap reference PDF before finalizing.",
      to: ["suresh", "ananya", "kavitha"],
      cc: ["vignesh"],
      bcc: ["pooja"],
      attachmentKeys: ["pdf-q4-roadmap"],
      isReply: false,
    },
    {
      subject: "Re: ADR-014: Mail Threading, Labels & Draft Syncing V2",
      body: "Following up on our architecture sync — I've added benchmark numbers for label batch updates and verified the attachment preview cache headers.",
      to: ["vignesh", "aravind", "karthik"],
      cc: ["priya"],
      bcc: [],
      attachmentKeys: ["pdf-mail-v2-adr", "img-architecture-preview"],
      isReply: true,
    },
    {
      subject: "Self-Assessment: Q4 2026 Performance Review",
      body: "Key Highlights:\n1. Delivered multi-person Mail threading, custom labels, and inline PDF/image modal previews.\n2. Improved Chat presence & read-receipt reliability.\n3. Mentored onboarding engineers during campus drive.",
      to: ["ananya"],
      cc: [],
      bcc: [],
      attachmentKeys: ["pdf-sprint48-notes"],
      isReply: false,
    },
    {
      subject: "Draft: Production Incident Runbook — Redis & LiveKit Failover",
      body: "Drafting the updated on-call playbook for Redis Sentinel promotion and LiveKit SFU node drain procedures...",
      to: ["deepak", "rahul", "arun"],
      cc: ["harish"],
      bcc: [],
      attachmentKeys: ["img-redis-metrics", "pdf-sla-uptime"],
      isReply: false,
    },
    {
      subject: "Re: Customer Escalation #9182: Mobile Attachment Preview Regression",
      body: "Here is the follow-up note we can send to the customer once QA confirms the iOS Safari fix on production...",
      to: ["shreya", "meera"],
      cc: ["rohit"],
      bcc: [],
      attachmentKeys: ["img-qa-screenshot"],
      isReply: true,
    },
    {
      subject: "Draft: Coimbatore Hub Expansion — Equipment Order List",
      body: "Hi Swetha & Suresh,\n\nRequesting approval for 6 standing desks and USB-C docking stations for the new Coimbatore workspace floor.",
      to: ["swetha", "suresh"],
      cc: ["manoj"],
      bcc: [],
      attachmentKeys: ["img-office-workspace"],
      isReply: false,
    },
    {
      subject: "Draft: Orvexa Open-Source Guild Kickoff Agenda",
      body: "Hey team,\n\nPutting together topics for our bi-weekly open-source & engineering blog series...",
      to: ["aravind", "karthik", "priya"],
      cc: ["divya", "sneha"],
      bcc: [],
      attachmentKeys: [],
      isReply: false,
    },
    {
      subject: "Draft: Vendor Security Questionnaire Answers (Acme Pilot)",
      body: "Reviewing Section 4 (Encryption at rest & Cloudinary signed delivery) before sending back to Acme Corp infosec.",
      to: ["deepak", "kavitha"],
      cc: ["manoj"],
      bcc: [],
      attachmentKeys: ["pdf-security-audit", "pdf-nda-renewal"],
      isReply: false,
    },
  ];

  const MEMBER_DRAFT_TEMPLATES = [
    {
      subject: "Draft: Weekly Squad Status Update",
      body: "Completed items:\n- API validation hardening\n- Frontend test fixes\n\nNext week:\n- Performance profiling",
      attachmentKeys: ["pdf-sprint48-notes"],
    },
    {
      subject: "Draft: Design Feedback & UI Screenshot Notes",
      body: "Sharing quick annotations on the spacing and dark mode contrast before our Friday review.",
      attachmentKeys: ["img-design-mockup"],
    },
    {
      subject: "Draft: Leave Request & Handover Notes",
      body: "Hi team, I will be OOO next Friday. Handing over active PR reviews and on-call duties.",
      attachmentKeys: [],
    },
  ];

  let totalDrafts = 0;

  for (const keyUser of [vishnu, thilak]) {
    for (let d = 0; d < KEY_USER_DRAFT_TEMPLATES.length; d++) {
      const tpl = KEY_USER_DRAFT_TEMPLATES[d]!;
      const draftDate = new Date(now - (d + 1) * 42 * 60 * 1000);
      const replyTarget = tpl.isReply
        ? createdSampleMessagesForDraftReplies.find((m) =>
            tpl.subject.includes(m.subject),
          )
        : undefined;

      const draft = await prisma.mailDraft.create({
        data: {
          userId: keyUser.id,
          parentMessageId: replyTarget?.id ?? null,
          subject: tpl.subject,
          body: tpl.body,
          createdAt: draftDate,
          updatedAt: draftDate,
        },
      });

      const recipientSet = new Set<string>();
      const draftRecipients: Array<{
        draftId: bigint;
        userId: bigint;
        recipientType: "TO" | "CC" | "BCC";
        createdAt: Date;
      }> = [];

      const pushRecip = (
        uname: string,
        type: "TO" | "CC" | "BCC",
      ) => {
        const u = resolveUser(uname);
        if (u.id === keyUser.id) return;
        if (recipientSet.has(u.id.toString())) return;
        recipientSet.add(u.id.toString());
        draftRecipients.push({
          draftId: draft.id,
          userId: u.id,
          recipientType: type,
          createdAt: draftDate,
        });
      };

      for (const u of tpl.to) pushRecip(u, "TO");
      for (const u of tpl.cc) pushRecip(u, "CC");
      for (const u of tpl.bcc) pushRecip(u, "BCC");
      // Always include the other key user on at least half of drafts for cross-collab realism
      if (d % 2 === 0) {
        pushRecip(
          keyUser.id === vishnu.id ? thilak.username : vishnu.username,
          "CC",
        );
      }

      if (draftRecipients.length > 0) {
        await prisma.mailDraftRecipient.createMany({
          data: draftRecipients,
          skipDuplicates: true,
        });
      }

      const draftAtts = tpl.attachmentKeys
        .map((k) => assets.byKey.get(k))
        .filter((a): a is SeedAssetRecord => Boolean(a))
        .map((a) => ({
          draftId: draft.id,
          assetId: a.id,
          createdAt: draftDate,
        }));

      if (draftAtts.length > 0) {
        await prisma.mailDraftAttachment.createMany({
          data: draftAtts,
          skipDuplicates: true,
        });
      }

      totalDrafts++;
    }
  }

  // Seed 3 drafts for all other employees
  for (let uIdx = 0; uIdx < users.length; uIdx++) {
    const user = users[uIdx]!;
    if (user.id === vishnu.id || user.id === thilak.id) continue;

    for (let d = 0; d < MEMBER_DRAFT_TEMPLATES.length; d++) {
      const tpl = MEMBER_DRAFT_TEMPLATES[d]!;
      const draftDate = new Date(now - (d + 2) * 3 * 3600 * 1000);
      const toUser = d === 0 ? vishnu : d === 1 ? thilak : users[(uIdx + 1) % users.length]!;

      const draft = await prisma.mailDraft.create({
        data: {
          userId: user.id,
          subject: tpl.subject,
          body: tpl.body,
          createdAt: draftDate,
          updatedAt: draftDate,
        },
      });

      await prisma.mailDraftRecipient.create({
        data: {
          draftId: draft.id,
          userId: toUser.id,
          recipientType: "TO",
          createdAt: draftDate,
        },
      });

      const attRows = tpl.attachmentKeys
        .map((k) => assets.byKey.get(k))
        .filter((a): a is SeedAssetRecord => Boolean(a))
        .map((a) => ({
          draftId: draft.id,
          assetId: a.id,
          createdAt: draftDate,
        }));

      if (attRows.length > 0) {
        await prisma.mailDraftAttachment.createMany({
          data: attRows,
          skipDuplicates: true,
        });
      }

      totalDrafts++;
    }
  }

  console.log(
    `[SEED] Mail seeding complete! Threads: ${COMPANY_MAIL_THREADS.length + SQUAD_PROJECTS.length}, Announcements: ${COMPANY_ANNOUNCEMENTS.length}, Drafts: ${totalDrafts}.`,
  );
};
