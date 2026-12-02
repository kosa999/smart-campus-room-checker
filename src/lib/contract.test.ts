import { describe, it, expect } from 'vitest';
import { checkRequest, validateRequest } from './contract';
import { SAMPLE_ROOMS, SAMPLE_BOOKINGS } from '../data';
import type { Booking } from '../types';

// Shared Practice #12 scenario: simulated current time 09:15, room A-101 (r1)
// with bookings 09:00–10:00, 10:30–11:30, 14:00–15:00; B-202 (r4) is blocked.
const NOW = 9 * 60 + 15;
const run = (startTime: string, duration: string, roomId: string | null = 'r1', currentTime = NOW) =>
  checkRequest({ startTime, duration, roomId, currentTime }, SAMPLE_ROOMS, SAMPLE_BOOKINGS);

describe('Practice #12 shared test cases T1–T8', () => {
  it('T1 valid free interval -> Available', () => {
    expect(run('12:00', '60')).toEqual({
      available: true,
      reasonCode: 'OK',
      message: 'Available: A-101 is free 12:00–13:00.',
      validationError: false,
    });
  });

  it('T2 overlap with an existing booking -> Unavailable (OVERLAP)', () => {
    const r = run('09:30', '60');
    expect(r.available).toBe(false);
    expect(r.reasonCode).toBe('OVERLAP');
    expect(r.validationError).toBe(false);
    expect(r.message).toContain('09:00–10:00');
  });

  it('T3 blocked room -> Unavailable (ROOM_BLOCKED)', () => {
    const r = run('12:00', '60', 'r4');
    expect(r).toMatchObject({ available: false, reasonCode: 'ROOM_BLOCKED', validationError: false });
  });

  it('T4 duration = 0 -> validation error', () => {
    expect(run('12:00', '0')).toMatchObject({ available: false, reasonCode: 'INVALID_DURATION', validationError: true });
  });

  it('T5 duration = 121 -> validation error', () => {
    expect(run('12:00', '121')).toMatchObject({ available: false, reasonCode: 'INVALID_DURATION', validationError: true });
  });

  it('T6 past start time -> validation error', () => {
    expect(run('08:00', '30')).toMatchObject({ available: false, reasonCode: 'PAST_START', validationError: true });
  });

  it('T7 adjacent non-overlapping interval -> Available', () => {
    // 10:00–10:30 touches the end of 09:00–10:00 and the start of 10:30–11:30
    expect(run('10:00', '30')).toMatchObject({ available: true, reasonCode: 'OK' });
  });

  it('T8 booking data unchanged after checks', () => {
    const before = JSON.stringify(SAMPLE_BOOKINGS);
    const roomsBefore = JSON.stringify(SAMPLE_ROOMS);
    const frozen = Object.freeze(SAMPLE_BOOKINGS.map((b) => Object.freeze({ ...b }))) as Booking[];
    for (const [s, d, room] of [
      ['12:00', '60', 'r1'], ['09:30', '60', 'r1'], ['12:00', '60', 'r4'], ['12:00', '0', 'r1'],
      ['12:00', '121', 'r1'], ['08:00', '30', 'r1'], ['10:00', '30', 'r1'],
    ] as const) {
      checkRequest({ startTime: s, duration: d, roomId: room, currentTime: NOW }, SAMPLE_ROOMS, frozen);
      run(s, d, room);
    }
    expect(JSON.stringify(SAMPLE_BOOKINGS)).toBe(before);
    expect(JSON.stringify(SAMPLE_ROOMS)).toBe(roomsBefore);
    expect(SAMPLE_BOOKINGS).toHaveLength(6);
  });
});

describe('contract edge cases (AC1, AC2, AC6)', () => {
  it('duration 120 is the maximum allowed', () => {
    expect(run('12:00', '120').available).toBe(true);
  });
  it('duration 1 is the minimum allowed', () => {
    expect(run('12:00', '1').available).toBe(true);
  });
  it('non-numeric, negative, decimal or empty duration is rejected', () => {
    for (const d of ['abc', '-5', '30.5', '', ' ']) {
      expect(run('12:00', d).reasonCode).toBe('INVALID_DURATION');
    }
  });
  it('start equal to the current time is not in the future', () => {
    expect(run('09:15', '30').reasonCode).toBe('PAST_START');
  });
  it('malformed start time is rejected', () => {
    for (const s of ['', '25:00', '12:60', 'abc', '<b>12:00</b>']) {
      expect(run(s, '30').reasonCode).toBe('INVALID_START_TIME');
    }
  });
  it('booking past midnight is rejected with a clear message', () => {
    expect(run('23:30', '60')).toMatchObject({ reasonCode: 'END_AFTER_MIDNIGHT', validationError: true });
  });
  it('booking ending exactly at 24:00 passes validation', () => {
    const v = validateRequest({ startTime: '23:00', duration: '60', roomId: 'r1', currentTime: NOW }, SAMPLE_ROOMS);
    expect(v.ok).toBe(true);
  });
  it('missing or unknown room is rejected', () => {
    expect(run('12:00', '60', null).reasonCode).toBe('ROOM_NOT_SELECTED');
    expect(run('12:00', '60', 'zzz').reasonCode).toBe('ROOM_NOT_SELECTED');
  });
  it('messages never reveal who booked the room', () => {
    const names = SAMPLE_BOOKINGS.map((b) => b.bookedBy);
    for (const r of [run('09:30', '60'), run('10:45', '60'), run('11:30', '60', 'r2')]) {
      expect(r.reasonCode).toBe('OVERLAP');
      for (const n of names) expect(r.message).not.toContain(n);
    }
  });
});

// Issue #2: regression tests for Issue #1 (clear feedback for a duration longer than 120 minutes).
// Expected values come from AC2/AC6 and the issue's acceptance criteria, not from program output.
describe('Issue #2 regression: duration longer than 120 minutes (AC2, AC6)', () => {
  const GENERIC = 'Duration must be a whole number of minutes from 1 to 120.';

  it('R2-1 121 min is rejected before the availability check with a specific, actionable message', () => {
    expect(run('12:00', '121')).toEqual({
      available: false,
      reasonCode: 'INVALID_DURATION',
      message: 'Duration is too long: 121 min requested. The maximum booking length is 120 min (2 hours), so shorten it by 1 min.',
      validationError: true,
    });
  });

  it('R2-2 boundary 120 min is still Available (booking rule unchanged)', () => {
    expect(run('12:00', '120')).toEqual({
      available: true,
      reasonCode: 'OK',
      message: 'Available: A-101 is free 12:00–14:00.',
      validationError: false,
    });
  });

  it('R2-3 0 min and non-numeric input keep the generic range message (not "too long")', () => {
    for (const d of ['0', 'abc', '']) {
      const r = run('12:00', d);
      expect(r).toMatchObject({ available: false, reasonCode: 'INVALID_DURATION', validationError: true });
      expect(r.message).toBe(GENERIC);
    }
  });

  it('R2-4 the message shows the normalised number, not the raw input text', () => {
    expect(run('12:00', ' 0150 ').message).toBe(
      'Duration is too long: 150 min requested. The maximum booking length is 120 min (2 hours), so shorten it by 30 min.'
    );
  });

  it('R2-5 absurdly long durations give a readable message (no huge or exponent numbers)', () => {
    for (const d of ['1441', '99999999999999999999999']) {
      const r = run('12:00', d);
      expect(r.reasonCode).toBe('INVALID_DURATION');
      expect(r.message).toBe(
        'Duration is too long: more than 24 hours requested. The maximum booking length is 120 min (2 hours).'
      );
    }
  });

  it('R2-6 validation order and booking data are unchanged for 121 min', () => {
    const before = JSON.stringify([SAMPLE_ROOMS, SAMPLE_BOOKINGS]);
    // invalid start time is still reported first
    expect(run('25:00', '121').reasonCode).toBe('INVALID_START_TIME');
    // blocked room + past start + 121 min: the duration problem is reported (same order as before)
    expect(run('08:00', '121', 'r4')).toMatchObject({ reasonCode: 'INVALID_DURATION', validationError: true });
    expect(JSON.stringify([SAMPLE_ROOMS, SAMPLE_BOOKINGS])).toBe(before);
  });

  it('R2-7 (AI review S2/T2) 1440 is the last exact value; a 400-digit duration is "too long", not generic', () => {
    expect(run('12:00', '1440').message).toBe(
      'Duration is too long: 1440 min requested. The maximum booking length is 120 min (2 hours), so shorten it by 1320 min.'
    );
    // Number('9'.repeat(400)) is Infinity, which is not an integer; it must still count as too long.
    expect(run('12:00', '9'.repeat(400))).toMatchObject({
      available: false,
      reasonCode: 'INVALID_DURATION',
      validationError: true,
      message: 'Duration is too long: more than 24 hours requested. The maximum booking length is 120 min (2 hours).',
    });
  });
});
