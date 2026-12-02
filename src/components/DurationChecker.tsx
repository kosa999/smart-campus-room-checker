import { useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Timer } from 'lucide-react';
import { SAMPLE_ROOMS, SAMPLE_BOOKINGS } from '../data';
import { labelToMinutes, minutesToLabel, MAX_BOOKING_MINUTES } from '../lib/availability';
import { checkRequest, type ContractResult } from '../lib/contract';

const DEFAULT_NOW = 9 * 60 + 15; // 09:15, same simulated "current time" as the low-code version
const INITIAL_BOOKINGS = JSON.stringify(SAMPLE_BOOKINGS);

const inputClass =
  'w-full rounded-lg border-2 border-slate-200 px-3 py-2 text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200';

/** Practice #12: start time + duration form using the shared contract (contract.ts). */
export function DurationChecker() {
  const [roomId, setRoomId] = useState('r1');
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState('');
  const [now, setNow] = useState(DEFAULT_NOW);
  const [result, setResult] = useState<ContractResult | null>(null);

  // Any input change hides the old result, so a result never belongs to other inputs.
  const change = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setResult(null);
  };

  const handleCheck = () => {
    setResult(checkRequest({ startTime, duration, roomId, currentTime: now }, SAMPLE_ROOMS, SAMPLE_BOOKINGS));
  };

  const unchanged = JSON.stringify(SAMPLE_BOOKINGS) === INITIAL_BOOKINGS;
  const roomBookings = SAMPLE_BOOKINGS.filter((b) => b.roomId === roomId);
  const room = SAMPLE_ROOMS.find((r) => r.id === roomId);

  const tone = !result
    ? ''
    : result.available
      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
      : result.validationError
        ? 'border-amber-300 bg-amber-50 text-amber-800'
        : 'border-red-300 bg-red-50 text-red-800';

  return (
    <section className="mx-auto max-w-4xl px-4 pb-12 sm:px-6" aria-labelledby="dc-title">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 id="dc-title" className="mb-1 flex items-center gap-2 text-lg font-bold text-slate-800">
          <Timer size={18} className="text-sky-600" /> Practice #12 – start time + duration check
        </h2>
        <p className="mb-5 text-sm text-slate-500">
          Shared contract with the low-code version. Duration 1–{MAX_BOOKING_MINUTES} min; start must be after the
          simulated current time.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="dc-now" className="mb-1.5 block text-sm font-medium text-slate-600">Current time (simulated)</label>
            <input id="dc-now" type="time" className={inputClass} value={minutesToLabel(now)}
              onChange={(e) => { const m = labelToMinutes(e.target.value); if (m !== null) change(setNow)(m); }} />
          </div>
          <div>
            <label htmlFor="dc-room" className="mb-1.5 block text-sm font-medium text-slate-600">Room</label>
            <select id="dc-room" className={inputClass} value={roomId} onChange={(e) => change(setRoomId)(e.target.value)}>
              {SAMPLE_ROOMS.map((r) => (
                <option key={r.id} value={r.id}>{r.name}{r.blocked ? ' (blocked)' : ''}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="dc-start" className="mb-1.5 block text-sm font-medium text-slate-600">Start time</label>
            <input id="dc-start" type="time" className={inputClass} value={startTime}
              onChange={(e) => change(setStartTime)(e.target.value)} />
          </div>
          <div>
            <label htmlFor="dc-dur" className="mb-1.5 block text-sm font-medium text-slate-600">Duration (min)</label>
            <input id="dc-dur" type="text" inputMode="numeric" className={inputClass} value={duration} placeholder="e.g. 60"
              onChange={(e) => change(setDuration)(e.target.value)} />
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Existing bookings in {room?.name}:{' '}
          {roomBookings.length ? roomBookings.map((b) => `${minutesToLabel(b.start)}–${minutesToLabel(b.end)}`).join(', ') : 'none'}
          {room?.blocked ? ' · room is blocked' : ''}
        </p>

        <button type="button" onClick={handleCheck}
          className="mt-4 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-300">
          Check (duration)
        </button>

        <div aria-live="polite" className="mt-4">
          {result && (
            <div className={`flex items-start gap-3 rounded-xl border-2 p-4 ${tone}`}>
              {result.available ? <CheckCircle2 className="mt-0.5 shrink-0" size={20} />
                : result.validationError ? <AlertTriangle className="mt-0.5 shrink-0" size={20} />
                  : <XCircle className="mt-0.5 shrink-0" size={20} />}
              <div>
                <p className="font-bold">
                  {result.available ? 'Available' : result.validationError ? 'Invalid input' : 'Unavailable'}
                  <span className="ml-2 rounded bg-white/70 px-2 py-0.5 font-mono text-xs">{result.reasonCode}</span>
                </p>
                <p className="mt-1 text-sm">{result.message}</p>
                <p className="mt-1 font-mono text-xs opacity-80">available = {String(result.available)}</p>
              </div>
            </div>
          )}
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Booking data: {SAMPLE_BOOKINGS.length} bookings ·{' '}
          <span className={unchanged ? 'font-semibold text-emerald-700' : 'font-semibold text-red-700'}>
            {unchanged ? 'unchanged since page load' : 'CHANGED'}
          </span>
        </p>
      </div>
    </section>
  );
}
