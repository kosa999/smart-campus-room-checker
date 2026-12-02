import type { Booking } from '../types';
import { minutesToLabel } from '../lib/availability';
import { CalendarClock } from 'lucide-react';

interface BookingTimelineProps {
  roomId: string | null;
  bookings: Booking[];
}

const DAY_START = 7 * 60; // 07:00
const DAY_END = 20 * 60;  // 20:00

export function BookingTimeline({ roomId, bookings }: BookingTimelineProps) {
  const roomBookings = bookings.filter((b) => b.roomId === roomId);
  const span = DAY_END - DAY_START;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <CalendarClock size={16} className="text-sky-600" />
        <h3 className="text-sm font-semibold text-slate-700">Today's bookings</h3>
        {roomBookings.length === 0 && (
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600">
            No bookings yet
          </span>
        )}
      </div>

      {/* Hour labels row */}
      <div className="relative mb-1.5 h-4 w-full">
        {Array.from({ length: (DAY_END - DAY_START) / 60 + 1 }, (_, i) => DAY_START + i * 60).map(
          (tick) => (
            <span
              key={tick}
              className="absolute -translate-x-1/2 text-[10px] font-semibold tabular-nums text-slate-400"
              style={{ left: `${((tick - DAY_START) / span) * 100}%` }}
            >
              {minutesToLabel(tick)}
            </span>
          )
        )}
      </div>

      {/* Timeline track */}
      <div className="relative h-14 w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
        {/* hour gridlines */}
        {Array.from({ length: (DAY_END - DAY_START) / 60 }, (_, i) => DAY_START + (i + 1) * 60).map(
          (tick) => (
            <div
              key={tick}
              className="absolute top-0 bottom-0 border-l border-slate-200/80"
              style={{ left: `${((tick - DAY_START) / span) * 100}%` }}
            />
          )
        )}
        {roomBookings.map((b) => (
          <div
            key={b.id}
            className="absolute top-2 bottom-2 flex flex-col items-center justify-center rounded-md bg-gradient-to-b from-sky-500 to-sky-600 px-1 shadow-sm"
            style={{
              left: `${Math.max(0, ((b.start - DAY_START) / span) * 100)}%`,
              width: `${Math.min(100, ((b.end - b.start) / span) * 100)}%`,
            }}
            title={`${minutesToLabel(b.start)}–${minutesToLabel(b.end)} — ${b.bookedBy}`}
          >
            <span className="text-[10px] font-bold leading-tight tabular-nums text-white">
              {minutesToLabel(b.start)}
            </span>
            <span className="text-[9px] leading-tight tabular-nums text-white/70">
              {minutesToLabel(b.end)}
            </span>
          </div>
        ))}
      </div>

      {/* Legend */}
      {roomBookings.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          {roomBookings.map((b) => (
            <span
              key={b.id}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500"
            >
              <span className="h-2.5 w-2.5 rounded-sm bg-gradient-to-b from-sky-500 to-sky-600" />
              <span className="tabular-nums">{minutesToLabel(b.start)}–{minutesToLabel(b.end)}</span>
              <span className="text-slate-400">{b.bookedBy}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
