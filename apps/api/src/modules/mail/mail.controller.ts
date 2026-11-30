import type { NextFunction, Request, Response } from "express";
import AppError from "../../common/errors/AppError.js";
import { sendResponse } from "../../common/utils/response.js";
import MailService from "./mail.service.js";

class MailController {
  private mailService: MailService;

  constructor() {
    this.mailService = new MailService();
  }

  // Send mail endpoint handler
  sendMail = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const senderId = BigInt(userId);
      const {
        to,
        cc,
        bcc,
        subject,
        body,
        parentMessageId,
        attachmentIds,
        attachments,
        draftId,
      } = req.body;

      const result = await this.mailService.sendMail({
        senderId,
        to: Array.isArray(to) ? to : [to],
        cc: Array.isArray(cc) ? cc : cc ? [cc] : [],
        bcc: Array.isArray(bcc) ? bcc : bcc ? [bcc] : [],
        subject: subject ?? "",
        body: body ?? "",
        parentMessageId: parentMessageId ? BigInt(parentMessageId) : null,
        attachmentIds: attachmentIds?.map((id: string | number) => BigInt(id)),
        attachments,
        draftId: draftId ? BigInt(draftId) : null,
      });

      return sendResponse(res, 201, "Email sent successfully", result);
    } catch (error) {
      next(error);
    }
  };

  // Upload attachment(s) endpoint handler
  uploadAttachments = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const files =
        (req.files as Express.Multer.File[]) || (req.file ? [req.file] : []);

      if (!files.length) {
        throw new AppError(
          "No files provided for upload. Attach a file using form-data.",
          400,
        );
      }

      const result = await this.mailService.uploadAttachments(
        BigInt(userId),
        files,
      );

      return sendResponse(res, 201, "Attachment uploaded successfully", result);
    } catch (error) {
      next(error);
    }
  };

  // Delete attachment endpoint handler
  deleteAttachment = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const idParam = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;
      if (!idParam) {
        throw new AppError("Invalid attachment ID", 400);
      }
      const assetId = BigInt(idParam);
      await this.mailService.deleteAttachment(BigInt(userId), assetId);

      return sendResponse(res, 200, "Attachment removed successfully");
    } catch (error) {
      next(error);
    }
  };

  // Fetch inbox mail endpoint handler
  fetchInbox = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const options = {
        page: req.query.page !== undefined ? Number(req.query.page) : undefined,
        limit:
          req.query.limit !== undefined ? Number(req.query.limit) : undefined,
        search: typeof req.query.search === "string" ? req.query.search : undefined,
        isRead:
          typeof req.query.isRead === "boolean" ? req.query.isRead : undefined,
        isStarred:
          typeof req.query.isStarred === "boolean"
            ? req.query.isStarred
            : undefined,
      };

      const result = await this.mailService.fetchInbox(
        BigInt(userId),
        options,
      );

      return sendResponse(res, 200, "Inbox fetched successfully", result);
    } catch (error) {
      next(error);
    }
  };

  // Fetch starred mail endpoint handler
  fetchStarred = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const options = {
        page: req.query.page !== undefined ? Number(req.query.page) : undefined,
        limit:
          req.query.limit !== undefined ? Number(req.query.limit) : undefined,
        search:
          typeof req.query.search === "string" ? req.query.search : undefined,
        isRead:
          typeof req.query.isRead === "boolean" ? req.query.isRead : undefined,
      };

      const result = await this.mailService.fetchStarred(
        BigInt(userId),
        options,
      );

      return sendResponse(res, 200, "Starred fetched successfully", result);
    } catch (error) {
      next(error);
    }
  };

  // Fetch sent mail endpoint handler
  fetchSent = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const options = {
        page: req.query.page !== undefined ? Number(req.query.page) : undefined,
        limit:
          req.query.limit !== undefined ? Number(req.query.limit) : undefined,
        search:
          typeof req.query.search === "string" ? req.query.search : undefined,
        isStarred:
          typeof req.query.isStarred === "boolean"
            ? req.query.isStarred
            : undefined,
      };

      const result = await this.mailService.fetchSent(BigInt(userId), options);

      return sendResponse(res, 200, "Sent fetched successfully", result);
    } catch (error) {
      next(error);
    }
  };

  // Fetch drafts endpoint handler
  fetchDrafts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const options = {
        page: req.query.page !== undefined ? Number(req.query.page) : undefined,
        limit:
          req.query.limit !== undefined ? Number(req.query.limit) : undefined,
        search:
          typeof req.query.search === "string" ? req.query.search : undefined,
      };

      const result = await this.mailService.fetchDrafts(
        BigInt(userId),
        options,
      );

      return sendResponse(res, 200, "Drafts fetched successfully", result);
    } catch (error) {
      next(error);
    }
  };

  // Fetch snoozed mail endpoint handler
  fetchSnoozed = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const options = {
        page: req.query.page !== undefined ? Number(req.query.page) : undefined,
        limit:
          req.query.limit !== undefined ? Number(req.query.limit) : undefined,
        search:
          typeof req.query.search === "string" ? req.query.search : undefined,
        isStarred:
          typeof req.query.isStarred === "boolean"
            ? req.query.isStarred
            : undefined,
      };

      const result = await this.mailService.fetchSnoozed(
        BigInt(userId),
        options,
      );

      return sendResponse(res, 200, "Snoozed fetched successfully", result);
    } catch (error) {
      next(error);
    }
  };

  // Fetch trash mail endpoint handler
  fetchTrash = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const options = {
        page: req.query.page !== undefined ? Number(req.query.page) : undefined,
        limit:
          req.query.limit !== undefined ? Number(req.query.limit) : undefined,
        search:
          typeof req.query.search === "string" ? req.query.search : undefined,
      };

      const result = await this.mailService.fetchTrash(BigInt(userId), options);

      return sendResponse(res, 200, "Trash fetched successfully", result);
    } catch (error) {
      next(error);
    }
  };

  // Fetch category counts endpoint handler
  fetchCounts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const result = await this.mailService.fetchCounts(BigInt(userId));

      return sendResponse(
        res,
        200,
        "Mail counts fetched successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  };

  // Fetch conversation thread endpoint handler
  fetchThread = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const threadIdParam = Array.isArray(req.params.threadId)
        ? req.params.threadId[0]
        : req.params.threadId;

      const result = await this.mailService.fetchThread(
        BigInt(userId),
        BigInt(threadIdParam),
      );

      return sendResponse(
        res,
        200,
        "Conversation thread fetched successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  };

  // Update message state (star, read, archive, trash)
  updateMessageState = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const idParam = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;

      const result = await this.mailService.updateMessageState(
        BigInt(userId),
        BigInt(idParam),
        req.body,
      );

      return sendResponse(
        res,
        200,
        "Message state updated successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  };

  // Batch update message states
  batchUpdateState = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const { messageIds, ...updates } = req.body;
      const result = await this.mailService.batchUpdateMessageStates(
        BigInt(userId),
        messageIds.map((id: string) => BigInt(id)),
        updates,
      );

      return sendResponse(res, 200, "Messages updated successfully", result);
    } catch (error) {
      next(error);
    }
  };

  // List all labels for authenticated user with counts
  fetchLabels = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const labels = await this.mailService.fetchLabels(BigInt(userId));
      return sendResponse(res, 200, "Labels fetched successfully", { labels });
    } catch (error) {
      next(error);
    }
  };

  // Create a new mail label
  createLabel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const label = await this.mailService.createLabel(
        BigInt(userId),
        req.body,
      );
      return sendResponse(res, 201, "Label created successfully", { label });
    } catch (error) {
      next(error);
    }
  };

  // Update a mail label (rename or change color)
  updateLabel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const idParam = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;
      if (!idParam) {
        throw new AppError("Invalid label ID", 400);
      }

      const label = await this.mailService.updateLabel(
        BigInt(userId),
        BigInt(idParam),
        req.body,
      );
      return sendResponse(res, 200, "Label updated successfully", { label });
    } catch (error) {
      next(error);
    }
  };

  // Delete a mail label
  deleteLabel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const idParam = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;
      if (!idParam) {
        throw new AppError("Invalid label ID", 400);
      }

      const result = await this.mailService.deleteLabel(
        BigInt(userId),
        BigInt(idParam),
      );
      return sendResponse(res, 200, "Label deleted successfully", result);
    } catch (error) {
      next(error);
    }
  };

  // Fetch messages tagged with a specific label
  fetchByLabel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const idParam = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;
      if (!idParam) {
        throw new AppError("Invalid label ID", 400);
      }

      const options = {
        page: req.query.page !== undefined ? Number(req.query.page) : undefined,
        limit:
          req.query.limit !== undefined ? Number(req.query.limit) : undefined,
        search:
          typeof req.query.search === "string" ? req.query.search : undefined,
        isRead:
          typeof req.query.isRead === "boolean" ? req.query.isRead : undefined,
        isStarred:
          typeof req.query.isStarred === "boolean"
            ? req.query.isStarred
            : undefined,
      };

      const result = await this.mailService.fetchByLabel(
        BigInt(userId),
        BigInt(idParam),
        options,
      );
      return sendResponse(res, 200, "Labeled mail fetched successfully", result);
    } catch (error) {
      next(error);
    }
  };

  // Batch add/remove labels for messages (thread-scoped by default)
  batchUpdateLabels = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const { messageIds, addLabelIds = [], removeLabelIds = [], applyToThread } =
        req.body;
      const result = await this.mailService.batchUpdateMessageLabels(
        BigInt(userId),
        {
          messageIds: messageIds.map((id: string) => BigInt(id)),
          addLabelIds: addLabelIds.map((id: string) => BigInt(id)),
          removeLabelIds: removeLabelIds.map((id: string) => BigInt(id)),
          applyToThread,
        },
      );

      return sendResponse(res, 200, "Message labels updated successfully", result);
    } catch (error) {
      next(error);
    }
  };

  // Add/remove labels for a conversation thread
  updateThreadLabels = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError("Unauthorized", 401);
      }

      const threadIdParam = Array.isArray(req.params.threadId)
        ? req.params.threadId[0]
        : req.params.threadId;
      if (!threadIdParam) {
        throw new AppError("Invalid thread ID", 400);
      }

      const { addLabelIds = [], removeLabelIds = [] } = req.body;
      const result = await this.mailService.updateThreadLabels(
        BigInt(userId),
        BigInt(threadIdParam),
        {
          addLabelIds: addLabelIds.map((id: string) => BigInt(id)),
          removeLabelIds: removeLabelIds.map((id: string) => BigInt(id)),
        },
      );

      return sendResponse(res, 200, "Thread labels updated successfully", result);
    } catch (error) {
      next(error);
    }
  };
}

export default MailController;
