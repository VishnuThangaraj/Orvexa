import crypto from "node:crypto";
import type { Prisma } from "../../src/generated/prisma/client.js";
import prisma from "../../src/config/prisma.js";
import {
  ensureSeedFileAssets,
  findKeySeedUsers,
  type SeedAssetRecord,
  type SeedUser,
} from "./assets.seed.js";

interface FolderBlueprint {
  key: string;
  name: string;
  color: string;
  description: string;
  parentKey?: string;
  starred?: boolean;
  trashed?: boolean;
}

interface FileBlueprint {
  name: string;
  folderKey: string | null; // null = root My Drive
  assetKey: string;
  description: string;
  starred?: boolean;
  trashed?: boolean;
  recentHoursAgo?: number;
  versions?: Array<{ assetKey: string; daysAgo: number; uploader: string }>;
  preventDownload?: boolean;
  preventEditorSharing?: boolean;
}

const KEY_USER_FOLDERS: FolderBlueprint[] = [
  {
    key: "eng",
    name: "Orvexa Engineering",
    color: "#1a73e8",
    description: "Core platform architecture, sprint deliverables, and engineering docs",
    starred: true,
  },
  {
    key: "eng-adr",
    name: "Architecture & ADRs",
    color: "#1967d2",
    description: "Architecture Decision Records and system topology diagrams",
    parentKey: "eng",
    starred: true,
  },
  {
    key: "eng-sprint48",
    name: "Sprint 48 Deliverables",
    color: "#0b8043",
    description: "Release notes, QA screenshots, and LiveKit benchmark artifacts",
    parentKey: "eng",
  },
  {
    key: "eng-security",
    name: "Security & Audits",
    color: "#9333ea",
    description: "Penetration test summaries, RBAC logs, and telemetry snapshots",
    parentKey: "eng",
  },
  {
    key: "product",
    name: "Product & Design",
    color: "#e67c73",
    description: "Design System 2.0 specs, mockups, and launch campaign assets",
    starred: true,
  },
  {
    key: "product-ds",
    name: "Design System 2.0",
    color: "#d81b60",
    description: "Figma token specifications and inbox UI mockups",
    parentKey: "product",
  },
  {
    key: "product-launch",
    name: "Launch & Marketing Assets",
    color: "#f4511e",
    description: "Orvexa 2.0 launch banners, offsite photos, and summit media",
    parentKey: "product",
  },
  {
    key: "hr",
    name: "HR, Policies & Onboarding",
    color: "#188038",
    description: "Hybrid work guidelines, onboarding checklists, and office layouts",
  },
  {
    key: "finance",
    name: "Finance & Invoices",
    color: "#f6bf26",
    description: "Cloud infrastructure invoices and quarterly expense statements",
  },
  {
    key: "meetings",
    name: "Meeting Notes & Reports",
    color: "#00796b",
    description: "SLA reports, standup records, and QA verification captures",
  },
  {
    key: "clients",
    name: "Client Pilots & Proposals",
    color: "#3f51b5",
    description: "Enterprise NDAs, pilot documentation, and escalation captures",
  },
  {
    key: "trash-old-q2",
    name: "Legacy Q2 Prototypes (Archived)",
    color: "#5f6368",
    description: "Superseded Q2 layout prototypes moved to trash",
    trashed: true,
  },
];

const KEY_USER_FILES: FileBlueprint[] = [
  {
    name: "Q4_2026_Engineering_Roadmap.pdf",
    folderKey: "eng",
    assetKey: "pdf-q4-roadmap",
    description: "Consolidated Q4 engineering milestones across Mail, Chat, Drive, and Meet",
    starred: true,
    recentHoursAgo: 1,
    versions: [
      { assetKey: "pdf-sprint48-notes", daysAgo: 14, uploader: "self" },
      { assetKey: "pdf-q4-roadmap", daysAgo: 2, uploader: "self" },
    ],
  },
  {
    name: "ADR_014_Mail_Threading_V2.pdf",
    folderKey: "eng-adr",
    assetKey: "pdf-mail-v2-adr",
    description: "Thread grouping, label inheritance, and draft sync architecture spec",
    starred: true,
    recentHoursAgo: 2,
    versions: [
      { assetKey: "pdf-offer-confirmation", daysAgo: 20, uploader: "self" },
      { assetKey: "pdf-sla-uptime", daysAgo: 10, uploader: "peer" },
      { assetKey: "pdf-mail-v2-adr", daysAgo: 1, uploader: "self" },
    ],
  },
  {
    name: "Mail_Cluster_Architecture.jpg",
    folderKey: "eng-adr",
    assetKey: "img-architecture-preview",
    description: "High-level diagram of Mail, Redis, and Cloudinary asset storage flow",
    recentHoursAgo: 5,
  },
  {
    name: "Sprint_48_Release_Notes.pdf",
    folderKey: "eng-sprint48",
    assetKey: "pdf-sprint48-notes",
    description: "Changelog and verification checklist for Release Candidate 48",
    recentHoursAgo: 4,
  },
  {
    name: "Sprint_48_UI_Capture.jpg",
    folderKey: "eng-sprint48",
    assetKey: "img-sprint-demo",
    description: "Staging screenshot of refreshed Mail & Chat M3 layout",
    starred: true,
    recentHoursAgo: 6,
  },
  {
    name: "LiveKit_SFU_Benchmark_Q4.pdf",
    folderKey: "eng-sprint48",
    assetKey: "pdf-livekit-telemetry",
    description: "150-participant LiveKit SFU latency and packet-loss benchmark report",
    recentHoursAgo: 12,
  },
  {
    name: "Q4_Security_PenTest_Summary.pdf",
    folderKey: "eng-security",
    assetKey: "pdf-security-audit",
    description: "External Q4 penetration test summary and remediation verification",
    starred: true,
    recentHoursAgo: 8,
    versions: [
      { assetKey: "pdf-nda-renewal", daysAgo: 12, uploader: "peer" },
      { assetKey: "pdf-security-audit", daysAgo: 3, uploader: "self" },
    ],
  },
  {
    name: "Redis_Latency_Snapshot.png",
    folderKey: "eng-security",
    assetKey: "img-redis-metrics",
    description: "p99 token refresh latency graph after Redis failover tuning",
    recentHoursAgo: 16,
  },
  {
    name: "Design_System_2_Tokens_Spec.pdf",
    folderKey: "product-ds",
    assetKey: "pdf-design-specs",
    description: "Typography, surface elevation, and color token specification",
    starred: true,
    recentHoursAgo: 10,
  },
  {
    name: "Inbox_Header_Mockup.png",
    folderKey: "product-ds",
    assetKey: "img-design-mockup",
    description: "Updated mail attachment chip and header layout mockup",
    recentHoursAgo: 18,
  },
  {
    name: "Orvexa_2_Launch_Banner.webp",
    folderKey: "product-launch",
    assetKey: "img-product-banner",
    description: "Official Orvexa 2.0 hero launch visual",
    recentHoursAgo: 20,
  },
  {
    name: "Chennai_Team_Offsite.jpg",
    folderKey: "product-launch",
    assetKey: "img-team-offsite",
    description: "Team snapshot from the Chennai engineering offsite",
    recentHoursAgo: 30,
  },
  {
    name: "Engineering_Summit_Photo.webp",
    folderKey: "product-launch",
    assetKey: "img-brand-badge",
    description: "Closing awards group photo from Summit 2026",
  },
  {
    name: "Hybrid_Work_Policy_2026.pdf",
    folderKey: "hr",
    assetKey: "pdf-hr-hybrid-policy",
    description: "Updated 2026 hybrid work & offsite travel guidelines",
    recentHoursAgo: 26,
  },
  {
    name: "Orvexa_Onboarding_Checklist_2026.pdf",
    folderKey: "hr",
    assetKey: "pdf-offer-confirmation",
    description: "December 2026 new-hire onboarding checklist",
  },
  {
    name: "Coimbatore_Hub_Desk_Layout.jpg",
    folderKey: "hr",
    assetKey: "img-office-workspace",
    description: "Coimbatore engineering hub workspace floor plan & pods",
  },
  {
    name: "Cloud_Infra_Invoice_Nov_2026.pdf",
    folderKey: "finance",
    assetKey: "pdf-finance-invoice",
    description: "November 2026 cloud infrastructure billing statement",
    recentHoursAgo: 22,
  },
  {
    name: "Q4_Travel_Expense_Statement.pdf",
    folderKey: "finance",
    assetKey: "pdf-expense-reimbursement",
    description: "Q4 offsite travel and hardware reimbursement statement",
  },
  {
    name: "Nov_2026_SLA_Uptime_Report.pdf",
    folderKey: "meetings",
    assetKey: "pdf-sla-uptime",
    description: "Monthly 99.98% SLA uptime and incident-free telemetry report",
    recentHoursAgo: 14,
  },
  {
    name: "QA_Regression_Pass.png",
    folderKey: "meetings",
    assetKey: "img-qa-screenshot",
    description: "Automated QA suite run showing 88.4% API coverage",
  },
  {
    name: "Vendor_NDA_Agreement_2026.pdf",
    folderKey: "clients",
    assetKey: "pdf-nda-renewal",
    description: "Standardized mutual NDA for enterprise pilot onboarding",
    preventEditorSharing: true,
  },
  {
    name: "Mobile_Preview_Bug_9182.png",
    folderKey: "clients",
    assetKey: "img-mobile-bug",
    description: "Customer escalation #9182 iOS Safari attachment card capture",
  },
  // Root-level quick-access files
  {
    name: "Executive_Briefing_Q4_2026.pdf",
    folderKey: null,
    assetKey: "pdf-q4-roadmap",
    description: "Top-level quarterly briefing summary for quick review",
    starred: true,
    recentHoursAgo: 0.5,
  },
  {
    name: "Hackathon_2026_Highlights.jpg",
    folderKey: null,
    assetKey: "img-hackathon-lunch",
    description: "Hackathon lunch table & team celebration photo",
    recentHoursAgo: 3,
  },
  // Trashed files
  {
    name: "Draft_Roadmap_v0_Deprecated.pdf",
    folderKey: null,
    assetKey: "pdf-offer-confirmation",
    description: "Outdated Q3 draft replaced by Q4_2026_Engineering_Roadmap.pdf",
    trashed: true,
  },
  {
    name: "Old_Mockup_Draft.png",
    folderKey: null,
    assetKey: "img-design-mockup",
    description: "Superseded inbox chip mockup",
    trashed: true,
  },
  {
    name: "Duplicate_Receipt_Oct.pdf",
    folderKey: null,
    assetKey: "pdf-expense-reimbursement",
    description: "Duplicate receipt removed during Finance audit",
    trashed: true,
  },
];

const MEMBER_FOLDER_TEMPLATES = [
  { name: "My Projects", color: "#1a73e8", description: "Active sprint deliverables and notes" },
  { name: "Team Resources", color: "#0b8043", description: "Shared reference specs and diagrams" },
];

export const seedDrive = async (users: SeedUser[]) => {
  if (users.length === 0) {
    console.log("[SEED] No users provided for Drive seeding.");
    return;
  }

  const { admin: vishnu, thilak, byUsername } = findKeySeedUsers(users);
  const resolveUser = (uname: string) =>
    byUsername.get(uname.toLowerCase()) ?? users[0]!;

  console.log(
    `[SEED] Starting Drive seeding (Admin: ${vishnu.username}, Featured: ${thilak.username}, Total users: ${users.length})...`,
  );

  // 1. Clean existing Drive tables idempotently (CalendarEventAttachment.driveFileId uses onDelete: SetNull)
  await prisma.driveActivity.deleteMany();
  await prisma.driveAccessRequest.deleteMany();
  await prisma.driveShareLink.deleteMany();
  await prisma.driveComment.deleteMany();
  await prisma.driveShortcut.deleteMany();
  await prisma.driveRecentItem.deleteMany();
  await prisma.driveFavorite.deleteMany();
  await prisma.drivePermission.deleteMany();
  await prisma.driveFileVersion.deleteMany();
  await prisma.driveUploadSession.deleteMany();
  await prisma.driveFile.deleteMany();
  await prisma.driveFolder.deleteMany();

  // 2. Ensure verified FileAssets exist
  const assets = await ensureSeedFileAssets(users);
  const now = Date.now();

  const userFoldersByKey = new Map<string, Map<string, { id: bigint; name: string }>>();
  const userFilesByName = new Map<string, Map<string, { id: bigint; name: string }>>();

  // 3. Seed full Drive hierarchy for BOTH vishnuthangaraj and thilakeshwaran
  for (const owner of [vishnu, thilak]) {
    const peer = owner.id === vishnu.id ? thilak : vishnu;
    const folderMap = new Map<string, { id: bigint; name: string }>();
    const fileMap = new Map<string, { id: bigint; name: string }>();

    const favoriteRows: Array<{
      userId: bigint;
      fileId?: bigint;
      folderId?: bigint;
      createdAt: Date;
    }> = [];
    const recentRows: Array<{
      userId: bigint;
      fileId: bigint;
      accessedAt: Date;
    }> = [];
    const activityRows: Array<{
      userId: bigint;
      fileId?: bigint;
      folderId?: bigint;
      action: string;
      details: Prisma.InputJsonValue;
      createdAt: Date;
    }> = [];

    // Create top-level folders first, then nested subfolders
    const topFolders = KEY_USER_FOLDERS.filter((f) => !f.parentKey);
    const subFolders = KEY_USER_FOLDERS.filter((f) => Boolean(f.parentKey));

    for (const fBp of [...topFolders, ...subFolders]) {
      const parentId = fBp.parentKey
        ? folderMap.get(fBp.parentKey)?.id ?? null
        : null;
      const createdAt = new Date(now - 20 * 24 * 3600 * 1000);

      const folder = await prisma.driveFolder.create({
        data: {
          name: fBp.name,
          ownerId: owner.id,
          parentFolderId: parentId,
          color: fBp.color,
          description: fBp.description,
          deletedAt: fBp.trashed ? new Date(now - 2 * 24 * 3600 * 1000) : null,
          deletedBy: fBp.trashed ? owner.id : null,
          createdAt,
        },
        select: { id: true, name: true },
      });

      folderMap.set(fBp.key, folder);
      if (fBp.starred && !fBp.trashed) {
        favoriteRows.push({
          userId: owner.id,
          folderId: folder.id,
          createdAt,
        });
      }
      activityRows.push({
        userId: owner.id,
        folderId: folder.id,
        action: fBp.trashed ? "TRASHED" : "CREATED",
        details: { folderName: folder.name },
        createdAt,
      });
    }

    // Create files & version histories
    const versionRows: Array<{
      fileId: bigint;
      versionNumber: number;
      assetId: bigint;
      uploadedBy: bigint;
      createdAt: Date;
    }> = [];

    for (let idx = 0; idx < KEY_USER_FILES.length; idx++) {
      const fileBp = KEY_USER_FILES[idx]!;
      const asset = assets.byKey.get(fileBp.assetKey);
      if (!asset) continue;

      const folderId = fileBp.folderKey
        ? folderMap.get(fileBp.folderKey)?.id ?? null
        : null;
      const createdAt = new Date(now - (18 - (idx % 12)) * 24 * 3600 * 1000);
      const currentVersion = fileBp.versions ? fileBp.versions.length : 1;

      const file = await prisma.driveFile.create({
        data: {
          name: fileBp.name,
          ownerId: owner.id,
          folderId,
          assetId: asset.id,
          currentVersion,
          description: fileBp.description,
          searchableContent: `${fileBp.name} ${fileBp.description}`,
          preventDownload: Boolean(fileBp.preventDownload),
          preventEditorSharing: Boolean(fileBp.preventEditorSharing),
          deletedAt: fileBp.trashed ? new Date(now - 36 * 3600 * 1000) : null,
          deletedBy: fileBp.trashed ? owner.id : null,
          createdAt,
        },
        select: { id: true, name: true },
      });

      fileMap.set(fileBp.name, file);

      if (fileBp.versions && fileBp.versions.length > 0) {
        for (let vIdx = 0; vIdx < fileBp.versions.length; vIdx++) {
          const v = fileBp.versions[vIdx]!;
          const vAsset = assets.byKey.get(v.assetKey);
          if (!vAsset) continue;
          versionRows.push({
            fileId: file.id,
            versionNumber: vIdx + 1,
            assetId: vAsset.id,
            uploadedBy: v.uploader === "peer" ? peer.id : owner.id,
            createdAt: new Date(now - v.daysAgo * 24 * 3600 * 1000),
          });
        }
      }

      if (fileBp.starred && !fileBp.trashed) {
        favoriteRows.push({
          userId: owner.id,
          fileId: file.id,
          createdAt,
        });
      }

      if (fileBp.recentHoursAgo !== undefined && !fileBp.trashed) {
        recentRows.push({
          userId: owner.id,
          fileId: file.id,
          accessedAt: new Date(now - fileBp.recentHoursAgo * 3600 * 1000),
        });
      }

      activityRows.push({
        userId: owner.id,
        fileId: file.id,
        action: fileBp.trashed
          ? "TRASHED"
          : currentVersion > 1
            ? "VERSION_UPLOADED"
            : "UPLOADED",
        details: { filename: file.name, version: currentVersion },
        createdAt,
      });
    }

    if (versionRows.length > 0) {
      await prisma.driveFileVersion.createMany({ data: versionRows });
    }
    if (favoriteRows.length > 0) {
      await prisma.driveFavorite.createMany({ data: favoriteRows });
    }
    if (recentRows.length > 0) {
      await prisma.driveRecentItem.createMany({ data: recentRows });
    }
    if (activityRows.length > 0) {
      await prisma.driveActivity.createMany({ data: activityRows });
    }

    userFoldersByKey.set(owner.id.toString(), folderMap);
    userFilesByName.set(owner.id.toString(), fileMap);
  }

  // 4. Seed folders & files for all 19 other employees so every colleague owns assets & shares
  const memberOwnedFiles: Array<{
    owner: SeedUser;
    fileId: bigint;
    fileName: string;
    folderId: bigint;
    folderName: string;
  }> = [];

  const otherUsers = users.filter(
    (u) => u.id !== vishnu.id && u.id !== thilak.id,
  );

  for (let uIdx = 0; uIdx < otherUsers.length; uIdx++) {
    const member = otherUsers[uIdx]!;
    const fTpl = MEMBER_FOLDER_TEMPLATES[uIdx % MEMBER_FOLDER_TEMPLATES.length]!;
    const createdAt = new Date(now - (10 + uIdx) * 24 * 3600 * 1000);

    const folder = await prisma.driveFolder.create({
      data: {
        name: `${member.fullName.split(" ")[0]}'s ${fTpl.name}`,
        ownerId: member.id,
        color: fTpl.color,
        description: fTpl.description,
        createdAt,
      },
      select: { id: true, name: true },
    });

    const pdfAsset = assets.pdfs[uIdx % assets.pdfs.length]!;
    const imgAsset = assets.images[uIdx % assets.images.length]!;

    const docFile = await prisma.driveFile.create({
      data: {
        name: `${member.username}_Sprint48_Notes.pdf`,
        ownerId: member.id,
        folderId: folder.id,
        assetId: pdfAsset.id,
        description: `Sprint 48 engineering & ops notes prepared by ${member.fullName}`,
        searchableContent: `${member.fullName} ${member.username} Sprint 48 notes`,
        createdAt,
      },
      select: { id: true, name: true },
    });

    await prisma.driveFile.create({
      data: {
        name: `${member.username}_Workspace_Preview.jpg`,
        ownerId: member.id,
        folderId: folder.id,
        assetId: imgAsset.id,
        description: `Visual reference shared by ${member.fullName}`,
        searchableContent: `${member.fullName} preview snapshot`,
        createdAt,
      },
    });

    await prisma.driveFavorite.create({
      data: {
        userId: member.id,
        fileId: docFile.id,
        createdAt,
      },
    });

    await prisma.driveRecentItem.create({
      data: {
        userId: member.id,
        fileId: docFile.id,
        accessedAt: createdAt,
      },
    });

    memberOwnedFiles.push({
      owner: member,
      fileId: docFile.id,
      fileName: docFile.name,
      folderId: folder.id,
      folderName: folder.name,
    });
  }

  // 5. Cross-share folders & files (DrivePermission) between Vishnu, Thilak, and colleagues
  const permissionRows: Array<{
    fileId?: bigint;
    folderId?: bigint;
    userId: bigint;
    accessLevel: "VIEWER" | "COMMENTER" | "EDITOR" | "MANAGER";
    grantedBy: bigint;
    createdAt: Date;
  }> = [];

  const vishnuFolders = userFoldersByKey.get(vishnu.id.toString())!;
  const thilakFolders = userFoldersByKey.get(thilak.id.toString())!;
  const vishnuFiles = userFilesByName.get(vishnu.id.toString())!;
  const thilakFiles = userFilesByName.get(thilak.id.toString())!;

  const shareFolder = (
    folder: { id: bigint } | undefined,
    targetUser: SeedUser,
    accessLevel: "VIEWER" | "COMMENTER" | "EDITOR" | "MANAGER",
    grantedBy: SeedUser,
  ) => {
    if (!folder || targetUser.id === grantedBy.id) return;
    permissionRows.push({
      folderId: folder.id,
      userId: targetUser.id,
      accessLevel,
      grantedBy: grantedBy.id,
      createdAt: new Date(now - 5 * 24 * 3600 * 1000),
    });
  };

  const shareFile = (
    file: { id: bigint } | undefined,
    targetUser: SeedUser,
    accessLevel: "VIEWER" | "COMMENTER" | "EDITOR" | "MANAGER",
    grantedBy: SeedUser,
  ) => {
    if (!file || targetUser.id === grantedBy.id) return;
    permissionRows.push({
      fileId: file.id,
      userId: targetUser.id,
      accessLevel,
      grantedBy: grantedBy.id,
      createdAt: new Date(now - 4 * 24 * 3600 * 1000),
    });
  };

  // Vishnu shares core folders & files with Thilak and engineering/design leads
  shareFolder(vishnuFolders.get("eng"), thilak, "MANAGER", vishnu);
  shareFolder(vishnuFolders.get("product"), thilak, "EDITOR", vishnu);
  shareFolder(vishnuFolders.get("clients"), thilak, "EDITOR", vishnu);
  shareFile(vishnuFiles.get("Executive_Briefing_Q4_2026.pdf"), thilak, "EDITOR", vishnu);
  shareFile(vishnuFiles.get("Q4_Security_PenTest_Summary.pdf"), thilak, "COMMENTER", vishnu);

  for (const uname of ["vignesh", "priya", "aravind", "karthik"]) {
    shareFolder(vishnuFolders.get("eng"), resolveUser(uname), "EDITOR", vishnu);
  }
  for (const uname of ["priya", "sneha", "ananya", "divya"]) {
    shareFolder(vishnuFolders.get("product"), resolveUser(uname), "EDITOR", vishnu);
  }
  shareFolder(vishnuFolders.get("finance"), resolveUser("suresh"), "MANAGER", vishnu);
  shareFolder(vishnuFolders.get("hr"), resolveUser("ananya"), "MANAGER", vishnu);

  // Thilak shares core folders & files with Vishnu and colleagues
  shareFolder(thilakFolders.get("eng-adr"), vishnu, "MANAGER", thilak);
  shareFolder(thilakFolders.get("eng-sprint48"), vishnu, "EDITOR", thilak);
  shareFile(thilakFiles.get("ADR_014_Mail_Threading_V2.pdf"), vishnu, "EDITOR", thilak);
  shareFile(thilakFiles.get("Sprint_48_UI_Capture.jpg"), vishnu, "COMMENTER", thilak);
  shareFile(thilakFiles.get("Q4_Travel_Expense_Statement.pdf"), resolveUser("suresh"), "VIEWER", thilak);

  for (const uname of ["vignesh", "karthik", "deepak", "rohit", "meera"]) {
    shareFolder(thilakFolders.get("eng-sprint48"), resolveUser(uname), "EDITOR", thilak);
  }

  // Colleagues share their deliverables with BOTH Vishnu and Thilak ("Shared with me")
  const levels: Array<"VIEWER" | "COMMENTER" | "EDITOR"> = [
    "EDITOR",
    "COMMENTER",
    "VIEWER",
  ];
  for (let i = 0; i < memberOwnedFiles.length; i++) {
    const mf = memberOwnedFiles[i]!;
    const lvl = levels[i % levels.length]!;
    shareFile({ id: mf.fileId }, vishnu, lvl, mf.owner);
    shareFile({ id: mf.fileId }, thilak, lvl, mf.owner);
    if (i < 6) {
      shareFolder({ id: mf.folderId }, vishnu, "VIEWER", mf.owner);
      shareFolder({ id: mf.folderId }, thilak, "EDITOR", mf.owner);
    }
  }

  await prisma.drivePermission.createMany({ data: permissionRows });

  // 6. Seed Shortcuts in Vishnu's and Thilak's root Drive pointing to shared items
  const shortcutRows: Array<{
    userId: bigint;
    targetFileId?: bigint;
    targetFolderId?: bigint;
    name: string;
    createdAt: Date;
  }> = [];

  const thilakAdrFile = thilakFiles.get("ADR_014_Mail_Threading_V2.pdf");
  const vishnuEngFolder = vishnuFolders.get("eng");
  if (thilakAdrFile) {
    shortcutRows.push({
      userId: vishnu.id,
      targetFileId: thilakAdrFile.id,
      name: "Shortcut - Thilak ADR-014 Spec",
      createdAt: new Date(now - 3 * 24 * 3600 * 1000),
    });
  }
  if (vishnuEngFolder) {
    shortcutRows.push({
      userId: thilak.id,
      targetFolderId: vishnuEngFolder.id,
      name: "Shortcut - Shared Engineering Hub",
      createdAt: new Date(now - 3 * 24 * 3600 * 1000),
    });
  }
  if (memberOwnedFiles[0]) {
    shortcutRows.push({
      userId: thilak.id,
      targetFileId: memberOwnedFiles[0].fileId,
      name: `Shortcut - ${memberOwnedFiles[0].fileName}`,
      createdAt: new Date(now - 2 * 24 * 3600 * 1000),
    });
  }
  if (shortcutRows.length > 0) {
    await prisma.driveShortcut.createMany({ data: shortcutRows });
  }

  // 7. Seed Drive Comments on key shared files
  const commentRows: Array<{
    fileId: bigint;
    userId: bigint;
    content: string;
    createdAt: Date;
  }> = [];

  const vishnuRoadmap = vishnuFiles.get("Q4_2026_Engineering_Roadmap.pdf");
  const vishnuSec = vishnuFiles.get("Q4_Security_PenTest_Summary.pdf");
  const thilakSprintImg = thilakFiles.get("Sprint_48_UI_Capture.jpg");

  if (vishnuRoadmap) {
    commentRows.push(
      {
        fileId: vishnuRoadmap.id,
        userId: thilak.id,
        content: "Updated Milestone 2 delivery dates for Mail label batch sync.",
        createdAt: new Date(now - 28 * 3600 * 1000),
      },
      {
        fileId: vishnuRoadmap.id,
        userId: resolveUser("vignesh").id,
        content: "LiveKit SFU metrics section looks accurate — signed off!",
        createdAt: new Date(now - 24 * 3600 * 1000),
      },
      {
        fileId: vishnuRoadmap.id,
        userId: vishnu.id,
        content: "Locked v2 for Friday All-Hands presentation.",
        createdAt: new Date(now - 18 * 3600 * 1000),
      },
    );
  }

  if (thilakAdrFile) {
    commentRows.push(
      {
        fileId: thilakAdrFile.id,
        userId: vishnu.id,
        content: "Great breakdown on cursor pagination + thread label inheritance.",
        createdAt: new Date(now - 14 * 3600 * 1000),
      },
      {
        fileId: thilakAdrFile.id,
        userId: resolveUser("karthik").id,
        content: "Verified zero duplicate blob rows when saving attachments to Drive.",
        createdAt: new Date(now - 10 * 3600 * 1000),
      },
    );
  }

  if (vishnuSec) {
    commentRows.push({
      fileId: vishnuSec.id,
      userId: resolveUser("deepak").id,
      content: "All 3 medium findings verified closed in staging.",
      createdAt: new Date(now - 12 * 3600 * 1000),
    });
  }

  if (thilakSprintImg) {
    commentRows.push({
      fileId: thilakSprintImg.id,
      userId: resolveUser("priya").id,
      content: "Contrast and pill spacing match Design System 2.0 tokens!",
      createdAt: new Date(now - 7 * 3600 * 1000),
    });
  }

  if (commentRows.length > 0) {
    await prisma.driveComment.createMany({ data: commentRows });
  }

  // 8. Seed Share Links & Access Requests
  const shareLinksData: Array<{
    fileId?: bigint;
    folderId?: bigint;
    token: string;
    role: "VIEWER" | "COMMENTER" | "EDITOR";
    allowAnonymous: boolean;
    expiresAt: Date | null;
    createdBy: bigint;
  }> = [];

  if (vishnuRoadmap) {
    shareLinksData.push({
      fileId: vishnuRoadmap.id,
      token: crypto.randomBytes(16).toString("hex"),
      role: "VIEWER",
      allowAnonymous: true,
      expiresAt: new Date(now + 30 * 24 * 3600 * 1000),
      createdBy: vishnu.id,
    });
  }
  if (thilakAdrFile) {
    shareLinksData.push({
      fileId: thilakAdrFile.id,
      token: crypto.randomBytes(16).toString("hex"),
      role: "COMMENTER",
      allowAnonymous: false,
      expiresAt: new Date(now + 14 * 24 * 3600 * 1000),
      createdBy: thilak.id,
    });
  }
  if (vishnuEngFolder) {
    shareLinksData.push({
      folderId: vishnuEngFolder.id,
      token: crypto.randomBytes(16).toString("hex"),
      role: "VIEWER",
      allowAnonymous: false,
      expiresAt: null,
      createdBy: vishnu.id,
    });
  }
  if (shareLinksData.length > 0) {
    await prisma.driveShareLink.createMany({ data: shareLinksData });
  }

  const vishnuFinanceFolder = vishnuFolders.get("finance");
  const thilakClientsFolder = thilakFolders.get("clients");
  const accessRequestsData: Array<{
    fileId?: bigint;
    folderId?: bigint;
    requestedBy: bigint;
    requestedRole: "VIEWER" | "COMMENTER" | "EDITOR";
    message: string;
    status: string;
    reviewedBy?: bigint;
    reviewedAt?: Date;
  }> = [];

  if (vishnuFinanceFolder) {
    accessRequestsData.push({
      folderId: vishnuFinanceFolder.id,
      requestedBy: resolveUser("pooja").id,
      requestedRole: "EDITOR",
      message: "Need editor access to upload Q4 reimbursement batch receipts.",
      status: "PENDING",
    });
  }
  if (thilakClientsFolder) {
    accessRequestsData.push({
      folderId: thilakClientsFolder.id,
      requestedBy: resolveUser("shreya").id,
      requestedRole: "EDITOR",
      message: "Requesting access to attach Acme Corp pilot onboarding sign-off.",
      status: "PENDING",
    });
  }
  if (vishnuSec) {
    accessRequestsData.push({
      fileId: vishnuSec.id,
      requestedBy: resolveUser("kavitha").id,
      requestedRole: "VIEWER",
      message: "Needed for quarterly compliance archive.",
      status: "APPROVED",
      reviewedBy: vishnu.id,
      reviewedAt: new Date(now - 2 * 24 * 3600 * 1000),
    });
  }
  if (accessRequestsData.length > 0) {
    await prisma.driveAccessRequest.createMany({ data: accessRequestsData });
  }

  console.log(
    `[SEED] Drive seeding complete! Folders, versioned files, permissions (${permissionRows.length}), favorites, recent items, comments, share links, and shortcuts created.`,
  );
};
