// FIRST SUITE (v1) - Practice #07
// Straightforward suite: exact decision per case table (T01-T14), AC5 check, 2 own cases.
// Expected values come from AC1-AC6 and the reviewed case table, NOT from running the code.
import { describe, test, expect } from 'vitest';
import { checkAvailability } from './availability';
import type { Room, Booking } from '../types';

// Default fixture: now = 09:00 (540), room not blocked, one booking 10:00-11:00 (600-660)
const NOW = 540;
const freshRoom = (blocked = false): Room => ({
  id: 'r1', name: 'A-101', building: 'Engineering Block', capacity: 40, blocked,
});
const freshBookings = (): Booking[] => [
  { id: 'b1', roomId: 'r1', start: 600, end: 660, bookedBy: 'Test User' },
];
const decide = (
  start: number,
  end: number,
  opts: { blocked?: boolean; bookings?: Booking[]; now?: number } = {}
) =>
  checkAvailability(
    start,
    end,
    freshRoom(opts.blocked ?? false),
    opts.bookings ?? freshBookings(),
    opts.now ?? NOW
  ).decision;

describe('Boundary cases (AC1, AC2, AC4)', () => {
  test('T01 AC4: 660-720 touching after existing booking is available', () => {
    expect(decide(660, 720)).toBe('available');
  });
  test('T02 AC1: 540-570 starting exactly now is unavailable', () => {
    expect(decide(540, 570)).toBe('unavailable');
  });
  test('T03 AC1: 720-720 zero duration is unavailable', () => {
    expect(decide(720, 720)).toBe('unavailable');
  });
  test('T04 AC1: 750-720 reversed interval is unavailable', () => {
    expect(decide(750, 720)).toBe('unavailable');
  });
  test('T05 AC1: 1380-1441 past day end is unavailable', () => {
    expect(decide(1380, 1441)).toBe('unavailable');
  });
  test('T06 AC2: 720-840 exactly 120 minutes is available', () => {
    expect(decide(720, 840)).toBe('available');
  });
  test('T07 AC2: 720-841 (121 minutes) is unavailable', () => {
    expect(decide(720, 841)).toBe('unavailable');
  });
});

describe('Overlap and state cases (AC3, AC4)', () => {
  test('T08 AC4: 570-600 touching before existing booking is available', () => {
    expect(decide(570, 600)).toBe('available');
  });
  test('T09 AC4: 630-690 partial overlap is unavailable', () => {
    expect(decide(630, 690)).toBe('unavailable');
  });
  test('T10 AC4: 570-690 containing the booking is unavailable', () => {
    expect(decide(570, 690)).toBe('unavailable');
  });
  test('T11 AC4: 615-645 inside the booking is unavailable', () => {
    expect(decide(615, 645)).toBe('unavailable');
  });
  test('T12 AC4: 600-660 identical interval is unavailable', () => {
    expect(decide(600, 660)).toBe('unavailable');
  });
  test('T13 AC3: 660-720 in a blocked room is unavailable', () => {
    expect(decide(660, 720, { blocked: true })).toBe('unavailable');
  });
  test('T14 AC4: 630-690 with no bookings is available', () => {
    expect(decide(630, 690, { bookings: [] })).toBe('available');
  });
});

describe('Data preservation (AC5)', () => {
  test('T15 AC5: checking availability does not change bookings or room', () => {
    const room = freshRoom();
    const bookings = freshBookings();
    const roomBefore = JSON.stringify(room);
    const bookingsBefore = JSON.stringify(bookings);
    checkAvailability(660, 720, room, bookings, NOW); // available
    checkAvailability(630, 690, room, bookings, NOW); // unavailable
    expect(JSON.stringify(bookings)).toBe(bookingsBefore);
    expect(JSON.stringify(room)).toBe(roomBefore);
    expect(bookings).toHaveLength(1);
  });
});

describe('Own justified cases', () => {
  test('T16 AC4: booking in ANOTHER room does not block this room (600-660 available)', () => {
    // Why: overlap must be room-specific; a global check would wrongly reject.
    const other: Booking[] = [
      { id: 'b9', roomId: 'r2', start: 600, end: 660, bookedBy: 'Someone Else' },
    ];
    expect(decide(600, 660, { bookings: other })).toBe('available');
  });
  test('T17 AC1: 1380-1440 ending exactly at 24:00 is available', () => {
    // Why: upper limit is 1440 inclusive; complements T05 (1441 rejected).
    expect(decide(1380, 1440)).toBe('available');
  });
});
