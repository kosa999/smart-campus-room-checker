import type { Room, Booking, AvailabilityResult } from '../types';

export const MINUTES_PER_DAY = 1440;
export const MAX_BOOKING_MINUTES = 120;

export function minutesToLabel(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function labelToMinutes(label: string): number | null {
  const match = label.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

export function intervalsOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  // Touching endpoints are allowed: [aStart, aEnd) vs [bStart, bEnd)
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Checks whether a candidate booking interval is available.
 * Pure function — does NOT mutate rooms or bookings.
 */
export function checkAvailability(
  start: number,
  end: number,
  room: Room,
  bookings: Booking[],
  currentTime: number
): AvailabilityResult {
  const reasons: string[] = [];

  // AC1: valid interval and start after current time
  if (start < 0) {
    reasons.push('Start time is before 00:00 and outside the valid range.');
  }
  if (end > MINUTES_PER_DAY) {
    reasons.push('End time is after 24:00 and outside the valid range.');
  }
  if (start >= end) {
    reasons.push('Start time must be earlier than end time.');
  }
  if (start <= currentTime) {
    reasons.push(`Start time must be after the current time (${minutesToLabel(currentTime)}).`);
  }

  // AC2: max 120 minutes
  if (end - start > MAX_BOOKING_MINUTES) {
    reasons.push(`Booking exceeds the ${MAX_BOOKING_MINUTES}-minute maximum (requested ${end - start} min).`);
  }

  // AC3: room blocked
  if (room.blocked) {
    reasons.push('This room is currently blocked and cannot be booked.');
  }

  // AC4: no overlap with existing bookings
  const overlapping = bookings.filter(
    (b) => b.roomId === room.id && intervalsOverlap(start, end, b.start, b.end)
  );
  if (overlapping.length > 0) {
    const detail = overlapping
      .map((b) => `${minutesToLabel(b.start)}–${minutesToLabel(b.end)} (${b.bookedBy})`)
      .join(', ');
    reasons.push(`Overlaps existing booking(s) in this room: ${detail}.`);
  }

  return {
    decision: reasons.length === 0 ? 'available' : 'unavailable',
    reasons,
  };
}
