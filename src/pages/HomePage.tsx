import { useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import {
  ArrowRight,
  BookOpen,
  Box,
  ExternalLink,
  HeartHandshake,
  Info,
  LifeBuoy,
  Mail,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Utensils,
} from 'lucide-react';
import type { HeroOrbitState, RouteState } from '../types';
import { SITE_CONFIG } from '../data/siteConfig';
import { ALL_TOPICS } from '../data/topics';
import { ASSETS } from '../data/assets';
import { getSanctuaryMoodLabel } from '../components/Sanctuary3DBackground';
import { PauseBuddies } from '../components/PauseBuddies';
import { KoiPond } from '../components/KoiPond';
import { CommunityBanner } from '../components/CommunityBanner';

interface HomePageProps {
  onNavigate: (route: RouteState) => void;
  reducedMotion: boolean;
  onToggleMotion: () => void;
  background3D: boolean;
  onToggleBackground3D: () => void;
  heroOrbitRef: MutableRefObject<HeroOrbitState>;
}

const QUICK_TOPIC_SLUGS = [
  'depression',
  'anxiety',
  'stress-burnout',
  'childhood-trauma',
  'sleep-difficulties',
  'adhd-and-autism',
  'grief-and-loss',
  'academic-pressure',
  'supporting-a-friend',
];

export function HomePage({
  onNavigate,
  reducedMotion,
  onToggleMotion,
  background3D,
  onToggleBackground3D,
  heroOrbitRef,
}: HomePageProps) {
  const [showPond, setShowPond] = useState(true);
  const [hasTilted, setHasTilted] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);

  const quickTopics = QUICK_TOPIC_SLUGS.map((slug) =>
    ALL_TOPICS.find((t) => t.slug === slug)
  ).filter((t): t is NonNullable<typeof t> => Boolean(t));

  // Gentle spherical drag-to-tilt directly over the open 3D sanctuary stage (mouse & touch)
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!background3D || reducedMotion) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    heroOrbitRef.current.dragging = true;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      yaw: heroOrbitRef.current.yaw,
      pitch: heroOrbitRef.current.pitch,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start || !background3D || reducedMotion) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    heroOrbitRef.current.yaw = start.yaw + dx * 0.008;
    heroOrbitRef.current.pitch = Math.max(-0.65, Math.min(0.65, start.pitch + dy * 0.006));
    if (!hasTilted && Math.hypot(dx, dy) > 8) setHasTilted(true);
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    dragStartRef.current = null;
    heroOrbitRef.current.dragging = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
  };

  const resetOrbit = () => {
    heroOrbitRef.current.yaw = 0;
    heroOrbitRef.current.pitch = 0;
    setHasTilted(false);
  };

  return (
    <div className="animate-fade-in">
      {/* 1. OPEN FULL-BLEED 3D HERO — The live 3D valley & sculpture breathe right behind and beside the text */}
      <section className="relative overflow-x-clip">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:px-8 lg:pb-28 lg:pt-20">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="hero-text-halo lg:col-span-6">
              <p className="glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#2E5744]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3B6E57]" aria-hidden="true" />
                Welcome to {SITE_CONFIG.brandName} · Free, inclusive &amp; stigma-free
              </p>

              <h1 className="mt-6 text-4xl font-medium leading-[1.08] tracking-tight text-[#1A2822] sm:text-5xl lg:text-[3.6rem]">
                You don’t have to go through it alone.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#384A42] sm:text-lg">
                Your mental health matters just as much as your physical health. Real support is
                available — and taking a quiet moment to learn, breathe, or reach out is always a
                good first step.
              </p>

              {/* Main 3 CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'learn' })}
                  className="inline-flex items-center gap-2 rounded-full bg-[#3B6E57] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_14px_28px_-14px_rgba(46,87,68,0.65)] transition-all hover:-translate-y-0.5 hover:bg-[#2E5744]"
                >
                  Explore Mental Health Topics
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'talk-ai' })}
                  className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-[#1E392D] transition-all hover:-translate-y-0.5 hover:bg-white"
                >
                  <MessageCircle className="h-4 w-4 text-[#3B6E57]" aria-hidden="true" />
                  Talk to the Support Chatbot
                </button>

                <a
                  href={SITE_CONFIG.whatsappCommunityUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Join Our Community (opens an external WhatsApp community in a new tab)"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4CEC0]/85 bg-[#F5F1E8]/85 px-5 py-3.5 text-sm font-semibold text-[#2A3B33] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-[#EAE4D7]"
                >
                  Join Our Community
                  <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                </a>
              </div>

              <p className="mt-3 text-xs font-medium text-[#4D6057]">
                “Join Our Community” opens our external WhatsApp group in a new tab.
              </p>

              {/* Visible honest note: education & peer support, not diagnosis or emergency care */}
              <div className="glass-card mt-7 flex items-start gap-3 rounded-2xl p-4 text-xs leading-relaxed text-[#3D4F47] sm:text-sm">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6980]" aria-hidden="true" />
                <p>
                  <strong className="font-semibold text-[#1F2D27]">Please know:</strong>{' '}
                  {SITE_CONFIG.brandName} provides education and peer support —{' '}
                  <span className="font-medium text-[#1F2D27]">
                    not medical diagnosis, therapy, or emergency care.
                  </span>{' '}
                  If you need immediate help,{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'urgent-help' })}
                    className="font-semibold text-[#8C3B36] underline underline-offset-4 hover:text-[#6B2B27]"
                  >
                    visit Urgent Help now
                  </button>
                  .
                </p>
              </div>
            </div>

            {/* Open, borderless interactive viewport window into the live 3D sanctuary */}
            <div className="lg:col-span-6">
              <div
                role="img"
                aria-label="An open view of the photorealistic 3D CalmaraHealth mountain-lake sanctuary: a sunlit physical sky with drifting clouds, layered misty pine-covered ridges, tranquil shimmering water with live reflections, mossy shoreline boulders and reeds, distant gliding birds, and hovering carved sage-jade, travertine, optical glass, bronze, and glowing honey-amber interlocking rings."
                onPointerDown={handleStagePointerDown}
                onPointerMove={handleStagePointerMove}
                onPointerUp={handleStagePointerUp}
                onPointerCancel={handleStagePointerUp}
                onDoubleClick={resetOrbit}
                className={`relative flex min-h-[260px] flex-col items-center justify-end rounded-[2rem] touch-pan-y select-none sm:min-h-[360px] lg:min-h-[500px] lg:touch-none ${
                  background3D && !reducedMotion ? 'cursor-grab active:cursor-grabbing' : ''
                }`}
              >
                {/* Clean static centerpiece only when user switches to Simple 2D mode */}
                {!background3D && (
                  <div className="my-auto flex flex-col items-center justify-center py-8" aria-hidden="true">
                    <div className="relative flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
                      <div className="absolute inset-0 rounded-full border-[18px] border-[#4B7F66]/85 shadow-inner" />
                      <div className="absolute inset-6 rounded-full border-[14px] border-[#6393A8]/80" />
                      <div className="absolute inset-[-10px] rounded-full border-[3px] border-[#9CC0CE]/60" />
                      <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#EBB08A] to-[#CE7F54] shadow-lg" />
                    </div>
                  </div>
                )}

                {/* Subtle frosted atmosphere status & comfort pill */}
                <div className="glass-pill mt-auto flex flex-wrap items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-[#34483F]">
                  <span className="inline-flex items-center gap-1.5 px-1.5">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        background3D && !reducedMotion
                          ? 'bg-[#3B6E57] animate-gentle-pulse'
                          : 'bg-[#8A9A92]'
                      }`}
                      aria-hidden="true"
                    />
                    {background3D
                      ? reducedMotion
                        ? `${getSanctuaryMoodLabel('home')} · Paused`
                        : `${getSanctuaryMoodLabel('home')} · Drag to tilt`
                      : 'Simple 2D mode'}
                  </span>

                  {hasTilted && background3D && !reducedMotion && (
                    <button
                      type="button"
                      onClick={resetOrbit}
                      aria-label="Reset 3D view angle"
                      className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#2E5744] ring-1 ring-[#D4E2DA] hover:bg-white"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      Reset
                    </button>
                  )}

                  {background3D && (
                    <button
                      type="button"
                      onClick={onToggleMotion}
                      aria-pressed={reducedMotion}
                      aria-label={reducedMotion ? 'Resume 3D motion' : 'Pause 3D motion'}
                      className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#2A3C34] ring-1 ring-[#DDD7CA] hover:bg-white"
                    >
                      {reducedMotion ? (
                        <>
                          <Play className="h-3 w-3" aria-hidden="true" /> Resume
                        </>
                      ) : (
                        <>
                          <Pause className="h-3 w-3" aria-hidden="true" /> Pause
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onToggleBackground3D}
                    aria-pressed={!background3D}
                    aria-label={background3D ? 'Switch to simple 2D backdrop' : 'Enable 3D backdrop'}
                    className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#2A3C34] ring-1 ring-[#DDD7CA] hover:bg-white"
                  >
                    <Box className="h-3 w-3 text-[#3B6E57]" aria-hidden="true" />
                    {background3D ? '2D' : 'Enable 3D'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. GENTLE PATHWAYS — Floating frosted panel so the 3D hills sweep around it */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-4 sm:px-6 sm:pb-22 lg:px-8">
        <div className="glass-card rounded-[2.25rem] p-7 sm:p-10 lg:p-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#3B6E57]">
              Go at your own pace
            </p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight text-[#1F2D27] sm:text-4xl">
              Start wherever feels easiest today.
            </h2>
          </div>

          <div className="mt-9 grid gap-8 border-t border-[#E2DDD0]/90 pt-9 md:grid-cols-3">
            <div className="flex flex-col">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E5F0E9] text-[#2E5744]">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-2xl font-medium text-[#1F2D27]">Learn in plain language</h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#43564D]">
                Read {ALL_TOPICS.length} calm, trauma-informed guides — from anxiety, trauma, and
                neurodiversity to food &amp; mood, heartbreak, and helping a friend — linked to
                trusted public-health sources.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'learn' })}
                className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#3B6E57] hover:underline underline-offset-4"
              >
                Open the Learning Hub <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E2EDF3] text-[#2D5266]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-2xl font-medium text-[#1F2D27]">Take a 60-second breather</h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#43564D]">
                When reading feels like too much, unwind with a guided breathing pebble, our calm koi
                pond, poppable worry bubbles, a sky-lantern release, and a few amusing clay friends.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'self-care' })}
                className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#3B6980] hover:underline underline-offset-4"
              >
                Try Self-Care tools <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F5E4DA] text-[#8E4B2B]">
                <HeartHandshake className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-2xl font-medium text-[#1F2D27]">Connect with real support</h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#43564D]">
                Chat with our guided AI tool, join peers on WhatsApp, talk directly with our founder
                while therapists are coming soon, or locate vetted crisis lines anywhere in the world.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'find-support' })}
                className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#8E4B2B] hover:underline underline-offset-4"
              >
                See all support options <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED EDITORIAL SPOTLIGHT — Soft translucent frosted band */}
      <section className="glass-band">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Main spotlight: Can a diet affect how you feel? */}
            <article className="glass-card depth-lift overflow-hidden rounded-[2rem] lg:col-span-7">
              <div className="grid h-full sm:grid-cols-12">
                <div className="aspect-[4/3] bg-[#EDE5D7] sm:col-span-5 sm:aspect-auto">
                  <img
                    src={ASSETS.foodMood.src}
                    alt={ASSETS.foodMood.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-col justify-center p-7 sm:col-span-7 sm:p-8">
                  <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#E5F0E9] px-3 py-1 text-xs font-semibold text-[#224033]">
                    <Utensils className="h-3 w-3" aria-hidden="true" />
                    Featured Interactive Guide
                  </span>
                  <h2 className="mt-3 text-2xl font-medium tracking-tight text-[#1F2D27] sm:text-3xl">
                    Can a diet affect how you feel?
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#43564D]">
                    From the gut–brain connection to omega-3s, B-vitamins, vitamin D, iron, and
                    magnesium — explore what science says about everyday foods (including affordable
                    African staples) that quietly support your mood and energy.
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-1.5 text-xs font-medium text-[#355344]">
                    <li className="rounded-full bg-[#F2F7F4] px-2.5 py-1">Omega-3s</li>
                    <li className="rounded-full bg-[#F2F7F4] px-2.5 py-1">B12 &amp; Folate</li>
                    <li className="rounded-full bg-[#F2F7F4] px-2.5 py-1">Vitamin D</li>
                    <li className="rounded-full bg-[#F2F7F4] px-2.5 py-1">Iron + Vit C</li>
                    <li className="rounded-full bg-[#F2F7F4] px-2.5 py-1">Gut Health</li>
                  </ul>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'learn', topicSlug: 'can-a-diet-affect-how-you-feel' })
                    }
                    className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-[#3B6E57] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2E5744]"
                  >
                    Explore the Food &amp; Mood Guide
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>

            {/* Companion spotlight: Relationships & Heartbreak */}
            <article className="glass-card depth-lift flex flex-col overflow-hidden rounded-[2rem] lg:col-span-5">
              <div className="aspect-[16/9] bg-[#ECE3D4]">
                <img
                  src={ASSETS.twoCupsTea.src}
                  alt={ASSETS.twoCupsTea.alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-7">
                <span className="self-start rounded-full bg-[#E2EDF3] px-3 py-1 text-xs font-semibold text-[#234354]">
                  With “Pause &amp; Phrase It” Tool
                </span>
                <h2 className="mt-3 text-2xl font-medium tracking-tight text-[#1F2D27]">
                  Navigating relationship problems &amp; heartbreak
                </h2>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#43564D]">
                  Tough talks with a partner, friend, or family? Explore calm ways to set
                  boundaries, repair after conflict, survive heartbreak, and spot unhealthy
                  dynamics.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'learn', topicSlug: 'relationship-problems' })
                  }
                  className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#3B6980] hover:underline underline-offset-4"
                >
                  Read guide &amp; try reframer <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 4. AMUSING STRESS-RELIEF MOMENT — Open window over the scrolling 3D sanctuary */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="hero-text-halo max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A5230]">
              A brief pause for your shoulders
            </p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight text-[#1A2822] sm:text-4xl">
              Meet our tiny stress-relief committee.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#3B4E45] sm:text-base">
              Heavy topics deserve warmth and the occasional quiet smile. Tap any of our clay Pause
              Buddies for a gentle, grounded check-in.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'self-care' })}
            className="glass-pill inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-5 py-2.5 text-sm font-semibold text-[#2A3C34] transition-all hover:-translate-y-0.5 hover:bg-white sm:self-auto"
          >
            More calm tools <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-9">
          <PauseBuddies reducedMotion={reducedMotion} />
        </div>

        {/* Interactive Koi Pond breather */}
        <div className="glass-card-sky mt-12 rounded-[2rem] p-6 sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-medium text-[#1F2D27] sm:text-2xl">
                Or spend 30 seconds at the quiet pond
              </h3>
              <p className="text-xs text-[#43585A] sm:text-sm">
                Tap the water to send ripples and drop petals — our four tiny koi love visitors.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPond((s) => !s)}
              className="rounded-full border border-[#C6D9DB] bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#314E50] hover:bg-white"
            >
              {showPond ? 'Hide pond' : 'Show pond'}
            </button>
          </div>
          {showPond && <KoiPond reducedMotion={reducedMotion} compact />}
        </div>
      </section>

      {/* 5. QUICK LEARNING HUB INDEX */}
      <section className="glass-band-light">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#3B6E57]">
                Trustworthy Mental Health Education
              </p>
              <h2 className="mt-2 text-3xl font-medium tracking-tight text-[#1F2D27] sm:text-4xl">
                Explore what’s on your mind.
              </h2>
              <p className="mt-2.5 text-sm text-[#43564D] sm:text-base">
                No two people experience mental health the exact same way. Browse plain-language
                introductions, common signs, gentle steps, and links to reliable sources.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'learn' })}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#3B6E57] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2E5744] sm:self-auto"
            >
              Browse all {ALL_TOPICS.length} topics <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quickTopics.map((topic) => (
              <button
                key={topic.slug}
                type="button"
                onClick={() => onNavigate({ page: 'learn', topicSlug: topic.slug })}
                className="glass-card depth-lift group flex flex-col items-start rounded-2xl p-5 text-left hover:border-[#B2CFC0]"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#42705A]">
                  {topic.category}
                </span>
                <span className="mt-1.5 font-display text-lg font-medium text-[#1F2D27] group-hover:text-[#234535]">
                  {topic.title}
                </span>
                <span className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#4C5F56]">
                  {topic.summary}
                </span>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#3B6E57]">
                  Read guide ({topic.readMinutes} min)
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. TALK DIRECTLY WITH THE FOUNDER + COMMUNITY */}
      <section className="mx-auto max-w-7xl space-y-10 px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
        {/* Founder Peer Listening highlight */}
        <div className="glass-card-warm rounded-[2rem] p-7 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#8E4B2B] ring-1 ring-[#E8D5C7]">
                Licensed Therapists: Coming Soon
              </span>
              <h2 className="mt-3 text-3xl font-medium tracking-tight text-[#1F2D27]">
                Need someone friendly to talk to right now?
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#43534B] sm:text-base">
                While we are still building verified partnerships with licensed therapists, you are
                welcome to reach out directly to the {SITE_CONFIG.brandName} founder for a warm,
                judgment-free human conversation.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#D4E2DA] bg-white/92 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#3B6E57]">
                    Talk Online
                  </p>
                  <p className="mt-1 font-display text-2xl font-medium text-[#1F2D27]">
                    Completely Free
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52655C]">
                    Chat or call online whenever you want a supportive, friendly listening ear — $0.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E5D3C4] bg-white/92 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9A5533]">
                    Meet Up in Person
                  </p>
                  <p className="mt-1 font-display text-2xl font-medium text-[#1F2D27]">$10</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52655C]">
                    Meet in a safe, public daytime spot to talk face-to-face. Arrange details via
                    email.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${SITE_CONFIG.founder.email}?subject=CalmaraHealth%20%E2%80%94%20Request%20to%20Talk`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1F2D27] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#31453C]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Email {SITE_CONFIG.founder.email}
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'find-support' })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4CBBF] bg-white/95 px-5 py-3 text-sm font-semibold text-[#2A3C34] transition-colors hover:bg-[#EFE9DF]"
                >
                  Details &amp; specialist updates
                </button>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-[#E6DCD0] bg-white/92 p-5 text-xs leading-relaxed text-[#46574F]">
                <p className="font-semibold text-[#1F2D27]">Honest boundaries &amp; safety</p>
                <ul className="mt-2 list-disc space-y-1.5 pl-4">
                  <li>
                    Talking with the founder is <strong>informal peer listening</strong> — not
                    licensed therapy, counseling, medical advice, or crisis care.
                  </li>
                  <li>
                    For in-person meetups, always meet in a <strong>public, daytime location</strong>{' '}
                    and let someone you trust know where you are. If you are under 18, please
                    involve a parent or guardian first.
                  </li>
                </ul>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-[#E8C9C4] bg-[#FBF1EF]/95 p-5 text-xs leading-relaxed text-[#5C2D2A]">
                <LifeBuoy className="mt-0.5 h-4 w-4 shrink-0 text-[#8C3B36]" aria-hidden="true" />
                <p>
                  <strong className="font-semibold">In crisis or immediate danger?</strong> Please
                  do not wait for an email reply —{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'urgent-help' })}
                    className="font-semibold underline underline-offset-4"
                  >
                    go to Urgent Help
                  </button>{' '}
                  or contact your local emergency services immediately.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* WhatsApp Community Banner */}
        <CommunityBanner compact />
      </section>
    </div>
  );
}
