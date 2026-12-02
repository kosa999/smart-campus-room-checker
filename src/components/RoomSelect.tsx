import { Lock, Users, MapPin, Check } from 'lucide-react';
import type { Room } from '../types';

interface RoomSelectProps {
  rooms: Room[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function RoomSelect({ rooms, selectedId, onSelect }: RoomSelectProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {rooms.map((room) => {
        const selected = room.id === selectedId;
        return (
          <button
            key={room.id}
            type="button"
            onClick={() => onSelect(room.id)}
            className={[
              'group relative overflow-hidden rounded-xl border-2 p-4 text-left transition-all duration-200',
              selected
                ? 'border-sky-600 bg-sky-50 shadow-md shadow-sky-200/50'
                : 'border-slate-200 bg-white hover:border-sky-300 hover:shadow-md',
              room.blocked && !selected ? 'bg-slate-50' : '',
            ].join(' ')}
          >
            {selected && (
              <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-sky-600 text-white shadow-sm">
                <Check size={13} strokeWidth={3} />
              </span>
            )}
            <div className="flex items-center gap-2 pr-7">
              <span
                className={[
                  'text-lg font-bold transition-colors',
                  selected ? 'text-sky-800' : 'text-slate-800',
                ].join(' ')}
              >
                {room.name}
              </span>
              {room.blocked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                  <Lock size={11} /> Blocked
                </span>
              )}
            </div>
            <div className="mt-3 flex flex-col gap-1.5 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} className="shrink-0 text-slate-400" />
                {room.building}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users size={14} className="shrink-0 text-slate-400" />
                Capacity {room.capacity}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
