import { z } from "zod";

export const attachmentMetadataSchema = z.object({
  assetId: z.union([z.string(), z.number()]).optional(),
  publicId: z.string().trim().min(1).optional(),
  cloudinaryAssetId: z.string().trim().optional(),
  resourceType: z.enum(["IMAGE", "VIDEO", "RAW"]).optional(),
  deliveryType: z.enum(["UPLOAD", "AUTHENTICATED", "PRIVATE"]).optional(),
  format: z.string().trim().optional(),
  originalFilename: z.string().trim().min(1).optional(),
  mimeType: z.string().trim().min(1).optional(),
  bytes: z.union([z.number(), z.string()]).optional(),
  secureUrl: z.string().url().optional(),
  width: z.number().int().optional(),
  height: z.number().int().optional(),
});

export const attachmentItemSchema = z.union([
  z.string().trim().min(1),
  z.number(),
  attachmentMetadataSchema,
]);

export const sendMailSchema = z.object({
  to: z
    .union([
      z.string().trim().min(1, "Recipient 'to' cannot be empty"),
      z
        .array(z.string().trim().min(1, "Recipient cannot be empty"))
        .min(1, "At least one recipient is required in 'to'"),
    ])
    .transform((val) => (Array.isArray(val) ? val : [val])),

  cc: z
    .union([
      z.string().trim().min(1),
      z.array(z.string().trim().min(1)),
    ])
    .optional()
    .transform((val) => (val ? (Array.isArray(val) ? val : [val]) : [])),

  bcc: z
    .union([
      z.string().trim().min(1),
      z.array(z.string().trim().min(1)),
    ])
    .optional()
    .transform((val) => (val ? (Array.isArray(val) ? val : [val]) : [])),

  subject: z
    .string()
    .max(255, "Subject must not exceed 255 characters")
    .optional()
    .default(""),

  body: z.string().optional().default(""),

  parentMessageId: z
    .union([z.string().regex(/^\d+$/, "Invalid parent message ID format"), z.number()])
    .optional(),

  attachmentIds: z
    .array(z.union([z.string().regex(/^\d+$/, "Invalid asset ID format"), z.number()]))
    .optional(),

  attachments: z.array(attachmentItemSchema).optional(),

  draftId: z
    .union([z.string().regex(/^\d+$/, "Invalid draft ID format"), z.number()])
    .optional(),
});

export const attachmentIdParamSchema = z.object({
  id: z.string().regex(/^\d+$/, "Invalid attachment ID format"),
});

export const fetchInboxQuerySchema = z.object({
  page: z
    .union([z.string().regex(/^\d+$/, "Page must be a positive integer"), z.number().int().positive()])
    .transform((val) => Number(val))
    .optional()
    .default(1),
  limit: z
    .union([z.string().regex(/^\d+$/, "Limit must be a positive integer"), z.number().int().positive()])
    .transform((val) => Number(val))
    .optional()
    .default(20),
  search: z.string().trim().optional(),
  isRead: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((val) => (val === true || val === "true" ? true : val === false || val === "false" ? false : undefined))
    .optional(),
  isStarred: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((val) => (val === true || val === "true" ? true : val === false || val === "false" ? false : undefined))
    .optional(),
});

export type SendMailInput = z.infer<typeof sendMailSchema>;
export type FetchInboxQuery = z.infer<typeof fetchInboxQuerySchema>;

export const threadParamSchema = z.object({
  threadId: z.string().regex(/^\d+$/, "Invalid thread ID format"),
});

export const messageIdParamSchema = z.object({
  id: z.string().regex(/^\d+$/, "Invalid message ID format"),
});

export const updateMessageStateSchema = z
  .object({
    isRead: z.boolean().optional(),
    isStarred: z.boolean().optional(),
    isArchived: z.boolean().optional(),
    isTrashed: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.isRead !== undefined ||
      data.isStarred !== undefined ||
      data.isArchived !== undefined ||
      data.isTrashed !== undefined,
    {
      message: "At least one state property must be provided to update",
    },
  );

export const batchUpdateStateSchema = z
  .object({
    messageIds: z
      .array(z.string().regex(/^\d+$/, "Invalid message ID format"))
      .min(1, "At least one message ID is required"),
    isRead: z.boolean().optional(),
    isStarred: z.boolean().optional(),
    isArchived: z.boolean().optional(),
    isTrashed: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.isRead !== undefined ||
      data.isStarred !== undefined ||
      data.isArchived !== undefined ||
      data.isTrashed !== undefined,
    {
      message: "At least one state property must be provided to update",
    },
  );

export type UpdateMessageStateInput = z.infer<typeof updateMessageStateSchema>;
export type BatchUpdateStateInput = z.infer<typeof batchUpdateStateSchema>;

export const labelIdParamSchema = z.object({
  id: z.string().regex(/^\d+$/, "Invalid label ID format"),
});

const labelNameSchema = z
  .string()
  .trim()
  .min(1, "Label name is required")
  .max(100, "Label name must not exceed 100 characters");

const labelColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Color must be a valid 6-digit hex code")
  .nullable()
  .optional();

export const createLabelSchema = z.object({
  name: labelNameSchema,
  color: labelColorSchema,
});

export const updateLabelSchema = z
  .object({
    name: labelNameSchema.optional(),
    color: labelColorSchema,
  })
  .refine((data) => data.name !== undefined || data.color !== undefined, {
    message: "At least one property (name or color) must be provided to update",
  });

export const batchUpdateLabelsSchema = z
  .object({
    messageIds: z
      .array(z.string().regex(/^\d+$/, "Invalid message ID format"))
      .min(1, "At least one message ID is required"),
    addLabelIds: z
      .array(z.string().regex(/^\d+$/, "Invalid label ID format"))
      .optional()
      .default([]),
    removeLabelIds: z
      .array(z.string().regex(/^\d+$/, "Invalid label ID format"))
      .optional()
      .default([]),
    applyToThread: z.boolean().optional().default(true),
  })
  .refine(
    (data) => data.addLabelIds.length > 0 || data.removeLabelIds.length > 0,
    {
      message: "At least one label to add or remove must be provided",
    },
  );

export const updateThreadLabelsSchema = z
  .object({
    addLabelIds: z
      .array(z.string().regex(/^\d+$/, "Invalid label ID format"))
      .optional()
      .default([]),
    removeLabelIds: z
      .array(z.string().regex(/^\d+$/, "Invalid label ID format"))
      .optional()
      .default([]),
  })
  .refine(
    (data) => data.addLabelIds.length > 0 || data.removeLabelIds.length > 0,
    {
      message: "At least one label to add or remove must be provided",
    },
  );

export type CreateLabelInput = z.infer<typeof createLabelSchema>;
export type UpdateLabelInput = z.infer<typeof updateLabelSchema>;
export type BatchUpdateLabelsInput = z.infer<typeof batchUpdateLabelsSchema>;
export type UpdateThreadLabelsInput = z.infer<typeof updateThreadLabelsSchema>;
