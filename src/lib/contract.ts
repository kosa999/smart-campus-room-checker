import type { Room, Booking } from '../types';
import {
  checkAvailability,
  intervalsOverlap,
  labelToMinutes,
  minutesToLabel,
  MAX_BOOKING_MINUTES,
  MINUTES_PER_DAY,
} from './availability';

/**
 * Practice #12 common contract (same in the code-based and the low-code version).
 *
 * Inputs : start time (HH:MM), duration in minutes, room (with its blocked flag),
 *          fictional bookings, simulated "current time".
 * Outputs: available (boolean), reasonCode, message.
 *
 * Layers: 1) validateRequest  -> input validation only (AC1, AC2, AC6)
 *         2) checkAvailability -> existing rule engine in availability.ts (AC3, AC4), unchanged
 *         3) toContractResult  -> reason code + visible message for the UI (AC5)
 */

export type ReasonCode =
  | 'OK'
  | 'INVALID_START_TIME'
  | 'INVALID_DURATION'
  | 'ROOM_NOT_SELECTED'
  | 'PAST_START'
  | 'END_AFTER_MIDNIGHT'
  | 'ROOM_BLOCKED'
  | 'OVERLAP'
  | 'OTHER';

export interface ContractRequest {
  startTime: string; // "HH:MM"
  duration: string; // raw text from the input, e.g. "60"
  roomId: string | null;
  currentTime: number; // simulated "now", minutes from 00:00
}

export interface ContractResult {
  available: boolean;
  reasonCode: ReasonCode;
  message: string;
  validationError: boolean; // true = request rejected before the availability check
}

export type ValidatedRequest =
  | { ok: true; start: number; end: number; room: Room }
  | { ok: false; reasonCode: ReasonCode; message: string };

/**
 * Feedback for a whole-number duration above the maximum (Issue #1).
 * Uses the parsed number (never the raw input text) and caps very large values,
 * so the message stays short and readable.
 */
function tooLongMessage(duration: number): string {
  const limit = `The maximum booking length is ${MAX_BOOKING_MINUTES} min (${MAX_BOOKING_MINUTES / 60} hours)`;
  if (duration > MINUTES_PER_DAY) {
    return `Duration is too long: more than 24 hours requested. ${limit}.`;
  }
  return `Duration is too long: ${duration} min requested. ${limit}, so shorten it by ${duration - MAX_BOOKING_MINUTES} min.`;
}

/** Layer 1: input validation. Pure, no booking data needed. */
export function validateRequest(req: ContractRequest, rooms: Room[]): ValidatedRequest {
  const start = labelToMinutes(req.startTime.trim());
  if (start === null) {
    return { ok: false, reasonCode: 'INVALID_START_TIME', message: 'Enter a valid start time (HH:MM).' };
  }

  const durationText = req.duration.trim();
  // Digits only, so Number() is a whole number or Infinity (300+ digits); NaN means "not a number".
  const duration = /^\d+$/.test(durationText) ? Number(durationText) : NaN;
  if (Number.isNaN(duration) || duration <= 0) {
    return {
      ok: false,
      reasonCode: 'INVALID_DURATION',
      message: `Duration must be a whole number of minutes from 1 to ${MAX_BOOKING_MINUTES}.`,
    };
  }
  if (duration > MAX_BOOKING_MINUTES) {
    // Issue #1: same rejection (code + validationError) as before, but the message says what is wrong.
    return { ok: false, reasonCode: 'INVALID_DURATION', message: tooLongMessage(duration) };
  }

  const room = rooms.find((r) => r.id === req.roomId);
  if (!room) {
    return { ok: false, reasonCode: 'ROOM_NOT_SELECTED', message: 'Select a room first.' };
  }

  if (start <= req.currentTime) {
    return {
      ok: false,
      reasonCode: 'PAST_START',
      message: `Start time must be in the future (after ${minutesToLabel(req.currentTime)}).`,
    };
  }

  const end = start + duration;
  if (end > MINUTES_PER_DAY) {
    return { ok: false, reasonCode: 'END_AFTER_MIDNIGHT', message: 'The booking must end by 24:00.' };
  }

  return { ok: true, start, end, room };
}

/**
 * Full check: validation, then the unchanged rule engine.
 * Never mutates `rooms` or `bookings` (AC5 / T8).
 * Messages show booked time ranges only, never the names of the people who booked (privacy).
 */
export function checkRequest(req: ContractRequest, rooms: Room[], bookings: Booking[]): ContractResult {
  const v = validateRequest(req, rooms);
  if (!v.ok) {
    return { available: false, reasonCode: v.reasonCode, message: v.message, validationError: true };
  }

  const { start, end, room } = v;
  const interval = `${minutesToLabel(start)}–${minutesToLabel(end)}`;
  const result = checkAvailability(start, end, room, bookings, req.currentTime);

  if (result.decision === 'available') {
    return {
      available: true,
      reasonCode: 'OK',
      message: `Available: ${room.name} is free ${interval}.`,
      validationError: false,
    };
  }

  if (room.blocked) {
    return {
      available: false,
      reasonCode: 'ROOM_BLOCKED',
      message: `Unavailable: ${room.name} is blocked and cannot be booked.`,
      validationError: false,
    };
  }

  const clashes = bookings
    .filter((b) => b.roomId === room.id && intervalsOverlap(start, end, b.start, b.end))
    .map((b) => `${minutesToLabel(b.start)}–${minutesToLabel(b.end)}`);
  if (clashes.length > 0) {
    return {
      available: false,
      reasonCode: 'OVERLAP',
      message: `Unavailable: ${interval} overlaps an existing booking in ${room.name} (${clashes.join(', ')}).`,
      validationError: false,
    };
  }

  return {
    available: false,
    reasonCode: 'OTHER',
    message: `Unavailable: ${result.reasons.join(' ')}`,
    validationError: false,
  };
}
