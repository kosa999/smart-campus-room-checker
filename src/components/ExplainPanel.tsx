import { useState } from 'react';
import { Sparkles, Loader2, AlertTriangle } from 'lucide-react';
import type { AvailabilityResult } from '../types';
import {
  buildExplainInput,
  createMockAdapter,
  explainAvailability,
  type ExplainOutcome,
  type MockMode,
} from '../lib/explain';

interface ExplainPanelProps {
  roomLabel: string;
  start: string;
  end: string;
  result: AvailabilityResult;
}

const MODES: { value: MockMode; label: string }[] = [
  { value: 'ok', label: 'Normal' },
  { value: 'timeout', label: 'Simulate timeout' },
  { value: 'error', label: 'Simulate API error' },
  { value: 'contradiction', label: 'Simulate contradicting answer' },
  { value: 'invented', label: 'Simulate invented details' },
];

const FAILURE_TEXT: Record<string, string> = {
  timeout: 'The explanation service timed out.',
  error: 'The explanation service is unavailable.',
  invalid_output: 'The generated text failed safety checks.',
};

export function ExplainPanel({ roomLabel, start, end, result }: ExplainPanelProps) {
  const [loading, setLoading] = useState(false);
  const [outcome, setOutcome] = useState<ExplainOutcome | null>(null);
  const [mode, setMode] = useState<MockMode>('ok');

  const handleExplain = async () => {
    setLoading(true);
    setOutcome(null);
    const input = buildExplainInput(roomLabel, start, end, result);
    // Only a text is returned; the availability result above is never modified.
    const o = await explainAvailability(input, createMockAdapter(mode), { timeoutMs: 2000 });
    setOutcome(o);
    setLoading(false);
  };

  return (
    <div className="mt-4 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={handleExplain}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          Explain availability
        </button>
        <label className="flex items-center gap-2 text-xs text-slate-500">
          Mock mode (demo)
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as MockMode)}
            className="rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-700"
          >
            {MODES.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </label>
      </div>

      {outcome && outcome.source !== 'rejected' && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4" role="status">
          <span
            className={[
              'mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
              outcome.source === 'generated' ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-800',
            ].join(' ')}
          >
            {outcome.source === 'generated'
              ? 'Generated explanation (mock)'
              : 'Automatic summary (explanation service failed)'}
          </span>
          <p className="text-sm leading-relaxed text-slate-700">{outcome.explanation}</p>
          {outcome.source === 'fallback' && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700">
              <AlertTriangle size={12} /> {FAILURE_TEXT[outcome.failure]}
            </p>
          )}
        </div>
      )}
      {outcome && outcome.source === 'rejected' && (
        <p className="mt-4 text-sm font-medium text-red-600" role="alert">{outcome.message}</p>
      )}

      <p className="mt-3 text-xs text-slate-500">
        This text is only an explanation. It is not a booking confirmation. The booking status above comes from the booking rules.
      </p>
    </div>
  );
}
