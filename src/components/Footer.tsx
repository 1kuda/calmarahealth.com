import { ExternalLink, HeartHandshake, LifeBuoy, Mail } from 'lucide-react';
import type { RouteState } from '../types';
import { SITE_CONFIG } from '../data/siteConfig';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigate: (route: RouteState) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const linkClass =
    'text-sm text-[#495B53] transition-colors hover:text-[#1F2D27] hover:underline underline-offset-4';

  const navClick = (route: RouteState) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <footer className="glass-footer text-[#1F2D27]">
      {/* Calm persistent disclaimer band */}
      <div className="border-b border-[#E4DEC9]/75 bg-[#ECE7DC]/55">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="text-xs leading-relaxed text-[#3F5149] sm:text-sm">
            <strong className="font-semibold text-[#1F2D27]">Educational &amp; peer support only:</strong>{' '}
            {SITE_CONFIG.brandName} does not provide medical advice, diagnosis, therapy, or emergency care.
            Only qualified professionals can assess or diagnose mental health conditions.
          </p>
          <a
            href="#urgent-help"
            onClick={navClick({ page: 'urgent-help' })}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#8C3B36] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#732F2B]"
          >
            <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
            Get urgent help
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-5">
            <a
              href="#home"
              onClick={navClick({ page: 'home' })}
              className="inline-flex items-center gap-2.5"
            >
              <BrandMark className="h-9 w-9" />
              <span className="font-display text-xl font-medium tracking-tight">
                Calmara<span className="text-[#3B6E57]">Health</span>
              </span>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#495B53]">
              A welcoming, inclusive, trauma-informed space for trustworthy mental health education,
              gentle stress relief, supportive peer conversation, and honest guidance toward
              professional support.
            </p>
            <div className="mt-5 flex flex-col gap-2 text-sm text-[#3F5149]">
              <a
                href={`mailto:${SITE_CONFIG.founder.email}`}
                className="inline-flex items-center gap-2 font-medium text-[#2E5744] hover:underline underline-offset-4"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                {SITE_CONFIG.founder.email}
              </a>
              <p className="text-xs text-[#5E7067]">
                Founder peer chat: free online · $10 in-person meetup (while therapists are Coming Soon).
              </p>
            </div>
          </div>

          {/* Explore */}
          <div className="md:col-span-2">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#2F453B]">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5">
              <li><a href="#home" onClick={navClick({ page: 'home' })} className={linkClass}>Home</a></li>
              <li><a href="#learn" onClick={navClick({ page: 'learn' })} className={linkClass}>Learning Hub</a></li>
              <li><a href="#self-care" onClick={navClick({ page: 'self-care' })} className={linkClass}>Self-Care &amp; Unwind</a></li>
              <li><a href="#safe-space" onClick={navClick({ page: 'safe-space' })} className={linkClass}>Safe Space (Anonymous Vents)</a></li>
              <li><a href="#talk-ai" onClick={navClick({ page: 'talk-ai' })} className={linkClass}>Talk to the AI</a></li>
              <li><a href="#find-support" onClick={navClick({ page: 'find-support' })} className={linkClass}>Find Support</a></li>
            </ul>
          </div>

          {/* Featured topics */}
          <div className="md:col-span-2">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#2F453B]">
              Popular Guides
            </h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="#learn/can-a-diet-affect-how-you-feel"
                  onClick={navClick({ page: 'learn', topicSlug: 'can-a-diet-affect-how-you-feel' })}
                  className={linkClass}
                >
                  Food, Vitamins &amp; Mood
                </a>
              </li>
              <li>
                <a
                  href="#learn/relationship-problems"
                  onClick={navClick({ page: 'learn', topicSlug: 'relationship-problems' })}
                  className={linkClass}
                >
                  Relationship Problems
                </a>
              </li>
              <li>
                <a
                  href="#learn/anxiety"
                  onClick={navClick({ page: 'learn', topicSlug: 'anxiety' })}
                  className={linkClass}
                >
                  Anxiety &amp; Panic
                </a>
              </li>
              <li>
                <a
                  href="#learn/depression"
                  onClick={navClick({ page: 'learn', topicSlug: 'depression' })}
                  className={linkClass}
                >
                  Depression &amp; Low Mood
                </a>
              </li>
              <li>
                <a
                  href="#learn/supporting-a-friend"
                  onClick={navClick({ page: 'learn', topicSlug: 'supporting-a-friend' })}
                  className={linkClass}
                >
                  Supporting a Friend
                </a>
              </li>
            </ul>
          </div>

          {/* Organization & Trust */}
          <div className="md:col-span-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#2F453B]">
              Trust &amp; Community
            </h2>
            <ul className="mt-4 space-y-2.5">
              <li><a href="#about" onClick={navClick({ page: 'about' })} className={linkClass}>About CalmaraHealth</a></li>
              <li><a href="#privacy" onClick={navClick({ page: 'privacy' })} className={linkClass}>Privacy Policy</a></li>
              <li><a href="#terms" onClick={navClick({ page: 'terms' })} className={linkClass}>Terms &amp; Disclaimer</a></li>
              <li><a href="#accessibility" onClick={navClick({ page: 'accessibility' })} className={linkClass}>Accessibility Statement</a></li>
            </ul>
            <a
              href={SITE_CONFIG.whatsappCommunityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#C6DDD0] bg-[#E8F2EC] px-4 py-2 text-xs font-semibold text-[#224033] transition-colors hover:bg-[#D8E9DF]"
            >
              <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
              Join WhatsApp Community
              <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
            </a>
            <p className="mt-1.5 text-[11px] text-[#607269]">
              Opens an external WhatsApp group in a new tab.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#E0DACD] pt-6 text-xs text-[#5E7067] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.brandName}.{' '}
            <span className="italic">{SITE_CONFIG.organization.legalStatusPlaceholder}</span>
          </p>
          <p>Built with care for dignity, clarity, and accessibility.</p>
        </div>
      </div>
    </footer>
  );
}
