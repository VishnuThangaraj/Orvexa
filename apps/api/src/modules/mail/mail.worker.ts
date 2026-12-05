import MailRepository from "./mail.repository.js";
import { deleteAssetBlob } from "../../infrastructure/storage/asset.storage.js";

const MAX_SETTIMEOUT_MS = 2_147_483_647;
const DEFAULT_DELETE_DELAY_MS = 60_000;
const DEFAULT_PURGE_INTERVAL_MS = 60 * 60 * 1000;

const mailRepository = new MailRepository();
const scheduledTimers = new Map<string, NodeJS.Timeout>();

let purgeIntervalTimer: NodeJS.Timeout | null = null;
let startupPurgeTimer: NodeJS.Timeout | null = null;

function resolveDeleteDelayMs(overrideMs?: number): number {
  const raw =
    overrideMs ??
    (process.env.MAIL_ATTACHMENT_DELETE_DELAY_MS !== undefined
      ? Number(process.env.MAIL_ATTACHMENT_DELETE_DELAY_MS)
      : DEFAULT_DELETE_DELAY_MS);
  if (!Number.isFinite(raw) || raw < 0) {
    return DEFAULT_DELETE_DELAY_MS;
  }
  return Math.min(raw, MAX_SETTIMEOUT_MS);
}

/**
 * Deletes Cloudinary/storage blobs for trashed messages when all participants have
 * trashed the message and no other active entity references the underlying FileAsset.
 */
export const purgeDeletedMailAttachments = async (options: {
  messageIds?: bigint[];
  cutoffDate?: Date;
} = {}): Promise<{ checkedMessages: number; deletedAssets: number }> => {
  const candidates = await mailRepository.findMessagesEligibleForAttachmentCleanup(
    options,
  );

  if (candidates.length === 0) {
    return { checkedMessages: 0, deletedAssets: 0 };
  }

  const eligibleAssets = new Map<
    string,
    (typeof candidates)[number]["attachments"][number]["asset"]
  >();

  for (const msg of candidates) {
    const allParticipantsTrashed =
      msg.userStates.length > 0 &&
      msg.userStates.every((state) => {
        if (!state.isTrashed) return false;
        if (options.cutoffDate) {
          return Boolean(state.trashedAt && state.trashedAt <= options.cutoffDate);
        }
        return true;
      });

    if (!allParticipantsTrashed) {
      continue;
    }

    for (const att of msg.attachments) {
      const asset = att.asset;
      if (!asset || asset.cloudDeletedAt !== null) continue;

      const counts = asset._count;
      const hasExternalReferences =
        counts.mailDraftAttachments > 0 ||
        counts.chatAttachments > 0 ||
        counts.driveFiles > 0 ||
        counts.driveFileVersions > 0 ||
        counts.calendarAttachments > 0 ||
        counts.meetingRecordings > 0 ||
        counts.userProfileImages > 0 ||
        counts.conversationImages > 0;

      if (hasExternalReferences) continue;

      const allMailReferencesTrashed = asset.mailAttachments.every(
        (ma) =>
          ma.message.userStates.length > 0 &&
          ma.message.userStates.every((s) => s.isTrashed),
      );

      if (!allMailReferencesTrashed) continue;

      eligibleAssets.set(asset.id.toString(), asset);
    }
  }

  if (eligibleAssets.size === 0) {
    return { checkedMessages: candidates.length, deletedAssets: 0 };
  }

  const deletedAssetIds: bigint[] = [];
  for (const asset of eligibleAssets.values()) {
    try {
      await deleteAssetBlob(asset);
      deletedAssetIds.push(asset.id);
    } catch (error) {
      console.error(
        `[MAIL ATTACHMENT CLEANUP] Failed to delete asset ${asset.id.toString()} (${asset.publicId}):`,
        error,
      );
    }
  }

  if (deletedAssetIds.length > 0) {
    await mailRepository.markAssetsCloudDeleted(deletedAssetIds);
    console.log(
      `[MAIL ATTACHMENT CLEANUP] Deleted ${deletedAssetIds.length} trashed mail attachment(s) from Cloudinary.`,
    );
  }

  return {
    checkedMessages: candidates.length,
    deletedAssets: deletedAssetIds.length,
  };
};

/**
 * Schedules asynchronous deletion of Cloudinary attachments for trashed mail messages.
 * Deduplicates per messageId so repeated trash calls reset the scheduled timer.
 */
export const scheduleMailAttachmentDeletion = (
  messageIds: bigint[],
  delayMs?: number,
): void => {
  if (messageIds.length === 0) return;

  const effectiveDelay = resolveDeleteDelayMs(delayMs);

  for (const messageId of messageIds) {
    const key = messageId.toString();
    const existing = scheduledTimers.get(key);
    if (existing) {
      clearTimeout(existing);
    }

    const timer = setTimeout(() => {
      scheduledTimers.delete(key);
      purgeDeletedMailAttachments({ messageIds: [messageId] }).catch((err) => {
        console.error(
          `[MAIL ATTACHMENT CLEANUP] Scheduled cleanup failed for message ${key}:`,
          err,
        );
      });
    }, effectiveDelay);

    timer.unref();
    scheduledTimers.set(key, timer);
  }
};

/**
 * Cancels any pending scheduled attachment deletion timers (e.g. when a mail is restored from Trash).
 */
export const cancelScheduledMailAttachmentDeletion = (
  messageIds: bigint[],
): void => {
  for (const messageId of messageIds) {
    const key = messageId.toString();
    const timer = scheduledTimers.get(key);
    if (timer) {
      clearTimeout(timer);
      scheduledTimers.delete(key);
    }
  }
};

/**
 * Runs a sweep of trashed mail attachments whose trashedAt timestamp has passed the delay threshold.
 */
export const runMailAttachmentPurgeJob = async (
  delayMs?: number,
): Promise<{ checkedMessages: number; deletedAssets: number }> => {
  const effectiveDelay = resolveDeleteDelayMs(delayMs);
  const cutoffDate = new Date(Date.now() - effectiveDelay);
  try {
    return await purgeDeletedMailAttachments({ cutoffDate });
  } catch (error) {
    console.error("[MAIL ATTACHMENT CLEANUP ERROR] Sweep failed:", error);
    return { checkedMessages: 0, deletedAssets: 0 };
  }
};

/**
 * Starts the recurring background sweep for trashed mail attachments (recovers pending cleanups across restarts).
 */
export const startMailAttachmentPurgeWorker = (
  intervalMs = Number(process.env.MAIL_ATTACHMENT_PURGE_INTERVAL_MS) ||
    DEFAULT_PURGE_INTERVAL_MS,
  delayMs?: number,
): void => {
  if (purgeIntervalTimer) {
    clearInterval(purgeIntervalTimer);
  }
  if (startupPurgeTimer) {
    clearTimeout(startupPurgeTimer);
  }

  startupPurgeTimer = setTimeout(() => {
    startupPurgeTimer = null;
    runMailAttachmentPurgeJob(delayMs).catch(() => {});
  }, 30_000);
  startupPurgeTimer.unref();

  purgeIntervalTimer = setInterval(() => {
    runMailAttachmentPurgeJob(delayMs).catch(() => {});
  }, intervalMs);
  purgeIntervalTimer.unref();
};

/**
 * Stops the mail attachment cleanup worker and clears all pending per-message timers.
 */
export const stopMailAttachmentPurgeWorker = (): void => {
  if (startupPurgeTimer) {
    clearTimeout(startupPurgeTimer);
    startupPurgeTimer = null;
  }
  if (purgeIntervalTimer) {
    clearInterval(purgeIntervalTimer);
    purgeIntervalTimer = null;
  }
  for (const timer of scheduledTimers.values()) {
    clearTimeout(timer);
  }
  scheduledTimers.clear();
};
