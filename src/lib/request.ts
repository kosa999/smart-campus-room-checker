import { labelToMinutes } from './availability';

export interface FieldErrors {
  start?: string;
  end?: string;
  room?: string;
}

export type ParsedRequest =
  | { ok: true; start: number; end: number; roomId: string }
  | { ok: false; errors: FieldErrors };

const TIME_ERROR = 'Enter a valid time (HH:MM).';

/** Pure form parsing: turns raw form strings into minutes or field errors. */
export function parseCheckRequest(
  startTime: string,
  endTime: string,
  roomId: string | null
): ParsedRequest {
  const errors: FieldErrors = {};
  const start = labelToMinutes(startTime);
  const end = labelToMinutes(endTime);
  if (start === null) errors.start = TIME_ERROR;
  if (end === null) errors.end = TIME_ERROR;
  if (!roomId) errors.room = 'Select a room first.';
  if (start === null || end === null || !roomId) return { ok: false, errors };
  return { ok: true, start, end, roomId };
}

/** Duration in minutes, or null when the interval is empty/reversed/invalid. */
export function getDurationMinutes(startTime: string, endTime: string): number | null {
  const s = labelToMinutes(startTime);
  const e = labelToMinutes(endTime);
  if (s === null || e === null || e <= s) return null;
  return e - s;
}

/** Snapshot of what a displayed result was computed from. */
export interface CheckSnapshot {
  roomId: string;
  currentTime: number; // minutes from 00:00
}

/**
 * A displayed result is stale when the room or the "current time" reference
 * changed after the check. Stale results must not be shown as if they were current.
 */
export function isCheckStale(
  snapshot: CheckSnapshot | null,
  roomId: string | null,
  currentTime: number
): boolean {
  if (!snapshot) return false;
  return snapshot.roomId !== roomId || snapshot.currentTime !== currentTime;
}
