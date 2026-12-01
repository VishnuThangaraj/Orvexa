import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeMeetingCode,
  buildMeetingPath,
  openMeetingInNewTab,
  launchNewMeetingInTab,
  formatOrvexaWorkspaceIdentity,
  getActiveCallParticipants,
  formatParticipantsCallLabel,
} from "../src/modules/meet/utils/meet.utils.ts";
import type { MeetingParticipant } from "../src/modules/meet/types/meet.types.ts";

test("meet.utils code normalization and path building", () => {
  assert.equal(normalizeMeetingCode("abc-defg-hij"), "abc-defg-hij");
  assert.equal(normalizeMeetingCode("ABCDEFGHIJ"), "abc-defg-hij");
  assert.equal(
    normalizeMeetingCode("https://orvexa.com/meet/abc-defg-hij"),
    "abc-defg-hij",
  );
  assert.equal(normalizeMeetingCode("invalid"), null);

  assert.equal(buildMeetingPath("abc-defg-hij"), "/meet/abc-defg-hij");
  assert.equal(
    buildMeetingPath("https://orvexa.com/meet/xyz-uvwx-rst"),
    "/meet/xyz-uvwx-rst",
  );
  assert.equal(buildMeetingPath("/meet/abc-defg-hij?foo=1"), "/meet/abc-defg-hij");
  assert.equal(buildMeetingPath("bad-code"), null);
});

test("openMeetingInNewTab opens normalized meeting path in _blank and falls back if blocked", () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  const openCalls: Array<[string, string, string]> = [];
  const fallbackPaths: string[] = [];

  try {
    (globalThis as { window: unknown }).window = {
      open: (url: string, target: string, features: string) => {
        openCalls.push([url, target, features]);
        return { closed: false };
      },
    };

    const opened = openMeetingInNewTab("abc-defg-hij", (p) => fallbackPaths.push(p));
    assert.equal(opened, true);
    assert.deepEqual(openCalls, [
      ["/meet/abc-defg-hij", "_blank", "noopener,noreferrer"],
    ]);
    assert.equal(fallbackPaths.length, 0);

    // Popup blocked -> triggers fallback
    (globalThis as { window: unknown }).window = {
      open: () => null,
    };
    const blocked = openMeetingInNewTab("abc-defg-hij", (p) => fallbackPaths.push(p));
    assert.equal(blocked, false);
    assert.deepEqual(fallbackPaths, ["/meet/abc-defg-hij"]);
  } finally {
    (globalThis as { window?: unknown }).window = originalWindow;
  }
});

test("launchNewMeetingInTab pre-opens tab synchronously, detaches opener, redirects on success, and closes on failure", async () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  let replacedUrl: string | null = null;
  let tabClosed = false;
  let openerValue: unknown = "parent";

  const mockTab = {
    closed: false,
    get opener() {
      return openerValue;
    },
    set opener(val: unknown) {
      openerValue = val;
    },
    document: { title: "" },
    location: {
      replace: (url: string) => {
        replacedUrl = url;
      },
    },
    close: () => {
      tabClosed = true;
      mockTab.closed = true;
    },
  };

  try {
    (globalThis as { window: unknown }).window = {
      open: () => mockTab,
    };

    const meeting = await launchNewMeetingInTab(async () => ({
      meetingCode: "abc-defg-hij",
    }));

    assert.equal(meeting.meetingCode, "abc-defg-hij");
    assert.equal(openerValue, null);
    assert.equal(replacedUrl, "/meet/abc-defg-hij");
    assert.equal(tabClosed, false);

    // Error path closes pre-opened tab
    await assert.rejects(
      () =>
        launchNewMeetingInTab(async () => {
          throw new Error("API failure");
        }),
      /API failure/,
    );
    assert.equal(tabClosed, true);
  } finally {
    (globalThis as { window?: unknown }).window = originalWindow;
  }
});

function makeParticipant(
  overrides: Partial<MeetingParticipant> & { fullName?: string; username?: string } = {},
): MeetingParticipant {
  const { fullName = "Host User", username = "hostuser", ...rest } = overrides;
  return {
    id: "1",
    meetingId: "10",
    userId: "100",
    user: {
      id: "100",
      fullName,
      username,
      email: `${username}@gmail.com`,
      profileImage: null,
    },
    meetingRole: "PARTICIPANT",
    invitationStatus: "ACCEPTED",
    joinedAt: null,
    leftAt: null,
    createdAt: "2026-12-01T10:00:00.000Z",
    ...rest,
  };
}

test("formatOrvexaWorkspaceIdentity renders username@orvexa.com and handles fallbacks", () => {
  assert.equal(
    formatOrvexaWorkspaceIdentity({ username: "divya", email: "divya@gmail.com" }),
    "divya@orvexa.com",
  );
  assert.equal(
    formatOrvexaWorkspaceIdentity({ username: "  ", email: "divya@gmail.com" }),
    "divya@gmail.com",
  );
  assert.equal(formatOrvexaWorkspaceIdentity(null), "Guest");
});

test("getActiveCallParticipants and formatParticipantsCallLabel exclude unjoined, pending, and left participants", () => {
  // Host created meeting but hasn't clicked Join yet (joinedAt: null)
  const hostNotJoined = makeParticipant({
    id: "1",
    userId: "1",
    meetingRole: "HOST",
    invitationStatus: "ACCEPTED",
    joinedAt: null,
    leftAt: null,
    fullName: "Divya Krishnan",
  });
  // Pending knock user
  const knockingUser = makeParticipant({
    id: "2",
    userId: "2",
    invitationStatus: "PENDING",
    joinedAt: null,
    leftAt: null,
    fullName: "Knocking User",
  });
  // User who joined and then left
  const leftUser = makeParticipant({
    id: "3",
    userId: "3",
    invitationStatus: "ACCEPTED",
    joinedAt: "2026-12-01T10:01:00.000Z",
    leftAt: "2026-12-01T10:05:00.000Z",
    fullName: "Left User",
  });

  assert.equal(
    getActiveCallParticipants([hostNotJoined, knockingUser, leftUser]).length,
    0,
  );
  assert.equal(
    formatParticipantsCallLabel([hostNotJoined, knockingUser, leftUser]),
    "No one else is in this call",
  );

  // One participant actually joined and has not left
  const activeHost = { ...hostNotJoined, joinedAt: "2026-12-01T10:02:00.000Z" };
  assert.equal(
    formatParticipantsCallLabel([activeHost, knockingUser, leftUser]),
    "Divya Krishnan is in this call",
  );

  // Two active participants
  const activeGuest = makeParticipant({
    id: "4",
    userId: "4",
    invitationStatus: "ACCEPTED",
    joinedAt: "2026-12-01T10:03:00.000Z",
    leftAt: null,
    fullName: "Vignesh",
  });
  assert.equal(
    formatParticipantsCallLabel([activeHost, activeGuest]),
    "Divya Krishnan and Vignesh are in this call",
  );

  // Four active participants -> summary with others count
  const activeThree = makeParticipant({
    id: "5",
    userId: "5",
    joinedAt: "2026-12-01T10:04:00.000Z",
    fullName: "Asha",
  });
  const activeFour = makeParticipant({
    id: "6",
    userId: "6",
    joinedAt: "2026-12-01T10:04:30.000Z",
    fullName: "Kiran",
  });
  assert.equal(
    formatParticipantsCallLabel([activeHost, activeGuest, activeThree, activeFour]),
    "Divya Krishnan, Vignesh and 2 others are in this call",
  );
});
