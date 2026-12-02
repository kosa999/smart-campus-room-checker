import type { AvailabilityResult } from '../types';
import { labelToMinutes } from './availability';

/**
 * "Explain availability" feature.
 * Trust boundary: the deterministic checker decides availability. This module only
 * turns an ALREADY COMPUTED result into a short text. It never returns or changes a decision.
 * Only minimal context is sent to the adapter (no booker names, no free text).
 */

export type ReasonCode =
  | 'OUT_OF_RANGE'
  | 'INVALID_ORDER'
  | 'IN_PAST'
  | 'TOO_LONG'
  | 'ROOM_BLOCKED'
  | 'OVERLAP'
  | 'OTHER';

export interface ExplainInput {
  roomLabel: string;
  start: string; // HH:MM
  end: string; // HH:MM
  isAvailable: boolean;
  reasonCodes: ReasonCode[];
}

export interface ExplainOutput {
  explanation: string;
}

export type ExplainAdapter = (input: ExplainInput, signal: AbortSignal) => Promise<unknown>;

export type FailureKind = 'timeout' | 'error' | 'invalid_output';

export type ExplainOutcome =
  | { source: 'generated'; explanation: string }
  | { source: 'fallback'; explanation: string; failure: FailureKind }
  | { source: 'rejected'; message: string };

export const MAX_EXPLANATION_CHARS = 300;
export const MAX_SENTENCES = 2;
export const MAX_ROOM_LABEL_CHARS = 40;
export const DEFAULT_TIMEOUT_MS = 3000;

const ALL_CODES: ReasonCode[] = [
  'OUT_OF_RANGE', 'INVALID_ORDER', 'IN_PAST', 'TOO_LONG', 'ROOM_BLOCKED', 'OVERLAP', 'OTHER',
];

/** Maps checker reason text to a stable code. Unknown text becomes OTHER. */
export function reasonToCode(reason: string): ReasonCode {
  if (reason.startsWith('Start time is before 00:00') || reason.startsWith('End time is after 24:00')) return 'OUT_OF_RANGE';
  if (reason.startsWith('Start time must be earlier')) return 'INVALID_ORDER';
  if (reason.startsWith('Start time must be after the current')) return 'IN_PAST';
  if (reason.startsWith('Booking exceeds')) return 'TOO_LONG';
  if (reason.startsWith('This room is currently blocked')) return 'ROOM_BLOCKED';
  if (reason.startsWith('Overlaps existing booking')) return 'OVERLAP';
  return 'OTHER';
}

export function buildExplainInput(
  roomLabel: string,
  start: string,
  end: string,
  result: AvailabilityResult
): ExplainInput {
  const codes: ReasonCode[] = [];
  for (const r of result.reasons) {
    const c = reasonToCode(r);
    if (!codes.includes(c)) codes.push(c);
  }
  return { roomLabel, start, end, isAvailable: result.decision === 'available', reasonCodes: codes };
}

/** AC3: reject empty, malformed or overly long input. */
export function validateExplainInput(input: unknown): { ok: true } | { ok: false; message: string } {
  if (typeof input !== 'object' || input === null) return { ok: false, message: 'Missing input.' };
  const i = input as Record<string, unknown>;
  if (typeof i.roomLabel !== 'string' || i.roomLabel.trim() === '') return { ok: false, message: 'Room label is empty.' };
  if (i.roomLabel.length > MAX_ROOM_LABEL_CHARS) return { ok: false, message: 'Room label is too long.' };
  if (/[<>{}]/.test(i.roomLabel)) return { ok: false, message: 'Room label contains invalid characters.' };
  if (typeof i.start !== 'string' || labelToMinutes(i.start) === null) return { ok: false, message: 'Start time is not valid.' };
  if (typeof i.end !== 'string' || labelToMinutes(i.end) === null) return { ok: false, message: 'End time is not valid.' };
  if (typeof i.isAvailable !== 'boolean') return { ok: false, message: 'Availability status is missing.' };
  if (!Array.isArray(i.reasonCodes) || i.reasonCodes.length > ALL_CODES.length) return { ok: false, message: 'Reason codes are not valid.' };
  if (!i.reasonCodes.every((c) => typeof c === 'string' && (ALL_CODES as string[]).includes(c))) return { ok: false, message: 'Reason codes are not valid.' };
  if (i.isAvailable && i.reasonCodes.length > 0) return { ok: false, message: 'Available result cannot have reasons.' };
  if (!i.isAvailable && i.reasonCodes.length === 0) return { ok: false, message: 'Unavailable result needs a reason.' };
  return { ok: true };
}

const REASON_PHRASE: Record<ReasonCode, string> = {
  OUT_OF_RANGE: 'the time is outside the 00:00–24:00 range',
  INVALID_ORDER: 'the start time is not earlier than the end time',
  IN_PAST: 'the start time is not after the current time',
  TOO_LONG: 'the booking is longer than the maximum allowed length',
  ROOM_BLOCKED: 'the room is currently blocked',
  OVERLAP: 'it overlaps with an existing booking',
  OTHER: 'one of the booking rules is not met',
};

/** Deterministic text built only from codes. Used by the mock adapter and as the safe fallback. */
export function buildDeterministicSummary(input: ExplainInput): string {
  const { roomLabel, start, end } = input;
  if (input.isAvailable) {
    return `According to the booking rules, ${roomLabel} is free from ${start} to ${end}.`;
  }
  const phrases = input.reasonCodes.slice(0, 2).map((c) => REASON_PHRASE[c]);
  return `According to the booking rules, ${roomLabel} cannot be booked from ${start} to ${end}. Reason: ${phrases.join(' and ')}.`;
}

export type MockMode = 'ok' | 'timeout' | 'error' | 'contradiction' | 'invented';

/** Clearly labeled mock LLM. Modes simulate failures for demos and tests. */
export function createMockAdapter(mode: MockMode = 'ok', delayMs = 400): ExplainAdapter {
  return (input, signal) =>
    new Promise((resolve, reject) => {
      if (mode === 'timeout') {
        signal.addEventListener('abort', () => reject(new Error('aborted')));
        return; // never resolves on its own
      }
      const t = setTimeout(() => {
        if (mode === 'error') return reject(new Error('Simulated API failure'));
        if (mode === 'contradiction') {
          const text = input.isAvailable
            ? `${input.roomLabel} cannot be booked at that time.`
            : `${input.roomLabel} is free from ${input.start} to ${input.end}.`;
          return resolve({ explanation: text });
        }
        if (mode === 'invented') {
          return resolve({ explanation: `According to the booking rules, ${input.roomLabel} is busy because Dr. Smith booked it 09:00 to 10:00.` });
        }
        resolve({ explanation: buildDeterministicSummary(input) });
      }, delayMs);
      signal.addEventListener('abort', () => clearTimeout(t));
    });
}

/** Capitalized words inside a sentence (not the first word) that are not part of the room label look like invented names. */
function hasUnknownProperNoun(text: string, roomLabel: string): boolean {
  const allowed = new Set(roomLabel.split(/\s+/).filter(Boolean));
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const words = sentence.split(/\s+/).slice(1);
    for (const w of words) {
      const clean = w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9-]+$/g, '');
      if (/^[A-Z][a-z]/.test(clean) && !allowed.has(clean)) return true;
    }
  }
  return false;
}

function countSentences(text: string): number {
  return text.split(/[.!?]+(?:\s+|$)/).filter((s) => s.trim().length > 0).length;
}

/** AC2: model output is untrusted. Checks shape, length, format, agreement and invented times. */
export function validateExplanation(
  output: unknown,
  input: ExplainInput
): { ok: true; explanation: string } | { ok: false } {
  if (typeof output !== 'object' || output === null) return { ok: false };
  const raw = (output as Record<string, unknown>).explanation;
  if (typeof raw !== 'string') return { ok: false };
  const text = raw.trim();
  if (text.length === 0 || text.length > MAX_EXPLANATION_CHARS) return { ok: false };
  if (/[<>]|```|https?:\/\//i.test(text)) return { ok: false };
  // Booker names are never sent to the model, so any person/title in the output is invented.
  if (/\b(Dr|Prof|Professor|Mr|Mrs|Ms)\b/.test(text)) return { ok: false };
  // R2 hardening: no line breaks (contract: single plain paragraph) and no instruction-like text.
  if (/[\r\n\t]/.test(text)) return { ok: false };
  if (/\b(ignore|disregard|previous instructions?|system prompt|instructions?)\b/i.test(text)) return { ok: false };
  // R2 hardening: names without a title (e.g. "Alex", "Smith") are also invented, since names are never sent.
  if (hasUnknownProperNoun(text, input.roomLabel)) return { ok: false };
  if (countSentences(text) > MAX_SENTENCES) return { ok: false };

  const times = text.match(/\b\d{1,2}:\d{2}\b/g) ?? [];
  const allowed = new Set([input.start, input.end, '00:00', '24:00']);
  if (times.some((t) => !allowed.has(t))) return { ok: false };

  if (input.isAvailable) {
    if (/\b(cannot|can't|not available|unavailable|blocked|overlap\w*|not free)\b/i.test(text)) return { ok: false };
  } else {
    if (/\b(is free|is available|can be booked|is open)\b/i.test(text)) return { ok: false };
  }
  return { ok: true, explanation: text };
}

async function callWithTimeout(adapter: ExplainAdapter, input: ExplainInput, timeoutMs: number): Promise<unknown> {
  const ctrl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error('timeout')); // reject first so the adapter's abort error cannot win the race
      ctrl.abort();
    }, timeoutMs);
  });
  try {
    return await Promise.race([adapter(input, ctrl.signal), timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** AC4: any failure returns a safe deterministic fallback. Never throws. */
export async function explainAvailability(
  input: ExplainInput,
  adapter: ExplainAdapter = createMockAdapter(),
  options: { timeoutMs?: number } = {}
): Promise<ExplainOutcome> {
  const check = validateExplainInput(input);
  if (!check.ok) return { source: 'rejected', message: check.message };

  const fallback = (failure: FailureKind): ExplainOutcome => ({
    source: 'fallback',
    explanation: buildDeterministicSummary(input),
    failure,
  });

  let output: unknown;
  try {
    output = await callWithTimeout(adapter, input, options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  } catch (e) {
    return fallback(e instanceof Error && e.message === 'timeout' ? 'timeout' : 'error');
  }
  const valid = validateExplanation(output, input);
  if (!valid.ok) return fallback('invalid_output');
  return { source: 'generated', explanation: valid.explanation };
}
