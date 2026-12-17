import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  HeartHandshake,
  Info,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type { RouteState } from '../types';
import { SITE_CONFIG } from '../data/siteConfig';
import { ASSETS } from '../data/assets';
import { CommunityBanner } from '../components/CommunityBanner';

interface AboutPageProps {
  onNavigate: (route: RouteState) => void;
}

const PRINCIPLES = [
  {
    title: 'Dignity over labels',
    body: 'We speak to whole human beings, never stereotypes. Mental health struggles are common, understandable, and never a moral failing.',
  },
  {
    title: 'Trauma-informed safety',
    body: 'Calm colors, clear choices, content notes where helpful, no graphic details, and easy pause/exit cues so distressed visitors stay in control.',
  },
  {
    title: 'Radical honesty',
    body: 'We never invent therapists, reviews, statistics, credentials, or hotline numbers. Where something is coming soon or an admin placeholder, we say so plainly.',
  },
  {
    title: 'Evidence-respecting language',
    body: 'Our learning guides translate reputable public-health knowledge (WHO, NIMH, NHS, Mind UK, BDA, Harvard Health) into warm, everyday words.',
  },
  {
    title: 'Culturally aware & inclusive',
    body: 'Built with both African and global communities in mind — from affordable local food staples in our Food & Mood guide to honoring social stressors like poverty and stigma.',
  },
  {
    title: 'Gentle hope & humor',
    body: 'Caring about mental health does not have to look dark or clinical. Warmth, quiet beauty, and an occasional smiling capybara make hard days a little softer.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  const [showAdminGuide, setShowAdminGuide] = useState(false);

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <section className="glass-header-band">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:px-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3B6E57]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            About {SITE_CONFIG.brandName}
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-medium tracking-tight text-[#1C2A24] sm:text-5xl">
            Making mental health support feel warm, honest, and within reach.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#46584F] sm:text-lg">
            Too many young people and families carry silent distress simply because reliable
            information feels hard to find, intimidating, or surrounded by stigma. CalmaraHealth
            exists to offer a calm, trustworthy doorway — starting with learning, empathy, and
            genuine human connection.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Story & Who Runs the Site */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="overflow-hidden rounded-[2rem] border border-[#E2DDD0] bg-[#EFE4D4] lg:col-span-5">
            <img
              src={ASSETS.communityCircle.src}
              alt={ASSETS.communityCircle.alt}
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div className="glass-card space-y-4 rounded-3xl p-6 sm:p-7">
              <h2 className="text-3xl font-medium text-[#1F2D27]">Why CalmaraHealth exists</h2>
            <p className="text-sm leading-relaxed text-[#42544C] sm:text-base">
              Across Southern Africa, the wider continent, and communities worldwide, mental health
              conversations are often whispered or avoided until someone hits a breaking point. At
              the same time, finding a licensed therapist can take time, money, or simply knowing
              where to start.
            </p>
            <p className="text-sm leading-relaxed text-[#42544C] sm:text-base">
              CalmaraHealth brings together three practical pillars in one peaceful place:
              plain-language mental health education (including everyday topics like food &amp; mood
              and relationship problems), interactive stress-relief tools, and transparent peer
              support — while steadily working toward verified professional therapist connections.
              </p>
            </div>

            {/* Editable identity placeholders */}
            <div className="glass-card rounded-3xl p-6">
              <h3 className="font-sans text-sm font-semibold text-[#1F2D27]">
                Who runs this website (editable organization details)
              </h3>
              <dl className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#46574F] sm:text-sm">
                <div>
                  <dt className="inline font-semibold text-[#1F2D27]">Initiative / Status: </dt>
                  <dd className="inline italic">{SITE_CONFIG.organization.legalStatusPlaceholder}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-[#1F2D27]">Founder / Point of contact: </dt>
                  <dd className="inline">{SITE_CONFIG.founder.displayName}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-[#1F2D27]">Location: </dt>
                  <dd className="inline italic">{SITE_CONFIG.organization.locationPlaceholder}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-[#1F2D27]">Team &amp; Advisors: </dt>
                  <dd className="inline italic">{SITE_CONFIG.organization.governancePlaceholder}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-[#1F2D27]">Founder’s note: </dt>
                  <dd className="inline italic">{SITE_CONFIG.founder.bioPlaceholder}</dd>
                </div>
                <div className="pt-1">
                  <dt className="inline font-semibold text-[#1F2D27]">Email: </dt>
                  <dd className="inline">
                    <a
                      href={`mailto:${SITE_CONFIG.organization.generalEmail}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#2E5744] hover:underline underline-offset-4"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      {SITE_CONFIG.organization.generalEmail}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* 6 Guiding Principles */}
        <section aria-labelledby="principles-heading">
          <div className="hero-text-halo max-w-2xl">
            <h2 id="principles-heading" className="text-3xl font-medium text-[#1F2D27]">
              Six principles guiding everything we build
            </h2>
            <p className="mt-2 text-sm text-[#4A5D54]">
              Every color choice, wording decision, and safety boundary on CalmaraHealth reflects
              these commitments.
            </p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((p, idx) => (
              <div
                key={p.title}
                className="glass-card depth-lift rounded-2xl p-6"
              >
                <span className="font-display text-sm font-medium text-[#3B6E57]">
                  0{idx + 1}
                </span>
                <h3 className="mt-1.5 text-xl font-medium text-[#1F2D27]">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4C5F56]">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Roadmap (honest what's live vs. what's next) */}
        <section className="glass-card-warm rounded-[2rem] p-7 sm:p-10">
          <h2 className="text-2xl font-medium text-[#1F2D27] sm:text-3xl">
            Where we are today &amp; what we’re building next
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-5">
              <Sparkles className="h-5 w-5 text-[#3B6E57]" aria-hidden="true" />
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#3B6E57]">
                Live now
              </p>
              <h3 className="mt-1 text-lg font-medium text-[#1F2D27]">Education, calm &amp; peer chat</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4F6158]">
                24 plain-language guides (including Food &amp; Mood and Relationships), interactive
                stress-relief tools, safe guided AI demo, WhatsApp community, and direct founder
                listening (free online / $10 in person).
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5">
              <Users className="h-5 w-5 text-[#3B6980]" aria-hidden="true" />
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#3B6980]">
                In progress
              </p>
              <h3 className="mt-1 text-lg font-medium text-[#1F2D27]">Local verification &amp; partners</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4F6158]">
                Verifying local crisis lines, low-cost clinics, and student support networks — and
                inviting clinical advisors to review new community guides.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5">
              <HeartHandshake className="h-5 w-5 text-[#9A5533]" aria-hidden="true" />
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#9A5533]">
                Coming soon
              </p>
              <h3 className="mt-1 text-lg font-medium text-[#1F2D27]">Verified therapist connections</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4F6158]">
                Connecting visitors securely with vetted, licensed, culturally responsive
                counselors and therapists via a privacy-first backend.
              </p>
            </div>
          </div>
        </section>

        {/* Educational disclaimer & Legal links */}
        <section className="glass-card-sage flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#3B6E57]" aria-hidden="true" />
            <div className="text-sm text-[#354B40]">
              <p className="font-semibold text-[#1F2D27]">Educational disclaimer &amp; policies</p>
              <p className="mt-0.5 text-xs sm:text-sm">
                All CalmaraHealth content is educational and not medical advice. Read our full
                Privacy, Terms, and Accessibility pages anytime.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'privacy' })}
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#224033] ring-1 ring-[#C6DDD0] hover:bg-[#FAF8F4]"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'terms' })}
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#224033] ring-1 ring-[#C6DDD0] hover:bg-[#FAF8F4]"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'accessibility' })}
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#224033] ring-1 ring-[#C6DDD0] hover:bg-[#FAF8F4]"
            >
              Accessibility
            </button>
          </div>
        </section>

        {/* Collapsible non-technical admin guide */}
        <section className="glass-card rounded-3xl p-6">
          <button
            type="button"
            onClick={() => setShowAdminGuide((s) => !s)}
            aria-expanded={showAdminGuide}
            className="flex w-full items-center justify-between gap-3 text-left"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1F2D27]">
              <Info className="h-4 w-4 text-[#3B6980]" aria-hidden="true" />
              Administrator quick-edit guide (how to update site content easily)
            </span>
            {showAdminGuide ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {showAdminGuide && (
            <div className="mt-4 space-y-2.5 border-t border-[#EFEAE0] pt-4 text-xs leading-relaxed text-[#46574F] sm:text-sm">
              <p>
                CalmaraHealth keeps all editable text in clean data files inside{' '}
                <code className="rounded bg-[#F2EFE8] px-1.5 py-0.5 font-mono text-xs">src/data/</code>{' '}
                so updates never require rewriting page layouts:
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <code className="font-mono text-xs">src/data/siteConfig.ts</code> — Update
                  founder bio/location, organization status, WhatsApp URL, verified local crisis
                  numbers, and secure backend endpoints for the AI chatbot and specialist form.
                </li>
                <li>
                  <code className="font-mono text-xs">src/data/topicsPart1.ts</code> &amp;{' '}
                  <code className="font-mono text-xs">topicsPart2.ts</code> — Add or edit mental
                  health articles and reputable source links.
                </li>
                <li>
                  <code className="font-mono text-xs">src/data/topicsInteractive.ts</code> — Update
                  the Food &amp; Mood nutrient cards, quick meal pairings, and relationship reframes.
                </li>
                <li>
                  <code className="font-mono text-xs">src/data/selfCare.ts</code> — Update Pause
                  Buddy reminders, journal prompts, bubble words, and community guidelines.
                </li>
              </ul>
            </div>
          )}
        </section>

        <CommunityBanner compact />
      </div>
    </div>
  );
}
