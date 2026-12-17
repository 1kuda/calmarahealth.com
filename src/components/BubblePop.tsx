import { useState } from 'react';
import { RotateCcw, Sparkles, Tag } from 'lucide-react';
import { BUBBLE_LABELS, BUBBLE_POP_NOTES } from '../data/selfCare';

interface BubblePopProps {
  reducedMotion: boolean;
}

interface BubbleItem {
  id: number;
  label: string;
  x: number; // %
  y: number; // %
  size: number; // px
  hue: 'sage' | 'sky' | 'clay';
  delay: number;
  popped: boolean;
}

const SLOTS = [
  { x: 14, y: 24, size: 108, hue: 'sage' as const },
  { x: 34, y: 18, size: 118, hue: 'sky' as const },
  { x: 56, y: 22, size: 104, hue: 'clay' as const },
  { x: 78, y: 20, size: 114, hue: 'sage' as const },
  { x: 22, y: 56, size: 116, hue: 'clay' as const },
  { x: 45, y: 50, size: 112, hue: 'sage' as const },
  { x: 68, y: 52, size: 120, hue: 'sky' as const },
  { x: 86, y: 56, size: 100, hue: 'clay' as const },
  { x: 13, y: 80, size: 96, hue: 'sky' as const },
  { x: 36, y: 80, size: 108, hue: 'sage' as const },
  { x: 59, y: 80, size: 104, hue: 'sky' as const },
  { x: 80, y: 82, size: 106, hue: 'sage' as const },
];

function createBatch(seedOffset = 0): BubbleItem[] {
  const shuffled = [...BUBBLE_LABELS].sort(() => Math.random() - 0.5);
  return SLOTS.map((slot, i) => ({
    id: seedOffset * 100 + i,
    label: shuffled[i % shuffled.length],
    x: slot.x,
    y: slot.y,
    size: slot.size,
    hue: slot.hue,
    delay: (i * 0.55) % 4,
    popped: false,
  }));
}

const HUE_STYLES = {
  sage: 'from-[#F6FBF8]/95 via-[#D9ECE1]/85 to-[#B6D7C5]/80 border-[#A6CCB7] text-[#1E3B2E]',
  sky: 'from-[#F6FBFD]/95 via-[#D9EAF2]/85 to-[#B6D4E3]/80 border-[#A2C6D8] text-[#1E3947]',
  clay: 'from-[#FDF8F5]/95 via-[#F4E0D4]/85 to-[#E5C3AF]/80 border-[#DAB199] text-[#45281A]',
};

export function BubblePop({ reducedMotion }: BubblePopProps) {
  const [batchNum, setBatchNum] = useState(1);
  const [bubbles, setBubbles] = useState<BubbleItem[]>(() => createBatch(1));
  const [poppedTotal, setPoppedTotal] = useState(0);
  const [note, setNote] = useState('Tap any floating bubble to gently pop a tiny everyday annoyance.');
  const [showLabels, setShowLabels] = useState(true);

  const popBubble = (id: number) => {
    setBubbles((prev) => prev.map((b) => (b.id === id ? { ...b, popped: true } : b)));
    setPoppedTotal((c) => {
      const next = c + 1;
      setNote(BUBBLE_POP_NOTES[next % BUBBLE_POP_NOTES.length]);
      return next;
    });
  };

  const popNext = () => {
    const remaining = bubbles.find((b) => !b.popped);
    if (remaining) popBubble(remaining.id);
  };

  const refill = () => {
    const nextBatch = batchNum + 1;
    setBatchNum(nextBatch);
    setBubbles(createBatch(nextBatch));
    setNote('Fresh batch of calm bubbles ready whenever you are.');
  };

  const remainingCount = bubbles.filter((b) => !b.popped).length;

  return (
    <div className="flex flex-col">
      {/* Gentle amusing feedback strip */}
      <div
        className="mb-3.5 flex items-center gap-2.5 rounded-2xl border border-[#DCE6DF] bg-[#F2F7F4] px-4 py-3 text-xs font-medium text-[#2A4237] sm:text-sm"
        aria-live="polite"
      >
        <Sparkles className="h-4 w-4 shrink-0 text-[#B56842]" aria-hidden="true" />
        <span>{note}</span>
      </div>

      {/* Bubble arena — responsive wrap on narrow phones, gentle floating field on sm+ */}
      <div className="relative min-h-[320px] overflow-hidden rounded-3xl border border-[#E2DDD0] bg-gradient-to-b from-[#F4F8FA] via-[#FAF8F4] to-[#EFF5F1] p-4 sm:h-[360px]">
        {remainingCount === 0 ? (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
            <p className="font-display text-2xl font-medium text-[#1F2D27]">
              All clear!
            </p>
            <p className="mt-2 max-w-sm text-sm text-[#4D6057]">
              You popped {poppedTotal} bubbles so far. Take one easy breath — or blow a fresh batch.
            </p>
            <button
              type="button"
              onClick={refill}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#3B6E57] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2E5744]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Blow fresh bubbles
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3 py-4 sm:block sm:h-full sm:w-full sm:py-0">
            {bubbles.map((b) =>
              b.popped ? null : (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => popBubble(b.id)}
                  aria-label={showLabels ? `Pop bubble: ${b.label}` : 'Pop calm bubble'}
                  style={{
                    width: `${b.size}px`,
                    height: `${b.size}px`,
                    animationDelay: `${b.delay}s`,
                    ['--bx' as string]: `${b.x}%`,
                    ['--by' as string]: `${b.y}%`,
                  }}
                  className={`group relative flex items-center justify-center rounded-full border bg-gradient-to-br p-3 text-center text-[11px] font-medium leading-tight shadow-[inset_-6px_-8px_14px_rgba(255,255,255,0.45),inset_6px_8px_14px_rgba(255,255,255,0.85),0_10px_22px_-12px_rgba(46,87,68,0.28)] transition-transform hover:scale-105 active:scale-90 sm:absolute sm:[left:var(--bx)] sm:[top:var(--by)] sm:-translate-x-1/2 sm:-translate-y-1/2 ${
                    HUE_STYLES[b.hue]
                  } ${reducedMotion ? '' : 'animate-calm-float'}`}
                >
                  {/* Glossy tiny bubble highlight */}
                  <span
                    className="pointer-events-none absolute left-4 top-3 h-3 w-5 -rotate-25 rounded-full bg-white/80"
                    aria-hidden="true"
                  />
                  {showLabels && <span className="relative z-10">{b.label}</span>}
                </button>
              )
            )}
          </div>
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={popNext}
            disabled={remainingCount === 0}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#3B6E57] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2E5744] disabled:opacity-50"
          >
            Pop next bubble
          </button>
          <button
            type="button"
            onClick={refill}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4D0C4] bg-white px-3.5 py-2 text-xs font-medium text-[#3F5149] transition-colors hover:bg-[#EFEBE2]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Refill
          </button>
          <button
            type="button"
            onClick={() => setShowLabels((s) => !s)}
            aria-pressed={showLabels}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4D0C4] bg-white px-3.5 py-2 text-xs font-medium text-[#3F5149] transition-colors hover:bg-[#EFEBE2]"
          >
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            {showLabels ? 'Words: On' : 'Words: Off (blank)'}
          </button>
        </div>

        <p className="text-xs text-[#54665D]">
          Popped: <strong className="font-semibold text-[#1F2D27]">{poppedTotal}</strong>
        </p>
      </div>
    </div>
  );
}
