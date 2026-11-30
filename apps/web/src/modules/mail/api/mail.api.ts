import api from "@/common/service/api";
import type { ApiResponse } from "@/modules/auth/types";
import type {
  BatchUpdateLabelsPayload,
  BatchUpdateLabelsResult,
  CreateLabelPayload,
  FetchInboxOptions,
  FetchInboxResult,
  FetchThreadResult,
  MailCountsResult,
  MailLabelWithCounts,
  MessageStateUpdate,
  SendReplyPayload,
  UpdateLabelPayload,
  UpdateThreadLabelsPayload,
  UpdateThreadLabelsResult,
  UploadAttachmentResponse,
} from "../types";

export const mailApi = {
  getInbox: async (options?: FetchInboxOptions): Promise<FetchInboxResult> => {
    const res = await api.get<ApiResponse<FetchInboxResult>>("/mail/inbox", {
      params: options,
    });
    return res.data.data;
  },

  getStarred: async (options?: FetchInboxOptions): Promise<FetchInboxResult> => {
    const res = await api.get<ApiResponse<FetchInboxResult>>("/mail/starred", {
      params: options,
    });
    return res.data.data;
  },

  getSent: async (options?: FetchInboxOptions): Promise<FetchInboxResult> => {
    const res = await api.get<ApiResponse<FetchInboxResult>>("/mail/sent", {
      params: options,
    });
    return res.data.data;
  },

  getDrafts: async (options?: FetchInboxOptions): Promise<FetchInboxResult> => {
    const res = await api.get<ApiResponse<FetchInboxResult>>("/mail/drafts", {
      params: options,
    });
    return res.data.data;
  },

  getSnoozed: async (options?: FetchInboxOptions): Promise<FetchInboxResult> => {
    const res = await api.get<ApiResponse<FetchInboxResult>>("/mail/snoozed", {
      params: options,
    });
    return res.data.data;
  },

  getTrash: async (options?: FetchInboxOptions): Promise<FetchInboxResult> => {
    const res = await api.get<ApiResponse<FetchInboxResult>>("/mail/trash", {
      params: options,
    });
    return res.data.data;
  },

  getCounts: async (): Promise<MailCountsResult> => {
    const res = await api.get<ApiResponse<MailCountsResult>>("/mail/counts");
    return res.data.data;
  },

  getThread: async (threadId: string): Promise<FetchThreadResult> => {
    const res = await api.get<ApiResponse<FetchThreadResult>>(
      `/mail/threads/${threadId}`,
    );
    return res.data.data;
  },

  updateMessageState: async (
    messageId: string,
    updates: MessageStateUpdate,
  ): Promise<Record<string, unknown>> => {
    const res = await api.patch<ApiResponse<Record<string, unknown>>>(
      `/mail/messages/${messageId}/state`,
      updates,
    );
    return res.data.data;
  },

  batchUpdateState: async (
    messageIds: string[],
    updates: MessageStateUpdate,
  ): Promise<{ count: number }> => {
    const res = await api.post<ApiResponse<{ count: number }>>(
      "/mail/messages/batch-state",
      { messageIds, ...updates },
    );
    return res.data.data;
  },

  sendReply: async (
    payload: SendReplyPayload,
  ): Promise<Record<string, unknown>> => {
    const res = await api.post<ApiResponse<Record<string, unknown>>>(
      "/mail/send",
      payload,
    );
    return res.data.data;
  },

  uploadAttachments: async (
    files: File[],
  ): Promise<UploadAttachmentResponse> => {
    const formData = new FormData();
    for (const file of files) {
      formData.append("files", file);
    }
    const res = await api.post<ApiResponse<UploadAttachmentResponse>>(
      "/mail/attachments",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return res.data.data;
  },

  getLabels: async (): Promise<MailLabelWithCounts[]> => {
    const res =
      await api.get<ApiResponse<{ labels: MailLabelWithCounts[] }>>(
        "/mail/labels",
      );
    return res.data.data.labels;
  },

  createLabel: async (
    payload: CreateLabelPayload,
  ): Promise<MailLabelWithCounts> => {
    const res = await api.post<ApiResponse<{ label: MailLabelWithCounts }>>(
      "/mail/labels",
      payload,
    );
    return res.data.data.label;
  },

  updateLabel: async (
    labelId: string,
    payload: UpdateLabelPayload,
  ): Promise<MailLabelWithCounts> => {
    const res = await api.patch<ApiResponse<{ label: MailLabelWithCounts }>>(
      `/mail/labels/${labelId}`,
      payload,
    );
    return res.data.data.label;
  },

  deleteLabel: async (
    labelId: string,
  ): Promise<{ id: string; deleted: boolean }> => {
    const res = await api.delete<ApiResponse<{ id: string; deleted: boolean }>>(
      `/mail/labels/${labelId}`,
    );
    return res.data.data;
  },

  getLabelMessages: async (
    labelId: string,
    options?: FetchInboxOptions,
  ): Promise<FetchInboxResult> => {
    const res = await api.get<ApiResponse<FetchInboxResult>>(
      `/mail/labels/${labelId}/messages`,
      { params: options },
    );
    return res.data.data;
  },

  batchUpdateLabels: async (
    payload: BatchUpdateLabelsPayload,
  ): Promise<BatchUpdateLabelsResult> => {
    const res = await api.post<ApiResponse<BatchUpdateLabelsResult>>(
      "/mail/messages/batch-labels",
      payload,
    );
    return res.data.data;
  },

  updateThreadLabels: async (
    threadId: string,
    payload: UpdateThreadLabelsPayload,
  ): Promise<UpdateThreadLabelsResult> => {
    const res = await api.patch<ApiResponse<UpdateThreadLabelsResult>>(
      `/mail/threads/${threadId}/labels`,
      payload,
    );
    return res.data.data;
  },
};

export default mailApi;
