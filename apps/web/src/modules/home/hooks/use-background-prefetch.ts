import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/modules/auth/store/auth.store";
import { mailApi } from "@/modules/mail/api/mail.api";
import { mailKeys } from "@/modules/mail/hooks/use-mail.inbox";
import { chatApi } from "@/modules/chat/api/chat.api";
import { CHAT_QUERY_KEYS } from "@/modules/chat/hooks/use-conversations";
import { useCalendarStore } from "@/modules/calendar/store/calendar.store";
import { useMeetStore } from "@/modules/meet/store/meet.store";
import { driveApi } from "@/modules/drive/api/drive.api";
import { useDriveStore } from "@/modules/drive/store/drive.store";

const PREFETCH_STALE_TIME = 30_000;

/**
 * Prefetches lazy route chunks and initial module data in the background
 * after the Home dashboard overview has finished loading, so switching
 * sidebar tabs feels instant without delaying initial dashboard rendering.
 */
export const useBackgroundPrefetch = (isDashboardReady: boolean) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const queryClient = useQueryClient();
  const hasPrefetchedRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || !isDashboardReady || hasPrefetchedRef.current) {
      return;
    }

    const runPrefetch = () => {
      if (hasPrefetchedRef.current) return;
      hasPrefetchedRef.current = true;

      // 1. Preload lazy route bundles for sidebar tabs
      void import("@/modules/mail/pages/Mail");
      void import("@/modules/chat/pages/Chat");
      void import("@/modules/calendar/pages/Calendar");
      void import("@/modules/drive/pages/DrivePage");
      void import("@/modules/meet/pages/MeetLandingPage");

      // 2. Prefetch Mail inbox & sidebar counts
      void queryClient.prefetchQuery({
        queryKey: [...mailKeys.all, "inbox", { page: 1, limit: 20 }],
        queryFn: () => mailApi.getInbox({ page: 1, limit: 20 }),
        staleTime: PREFETCH_STALE_TIME,
      });
      void queryClient.prefetchQuery({
        queryKey: mailKeys.counts(),
        queryFn: () => mailApi.getCounts(),
        staleTime: PREFETCH_STALE_TIME,
      });

      // 3. Prefetch Chat conversations (both list pane and sidebar keys)
      void queryClient.prefetchQuery({
        queryKey: [...CHAT_QUERY_KEYS.conversations, { hasMentions: undefined }],
        queryFn: () => chatApi.getConversations({ hasMentions: undefined }),
        staleTime: PREFETCH_STALE_TIME,
      });
      void queryClient.prefetchQuery({
        queryKey: [...CHAT_QUERY_KEYS.conversations, undefined],
        queryFn: () => chatApi.getConversations(undefined),
        staleTime: PREFETCH_STALE_TIME,
      });

      // 4. Warm up Calendar & Meet stores
      const calendarStore = useCalendarStore.getState();
      void calendarStore.fetchCalendars();
      void calendarStore.fetchSettings();
      void calendarStore.fetchTasks();

      void useMeetStore.getState().fetchUserMeetings();

      // 5. Prefetch Drive root items & storage usage
      const { sortBy, sortOrder, setStorageUsage } = useDriveStore.getState();
      void queryClient.prefetchQuery({
        queryKey: ["drive", "items", { folderId: null, sortBy, sortOrder }],
        queryFn: () =>
          driveApi.getItems({
            folderId: null,
            sortBy,
            sortOrder,
            limit: 200,
          }),
        staleTime: PREFETCH_STALE_TIME,
      });
      void driveApi
        .getStorageUsage()
        .then(setStorageUsage)
        .catch(() => {});
    };

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(runPrefetch, { timeout: 1500 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timerId = setTimeout(runPrefetch, 250);
    return () => clearTimeout(timerId);
  }, [isAuthenticated, isDashboardReady, queryClient]);
};
