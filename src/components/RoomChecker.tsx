import { useMemo, useState } from 'react';
import { Search, Clock, Building2, RotateCcw, Info } from 'lucide-react';
import type { AvailabilityResult } from '../types';
import { SAMPLE_ROOMS, SAMPLE_BOOKINGS } from '../data';
import {
  checkAvailability,
  labelToMinutes,
  minutesToLabel,
  MAX_BOOKING_MINUTES,
} from '../lib/availability';
import { parseCheckRequest, getDurationMinutes, isCheckStale } from '../lib/request';
import { RoomSelect } from './RoomSelect';
import { BookingTimeline } from './BookingTimeline';
import { ResultPanel } from './ResultPanel';
import { ExplainPanel } from './ExplainPanel';

const DEFAULT_CURRENT_TIME = 9 * 60 + 15; // 09:15

function StepBadge({ number }: { number: number }) {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-sm font-bold text-white shadow-sm">
      {number}
    </span>
  );
}

export function RoomChecker() {
  const [bookings] = useState(SAMPLE_BOOKINGS);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [currentTime, setCurrentTime] = useState(DEFAULT_CURRENT_TIME);
  const [result, setResult] = useState<AvailabilityResult | null>(null);
  const [checked, setChecked] = useState<{ roomLabel: string; start: string; end: string; n: number; roomId: string; currentTime: number } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ start?: string; end?: string; room?: string }>({});

  const selectedRoom = useMemo(
    () => SAMPLE_ROOMS.find((r) => r.id === selectedRoomId) ?? null,
    [selectedRoomId]
  );

  const currentTimeLabel = minutesToLabel(currentTime);

  const handleCurrentTimeChange = (value: string) => {
    const min = labelToMinutes(value);
    if (min !== null) setCurrentTime(min);
  };

  const handleCheck = () => {
    const parsed = parseCheckRequest(startTime, endTime, selectedRoomId);
    if (!parsed.ok || !selectedRoom) {
      setFieldErrors(parsed.ok ? {} : parsed.errors);
      setResult(null);
      setChecked(null);
      return;
    }

    setFieldErrors({});
    setResult(checkAvailability(parsed.start, parsed.end, selectedRoom, bookings, currentTime));
    setChecked((prev) => ({
      roomLabel: selectedRoom.name,
      start: startTime,
      end: endTime,
      n: (prev?.n ?? 0) + 1,
      roomId: selectedRoom.id,
      currentTime,
    }));
  };

  const handleReset = () => {
    setStartTime('');
    setEndTime('');
    setResult(null);
    setChecked(null);
    setFieldErrors({});
  };

  const duration = getDurationMinutes(startTime, endTime);
  // A result computed for another room or another "current time" must not stay on screen.
  const stale = isCheckStale(checked, selectedRoomId, currentTime);
  const shownResult = stale ? null : result;
  const intervalLabel = shownResult && checked ? `${checked.start}–${checked.end}` : undefined;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Header */}
      <header className="mb-8 text-center">
        <div className="mb-4 inline-flex items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-sky-700 p-3.5 text-white shadow-lg shadow-sky-200/50">
          <Building2 size={30} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
          Smart Campus Room Availability
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">
          Check whether a campus room is free for your desired time slot.
        </p>
      </header>

      {/* Current time bar */}
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Clock size={16} className="text-sky-600" />
          Current time reference
        </span>
        <div className="flex items-center gap-2">
          <input
            type="time"
            value={currentTimeLabel}
            onChange={(e) => handleCurrentTimeChange(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium tabular-nums text-slate-700 transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
          />
        </div>
      </div>

      {/* Room selection */}
      <section className="mb-6">
        <div className="mb-3 flex items-center gap-2.5">
          <StepBadge number={1} />
          <h2 className="text-base font-semibold text-slate-800">Select a room</h2>
        </div>
        <RoomSelect rooms={SAMPLE_ROOMS} selectedId={selectedRoomId} onSelect={setSelectedRoomId} />
        {fieldErrors.room && (
          <p className="mt-2.5 text-sm font-medium text-red-600">{fieldErrors.room}</p>
        )}
      </section>

      {/* Timeline */}
      {selectedRoomId && (
        <section className="mb-6">
          <BookingTimeline roomId={selectedRoomId} bookings={bookings} />
        </section>
      )}

      {/* Time inputs */}
      <section className="mb-6">
        <div className="mb-3 flex items-center gap-2.5">
          <StepBadge number={2} />
          <h2 className="text-base font-semibold text-slate-800">Enter desired interval</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-600">Start time</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            className={[
              'w-full rounded-lg border-2 px-3 py-2 text-slate-700 transition-all focus:outline-none focus:ring-2',
              fieldErrors.start
                ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                : 'border-slate-200 focus:border-sky-500 focus:ring-sky-200',
            ].join(' ')}
            />
            {fieldErrors.start && <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.start}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-600">End time</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            className={[
              'w-full rounded-lg border-2 px-3 py-2 text-slate-700 transition-all focus:outline-none focus:ring-2',
              fieldErrors.end
                ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                : 'border-slate-200 focus:border-sky-500 focus:ring-sky-200',
            ].join(' ')}
            />
            {fieldErrors.end && <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors.end}</p>}
          </div>
          <div className="flex flex-col justify-end">
            <span className="mb-1.5 block text-sm font-medium text-slate-600">Duration</span>
            <div
              className={[
                'flex h-[42px] items-center rounded-lg border px-3 text-sm font-semibold',
                duration !== null && duration > MAX_BOOKING_MINUTES
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : duration !== null
                    ? 'border-slate-200 bg-slate-50 text-slate-600'
                    : 'border-slate-200 bg-slate-50 text-slate-400',
              ].join(' ')}
            >
              {duration !== null
                ? `${duration} min${duration > MAX_BOOKING_MINUTES ? ' — exceeds limit' : ''}`
                : '—'}
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-sky-50/70 px-3 py-2.5 text-xs leading-relaxed text-sky-800">
          <Info size={14} className="mt-0.5 shrink-0 text-sky-600" />
          <span>
            Valid range: 00:00–24:00. Max booking length: {MAX_BOOKING_MINUTES} min.
            Start must be after {currentTimeLabel}. Back-to-back bookings (e.g. ending at 11:00 and starting at 11:00) are allowed.
          </span>
        </div>

        {/* Action buttons */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleCheck}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-sky-200/50 transition-all hover:bg-sky-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sky-300 active:scale-[0.98]"
          >
            <Search size={16} /> Check availability
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98]"
          >
            <RotateCcw size={15} /> Reset
          </button>
        </div>
      </section>

      {/* Result */}
      <section>
        <ResultPanel result={shownResult} intervalLabel={intervalLabel} />
        {shownResult && checked && (
          <ExplainPanel key={checked.n} roomLabel={checked.roomLabel} start={checked.start} end={checked.end} result={shownResult} />
        )}
      </section>
    </div>
  );
}
