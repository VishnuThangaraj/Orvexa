import test from "node:test";
import assert from "node:assert/strict";
import MeetService from "../../src/modules/meet/meet.service.js";
import { listMeetingHistoryQuerySchema } from "../../src/modules/meet/meet.validation.js";

test("Meet History Query Validation & Service Unit Tests", async (t) => {
  await t.test("listMeetingHistoryQuerySchema parses defaults and validates bounds", () => {
    const defaults = listMeetingHistoryQuerySchema.parse({});
    assert.deepEqual(defaults, { limit: 18, offset: 0 });

    const custom = listMeetingHistoryQuerySchema.parse({
      limit: "25",
      offset: "10",
      status: "ENDED",
    });
    assert.deepEqual(custom, { limit: 25, offset: 10, status: "ENDED" });

    assert.throws(() => listMeetingHistoryQuerySchema.parse({ limit: 0 }));
    assert.throws(() => listMeetingHistoryQuerySchema.parse({ limit: 51 }));
    assert.throws(() => listMeetingHistoryQuerySchema.parse({ offset: -1 }));
    assert.throws(() => listMeetingHistoryQuerySchema.parse({ status: "UNKNOWN" }));
  });

  await t.test("MeetService.listUserMeetingHistory formats results and computes hasMore accurately", async (sub) => {
    const meetService = new MeetService();
    const userId = 11n;
    const repo = (meetService as any).meetRepository;

    const makeMeeting = (id: bigint, code: string, status: string) => ({
      id,
      title: `Meeting ${id}`,
      description: null,
      hostId: userId,
      meetingCode: code,
      roomName: `meet-${code}`,
      conversationId: null,
      scheduledStart: null,
      scheduledEnd: null,
      startedAt: new Date("2026-11-27T10:00:00Z"),
      endedAt: status === "ENDED" ? new Date("2026-11-27T11:00:00Z") : null,
      status,
      isLocked: false,
      requireApproval: true,
      allowScreenShare: true,
      allowChat: true,
      allowReactions: true,
      createdAt: new Date("2026-11-27T10:00:00Z"),
      updatedAt: new Date("2026-11-27T10:00:00Z"),
      host: {
        id: userId,
        fullName: "Host User",
        username: "host",
        email: "host@orvexa.com",
        profileImage: null,
      },
      participants: [],
    });

    sub.mock.method(repo, "listUserMeetingsPaginated", async (_uid: bigint, opts: any) => {
      if (opts.offset === 0) {
        return {
          meetings: [makeMeeting(1n, "aaa-bbbb-ccc", "ENDED")],
          total: 2,
        };
      }
      return {
        meetings: [makeMeeting(2n, "ddd-eeee-fff", "LIVE")],
        total: 2,
      };
    });

    const page1 = await meetService.listUserMeetingHistory(userId, { limit: 1, offset: 0 });
    assert.equal(page1.total, 2);
    assert.equal(page1.limit, 1);
    assert.equal(page1.offset, 0);
    assert.equal(page1.hasMore, true);
    assert.equal(page1.meetings.length, 1);
    assert.equal(page1.meetings[0].meetingCode, "aaa-bbbb-ccc");

    const page2 = await meetService.listUserMeetingHistory(userId, { limit: 1, offset: 1 });
    assert.equal(page2.total, 2);
    assert.equal(page2.hasMore, false);
    assert.equal(page2.meetings.length, 1);
    assert.equal(page2.meetings[0].meetingCode, "ddd-eeee-fff");
  });
});
