import { describe, it, expect } from 'vitest';
import { parseCheckRequest, getDurationMinutes, isCheckStale } from './request';
import { checkAvailability } from './availability';
import { SAMPLE_ROOMS, SAMPLE_BOOKINGS } from '../data';

describe('parseCheckRequest (form input -> minutes)', () => {
  it('valid input is converted to minutes', () => {
    expect(parseCheckRequest('11:37', '12:36', 'r1')).toEqual({
      ok: true, start: 697, end: 756, roomId: 'r1',
    });
  });
  it('empty start gives a start error only', () => {
    const r = parseCheckRequest('', '12:36', 'r1');
    expect(r).toEqual({ ok: false, errors: { start: 'Enter a valid time (HH:MM).' } });
  });
  it('empty end gives an end error only', () => {
    const r = parseCheckRequest('11:37', '', 'r1');
    expect(r).toEqual({ ok: false, errors: { end: 'Enter a valid time (HH:MM).' } });
  });
  it('no room gives a room error', () => {
    const r = parseCheckRequest('11:37', '12:36', null);
    expect(r).toEqual({ ok: false, errors: { room: 'Select a room first.' } });
  });
  it('everything missing reports all three errors', () => {
    const r = parseCheckRequest('', '', null);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['end', 'room', 'start']);
  });
  it('malformed time text is rejected', () => {
    expect(parseCheckRequest('25:00', '12:00', 'r1').ok).toBe(false);
    expect(parseCheckRequest('11:60', '12:00', 'r1').ok).toBe(false);
    expect(parseCheckRequest('abc', '12:00', 'r1').ok).toBe(false);
  });
});

describe('getDurationMinutes', () => {
  it('returns minutes for a valid interval', () => {
    expect(getDurationMinutes('11:37', '12:36')).toBe(59);
  });
  it('returns null for reversed, equal or empty input', () => {
    expect(getDurationMinutes('12:00', '11:00')).toBeNull();
    expect(getDurationMinutes('12:00', '12:00')).toBeNull();
    expect(getDurationMinutes('', '12:00')).toBeNull();
  });
});

describe('Regression: Practice #07 UI scenarios on the real fixture data', () => {
  const NOW = 9 * 60 + 15; // app default 09:15
  const room = (id: string) => SAMPLE_ROOMS.find((r) => r.id === id)!;
  const check = (s: string, e: string, id: string) => {
    const p = parseCheckRequest(s, e, id);
    if (!p.ok) throw new Error('parse failed');
    return checkAvailability(p.start, p.end, room(id), SAMPLE_BOOKINGS, NOW);
  };
  it('A-101 11:37-12:36 is available', () => {
    expect(check('11:37', '12:36', 'r1').decision).toBe('available');
  });
  it('blocked room B-202 is unavailable', () => {
    const r = check('11:37', '12:36', 'r4');
    expect(r.decision).toBe('unavailable');
    expect(r.reasons.join(' ')).toContain('blocked');
  });
  it('A-101 11:30-12:30 touches Dr. Brown (ends 11:30) -> available', () => {
    expect(check('11:30', '12:30', 'r1').decision).toBe('available');
  });
  it('A-101 10:00-11:00 overlaps Dr. Brown -> unavailable', () => {
    expect(check('10:00', '11:00', 'r1').decision).toBe('unavailable');
  });
  it('fixtures are not mutated by checks', () => {
    const before = JSON.stringify([SAMPLE_ROOMS, SAMPLE_BOOKINGS]);
    check('11:37', '12:36', 'r1');
    check('10:00', '11:00', 'r1');
    expect(JSON.stringify([SAMPLE_ROOMS, SAMPLE_BOOKINGS])).toBe(before);
  });
});

describe('R1 isCheckStale (result must not outlive its room / current time)', () => {
  const snap = { roomId: 'r1', currentTime: 555 };
  it('no check yet -> not stale', () => {
    expect(isCheckStale(null, 'r1', 555)).toBe(false);
  });
  it('same room and current time -> not stale', () => {
    expect(isCheckStale(snap, 'r1', 555)).toBe(false);
  });
  it('another room selected -> stale', () => {
    expect(isCheckStale(snap, 'r4', 555)).toBe(true);
    expect(isCheckStale(snap, null, 555)).toBe(true);
  });
  it('current time reference changed -> stale', () => {
    expect(isCheckStale(snap, 'r1', 600)).toBe(true);
  });
  it('why it matters: same interval, later current time flips the decision', () => {
    const room = SAMPLE_ROOMS.find((r) => r.id === 'r3')!;
    const before = checkAvailability(11 * 60, 12 * 60, room, SAMPLE_BOOKINGS, 555);
    const after = checkAvailability(11 * 60, 12 * 60, room, SAMPLE_BOOKINGS, 11 * 60 + 30);
    expect(before.decision).toBe('available');
    expect(after.decision).toBe('unavailable');
  });
});
