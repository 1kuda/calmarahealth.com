import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { PAUSE_BUDDIES } from '../data/selfCare';
import { ASSETS } from '../data/assets';

interface PauseBuddiesProps {
  reducedMotion: boolean;
}

export function PauseBuddies({ reducedMotion }: PauseBuddiesProps) {
  const [indices, setIndices] = useState<Record<string, number>>({
    capybara: 0,
    frog: 0,
    otter: 0,
  });
  const [wigglingId, setWigglingId] = useState<string | null>(null);

  const cycleReminder = (id: string, total: number) => {
    setIndices((prev) => ({
      ...prev,
      [id]: ((prev[id] ?? 0) + 1) % total,
    }));
    if (!reducedMotion) {
      setWigglingId(null);
      window.requestAnimationFrame(() => setWigglingId(id));
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {PAUSE_BUDDIES.map((buddy) => {
        const asset = ASSETS[buddy.imageKey];
        const idx = indices[buddy.id] ?? 0;
        const message = buddy.reminders[idx];
        const isWiggling = wigglingId === buddy.id;

        return (
          <article
            key={buddy.id}
            className="glass-card depth-lift flex flex-col overflow-hidden rounded-[1.75rem]"
          >
            <button
              type="button"
              onClick={() => cycleReminder(buddy.id, buddy.reminders.length)}
              aria-label={`Tap ${buddy.name} for another gentle reminder`}
              className="buddy-backdrop group relative aspect-[4/3] w-full overflow-hidden text-left"
            >
              <img
                src={asset.src}
                alt={asset.alt}
                loading="lazy"
                className={`h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03] ${
                  isWiggling ? 'animate-buddy-wiggle' : ''
                }`}
              />
              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#FAF8F4]/92 px-3 py-1 text-[11px] font-semibold text-[#314A3E] shadow-sm backdrop-blur-sm">
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                Tap me
              </span>
            </button>

            <div className="flex flex-1 flex-col p-6">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5B7A6A]">
                {buddy.tagline}
              </p>
              <h3 className="mt-1 text-xl font-medium text-[#1F2D27]">{buddy.name}</h3>
              <p
                className="mt-3 flex-1 rounded-2xl bg-[#F7F4ED] p-4 text-sm leading-relaxed text-[#384A42]"
                aria-live="polite"
              >
                “{message}”
              </p>
              <div className="mt-4 flex items-center justify-between text-xs text-[#63756C]">
                <span>
                  Note {idx + 1} of {buddy.reminders.length}
                </span>
                <button
                  type="button"
                  onClick={() => cycleReminder(buddy.id, buddy.reminders.length)}
                  className="font-semibold text-[#3B6E57] hover:underline underline-offset-4"
                >
                  Next note →
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
