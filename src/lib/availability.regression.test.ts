// Practice #08 regression tests for BUG-A and BUG-B (expected values come from AC4/AC5, not from program output)
import { describe, test, expect } from 'vitest';
import { checkAvailability } from './availability';
import type { Room, Booking } from '../types';

const NOW = 480; // 08:00
const room = (): Room => ({ id: 'r1', name: 'A-101', building: 'Engineering Block', capacity: 40, blocked: false });

describe('BUG-A: touching endpoints must not conflict (AC4)', () => {
  test('R-A1 AC4: 10:00-10:30 fits exactly between 09:00-10:00 and 10:30-11:30', () => {
    const bookings: Booking[] = [
      { id: 'b1', roomId: 'r1', start: 540, end: 600, bookedBy: 'Dr. Smith' },
      { id: 'b2', roomId: 'r1', start: 630, end: 690, bookedBy: 'Dr. Brown' },
    ];
    const r = checkAvailability(600, 630, room(), bookings, NOW);
    expect(r.decision).toBe('available');
    expect(r.reasons).toEqual([]);
  });
});

describe('BUG-B: availability check must not modify bookings (AC5)', () => {
  test('R-B1 AC5: unsorted bookings keep their original order and values', () => {
    const bookings: Booking[] = [
      { id: 'late',  roomId: 'r1', start: 840, end: 900, bookedBy: 'Prof. Lee' },
      { id: 'early', roomId: 'r1', start: 540, end: 600, bookedBy: 'Dr. Smith' },
    ];
    const before = JSON.stringify(bookings);
    checkAvailability(660, 720, room(), bookings, NOW);
    expect(JSON.stringify(bookings)).toBe(before);
    expect(bookings.map((b) => b.id)).toEqual(['late', 'early']);
  });
});
