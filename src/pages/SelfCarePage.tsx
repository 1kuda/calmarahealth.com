import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  CircleDot,
  Fish,
  Flame,
  Info,
  Lock,
  PenLine,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Wind,
} from 'lucide-react';
import type { RouteState } from '../types';
import {
  GROUNDING_STEPS,
  JOURNAL_PROMPTS,
  SELF_CARE_PRACTICES,
} from '../data/selfCare';
import { ASSETS } from '../data/assets';
import { BreathingOrb } from '../components/BreathingOrb';
import { KoiPond } from '../components/KoiPond';
import { BubblePop } from '../components/BubblePop';
import { SkyLantern } from '../components/SkyLantern';
import { PauseBuddies } from '../components/PauseBuddies';
import { CommunityBanner } from '../components/CommunityBanner';

interface SelfCarePageProps {
  reducedMotion: boolean;
  onNavigate: (route: RouteState) => void;
}

type StudioTab = 'breathe' | 'koi' | 'bubbles' | 'lantern';

const STUDIO_TABS: { id: StudioTab; label: string; icon: typeof Wind }[] = [
  { id: 'breathe', label: 'Guided Breathing', icon: Wind },
  { id: 'koi', label: 'Koi & Ripple Pond', icon: Fish },
  { id: 'bubbles', label: 'Pop-a-Worry Bubbles', icon: CircleDot },
  { id: 'lantern', label: 'Sky Lantern', icon: Flame },
];

export function SelfCarePage({ reducedMotion, onNavigate }: SelfCarePageProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('breathe');
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [promptIdx, setPromptIdx] = useState(0);
  const [journalText, setJournalText] = useState('');

  const toggleStep = (count: number) => {
    setCheckedSteps((prev) =>
      prev.includes(count) ? prev.filter((c) => c !== count) : [...prev, count]
    );
  };

  const allGrounded = checkedSteps.length === GROUNDING_STEPS.length;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <section className="glass-header-band">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pb-14 sm:pt-16 lg:px-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3B6980]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Self-Care, Play &amp; Community
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-medium tracking-tight text-[#1C2A24] sm:text-5xl">
            Gentle ways to catch your breath.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#46584F]">
            Take what helps and leave what doesn’t. Nothing here is timed, scored, or graded — just
            quiet, slightly amusing visual tools and practical everyday ideas.
          </p>

          <div className="mt-6 flex max-w-2xl items-start gap-2.5 rounded-2xl border border-[#D4E2EA] bg-white/85 p-4 text-xs leading-relaxed text-[#41555F]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6980]" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-[#1F2D27]">An honest reminder:</strong> Self-care
              can soothe stress and bring small moments of steadiness, but it is{' '}
              <strong className="font-medium">not a replacement for professional care</strong> when
              someone is struggling deeply.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* 1. INTERACTIVE PLAY & UNWIND STUDIO */}
        <section aria-labelledby="studio-heading">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="hero-text-halo">
              <h2 id="studio-heading" className="text-3xl font-medium text-[#1F2D27]">
                Play &amp; Unwind Studio
              </h2>
              <p className="mt-1.5 text-sm text-[#4A5D54]">
                Four calm interactive spaces designed to soften racing thoughts and give your mind a
                light visual reset.
              </p>
            </div>
          </div>

          <div className="glass-card mt-6 overflow-hidden rounded-[2rem]">
            <div
              className="flex flex-wrap gap-2 border-b border-[#EAE4D8] bg-[#F7F4ED] p-3 sm:p-4"
              role="tablist"
              aria-label="Choose a relaxation tool"
            >
              {STUDIO_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? 'bg-[#2E5744] text-white shadow-sm'
                        : 'bg-white text-[#3F5149] ring-1 ring-[#DDD7CA] hover:bg-[#EFEBE2]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div role="tabpanel" className="p-4 sm:p-7">
              {activeTab === 'breathe' && <BreathingOrb reducedMotion={reducedMotion} />}
              {activeTab === 'koi' && <KoiPond reducedMotion={reducedMotion} />}
              {activeTab === 'bubbles' && <BubblePop reducedMotion={reducedMotion} />}
              {activeTab === 'lantern' && <SkyLantern reducedMotion={reducedMotion} />}
            </div>
          </div>
        </section>

        {/* 2. PAUSE BUDDIES + QUIET WINDOW NOOK */}
        <section aria-labelledby="buddies-heading">
          <div className="hero-text-halo max-w-2xl">
            <h2 id="buddies-heading" className="text-3xl font-medium text-[#1F2D27]">
              Pause Buddies (tap for a small smile)
            </h2>
            <p className="mt-1.5 text-sm text-[#4A5D54]">
              A little gentle humor can ease tension right out of your jaw. Tap any buddy to flip
              through comforting reminders.
            </p>
          </div>
          <div className="mt-7">
            <PauseBuddies reducedMotion={reducedMotion} />
          </div>

          {/* Serene cat window feature strip */}
          <div className="glass-card-warm mt-8 grid items-center overflow-hidden rounded-[2rem] md:grid-cols-12">
            <div className="aspect-[16/10] bg-[#EDE5D7] md:col-span-5 md:aspect-auto md:h-full">
              <img
                src={ASSETS.calmWindow.src}
                alt={ASSETS.calmWindow.alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-7 sm:p-9 md:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A5533]">
                The 2-Minute Cozy Rule
              </p>
              <h3 className="mt-2 text-2xl font-medium text-[#1F2D27]">
                You do not have to earn rest like a trophy.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#46574F] sm:text-base">
                Notice how a cat never apologizes for curling up in a patch of afternoon sun? If you
                feel depleted, pick one tiny sensory comfort — a warm mug of tea, stepping near a
                window, loosening tight shoes, or letting your eyes rest for two quiet minutes.
              </p>
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE 5-4-3-2-1 GROUNDING + PRIVATE JOURNAL */}
        <section className="grid gap-8 lg:grid-cols-12">
          {/* 5-4-3-2-1 Grounding */}
          <div className="glass-card-sage rounded-[2rem] p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-medium text-[#1F2D27]">5–4–3–2–1 Grounding</h2>
                <p className="mt-1 text-xs text-[#4C6056] sm:text-sm">
                  Tap each sense as you quietly notice it around you.
                </p>
              </div>
              {checkedSteps.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedSteps([])}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#3B6E57] ring-1 ring-[#C6DDD0] hover:bg-[#FAF8F4]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset
                </button>
              )}
            </div>

            <div className="mt-5 space-y-2.5">
              {GROUNDING_STEPS.map((step) => {
                const done = checkedSteps.includes(step.count);
                return (
                  <button
                    key={step.count}
                    type="button"
                    onClick={() => toggleStep(step.count)}
                    aria-pressed={done}
                    className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-colors ${
                      done
                        ? 'border-[#9EC4AE] bg-[#E3EFE8]/85'
                        : 'border-[#DCE5DC] bg-white hover:bg-[#F9FCFA]'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2E5744]" aria-hidden="true" />
                    ) : (
                      <Circle className="mt-0.5 h-5 w-5 shrink-0 text-[#91A89B]" aria-hidden="true" />
                    )}
                    <div>
                      <p className={`text-sm font-semibold ${done ? 'text-[#224033] line-through decoration-[#2E5744]/50' : 'text-[#1F2D27]'}`}>
                        {step.count} · {step.sense}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#3E5248]">{step.prompt}</p>
                      <p className="mt-1 text-[11px] italic text-[#60746A]">{step.hint}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {allGrounded && (
              <p
                className="mt-4 rounded-2xl bg-[#2E5744] px-4 py-3 text-center text-xs font-medium text-white"
                aria-live="polite"
              >
                Well done taking a quiet moment to arrive back in the present.
              </p>
            )}
          </div>

          {/* Ephemeral Private Scratchpad */}
          <div className="glass-card flex flex-col rounded-[2rem] p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="inline-flex items-center gap-2 text-2xl font-medium text-[#1F2D27]">
                  <PenLine className="h-5 w-5 text-[#3B6980]" aria-hidden="true" />
                  Quiet Journal Page
                </h2>
                <p className="mt-1 text-xs text-[#54665D] sm:text-sm">
                  Write freely for a minute — messy sentences are welcome.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-[#F4F8FA] p-4">
              <p className="text-sm font-medium text-[#213B49]">
                Prompt: “{JOURNAL_PROMPTS[promptIdx]}”
              </p>
              <button
                type="button"
                onClick={() => setPromptIdx((i) => (i + 1) % JOURNAL_PROMPTS.length)}
                aria-label="Show a different journal prompt"
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#3B6980] ring-1 ring-[#CEDCE4] hover:bg-[#E7F0F5]"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" /> New
              </button>
            </div>

            <label htmlFor="private-journal-box" className="sr-only">
              Private temporary journal notes
            </label>
            <textarea
              id="private-journal-box"
              value={journalText}
              onChange={(e) => setJournalText(e.target.value)}
              rows={8}
              placeholder="Start wherever your thoughts are right now…"
              className="mt-4 flex-1 resize-y rounded-2xl border border-[#DDD7CA] bg-[#FAF8F4] p-4 text-sm leading-relaxed text-[#1F2D27] placeholder:text-[#7D8E86] focus:border-[#3B6E57] focus:bg-white"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-xs text-[#5A6C63]">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#3B6E57]" aria-hidden="true" />
                Never saved anywhere — disappears on refresh or Clear.
              </p>
              <button
                type="button"
                onClick={() => setJournalText('')}
                disabled={!journalText}
                className="inline-flex items-center gap-1 rounded-full border border-[#DDD7CA] px-3.5 py-1.5 text-xs font-semibold text-[#495B53] hover:bg-[#EFEBE2] disabled:opacity-40"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" /> Clear page
              </button>
            </div>
          </div>
        </section>

        {/* 4. EVERYDAY NON-PRESCRIPTIVE SELF-CARE */}
        <section aria-labelledby="everyday-heading">
          <div className="hero-text-halo max-w-2xl">
            <h2 id="everyday-heading" className="text-3xl font-medium text-[#1F2D27]">
              Practical everyday self-care ideas
            </h2>
            <p className="mt-1.5 text-sm text-[#4A5D54]">
              Small options you can mix, match, and adjust to your energy, body, and culture — never
              a strict checklist.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {SELF_CARE_PRACTICES.map((item) => (
              <article
                key={item.id}
                className="glass-card depth-lift flex flex-col rounded-2xl p-5"
              >
                <h3 className="text-lg font-medium text-[#1F2D27]">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#52655C]">{item.summary}</p>
                <ul className="mt-4 space-y-2 border-t border-[#EFEAE0] pt-3">
                  {item.ideas.map((idea) => (
                    <li key={idea} className="flex items-start gap-2 text-xs leading-relaxed text-[#384A42]">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4C8067]" aria-hidden="true" />
                      <span>{idea}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <p className="mt-6 text-xs text-[#54665D]">
            Curious about the link between food, vitamins, and mood?{' '}
            <button
              type="button"
              onClick={() => onNavigate({ page: 'learn', topicSlug: 'can-a-diet-affect-how-you-feel' })}
              className="font-semibold text-[#3B6E57] underline underline-offset-4"
            >
              Read “Can a Diet Affect How You Feel?”
            </button>
          </p>
        </section>

        {/* 5. FULL COMMUNITY SECTION */}
        <section aria-label="Join the CalmaraHealth WhatsApp community">
          <CommunityBanner />
        </section>
      </div>
    </div>
  );
}
