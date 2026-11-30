import { z } from "zod";

const usernameRegex = /^[a-z0-9](?:[a-z0-9._-]{0,98}[a-z0-9])?$/;

const optionalNullableString = (min: number, max: number, label: string) =>
  z
    .union([
      z
        .string()
        .trim()
        .min(min, `${label} must be at least ${min} character(s)`)
        .max(max, `${label} cannot exceed ${max} characters`),
      z.literal(""),
      z.null(),
    ])
    .transform((val) => (val === "" ? null : val))
    .optional();

const optionalNullablePhone = z
  .union([
    z
      .string()
      .trim()
      .max(20, "Phone number cannot exceed 20 characters")
      .regex(
        /^[+\d\s().-]{5,20}$/,
        "Phone number must be 5–20 characters and contain only digits or + ( ) . -",
      ),
    z.literal(""),
    z.null(),
  ])
  .transform((val) => (val === "" ? null : val))
  .optional();

const optionalNullableDob = z
  .union([
    z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Birthday must be in YYYY-MM-DD format")
      .refine((val) => {
        const parsed = new Date(`${val}T00:00:00.000Z`);
        if (Number.isNaN(parsed.getTime())) return false;
        const [y, m, d] = val.split("-").map(Number);
        if (
          parsed.getUTCFullYear() !== y ||
          parsed.getUTCMonth() + 1 !== m ||
          parsed.getUTCDate() !== d
        ) {
          return false;
        }
        const minDate = new Date("1900-01-01T00:00:00.000Z");
        return parsed >= minDate && parsed <= new Date();
      }, "Birthday must be a valid past date"),
    z.literal(""),
    z.null(),
  ])
  .transform((val) => (val === "" ? null : val))
  .optional();

export const memberIdParamSchema = z.object({
  id: z.string().regex(/^\d+$/, "Invalid member ID"),
});

export const listMembersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((val) => (val === "" ? undefined : val)),
  role: z.enum(["ALL", "ADMIN", "MEMBER"]).default("ALL"),
  status: z.enum(["ALL", "ACTIVE", "INACTIVE"]).default("ALL"),
  locked: z.enum(["ALL", "LOCKED", "UNLOCKED"]).default("ALL"),
});

export const createMemberSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(150, "Full name cannot exceed 150 characters"),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Username must be at least 2 characters")
    .max(100, "Username cannot exceed 100 characters")
    .regex(
      usernameRegex,
      "Username must start and end with a letter or number and can only include lowercase letters, numbers, dots, underscores, and hyphens",
    ),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(255, "Email cannot exceed 255 characters")
    .pipe(z.email("Invalid email format")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters"),
  role: z.enum(["ADMIN", "MEMBER"]).default("MEMBER"),
  isActive: z.boolean().default(true),
  phone: optionalNullablePhone,
  gender: optionalNullableString(1, 30, "Gender"),
  address: optionalNullableString(1, 500, "Address"),
});

export const updateMemberSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(150, "Full name cannot exceed 150 characters")
      .optional(),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, "Username must be at least 2 characters")
      .max(100, "Username cannot exceed 100 characters")
      .regex(
        usernameRegex,
        "Username must start and end with a letter or number and can only include lowercase letters, numbers, dots, underscores, and hyphens",
      )
      .optional(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(255, "Email cannot exceed 255 characters")
      .pipe(z.email("Invalid email format"))
      .optional(),
    role: z.enum(["ADMIN", "MEMBER"]).optional(),
    isActive: z.boolean().optional(),
    phone: optionalNullablePhone,
    dob: optionalNullableDob,
    gender: optionalNullableString(1, 30, "Gender"),
    address: optionalNullableString(1, 500, "Address"),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const updateMemberRoleSchema = z.object({
  role: z.enum(["ADMIN", "MEMBER"]),
});

export const updateMemberStatusSchema = z.object({
  isActive: z.boolean(),
});

export const resetMemberPasswordSchema = z.object({
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters"),
});

export const sessionIdParamSchema = z.object({
  sessionId: z.string().regex(/^\d+$/, "Invalid session ID"),
});

export const listSessionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  userId: z
    .string()
    .regex(/^\d+$/, "Invalid user ID")
    .optional(),
  status: z.enum(["ACTIVE", "REVOKED", "EXPIRED", "ALL"]).default("ACTIVE"),
  search: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((val) => (val === "" ? undefined : val)),
});

export const listAuditLogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  userId: z
    .string()
    .regex(/^\d+$/, "Invalid user ID")
    .optional(),
  action: z
    .string()
    .trim()
    .max(50)
    .optional()
    .transform((val) => (val === "" ? undefined : val)),
  entityType: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((val) => (val === "" ? undefined : val)),
  statusCode: z.coerce.number().int().min(100).max(599).optional(),
  from: z
    .string()
    .trim()
    .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid 'from' date")
    .optional(),
  to: z
    .string()
    .trim()
    .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid 'to' date")
    .optional(),
  search: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((val) => (val === "" ? undefined : val)),
});

export const storageOverviewQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  resourceType: z.enum(["ALL", "IMAGE", "VIDEO", "RAW"]).default("ALL"),
  uploadedBy: z
    .string()
    .regex(/^\d+$/, "Invalid user ID")
    .optional(),
  search: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((val) => (val === "" ? undefined : val)),
  sortBy: z.enum(["bytes", "createdAt"]).default("bytes"),
});

