import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Smile } from 'lucide-react';

interface BreathingOrbProps {
  reducedMotion: boolean;
}

interface BreathPattern {
  id: string;
  label: string;
  hint: string;
  steps: { label: string; seconds: number; scale: number }[];
}

const PATTERNS: BreathPattern[] = [
  {
    id: 'calming',
    label: '4–2–6 Calming',
    hint: 'A slightly longer exhale gently signals your body to unwind.',
    steps: [
      { label: 'Breathe in slowly', seconds: 4, scale: 1.24 },
      { label: 'Hold softly', seconds: 2, scale: 1.24 },
      { label: 'Exhale gently', seconds: 6, scale: 0.84 },
    ],
  },
  {
    id: 'box',
    label: '4–4–4–4 Box',
    hint: 'Steady, even counts — helpful when thoughts feel scattered.',
    steps: [
      { label: 'Breathe in', seconds: 4, scale: 1.24 },
      { label: 'Hold softly', seconds: 4, scale: 1.24 },
      { label: 'Breathe out', seconds: 4, scale: 0.84 },
      { label: 'Rest empty', seconds: 4, scale: 0.84 },
    ],
  },
  {
    id: 'gentle',
    label: '3–1–4 Gentle',
    hint: 'Shorter, lighter pacing if deeper breaths feel tight right now.',
    steps: [
      { label: 'Easy inhale', seconds: 3, scale: 1.18 },
      { label: 'Soft pause', seconds: 1, scale: 1.18 },
      { label: 'Soft exhale', seconds: 4, scale: 0.88 },
    ],
  },
];

export function BreathingOrb({ reducedMotion }: BreathingOrbProps) {
  const [patternId, setPatternId] = useState<string>('calming');
  const [running, setRunning] = useState<boolean>(false);
  const [timerState, setTimerState] = useState({
    stepIdx: 0,
    secondsLeft: PATTERNS[0].steps[0].seconds,
    cycles: 0,
  });
  const [showFace, setShowFace] = useState<boolean>(true);

  const pattern = PATTERNS.find((p) => p.id === patternId) ?? PATTERNS[0];
  const { stepIdx, secondsLeft, cycles } = timerState;
  const currentStep = pattern.steps[stepIdx] ?? pattern.steps[0];

  const selectPattern = (id: string) => {
    const next = PATTERNS.find((p) => p.id === id) ?? PATTERNS[0];
    setPatternId(id);
    setRunning(false);
    setTimerState({
      stepIdx: 0,
      secondsLeft: next.steps[0].seconds,
      cycles: 0,
    });
  };

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setTimerState((prev) => {
        if (prev.secondsLeft > 1) {
          return { ...prev, secondsLeft: prev.secondsLeft - 1 };
        }
        const nextIdx = (prev.stepIdx + 1) % pattern.steps.length;
        return {
          stepIdx: nextIdx,
          secondsLeft: pattern.steps[nextIdx].seconds,
          cycles: nextIdx === 0 ? prev.cycles + 1 : prev.cycles,
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, pattern]);

  const reset = () => {
    setRunning(false);
    setTimerState({
      stepIdx: 0,
      secondsLeft: pattern.steps[0].seconds,
      cycles: 0,
    });
  };

  const orbScale = running && !reducedMotion ? currentStep.scale : 1;
  const isInhale = currentStep.label.toLowerCase().includes('in');
  const isExhale = currentStep.label.toLowerCase().includes('exhale') || currentStep.label.toLowerCase().includes('out');

  const phaseGradient = isInhale
    ? 'from-[#7EB098] via-[#4C8067] to-[#325E4A]'
    : isExhale
    ? 'from-[#8AB4C6] via-[#5B8CA1] to-[#3A6578]'
    : 'from-[#E2A883] via-[#C6815B] to-[#9E5E3C]';

  return (
    <div className="flex flex-col items-center px-4 py-8 text-center sm:px-8">
      {/* Rhythm selector */}
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Choose a breathing rhythm">
        {PATTERNS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => selectPattern(p.id)}
            aria-pressed={p.id === patternId}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              p.id === patternId
                ? 'bg-[#3B6E57] text-white'
                : 'border border-[#D8D3C6] bg-white text-[#3F5149] hover:bg-[#EFEBE2]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <p className="mt-3 max-w-md text-xs text-[#54665D] sm:text-sm">{pattern.hint}</p>

      {/* Breathing 3D-shaded pebble */}
      <div className="relative my-10 flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
        {/* Soft outer concentric rings */}
        <div
          className="absolute inset-0 rounded-full border border-[#C6DDD0]/80 bg-[#E8F2EC]/40"
          style={{
            transform: `scale(${running && !reducedMotion ? 0.92 + (orbScale - 0.84) * 0.45 : 1})`,
            transition: reducedMotion ? 'none' : `transform ${currentStep.seconds}s ease-in-out`,
          }}
          aria-hidden="true"
        />
        <div
          className={`relative flex h-40 w-40 flex-col items-center justify-center rounded-full bg-gradient-to-br text-white shadow-[0_22px_45px_-16px_rgba(46,87,68,0.42)] sm:h-44 sm:w-44 ${
            running ? phaseGradient : 'from-[#6B9D84] via-[#467A62] to-[#2F5946]'
          }`}
          style={{
            transform: `scale(${orbScale})`,
            transition: reducedMotion
              ? 'none'
              : `transform ${currentStep.seconds}s ease-in-out, background 0.8s ease`,
            boxShadow:
              'inset -10px -14px 26px rgba(18, 42, 31, 0.25), inset 10px 12px 24px rgba(255, 252, 245, 0.28), 0 24px 48px -18px rgba(46, 87, 68, 0.4)',
          }}
        >
          {showFace && (
            <svg viewBox="0 0 64 28" className="mb-1.5 h-6 w-14 opacity-90" aria-hidden="true">
              {/* Closed serene eyes */}
              <path
                d="M14 11C16 14.5 21 14.5 23 11"
                stroke="white"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M41 11C43 14.5 48 14.5 50 11"
                stroke="white"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />
              {/* Soft cheeks */}
              <circle cx="11" cy="16" r="3" fill="white" fillOpacity="0.22" />
              <circle cx="53" cy="16" r="3" fill="white" fillOpacity="0.22" />
              {/* Gentle breathing mouth */}
              {running && isExhale ? (
                <ellipse cx="32" cy="19.5" rx="3.2" ry="2.4" fill="white" fillOpacity="0.85" />
              ) : (
                <path
                  d="M27.5 18C29.5 21 34.5 21 36.5 18"
                  stroke="white"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  fill="none"
                />
              )}
            </svg>
          )}
          <span className="font-display text-3xl font-medium tabular-nums">
            {running ? secondsLeft : 'Ready'}
          </span>
          <span className="mt-0.5 text-xs font-medium tracking-wide text-white/95">
            {running ? currentStep.label : 'Press start'}
          </span>
        </div>
      </div>

      {/* Screen-reader polite update */}
      <p className="sr-only" aria-live="polite">
        {running ? `${currentStep.label}, ${secondsLeft} seconds` : 'Breathing guide paused'}
      </p>

      {/* Step dots */}
      <div className="mb-6 flex flex-wrap justify-center gap-2">
        {pattern.steps.map((s, idx) => (
          <span
            key={`${s.label}-${idx}`}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              running && idx === stepIdx
                ? 'bg-[#2E5744] text-white'
                : 'bg-[#EFEBE2] text-[#4C5E55]'
            }`}
          >
            {s.label.split(' ')[0]} · {s.seconds}s
          </span>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="inline-flex items-center gap-2 rounded-full bg-[#3B6E57] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2E5744]"
        >
          {running ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" /> Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" /> {cycles > 0 ? 'Continue' : 'Start breathing'}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D3C6] bg-white px-4 py-2.5 text-sm font-medium text-[#3F5149] transition-colors hover:bg-[#EFEBE2]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
        </button>

        <button
          type="button"
          onClick={() => setShowFace((f) => !f)}
          aria-pressed={showFace}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D3C6] bg-white px-4 py-2.5 text-sm font-medium text-[#3F5149] transition-colors hover:bg-[#EFEBE2]"
        >
          <Smile className="h-3.5 w-3.5" aria-hidden="true" />
          {showFace ? 'Buddy face: On' : 'Buddy face: Off'}
        </button>
      </div>

      <p className="mt-4 text-xs text-[#5E7067]">
        Completed breaths: <strong className="font-semibold text-[#1F2D27]">{cycles}</strong> · Stop anytime if focusing on breath feels uncomfortable.
      </p>
    </div>
  );
}
