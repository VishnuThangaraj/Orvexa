import test from "node:test";
import assert from "node:assert/strict";
import {
  getAllDayDateRange,
  getEventDateKey,
  isEventOnDay,
  parseDateKeyToLocal,
  toLocalDateKey,
  toUtcDateKey,
} from "../src/modules/calendar/utils/date.utils.ts";

test("all-day event stored as UTC day bounds matches only its single calendar date", () => {
  const holidayEvent = {
    startTime: "2026-10-02T00:00:00.000Z",
    endTime: "2026-10-02T23:59:59.999Z",
    isAllDay: true,
  };

  const oct1 = parseDateKeyToLocal("2026-10-01");
  const oct2 = parseDateKeyToLocal("2026-10-02");
  const oct3 = parseDateKeyToLocal("2026-10-03");

  assert.equal(isEventOnDay(holidayEvent, oct1), false);
  assert.equal(isEventOnDay(holidayEvent, oct2), true);
  assert.equal(isEventOnDay(holidayEvent, oct3), false);
  assert.equal(getEventDateKey(holidayEvent), "2026-10-02");
});

test("multi-day all-day event matches every date in inclusive range", () => {
  const conference = {
    startTime: "2026-10-20T00:00:00.000Z",
    endTime: "2026-10-22T23:59:59.999Z",
    isAllDay: true,
  };

  assert.equal(isEventOnDay(conference, parseDateKeyToLocal("2026-10-19")), false);
  assert.equal(isEventOnDay(conference, parseDateKeyToLocal("2026-10-20")), true);
  assert.equal(isEventOnDay(conference, parseDateKeyToLocal("2026-10-21")), true);
  assert.equal(isEventOnDay(conference, parseDateKeyToLocal("2026-10-22")), true);
  assert.equal(isEventOnDay(conference, parseDateKeyToLocal("2026-10-23")), false);
});

test("all-day event with exclusive midnight endTime does not bleed into next day", () => {
  const range = getAllDayDateRange({
    startTime: "2026-10-29T00:00:00.000Z",
    endTime: "2026-10-30T00:00:00.000Z",
  });

  assert.deepEqual(range, {
    startKey: "2026-10-29",
    endKey: "2026-10-29",
  });

  const event = {
    startTime: "2026-10-29T00:00:00.000Z",
    endTime: "2026-10-30T00:00:00.000Z",
    isAllDay: true,
  };
  assert.equal(isEventOnDay(event, parseDateKeyToLocal("2026-10-29")), true);
  assert.equal(isEventOnDay(event, parseDateKeyToLocal("2026-10-30")), false);
});

test("timed event ending exactly at local midnight does not appear on next day", () => {
  const start = new Date(2026, 9, 2, 22, 0, 0, 0);
  const end = new Date(2026, 9, 3, 0, 0, 0, 0);
  const timedEvent = {
    startTime: start.toISOString(),
    endTime: end.toISOString(),
    isAllDay: false,
  };

  assert.equal(isEventOnDay(timedEvent, parseDateKeyToLocal("2026-10-02")), true);
  assert.equal(isEventOnDay(timedEvent, parseDateKeyToLocal("2026-10-03")), false);
  assert.equal(getEventDateKey(timedEvent), "2026-10-02");
});

test("toLocalDateKey and toUtcDateKey format date keys accurately", () => {
  const localOct2 = parseDateKeyToLocal("2026-10-02");
  assert.equal(toLocalDateKey(localOct2), "2026-10-02");
  assert.equal(toUtcDateKey("2026-10-02T00:00:00.000Z"), "2026-10-02");
});
