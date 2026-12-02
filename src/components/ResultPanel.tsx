import { CheckCircle2, XCircle, CalendarCheck, ArrowRight } from 'lucide-react';
import type { AvailabilityResult } from '../types';

interface ResultPanelProps {
  result: AvailabilityResult | null;
  intervalLabel?: string;
}

export function ResultPanel({ result, intervalLabel }: ResultPanelProps) {
  if (!result) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 bg-white/50 px-6 py-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
          <CalendarCheck size={26} className="text-slate-300" />
        </div>
        <p className="text-sm font-medium text-slate-400">
          Select a room and enter a time interval, then check availability.
        </p>
      </div>
    );
  }

  if (result.decision === 'available') {
    return (
      <div className="overflow-hidden rounded-2xl border border-emerald-300 bg-white shadow-md shadow-emerald-100/50">
        <div className="flex items-center gap-4 border-b-2 border-emerald-500 bg-emerald-50 p-5 sm:p-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm sm:h-14 sm:w-14">
            <CheckCircle2 size={28} />
          </div>
          <div className="min-w-0">
            <p className="text-xl font-bold text-emerald-900">Available</p>
            {intervalLabel && (
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                <span className="tabular-nums">{intervalLabel.split('–')[0]?.trim()}</span>
                <ArrowRight size={13} />
                <span className="tabular-nums">{intervalLabel.split('–')[1]?.trim()}</span>
              </p>
            )}
          </div>
        </div>
        <p className="px-5 py-4 text-sm leading-relaxed text-slate-600 sm:px-6">
          This room is free for the requested interval. No existing bookings were modified.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-red-300 bg-white shadow-md shadow-red-100/50">
      <div className="flex items-center gap-4 border-b-2 border-red-500 bg-red-50 p-5 sm:p-6">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500 text-white shadow-sm sm:h-14 sm:w-14">
          <XCircle size={28} />
        </div>
        <div className="min-w-0">
          <p className="text-xl font-bold text-red-900">Unavailable</p>
          <p className="mt-0.5 text-sm font-medium text-red-600">
            This room cannot be booked for the requested interval.
          </p>
        </div>
      </div>
      <ul className="space-y-0 px-5 py-2 sm:px-6">
        {result.reasons.map((reason, i) => (
          <li
            key={i}
            className="flex items-start gap-3 border-b border-slate-100 py-3 text-sm leading-relaxed text-slate-700 last:border-0"
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            </span>
            <span>{reason}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
