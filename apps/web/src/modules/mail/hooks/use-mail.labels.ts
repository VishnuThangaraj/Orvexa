import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mailApi } from "../api/mail.api";
import { useAuthStore } from "@/modules/auth/store/auth.store";
import { mailKeys } from "./use-mail.inbox";
import type {
  BatchUpdateLabelsPayload,
  CreateLabelPayload,
  FetchInboxOptions,
  UpdateLabelPayload,
  UpdateThreadLabelsPayload,
} from "../types";

export const useLabels = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: mailKeys.labels(),
    queryFn: () => mailApi.getLabels(),
    enabled: isAuthenticated,
  });
};

export const useLabelMessages = (
  labelId: string | null | undefined,
  options?: FetchInboxOptions,
) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: mailKeys.labelMessages(labelId ?? "", options),
    queryFn: () => mailApi.getLabelMessages(labelId!, options),
    enabled: isAuthenticated && Boolean(labelId),
  });
};

export const useCreateLabel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateLabelPayload) => mailApi.createLabel(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: mailKeys.labels() });
    },
  });
};

export const useUpdateLabel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      labelId,
      payload,
    }: {
      labelId: string;
      payload: UpdateLabelPayload;
    }) => mailApi.updateLabel(labelId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: mailKeys.all });
    },
  });
};

export const useDeleteLabel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (labelId: string) => mailApi.deleteLabel(labelId),
    onSuccess: (_data, labelId) => {
      queryClient.removeQueries({
        queryKey: [...mailKeys.all, "label", labelId],
      });
      void queryClient.invalidateQueries({ queryKey: mailKeys.all });
    },
  });
};

export const useBatchUpdateLabels = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BatchUpdateLabelsPayload) =>
      mailApi.batchUpdateLabels(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: mailKeys.all });
    },
  });
};

export const useUpdateThreadLabels = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      threadId,
      payload,
    }: {
      threadId: string;
      payload: UpdateThreadLabelsPayload;
    }) => mailApi.updateThreadLabels(threadId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: mailKeys.all });
    },
  });
};
