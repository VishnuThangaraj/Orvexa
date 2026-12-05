import prisma from "../../src/config/prisma.js";

export type SeedUser = {
  id: bigint;
  fullName: string;
  username: string;
  email: string;
  role: string;
  isActive: boolean;
};

export interface SeedAssetBlueprint {
  key: string;
  category: "PDF" | "IMAGE";
  publicId: string;
  cloudinaryAssetId: string;
  resourceType: "RAW" | "IMAGE";
  format: string;
  originalFilename: string;
  mimeType: string;
  bytes: bigint;
  secureUrl: string;
  width: number | null;
  height: number | null;
  uploaderUsername: string;
}

/**
 * Verified, lightweight, publicly accessible PDFs and images from the internet.
 * All PDFs serve `application/pdf` with CORS `*` and no X-Frame-Options blocking
 * so they both download and preview inline inside Orvexa's attachment modal.
 * Sizes range from ~3.8 KB to ~78.2 KB.
 */
const ASSET_BLUEPRINTS: SeedAssetBlueprint[] = [
  // --- PDFs (10 verified small PDFs: 12.3 KB - 78.2 KB) ---
  {
    key: "pdf-q4-roadmap",
    category: "PDF",
    publicId: "orvexa/seed/assets/q4-2026-engineering-roadmap.pdf",
    cloudinaryAssetId: "orvexa-seed-pdf-01",
    resourceType: "RAW",
    format: "pdf",
    originalFilename: "Q4_2026_Engineering_Roadmap.pdf",
    mimeType: "application/pdf",
    bytes: BigInt(18810),
    secureUrl: "https://pdfobject.com/pdf/sample.pdf",
    width: null,
    height: null,
    uploaderUsername: "vishnuthangaraj",
  },
  {
    key: "pdf-mail-v2-adr",
    category: "PDF",
    publicId: "orvexa/seed/assets/adr-014-mail-threading-v2.pdf",
    cloudinaryAssetId: "orvexa-seed-pdf-02",
    resourceType: "RAW",
    format: "pdf",
    originalFilename: "ADR_014_Mail_Threading_V2.pdf",
    mimeType: "application/pdf",
    bytes: BigInt(55194),
    secureUrl: "https://pdfobject.com/pdf/sample-3pp.pdf",
    width: null,
    height: null,
    uploaderUsername: "thilakeshwaran",
  },
  {
    key: "pdf-offer-confirmation",
    category: "PDF",
    publicId: "orvexa/seed/assets/orvexa-onboarding-checklist-2026.pdf",
    cloudinaryAssetId: "orvexa-seed-pdf-03",
    resourceType: "RAW",
    format: "pdf",
    originalFilename: "Orvexa_Onboarding_Checklist_2026.pdf",
    mimeType: "application/pdf",
    bytes: BigInt(16978),
    secureUrl:
      "https://cdn.jsdelivr.net/gh/py-pdf/sample-files@main/001-trivial/minimal-document.pdf",
    width: null,
    height: null,
    uploaderUsername: "ananya",
  },
  {
    key: "pdf-security-audit",
    category: "PDF",
    publicId: "orvexa/seed/assets/q4-security-pen-test-summary.pdf",
    cloudinaryAssetId: "orvexa-seed-pdf-04",
    resourceType: "RAW",
    format: "pdf",
    originalFilename: "Q4_Security_PenTest_Summary.pdf",
    mimeType: "application/pdf",
    bytes: BigInt(48722),
    secureUrl:
      "https://cdn.jsdelivr.net/gh/py-pdf/sample-files@main/006-pdflatex-outline/pdflatex-outline.pdf",
    width: null,
    height: null,
    uploaderUsername: "deepak",
  },
  {
    key: "pdf-sla-uptime",
    category: "PDF",
    publicId: "orvexa/seed/assets/nov-2026-sla-uptime-report.pdf",
    cloudinaryAssetId: "orvexa-seed-pdf-05",
    resourceType: "RAW",
    format: "pdf",
    originalFilename: "Nov_2026_SLA_Uptime_Report.pdf",
    mimeType: "application/pdf",
    bytes: BigInt(24607),
    secureUrl:
      "https://cdn.jsdelivr.net/gh/py-pdf/sample-files@main/004-pdflatex-4-pages/pdflatex-4-pages.pdf",
    width: null,
    height: null,
    uploaderUsername: "rahul",
  },
  {
    key: "pdf-finance-invoice",
    category: "PDF",
    publicId: "orvexa/seed/assets/cloud-infra-invoice-nov-2026.pdf",
    cloudinaryAssetId: "orvexa-seed-pdf-06",
    resourceType: "RAW",
    format: "pdf",
    originalFilename: "Cloud_Infra_Invoice_Nov_2026.pdf",
    mimeType: "application/pdf",
    bytes: BigInt(14404),
    secureUrl:
      "https://cdn.jsdelivr.net/gh/py-pdf/sample-files@main/022-pdfkit/pdfkit.pdf",
    width: null,
    height: null,
    uploaderUsername: "suresh",
  },
  {
    key: "pdf-design-specs",
    category: "PDF",
    publicId: "orvexa/seed/assets/design-system-2-tokens-spec.pdf",
    cloudinaryAssetId: "orvexa-seed-pdf-07",
    resourceType: "RAW",
    format: "pdf",
    originalFilename: "Design_System_2_Tokens_Spec.pdf",
    mimeType: "application/pdf",
    bytes: BigInt(74061),
    secureUrl:
      "https://cdn.jsdelivr.net/gh/py-pdf/sample-files@main/003-pdflatex-image/pdflatex-image.pdf",
    width: null,
    height: null,
    uploaderUsername: "priya",
  },
  {
    key: "pdf-hr-hybrid-policy",
    category: "PDF",
    publicId: "orvexa/seed/assets/hybrid-work-policy-2026.pdf",
    cloudinaryAssetId: "orvexa-seed-pdf-08",
    resourceType: "RAW",
    format: "pdf",
    originalFilename: "Hybrid_Work_Policy_2026.pdf",
    mimeType: "application/pdf",
    bytes: BigInt(80100),
    secureUrl:
      "https://cdn.jsdelivr.net/gh/py-pdf/sample-files@main/011-google-doc-document/google-doc-document.pdf",
    width: null,
    height: null,
    uploaderUsername: "kavitha",
  },
  {
    key: "pdf-nda-renewal",
    category: "PDF",
    publicId: "orvexa/seed/assets/vendor-nda-agreement-2026.pdf",
    cloudinaryAssetId: "orvexa-seed-pdf-09",
    resourceType: "RAW",
    format: "pdf",
    originalFilename: "Vendor_NDA_Agreement_2026.pdf",
    mimeType: "application/pdf",
    bytes: BigInt(12609),
    secureUrl:
      "https://cdn.jsdelivr.net/gh/py-pdf/sample-files@main/002-trivial-libre-office-writer/002-trivial-libre-office-writer.pdf",
    width: null,
    height: null,
    uploaderUsername: "pooja",
  },
  {
    key: "pdf-livekit-telemetry",
    category: "PDF",
    publicId: "orvexa/seed/assets/livekit-sfu-benchmark-q4.pdf",
    cloudinaryAssetId: "orvexa-seed-pdf-10",
    resourceType: "RAW",
    format: "pdf",
    originalFilename: "LiveKit_SFU_Benchmark_Q4.pdf",
    mimeType: "application/pdf",
    bytes: BigInt(78657),
    secureUrl:
      "https://cdn.jsdelivr.net/gh/py-pdf/sample-files@main/026-latex-multicolumn/multicolumn.pdf",
    width: null,
    height: null,
    uploaderUsername: "vignesh",
  },
  {
    key: "pdf-sprint48-notes",
    category: "PDF",
    publicId: "orvexa/seed/assets/sprint-48-release-notes.pdf",
    cloudinaryAssetId: "orvexa-seed-pdf-11",
    resourceType: "RAW",
    format: "pdf",
    originalFilename: "Sprint_48_Release_Notes.pdf",
    mimeType: "application/pdf",
    bytes: BigInt(18810),
    secureUrl: "https://pdfobject.com/pdf/sample.pdf",
    width: null,
    height: null,
    uploaderUsername: "aravind",
  },
  {
    key: "pdf-expense-reimbursement",
    category: "PDF",
    publicId: "orvexa/seed/assets/q4-travel-expense-statement.pdf",
    cloudinaryAssetId: "orvexa-seed-pdf-12",
    resourceType: "RAW",
    format: "pdf",
    originalFilename: "Q4_Travel_Expense_Statement.pdf",
    mimeType: "application/pdf",
    bytes: BigInt(14404),
    secureUrl:
      "https://cdn.jsdelivr.net/gh/py-pdf/sample-files@main/022-pdfkit/pdfkit.pdf",
    width: null,
    height: null,
    uploaderUsername: "thilakeshwaran",
  },

  // --- Images (12 verified small JPG/PNG/WebP images: 3.8 KB - 61.9 KB) ---
  {
    key: "img-architecture-preview",
    category: "IMAGE",
    publicId: "orvexa/seed/assets/mail-cluster-architecture.jpg",
    cloudinaryAssetId: "orvexa-seed-img-01",
    resourceType: "IMAGE",
    format: "jpg",
    originalFilename: "Mail_Cluster_Architecture.jpg",
    mimeType: "image/jpeg",
    bytes: BigInt(12320),
    secureUrl:
      "https://res.cloudinary.com/demo/image/upload/w_320,h_240,c_fill,q_50,f_jpg/sample.jpg",
    width: 320,
    height: 240,
    uploaderUsername: "thilakeshwaran",
  },
  {
    key: "img-team-offsite",
    category: "IMAGE",
    publicId: "orvexa/seed/assets/chennai-team-offsite.jpg",
    cloudinaryAssetId: "orvexa-seed-img-02",
    resourceType: "IMAGE",
    format: "jpg",
    originalFilename: "Chennai_Team_Offsite.jpg",
    mimeType: "image/jpeg",
    bytes: BigInt(8782),
    secureUrl:
      "https://res.cloudinary.com/demo/image/upload/w_320,h_240,c_fill,q_50,f_jpg/cld-sample.jpg",
    width: 320,
    height: 240,
    uploaderUsername: "vishnuthangaraj",
  },
  {
    key: "img-sprint-demo",
    category: "IMAGE",
    publicId: "orvexa/seed/assets/sprint-48-ui-capture.jpg",
    cloudinaryAssetId: "orvexa-seed-img-03",
    resourceType: "IMAGE",
    format: "jpg",
    originalFilename: "Sprint_48_UI_Capture.jpg",
    mimeType: "image/jpeg",
    bytes: BigInt(8870),
    secureUrl:
      "https://res.cloudinary.com/demo/image/upload/w_320,h_240,c_fill,q_50,f_jpg/cld-sample-2.jpg",
    width: 320,
    height: 240,
    uploaderUsername: "priya",
  },
  {
    key: "img-office-workspace",
    category: "IMAGE",
    publicId: "orvexa/seed/assets/coimbatore-hub-desk-layout.jpg",
    cloudinaryAssetId: "orvexa-seed-img-04",
    resourceType: "IMAGE",
    format: "jpg",
    originalFilename: "Coimbatore_Hub_Desk_Layout.jpg",
    mimeType: "image/jpeg",
    bytes: BigInt(11107),
    secureUrl:
      "https://res.cloudinary.com/demo/image/upload/w_320,h_240,c_fill,q_50,f_jpg/cld-sample-3.jpg",
    width: 320,
    height: 240,
    uploaderUsername: "vignesh",
  },
  {
    key: "img-hackathon-lunch",
    category: "IMAGE",
    publicId: "orvexa/seed/assets/hackathon-2026-lunch-table.jpg",
    cloudinaryAssetId: "orvexa-seed-img-05",
    resourceType: "IMAGE",
    format: "jpg",
    originalFilename: "Hackathon_2026_Lunch_Table.jpg",
    mimeType: "image/jpeg",
    bytes: BigInt(12958),
    secureUrl:
      "https://res.cloudinary.com/demo/image/upload/w_320,h_240,c_fill,q_50,f_jpg/cld-sample-4.jpg",
    width: 320,
    height: 240,
    uploaderUsername: "sneha",
  },
  {
    key: "img-sneaker-swag",
    category: "IMAGE",
    publicId: "orvexa/seed/assets/orvexa-welcome-swag-kit.jpg",
    cloudinaryAssetId: "orvexa-seed-img-06",
    resourceType: "IMAGE",
    format: "jpg",
    originalFilename: "Orvexa_Welcome_Swag_Kit.jpg",
    mimeType: "image/jpeg",
    bytes: BigInt(3895),
    secureUrl:
      "https://res.cloudinary.com/demo/image/upload/w_320,h_240,c_fill,q_50,f_jpg/cld-sample-5.jpg",
    width: 320,
    height: 240,
    uploaderUsername: "divya",
  },
  {
    key: "img-design-mockup",
    category: "IMAGE",
    publicId: "orvexa/seed/assets/inbox-header-mockup.png",
    cloudinaryAssetId: "orvexa-seed-img-07",
    resourceType: "IMAGE",
    format: "png",
    originalFilename: "Inbox_Header_Mockup.png",
    mimeType: "image/png",
    bytes: BigInt(47479),
    secureUrl:
      "https://res.cloudinary.com/demo/image/upload/w_240,h_180,c_fill,f_png/cld-sample-5.jpg",
    width: 240,
    height: 180,
    uploaderUsername: "ananya",
  },
  {
    key: "img-mobile-bug",
    category: "IMAGE",
    publicId: "orvexa/seed/assets/mobile-preview-bug-9182.png",
    cloudinaryAssetId: "orvexa-seed-img-08",
    resourceType: "IMAGE",
    format: "png",
    originalFilename: "Mobile_Preview_Bug_9182.png",
    mimeType: "image/png",
    bytes: BigInt(59681),
    secureUrl:
      "https://res.cloudinary.com/demo/image/upload/w_240,h_180,c_fill,f_png/cld-sample-2.jpg",
    width: 240,
    height: 180,
    uploaderUsername: "shreya",
  },
  {
    key: "img-redis-metrics",
    category: "IMAGE",
    publicId: "orvexa/seed/assets/redis-latency-snapshot.png",
    cloudinaryAssetId: "orvexa-seed-img-09",
    resourceType: "IMAGE",
    format: "png",
    originalFilename: "Redis_Latency_Snapshot.png",
    mimeType: "image/png",
    bytes: BigInt(55414),
    secureUrl:
      "https://res.cloudinary.com/demo/image/upload/w_200,h_150,c_fill,f_png/cld-sample-3.jpg",
    width: 200,
    height: 150,
    uploaderUsername: "deepak",
  },
  {
    key: "img-qa-screenshot",
    category: "IMAGE",
    publicId: "orvexa/seed/assets/qa-regression-pass.png",
    cloudinaryAssetId: "orvexa-seed-img-10",
    resourceType: "IMAGE",
    format: "png",
    originalFilename: "QA_Regression_Pass.png",
    mimeType: "image/png",
    bytes: BigInt(58219),
    secureUrl:
      "https://res.cloudinary.com/demo/image/upload/w_200,h_150,c_fill,f_png/cld-sample-4.jpg",
    width: 200,
    height: 150,
    uploaderUsername: "meera",
  },
  {
    key: "img-product-banner",
    category: "IMAGE",
    publicId: "orvexa/seed/assets/orvexa-2-launch-banner.webp",
    cloudinaryAssetId: "orvexa-seed-img-11",
    resourceType: "IMAGE",
    format: "webp",
    originalFilename: "Orvexa_2_Launch_Banner.webp",
    mimeType: "image/webp",
    bytes: BigInt(10472),
    secureUrl:
      "https://res.cloudinary.com/demo/image/upload/w_320,h_240,c_fill,q_50,f_webp/sample.jpg",
    width: 320,
    height: 240,
    uploaderUsername: "karthik",
  },
  {
    key: "img-brand-badge",
    category: "IMAGE",
    publicId: "orvexa/seed/assets/engineering-summit-photo.webp",
    cloudinaryAssetId: "orvexa-seed-img-12",
    resourceType: "IMAGE",
    format: "webp",
    originalFilename: "Engineering_Summit_Photo.webp",
    mimeType: "image/webp",
    bytes: BigInt(7416),
    secureUrl:
      "https://res.cloudinary.com/demo/image/upload/w_320,h_240,c_fill,q_50,f_webp/cld-sample.jpg",
    width: 320,
    height: 240,
    uploaderUsername: "aravind",
  },
];

export type SeedAssetRecord = {
  id: bigint;
  key: string;
  category: "PDF" | "IMAGE";
  originalFilename: string;
  mimeType: string;
  bytes: bigint;
  secureUrl: string | null;
};

export interface SeedAssetsResult {
  all: SeedAssetRecord[];
  pdfs: SeedAssetRecord[];
  images: SeedAssetRecord[];
  byKey: Map<string, SeedAssetRecord>;
}

/**
 * Upserts all shared seed FileAssets (PDFs and small images) idempotently.
 * Safe to invoke from both mail.seed.ts and chat.seed.ts without duplicating rows
 * or breaking existing Drive/Calendar references.
 */
export const ensureSeedFileAssets = async (
  users: SeedUser[],
): Promise<SeedAssetsResult> => {
  const userByUsername = new Map<string, SeedUser>();
  for (const u of users) {
    userByUsername.set(u.username.toLowerCase(), u);
  }
  const fallbackUser = users[0]!;

  const all: SeedAssetRecord[] = [];
  const pdfs: SeedAssetRecord[] = [];
  const images: SeedAssetRecord[] = [];
  const byKey = new Map<string, SeedAssetRecord>();

  for (const bp of ASSET_BLUEPRINTS) {
    const uploader =
      userByUsername.get(bp.uploaderUsername.toLowerCase()) ?? fallbackUser;

    const record = await prisma.fileAsset.upsert({
      where: {
        resourceType_deliveryType_publicId: {
          resourceType: bp.resourceType,
          deliveryType: "UPLOAD",
          publicId: bp.publicId,
        },
      },
      update: {
        cloudinaryAssetId: bp.cloudinaryAssetId,
        version: 1,
        format: bp.format,
        originalFilename: bp.originalFilename,
        mimeType: bp.mimeType,
        bytes: bp.bytes,
        secureUrl: bp.secureUrl,
        width: bp.width,
        height: bp.height,
        storageBackend: "CLOUDINARY",
        cloudDeletedAt: null,
        uploadedBy: uploader.id,
      },
      create: {
        publicId: bp.publicId,
        cloudinaryAssetId: bp.cloudinaryAssetId,
        resourceType: bp.resourceType,
        deliveryType: "UPLOAD",
        version: 1,
        format: bp.format,
        originalFilename: bp.originalFilename,
        mimeType: bp.mimeType,
        bytes: bp.bytes,
        secureUrl: bp.secureUrl,
        width: bp.width,
        height: bp.height,
        storageBackend: "CLOUDINARY",
        uploadedBy: uploader.id,
      },
      select: {
        id: true,
        originalFilename: true,
        mimeType: true,
        bytes: true,
        secureUrl: true,
      },
    });

    const enriched: SeedAssetRecord = {
      ...record,
      key: bp.key,
      category: bp.category,
    };

    all.push(enriched);
    byKey.set(bp.key, enriched);
    if (bp.category === "PDF") {
      pdfs.push(enriched);
    } else {
      images.push(enriched);
    }
  }

  return { all, pdfs, images, byKey };
};

export const findKeySeedUsers = (users: SeedUser[]) => {
  const admin =
    users.find(
      (u) =>
        u.username.toLowerCase() === "vishnuthangaraj" ||
        u.email.toLowerCase().includes("vishnuthangaraj"),
    ) ||
    users.find((u) => u.role === "ADMIN") ||
    users[0]!;

  const thilak =
    users.find((u) => u.username.toLowerCase() === "thilakeshwaran") ||
    users.find((u) => u.id !== admin.id) ||
    admin;

  const byUsername = new Map<string, SeedUser>();
  for (const u of users) {
    byUsername.set(u.username.toLowerCase(), u);
  }

  return { admin, thilak, byUsername };
};

export interface ProfileAvatarBlueprint {
  secureUrl: string;
  bytes: bigint;
  width: number;
  height: number;
}

/**
 * Verified professional Indian portraits (10 KB - 41 KB, JPEG) mapped per seeded user.
 * Linked via User.profileImageId -> FileAsset.secureUrl (deliveryType: "UPLOAD").
 */
export const PROFILE_AVATAR_BY_USERNAME: Record<string, ProfileAvatarBlueprint> = {
  vishnuthangaraj: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Mandar-Agashe-official-portrait-2021-cropped.jpg/330px-Mandar-Agashe-official-portrait-2021-cropped.jpg",
    bytes: BigInt(26216),
    width: 330,
    height: 432,
  },
  vignesh: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Vishal_Mall_%28software_developer%29.jpg/330px-Vishal_Mall_%28software_developer%29.jpg",
    bytes: BigInt(10293),
    width: 330,
    height: 186,
  },
  thilakeshwaran: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Amit_khowse.jpg/330px-Amit_khowse.jpg",
    bytes: BigInt(17570),
    width: 330,
    height: 328,
  },
  aravind: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Sachin_Bansal_SB.jpg/330px-Sachin_Bansal_SB.jpg",
    bytes: BigInt(17982),
    width: 330,
    height: 220,
  },
  priya: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Sheetal_Agashe_official_portrait_2021.jpg/330px-Sheetal_Agashe_official_portrait_2021.jpg",
    bytes: BigInt(20237),
    width: 330,
    height: 384,
  },
  karthik: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/Sanjeev_Aggarwal.jpg/330px-Sanjeev_Aggarwal.jpg",
    bytes: BigInt(37359),
    width: 330,
    height: 458,
  },
  ananya: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Ruchi_cover-2.jpg/330px-Ruchi_cover-2.jpg",
    bytes: BigInt(33908),
    width: 330,
    height: 495,
  },
  rahul: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Ganesh_Ayyar.jpg/330px-Ganesh_Ayyar.jpg",
    bytes: BigInt(31687),
    width: 330,
    height: 495,
  },
  sneha: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Sindhuja_Rajamaran.jpg/330px-Sindhuja_Rajamaran.jpg",
    bytes: BigInt(37813),
    width: 330,
    height: 495,
  },
  deepak: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Anantha_Chandrakasan_headshot.jpg/330px-Anantha_Chandrakasan_headshot.jpg",
    bytes: BigInt(16976),
    width: 330,
    height: 220,
  },
  divya: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Devita_Saraf_01.jpg/330px-Devita_Saraf_01.jpg",
    bytes: BigInt(41291),
    width: 330,
    height: 660,
  },
  manoj: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Subhasis_chaudhuri_profile.jpg/330px-Subhasis_chaudhuri_profile.jpg",
    bytes: BigInt(29393),
    width: 330,
    height: 390,
  },
  pooja: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Tanya_Dubash.jpg/330px-Tanya_Dubash.jpg",
    bytes: BigInt(31589),
    width: 330,
    height: 373,
  },
  suresh: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Surajit_Chaudhuri.jpg/330px-Surajit_Chaudhuri.jpg",
    bytes: BigInt(18989),
    width: 330,
    height: 219,
  },
  kavitha: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Sumathi_Srinivas.jpg/330px-Sumathi_Srinivas.jpg",
    bytes: BigInt(31649),
    width: 330,
    height: 424,
  },
  rohit: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Shekhar-bhansali.jpg/330px-Shekhar-bhansali.jpg",
    bytes: BigInt(23222),
    width: 330,
    height: 330,
  },
  shreya: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Kavita_Bala_in_2025_01.jpg/330px-Kavita_Bala_in_2025_01.jpg",
    bytes: BigInt(20742),
    width: 330,
    height: 404,
  },
  arun: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Dr._P._Anandan.jpg/330px-Dr._P._Anandan.jpg",
    bytes: BigInt(40764),
    width: 330,
    height: 495,
  },
  meera: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/201912-Match-1211_B_CROPPED_%283%29.jpg/330px-201912-Match-1211_B_CROPPED_%283%29.jpg",
    bytes: BigInt(29581),
    width: 330,
    height: 412,
  },
  harish: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Vikas_Goel_%28CTO_Nexiva%29_2026.jpg/330px-Vikas_Goel_%28CTO_Nexiva%29_2026.jpg",
    bytes: BigInt(25366),
    width: 330,
    height: 362,
  },
  swetha: {
    secureUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/RajiArasu_CROP.jpg/330px-RajiArasu_CROP.jpg",
    bytes: BigInt(31328),
    width: 330,
    height: 421,
  },
};

/**
 * Upserts a user's avatar FileAsset and links User.profileImageId idempotently.
 */
export const upsertUserProfileAvatar = async (
  userId: bigint,
  username: string,
  role: "ADMIN" | "MEMBER",
): Promise<string | null> => {
  const key = username.trim().toLowerCase();
  const avatar =
    PROFILE_AVATAR_BY_USERNAME[key] ??
    (role === "ADMIN" ? PROFILE_AVATAR_BY_USERNAME.vishnuthangaraj : undefined);

  if (!avatar) {
    return null;
  }

  const publicId = `orvexa/seed/avatars/${key}.jpg`;
  const cloudinaryAssetId = `orvexa-seed-avatar-${key}`.slice(0, 64);

  const asset = await prisma.fileAsset.upsert({
    where: {
      resourceType_deliveryType_publicId: {
        resourceType: "IMAGE",
        deliveryType: "UPLOAD",
        publicId,
      },
    },
    update: {
      cloudinaryAssetId,
      version: 1,
      format: "jpg",
      originalFilename: `${key}_avatar.jpg`,
      mimeType: "image/jpeg",
      bytes: avatar.bytes,
      secureUrl: avatar.secureUrl,
      width: avatar.width,
      height: avatar.height,
      storageBackend: "CLOUDINARY",
      cloudDeletedAt: null,
      uploadedBy: userId,
    },
    create: {
      publicId,
      cloudinaryAssetId,
      resourceType: "IMAGE",
      deliveryType: "UPLOAD",
      version: 1,
      format: "jpg",
      originalFilename: `${key}_avatar.jpg`,
      mimeType: "image/jpeg",
      bytes: avatar.bytes,
      secureUrl: avatar.secureUrl,
      width: avatar.width,
      height: avatar.height,
      storageBackend: "CLOUDINARY",
      uploadedBy: userId,
    },
    select: { id: true, secureUrl: true },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { profileImageId: asset.id },
  });

  return asset.secureUrl;
};
