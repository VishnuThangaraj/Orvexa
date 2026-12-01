import type { MeetingParticipant } from "../types/meet.types.ts";

/**
 * Formats the signed-in user's Orvexa workspace address for Meet headers.
 */
export function formatOrvexaWorkspaceIdentity(
  user?: { username?: string | null; email?: string | null } | null,
): string {
  const username = user?.username?.trim();
  if (username) {
    return `${username}@orvexa.com`;
  }
  const email = user?.email?.trim();
  return email || "Guest";
}

/**
 * Filters meeting participants to those currently inside the call
 * (admitted, actually joined, and not yet left).
 */
export function getActiveCallParticipants(
  participants?: MeetingParticipant[],
): MeetingParticipant[] {
  if (!participants || participants.length === 0) {
    return [];
  }
  return participants.filter(
    (p) =>
      p.invitationStatus === "ACCEPTED" &&
      Boolean(p.joinedAt) &&
      !p.leftAt,
  );
}

/**
 * Formats the pre-join summary label for who is currently in the call.
 */
export function formatParticipantsCallLabel(
  participants?: MeetingParticipant[],
): string {
  const active = getActiveCallParticipants(participants);
  if (active.length === 0) {
    return "No one else is in this call";
  }

  const names = active
    .slice(0, 2)
    .map((p) => p.user?.fullName || p.user?.username || "Participant");
  const count = active.length;
  if (count === 1) {
    return `${names[0]} is in this call`;
  }
  if (count === 2) {
    return `${names[0]} and ${names[1]} are in this call`;
  }
  return `${names[0]}, ${names[1]} and ${count - 2} other${count - 2 > 1 ? "s" : ""} are in this call`;
}

/**
 * Normalizes and validates user input meeting codes or URLs.
 * Returns normalized "abc-defg-hij" or null if invalid.
 */
export function normalizeMeetingCode(input: string): string | null {
  if (!input || typeof input !== "string") {
    return null;
  }

  let cleaned = input.trim();

  // If a URL was entered
  try {
    if (cleaned.includes("://") || cleaned.includes("/")) {
      const url = new URL(cleaned.startsWith("http") ? cleaned : `https://${cleaned}`);
      const segments = url.pathname.split("/").filter(Boolean);
      const last = segments[segments.length - 1];
      if (last) {
        cleaned = last;
      }
    }
  } catch {
    const match = cleaned.match(/([a-zA-Z-]{10,12})/);
    if (match) {
      cleaned = match[1];
    }
  }

  cleaned = cleaned.toLowerCase().replace(/[^a-z-]/g, "");

  // If already in 3-4-3 format
  if (/^[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(cleaned)) {
    return cleaned;
  }

  // If 10 contiguous letters without hyphens
  const rawLetters = cleaned.replace(/-/g, "");
  if (rawLetters.length === 10 && /^[a-z]{10}$/.test(rawLetters)) {
    return `${rawLetters.slice(0, 3)}-${rawLetters.slice(3, 7)}-${rawLetters.slice(7, 10)}`;
  }

  return null;
}

export function formatMeetingUrl(code: string): string {
  const origin = window.location.origin;
  return `${origin}/meet/${code}`;
}

export function buildMeetingPath(codeOrUrl: string): string | null {
  const normalized = normalizeMeetingCode(codeOrUrl);
  if (normalized) {
    return `/meet/${normalized}`;
  }
  const trimmed = codeOrUrl.trim();
  if (trimmed.startsWith("/meet/")) {
    return trimmed;
  }
  return null;
}

export function openMeetingInNewTab(
  codeOrUrl: string,
  onFallbackNavigate?: (path: string) => void,
): boolean {
  const path = buildMeetingPath(codeOrUrl);
  if (!path || typeof window === "undefined") {
    return false;
  }

  const opened = window.open(path, "_blank", "noopener,noreferrer");
  if (!opened && onFallbackNavigate) {
    onFallbackNavigate(path);
  }
  return Boolean(opened);
}

export async function launchNewMeetingInTab<T extends { meetingCode: string }>(
  createMeetingFn: () => Promise<T>,
  onFallbackNavigate?: (path: string) => void,
): Promise<T> {
  const pendingTab =
    typeof window !== "undefined" ? window.open("about:blank", "_blank") : null;

  if (pendingTab) {
    try {
      pendingTab.opener = null;
      pendingTab.document.title = "Starting Orvexa Meet…";
    } catch {
      // Cross-origin or restricted blank document access
    }
  }

  try {
    const meeting = await createMeetingFn();
    const path = `/meet/${meeting.meetingCode}`;

    if (pendingTab && !pendingTab.closed) {
      pendingTab.location.replace(path);
    } else if (onFallbackNavigate) {
      onFallbackNavigate(path);
    }

    return meeting;
  } catch (err) {
    if (pendingTab && !pendingTab.closed) {
      pendingTab.close();
    }
    throw err;
  }
}
