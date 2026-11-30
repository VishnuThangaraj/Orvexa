import { Router } from "express";
import MailController from "./mail.controller.js";
import { authenticate } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/authorize.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import {
  attachmentIdParamSchema,
  batchUpdateLabelsSchema,
  batchUpdateStateSchema,
  createLabelSchema,
  fetchInboxQuerySchema,
  labelIdParamSchema,
  messageIdParamSchema,
  sendMailSchema,
  threadParamSchema,
  updateLabelSchema,
  updateMessageStateSchema,
  updateThreadLabelsSchema,
} from "./mail.validation.js";
import { mailAttachmentUpload } from "../../middleware/upload.middleware.js";

const router: Router = Router();
const mailController = new MailController();

// send mail with recipient, thread, and attachment support
router.post(
  "/send",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(sendMailSchema),
  mailController.sendMail,
);

// upload mail attachment(s)
router.post(
  "/attachments",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  mailAttachmentUpload,
  mailController.uploadAttachments,
);

// alias for upload
router.post(
  "/upload",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  mailAttachmentUpload,
  mailController.uploadAttachments,
);

// delete attachment before sending
router.delete(
  "/attachments/:id",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(attachmentIdParamSchema, "params"),
  mailController.deleteAttachment,
);

// get inbox mail
router.get(
  "/inbox",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(fetchInboxQuerySchema, "query"),
  mailController.fetchInbox,
);

// get starred mail
router.get(
  "/starred",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(fetchInboxQuerySchema, "query"),
  mailController.fetchStarred,
);

// get sent mail
router.get(
  "/sent",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(fetchInboxQuerySchema, "query"),
  mailController.fetchSent,
);

// get drafts
router.get(
  "/drafts",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(fetchInboxQuerySchema, "query"),
  mailController.fetchDrafts,
);

// get snoozed mail
router.get(
  "/snoozed",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(fetchInboxQuerySchema, "query"),
  mailController.fetchSnoozed,
);

// get trash mail
router.get(
  "/trash",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(fetchInboxQuerySchema, "query"),
  mailController.fetchTrash,
);

// get category counts for sidebar badges
router.get(
  "/counts",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  mailController.fetchCounts,
);

// get full conversation thread
router.get(
  "/threads/:threadId",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(threadParamSchema, "params"),
  mailController.fetchThread,
);

// update single message state (star, read/unread, archive, trash)
router.patch(
  "/messages/:id/state",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(messageIdParamSchema, "params"),
  validate(updateMessageStateSchema, "body"),
  mailController.updateMessageState,
);

// batch update message states
router.post(
  "/messages/batch-state",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(batchUpdateStateSchema, "body"),
  mailController.batchUpdateState,
);

// batch add/remove labels on messages (thread-scoped by default)
router.post(
  "/messages/batch-labels",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(batchUpdateLabelsSchema, "body"),
  mailController.batchUpdateLabels,
);

// add/remove labels on a conversation thread
router.patch(
  "/threads/:threadId/labels",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(threadParamSchema, "params"),
  validate(updateThreadLabelsSchema, "body"),
  mailController.updateThreadLabels,
);

// list user labels with counts
router.get(
  "/labels",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  mailController.fetchLabels,
);

// create a new user label
router.post(
  "/labels",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(createLabelSchema, "body"),
  mailController.createLabel,
);

// update a user label
router.patch(
  "/labels/:id",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(labelIdParamSchema, "params"),
  validate(updateLabelSchema, "body"),
  mailController.updateLabel,
);

// delete a user label
router.delete(
  "/labels/:id",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(labelIdParamSchema, "params"),
  mailController.deleteLabel,
);

// fetch messages filtered by a specific label
router.get(
  "/labels/:id/messages",
  authenticate,
  authorize("ADMIN", "MEMBER"),
  validate(labelIdParamSchema, "params"),
  validate(fetchInboxQuerySchema, "query"),
  mailController.fetchByLabel,
);

export default router;
