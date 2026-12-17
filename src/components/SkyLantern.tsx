import { useEffect, useState } from 'react';
import { Lock, Send } from 'lucide-react';

interface SkyLanternProps {
  reducedMotion: boolean;
}

interface FloatingLantern {
  id: number;
  left: number; // %
  preview: string;
  released: boolean;
}

const STARS = [
  { x: 12, y: 18, s: 2 },
  { x: 24, y: 12, s: 2.5 },
  { x: 38, y: 24, s: 1.5 },
  { x: 52, y: 10, s: 2.5 },
  { x: 67, y: 20, s: 2 },
  { x: 82, y: 14, s: 3 },
  { x: 91, y: 28, s: 1.5 },
  { x: 16, y: 42, s: 1.5 },
  { x: 44, y: 38, s: 2 },
  { x: 74, y: 36, s: 2 },
  { x: 88, y: 48, s: 2 },
  { x: 60, y: 29, s: 1.5 },
];

export function SkyLantern({ reducedMotion }: SkyLanternProps) {
  const [text, setText] = useState('');
  const [lanterns, setLanterns] = useState<FloatingLantern[]>([]);
  const [releasedCount, setReleasedCount] = useState(0);

  const handleRelease = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    const id = Date.now();
    const preview = trimmed.length > 28 ? `${trimmed.slice(0, 28)}…` : trimmed;
    const left = 20 + Math.random() * 60;

    setLanterns((prev) => [...prev, { id, left, preview, released: false }]);
    setText('');
    setReleasedCount((c) => c + 1);

    // Trigger upward float on next frame
    window.setTimeout(() => {
      setLanterns((prev) => prev.map((l) => (l.id === id ? { ...l, released: true } : l)));
    }, 50);

    // Cleanly dissolve from memory
    window.setTimeout(() => {
      setLanterns((prev) => prev.filter((l) => l.id !== id));
    }, reducedMotion ? 2200 : 7600);
  };

  useEffect(() => {
    return () => setLanterns([]);
  }, []);

  return (
    <div className="flex flex-col">
      {/* Tranquil dusk-to-twilight sky stage */}
      <div
        className="relative h-[300px] overflow-hidden rounded-3xl border border-[#2B4352]/20 bg-gradient-to-b from-[#1E3340] via-[#2B4B59] to-[#4C726B] sm:h-[340px]"
        aria-live="polite"
      >
        {/* Twinkling stars */}
        {STARS.map((st, idx) => (
          <span
            key={idx}
            className="pointer-events-none absolute rounded-full bg-[#FFF7E6]/75"
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              width: `${st.s}px`,
              height: `${st.s}px`,
            }}
            aria-hidden="true"
          />
        ))}

        {/* Soft crescent moon */}
        <div
          className="pointer-events-none absolute right-10 top-8 h-10 w-10 rounded-full bg-[#FBEBD0]/90 shadow-[0_0_24px_rgba(251,235,208,0.4)]"
          aria-hidden="true"
        >
          <div className="absolute -right-2 -top-1 h-9 w-9 rounded-full bg-[#223947]" />
        </div>

        {/* Distant layered calm silhouette hills */}
        <svg
          viewBox="0 0 800 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full"
          aria-hidden="true"
        >
          <path d="M0,70 Q200,15 420,65 T800,50 L800,120 L0,120 Z" fill="#2A4644" fillOpacity="0.65" />
          <path d="M0,92 Q260,48 520,88 T800,72 L800,120 L0,120 Z" fill="#1D3333" fillOpacity="0.85" />
        </svg>

        {/* Quiet empty prompt */}
        {lanterns.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[#EEF5F2]">
            <p className="font-display text-xl font-normal sm:text-2xl">
              {releasedCount === 0
                ? 'Set down one heavy thought for a moment.'
                : `${releasedCount} ${releasedCount === 1 ? 'lantern' : 'lanterns'} gently released.`}
            </p>
            <p className="mt-2 max-w-md text-xs text-[#D3E3DE] sm:text-sm">
              Type a worry below, watch it glow into a warm lantern, and let it drift out of sight.
              Nothing you write is ever saved or sent anywhere.
            </p>
          </div>
        )}

        {/* Rising lanterns */}
        {lanterns.map((l) => (
          <div
            key={l.id}
            style={{
              left: `${l.left}%`,
              bottom: reducedMotion ? '38%' : l.released ? '108%' : '12%',
              opacity: reducedMotion ? (l.released ? 0 : 1) : l.released ? 0.08 : 1,
              transform: `translateX(-50%) scale(${!reducedMotion && l.released ? 0.55 : 1})`,
              transition: reducedMotion
                ? 'opacity 2s ease'
                : 'bottom 7.4s cubic-bezier(0.22, 0.61, 0.36, 1), opacity 7.4s ease-in, transform 7.4s ease-out',
            }}
            className="pointer-events-none absolute flex flex-col items-center"
          >
            <div className="flex h-16 w-12 items-center justify-center rounded-t-2xl rounded-b-lg bg-gradient-to-t from-[#F7B96B] via-[#FCE0A8] to-[#F39F5A] shadow-[0_0_28px_rgba(247,185,107,0.75)]">
              <div className="h-5 w-4 rounded-full bg-[#FFFDF7]/85 blur-[1px]" />
            </div>
            <div className="h-1 w-8 rounded-full bg-[#8A4F2B]" />
            <span className="mt-1.5 max-w-[160px] truncate rounded-full bg-[#1B2E38]/65 px-2.5 py-0.5 text-[10px] text-[#FCEFD8]">
              {l.preview}
            </span>
          </div>
        ))}
      </div>

      {/* Input form */}
      <form onSubmit={handleRelease} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="sky-lantern-input" className="sr-only">
          Write a thought you want to gently release
        </label>
        <input
          id="sky-lantern-input"
          type="text"
          maxLength={140}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g., Worrying about how tomorrow will go…"
          className="flex-1 rounded-full border border-[#D4D0C4] bg-white px-5 py-3 text-sm text-[#1F2D27] placeholder:text-[#788880] focus:border-[#3B6E57]"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3B6980] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2D5266] disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          Release gently
        </button>
      </form>

      <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#596B62]">
        <Lock className="h-3.5 w-3.5 shrink-0 text-[#3B6E57]" aria-hidden="true" />
        Never stored, logged, or uploaded — it vanishes cleanly as soon as it floats away.
      </p>
    </div>
  );
}
