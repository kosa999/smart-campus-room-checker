// IMPROVED SUITE (v2) - Practice #07
// Changes vs first suite (see REPORT.md):
//  - available results must also have NO reasons; unavailable ones must have the RIGHT reason
//    (so a test cannot pass because of a different, accidental rejection rule)
//  - extra boundaries: 119 min, start = now + 1, two bookings, multiple reasons at once
//  - AC5 split into: no mutation + repeatable result
import { describe, test, expect } from 'vitest';
import { checkAvailability } from './availability';
import type { Room, Booking, AvailabilityResult } from '../types';

const NOW = 540;
const freshRoom = (blocked = false): Room => ({
  id: 'r1', name: 'A-101', building: 'Engineering Block', capacity: 40, blocked,
});
const freshBookings = (): Booking[] => [
  { id: 'b1', roomId: 'r1', start: 600, end: 660, bookedBy: 'Test User' },
];
const run = (
  start: number,
  end: number,
  opts: { blocked?: boolean; bookings?: Booking[]; now?: number } = {}
): AvailabilityResult =>
  checkAvailability(
    start,
    end,
    freshRoom(opts.blocked ?? false),
    opts.bookings ?? freshBookings(),
    opts.now ?? NOW
  );

function expectAvailable(r: AvailabilityResult) {
  expect(r.decision).toBe('available');
  expect(r.reasons).toEqual([]);
}
function expectUnavailable(r: AvailabilityResult, reason: RegExp) {
  expect(r.decision).toBe('unavailable');
  expect(r.reasons.length).toBeGreaterThan(0);
  expect(r.reasons.some((x) => reason.test(x))).toBe(true);
}

describe('Boundary cases (AC1, AC2)', () => {
  test('T01 AC4: 660-720 touching after is available', () => {
    expectAvailable(run(660, 720));
  });
  test('T02 AC1: 540-570 starts now is unavailable (current-time reason)', () => {
    expectUnavailable(run(540, 570), /after the current time/i);
  });
  test('T03 AC1: 720-720 zero duration is unavailable (order reason)', () => {
    expectUnavailable(run(720, 720), /earlier than end/i);
  });
  test('T04 AC1: 750-720 reversed is unavailable (order reason)', () => {
    expectUnavailable(run(750, 720), /earlier than end/i);
  });
  test('T05 AC1: 1380-1441 past day end is unavailable (range reason)', () => {
    expectUnavailable(run(1380, 1441), /24:00|valid range/i);
  });
  test('T06 AC2: 720-840 exactly 120 min is available', () => {
    expectAvailable(run(720, 840));
  });
  test('T07 AC2: 720-841 (121 min) is unavailable (max-duration reason)', () => {
    expectUnavailable(run(720, 841), /120-minute maximum/i);
  });
});

describe('Overlap and state cases (AC3, AC4)', () => {
  test('T08 AC4: 570-600 touching before is available', () => {
    expectAvailable(run(570, 600));
  });
  test('T09 AC4: 630-690 partial overlap is unavailable', () => {
    expectUnavailable(run(630, 690), /overlaps/i);
  });
  test('T10 AC4: 570-690 containing the booking is unavailable', () => {
    expectUnavailable(run(570, 690), /overlaps/i);
  });
  test('T11 AC4: 615-645 inside the booking is unavailable', () => {
    expectUnavailable(run(615, 645), /overlaps/i);
  });
  test('T12 AC4: 600-660 identical interval is unavailable', () => {
    expectUnavailable(run(600, 660), /overlaps/i);
  });
  test('T13 AC3: 660-720 in blocked room is unavailable (blocked reason)', () => {
    expectUnavailable(run(660, 720, { blocked: true }), /blocked/i);
  });
  test('T14 AC4: 630-690 with no bookings is available', () => {
    expectAvailable(run(630, 690, { bookings: [] }));
  });
});

describe('Data preservation (AC5)', () => {
  test('T15a AC5: bookings and room are not mutated by any decision', () => {
    const room = freshRoom();
    const bookings = freshBookings();
    const roomBefore = JSON.stringify(room);
    const bookingsBefore = JSON.stringify(bookings);
    checkAvailability(660, 720, room, bookings, NOW); // available
    checkAvailability(630, 690, room, bookings, NOW); // unavailable
    expect(JSON.stringify(bookings)).toBe(bookingsBefore);
    expect(JSON.stringify(room)).toBe(roomBefore);
  });
  test('T15b AC5: repeating the same check gives the same result (no hidden state)', () => {
    const room = freshRoom();
    const bookings = freshBookings();
    const first = checkAvailability(660, 720, room, bookings, NOW);
    const second = checkAvailability(660, 720, room, bookings, NOW);
    expect(second).toEqual(first);
    expect(first.decision).toBe('available');
  });
});

describe('Own justified cases', () => {
  test('T16 AC4: booking in another room does not block this room', () => {
    const other: Booking[] = [
      { id: 'b9', roomId: 'r2', start: 600, end: 660, bookedBy: 'Someone Else' },
    ];
    expectAvailable(run(600, 660, { bookings: other }));
  });
  test('T17 AC1: 1380-1440 ending exactly at 24:00 is available', () => {
    expectAvailable(run(1380, 1440));
  });
  test('T18 AC1: start = now + 1 (541-571) is available', () => {
    // Why: pairs with T02; proves the limit is exactly "strictly after now".
    expectAvailable(run(541, 571));
  });
  test('T19 AC2: 119 minutes (720-839) is available', () => {
    // Why: catches a mutant that rejects everything near the limit, not only >= 120.
    expectAvailable(run(720, 839));
  });
  test('T20 AC4: second booking in the room is also checked', () => {
    // Why: a bug that only checks bookings[0] would pass all single-booking tests.
    const two: Booking[] = [
      { id: 'b1', roomId: 'r1', start: 600, end: 660, bookedBy: 'A' },
      { id: 'b2', roomId: 'r1', start: 700, end: 760, bookedBy: 'B' },
    ];
    expectUnavailable(run(720, 780, { bookings: two }), /overlaps/i);
    expectAvailable(run(660, 700, { bookings: two })); // exact gap between two bookings
  });
  test('T21 AC1-AC4: several violations are all reported', () => {
    // blocked + too long + overlap + starts in the past
    const r = run(500, 700, { blocked: true });
    expect(r.decision).toBe('unavailable');
    expect(r.reasons.length).toBeGreaterThanOrEqual(4);
  });
});
