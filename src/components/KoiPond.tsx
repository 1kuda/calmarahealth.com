import { useCallback, useEffect, useRef, useState } from 'react';
import { Flower2, Volume2, VolumeX } from 'lucide-react';

interface KoiPondProps {
  reducedMotion: boolean;
  compact?: boolean;
}

interface Koi {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  targetX: number;
  targetY: number;
  size: number;
  bodyColor: string;
  spotColor: string;
  finColor: string;
  tailPhase: number;
  speed: number;
  name: string;
  wanderTimer: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface Petal {
  x: number;
  y: number;
  rot: number;
  vrot: number;
  driftX: number;
  driftY: number;
  size: number;
  color: string;
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  alpha: number;
}

const PENTATONIC = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

/**
 * Soothing, amusing interactive Koi & Ripple Pond.
 * Plump little koi fish glide gracefully around lily pads, blowing bubbles and
 * swimming eagerly toward ripples or floating petals dropped by the visitor.
 * Optional gentle chime is OFF by default to stay trauma-informed & sensory-safe.
 */
export function KoiPond({ reducedMotion, compact = false }: KoiPondProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundOnRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [rippleCount, setRippleCount] = useState(0);
  const dropPetalRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    soundOnRef.current = soundOn;
  }, [soundOn]);

  const playSoftChime = useCallback(() => {
    if (!soundOnRef.current) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const freq = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, ctx.currentTime + 0.6);

      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.95);
    } catch {
      // Ignore audio errors silently
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.clientWidth || 640;
    let height = canvas.clientHeight || (compact ? 290 : 380);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth || 640;
      height = canvas.clientHeight || (compact ? 290 : 380);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const koiList: Koi[] = [
      {
        x: width * 0.28,
        y: height * 0.45,
        vx: 0.6,
        vy: 0.1,
        angle: 0.1,
        targetX: width * 0.65,
        targetY: height * 0.4,
        size: compact ? 22 : 27,
        bodyColor: '#E58B5B',
        spotColor: '#FFF7EC',
        finColor: '#F3B48F',
        tailPhase: 0,
        speed: 1.05,
        name: 'Tangerine',
        wanderTimer: 2,
      },
      {
        x: width * 0.7,
        y: height * 0.62,
        vx: -0.5,
        vy: -0.2,
        angle: Math.PI,
        targetX: width * 0.3,
        targetY: height * 0.6,
        size: compact ? 20 : 24,
        bodyColor: '#FAF4E8',
        spotColor: '#D9754D',
        finColor: '#EFE4D1',
        tailPhase: 2.1,
        speed: 0.92,
        name: 'Mochi',
        wanderTimer: 3.4,
      },
      {
        x: width * 0.52,
        y: height * 0.28,
        vx: 0.3,
        vy: 0.3,
        angle: 0.8,
        targetX: width * 0.45,
        targetY: height * 0.72,
        size: compact ? 17 : 21,
        bodyColor: '#E6BD6A',
        spotColor: '#C46C42',
        finColor: '#F4D99B',
        tailPhase: 4.0,
        speed: 1.15,
        name: 'Sunny',
        wanderTimer: 1.6,
      },
      {
        x: width * 0.22,
        y: height * 0.72,
        vx: 0.4,
        vy: -0.2,
        angle: -0.4,
        targetX: width * 0.78,
        targetY: height * 0.32,
        size: compact ? 15 : 18,
        bodyColor: '#7EA7B8',
        spotColor: '#FAF6EE',
        finColor: '#A9C8D5',
        tailPhase: 1.1,
        speed: 0.86,
        name: 'Puddle',
        wanderTimer: 4.1,
      },
    ];

    const lilyPads = [
      { rx: 0.14, ry: 0.22, r: compact ? 28 : 38, notch: 0.45, hasFlower: true },
      { rx: 0.21, ry: 0.16, r: compact ? 18 : 24, notch: 2.2, hasFlower: false },
      { rx: 0.86, ry: 0.78, r: compact ? 32 : 42, notch: 3.6, hasFlower: true },
      { rx: 0.79, ry: 0.84, r: compact ? 20 : 26, notch: 1.1, hasFlower: false },
    ];

    const ripples: Ripple[] = [
      { x: width * 0.5, y: height * 0.5, r: 10, maxR: 75, alpha: 0.28 },
    ];
    const petals: Petal[] = [
      { x: width * 0.35, y: height * 0.3, rot: 0.3, vrot: 0.004, driftX: 0.08, driftY: 0.05, size: 7, color: '#F9DDD5' },
      { x: width * 0.68, y: height * 0.42, rot: 1.5, vrot: -0.003, driftX: -0.06, driftY: 0.04, size: 6.5, color: '#FBECE4' },
    ];
    const bubbles: Bubble[] = [];

    const addInteraction = (x: number, y: number, addPetal = true) => {
      ripples.push({ x, y, r: 6, maxR: 92, alpha: 0.55 });
      ripples.push({ x, y, r: 2, maxR: 56, alpha: 0.35 });
      if (addPetal) {
        const colors = ['#F9DDD5', '#FDEEE6', '#F4C6BA', '#FFF8F2'];
        petals.push({
          x,
          y,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.015,
          driftX: (Math.random() - 0.5) * 0.22,
          driftY: (Math.random() - 0.5) * 0.22,
          size: 6 + Math.random() * 3.5,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
        if (petals.length > 18) petals.shift();
      }
      // Invite the two closest koi gently over (slightly eager & charming!)
      const sorted = [...koiList].sort(
        (a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)
      );
      sorted.slice(0, 2).forEach((k, idx) => {
        k.targetX = x + (idx === 0 ? 0 : (Math.random() - 0.5) * 48);
        k.targetY = y + (idx === 0 ? 0 : (Math.random() - 0.5) * 48);
        k.wanderTimer = 4.5;
      });
      setRippleCount((c) => c + 1);
      playSoftChime();
    };

    dropPetalRef.current = () => {
      const px = width * (0.25 + Math.random() * 0.5);
      const py = height * (0.25 + Math.random() * 0.5);
      addInteraction(px, py, true);
    };

    const handlePointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      addInteraction(e.clientX - rect.left, e.clientY - rect.top, true);
    };

    let lastHoverRipple = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const now = performance.now();
      if (now - lastHoverRipple < 180) return;
      lastHoverRipple = now;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      ripples.push({ x, y, r: 4, maxR: 42, alpha: 0.25 });
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const drawKoi = (k: Koi) => {
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.rotate(k.angle);

      const s = k.size;
      const sway = Math.sin(k.tailPhase) * 0.28;

      // Soft underwater drop shadow
      ctx.save();
      ctx.translate(3, 9);
      ctx.fillStyle = 'rgba(28, 66, 72, 0.14)';
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.92, s * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Side fluttering pectoral fins
      ctx.fillStyle = k.finColor;
      ctx.save();
      ctx.rotate(0.55 + sway * 0.45);
      ctx.beginPath();
      ctx.ellipse(s * 0.14, s * 0.34, s * 0.36, s * 0.17, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.rotate(-0.55 - sway * 0.45);
      ctx.beginPath();
      ctx.ellipse(s * 0.14, -s * 0.34, s * 0.36, s * 0.17, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Swaying fan tail
      ctx.save();
      ctx.translate(-s * 0.72, 0);
      ctx.rotate(sway * 1.15);
      ctx.fillStyle = k.finColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-s * 0.55, -s * 0.42, -s * 0.68, -s * 0.16);
      ctx.quadraticCurveTo(-s * 0.45, 0, -s * 0.68, s * 0.16);
      ctx.quadraticCurveTo(-s * 0.55, s * 0.42, 0, 0);
      ctx.fill();
      ctx.restore();

      // Plump rounded koi body
      ctx.fillStyle = k.bodyColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.88, s * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      // Charming organic spot markings
      ctx.fillStyle = k.spotColor;
      ctx.beginPath();
      ctx.ellipse(s * 0.18, -s * 0.08, s * 0.28, s * 0.2, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-s * 0.26, s * 0.1, s * 0.22, s * 0.14, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Soft dorsal highlight ridge
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s * 0.4, 0);
      ctx.quadraticCurveTo(0, sway * 4, -s * 0.52, sway * 6);
      ctx.stroke();

      // Two tiny friendly dot eyes near the rounded nose
      ctx.fillStyle = '#25312C';
      ctx.beginPath();
      ctx.arc(s * 0.58, -s * 0.18, s * 0.065, 0, Math.PI * 2);
      ctx.arc(s * 0.58, s * 0.18, s * 0.065, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawScene = (dt: number) => {
      // Calm translucent misty sage-blue water gradient
      const bg = ctx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, '#D4E7E4');
      bg.addColorStop(0.52, '#C2DCE0');
      bg.addColorStop(1, '#B4D2D9');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Soft sunlit underwater pebbles
      ctx.fillStyle = 'rgba(255, 250, 240, 0.18)';
      ctx.beginPath();
      ctx.ellipse(width * 0.25, height * 0.35, 70, 44, 0.2, 0, Math.PI * 2);
      ctx.ellipse(width * 0.72, height * 0.58, 95, 56, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Update & draw koi fish
      for (const k of koiList) {
        if (!reducedMotion) {
          k.wanderTimer -= dt;
          const dx = k.targetX - k.x;
          const dy = k.targetY - k.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 28 || k.wanderTimer <= 0) {
            k.targetX = 56 + Math.random() * Math.max(40, width - 112);
            k.targetY = 56 + Math.random() * Math.max(40, height - 112);
            k.wanderTimer = 3.5 + Math.random() * 4;
          }

          const desiredAngle = Math.atan2(dy, dx);
          let diff = desiredAngle - k.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          k.angle += diff * Math.min(1, dt * 2.1);

          const boost = dist > 110 ? 1.45 : 0.85;
          const spd = k.speed * boost * 42 * dt;
          k.x += Math.cos(k.angle) * spd;
          k.y += Math.sin(k.angle) * spd;
          k.tailPhase += dt * (4.2 * boost);

          // Occasional playful tiny bubble!
          if (Math.random() < dt * 0.45) {
            bubbles.push({
              x: k.x + Math.cos(k.angle) * k.size * 0.85,
              y: k.y + Math.sin(k.angle) * k.size * 0.85,
              r: 2 + Math.random() * 2.4,
              vy: -14 - Math.random() * 12,
              alpha: 0.65,
            });
          }
        }
        drawKoi(k);
      }

      // Draw tiny bubbles
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        if (!reducedMotion) {
          b.y += b.vy * dt;
          b.alpha -= dt * 0.35;
        }
        if (b.alpha <= 0) {
          bubbles.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255,255,255,${b.alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw concentric ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        if (!reducedMotion) {
          rp.r += dt * 46;
          rp.alpha -= dt * 0.34;
        }
        if (rp.alpha <= 0 || rp.r > rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255, 253, 248, ${rp.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw floating blossom petals
      for (const p of petals) {
        if (!reducedMotion) {
          p.x = (p.x + p.driftX * dt * 22 + width) % width;
          p.y = (p.y + p.driftY * dt * 22 + height) % height;
          p.rot += p.vrot;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw floating sage lily pads & delicate lotus blossoms
      for (const pad of lilyPads) {
        const px = width * pad.rx;
        const py = height * pad.ry;
        ctx.save();
        ctx.translate(px, py);
        // Soft shadow
        ctx.fillStyle = 'rgba(30, 68, 60, 0.14)';
        ctx.beginPath();
        ctx.arc(3, 5, pad.r, pad.notch + 0.28, pad.notch + Math.PI * 2 - 0.28);
        ctx.lineTo(3, 5);
        ctx.closePath();
        ctx.fill();

        // Pad body
        ctx.fillStyle = '#6B9C7F';
        ctx.beginPath();
        ctx.arc(0, 0, pad.r, pad.notch + 0.28, pad.notch + Math.PI * 2 - 0.28);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();

        // Subtle veins
        ctx.strokeStyle = 'rgba(220, 240, 226, 0.32)';
        ctx.lineWidth = 1;
        for (let v = 0; v < 5; v++) {
          const a = pad.notch + 0.8 + v * 1.05;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * pad.r * 0.82, Math.sin(a) * pad.r * 0.82);
          ctx.stroke();
        }

        if (pad.hasFlower) {
          for (let f = 0; f < 6; f++) {
            ctx.save();
            ctx.rotate((f * Math.PI) / 3);
            ctx.fillStyle = '#FBE6DE';
            ctx.beginPath();
            ctx.ellipse(pad.r * 0.22, 0, pad.r * 0.24, pad.r * 0.12, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = '#E8B65A';
          ctx.beginPath();
          ctx.arc(0, 0, pad.r * 0.13, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    let rafId = 0;
    let last = performance.now();
    drawScene(0);

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reducedMotion) {
        drawScene(dt);
      }
    };

    if (!reducedMotion) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
    };
  }, [reducedMotion, compact, playSoftChime]);

  return (
    <div className="flex flex-col">
      <div className="relative overflow-hidden rounded-3xl border border-[#C9DDE0] bg-[#C5DFE2]">
        <canvas
          ref={canvasRef}
          className={`block w-full cursor-pointer touch-manipulation ${
            compact ? 'h-[280px] sm:h-[310px]' : 'h-[330px] sm:h-[400px]'
          }`}
          role="img"
          aria-label="Interactive calm koi pond with four small colorful koi fish, floating sage lily pads, and soft blossom petals. Click or tap the water to make gentle ripples and call the fish over."
        />
        <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-[#FAF8F4]/88 px-3.5 py-1.5 text-xs font-medium text-[#2F484A] backdrop-blur-sm">
          {reducedMotion
            ? 'Pond motion paused — resume motion in the header to watch the koi swim'
            : 'Tap anywhere in the pond to drop a blossom petal'}
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => dropPetalRef.current?.()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#3B6980] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2D5266]"
          >
            <Flower2 className="h-3.5 w-3.5" aria-hidden="true" />
            Drop a petal
          </button>

          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            aria-pressed={soundOn}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4D0C4] bg-white px-3.5 py-2 text-xs font-medium text-[#3F5149] transition-colors hover:bg-[#EFEBE2]"
          >
            {soundOn ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#3B6E57]" aria-hidden="true" /> Soft chime: On
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" /> Soft chime: Off
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-[#54665D]">
          Ripples sent: <strong className="font-semibold text-[#1F2D27]">{rippleCount}</strong> · Meet Tangerine, Mochi, Sunny &amp; Puddle
        </p>
      </div>
    </div>
  );
}
