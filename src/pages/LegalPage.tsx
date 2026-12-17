import { Accessibility, Box, FileText, Lock, Pause, Play, Type } from 'lucide-react';
import type { RouteState } from '../types';
import { SITE_CONFIG } from '../data/siteConfig';

interface LegalPageProps {
  section: 'privacy' | 'terms' | 'accessibility';
  onNavigate: (route: RouteState) => void;
  reducedMotion: boolean;
  onToggleMotion: () => void;
  background3D: boolean;
  onToggleBackground3D: () => void;
  largeText: boolean;
  onToggleLargeText: () => void;
}

const TABS = [
  { id: 'privacy' as const, label: 'Privacy Policy', icon: Lock },
  { id: 'terms' as const, label: 'Terms & Disclaimer', icon: FileText },
  { id: 'accessibility' as const, label: 'Accessibility', icon: Accessibility },
];

export function LegalPage({
  section,
  onNavigate,
  reducedMotion,
  onToggleMotion,
  background3D,
  onToggleBackground3D,
  largeText,
  onToggleLargeText,
}: LegalPageProps) {
  return (
    <div className="animate-fade-in">
      <section className="glass-header-band">
        <div className="mx-auto max-w-4xl px-4 pb-8 pt-12 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#3B6E57]">
            Trust, Safety &amp; Transparency
          </p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight text-[#1C2A24] sm:text-4xl">
            {section === 'privacy'
              ? 'Privacy Policy'
              : section === 'terms'
              ? 'Terms & Educational Disclaimer'
              : 'Accessibility Statement'}
          </h1>
          <p className="mt-2 text-xs italic text-[#5E7067]">
            {SITE_CONFIG.organization.lastReviewedDate}
          </p>

          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Policy sections">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = t.id === section;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onNavigate({ page: t.id })}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'bg-[#2E5744] text-white'
                      : 'border border-[#D8D3C6] bg-white text-[#3F5149] hover:bg-[#EFEBE2]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="glass-article space-y-8 rounded-[2rem] p-6 text-sm leading-relaxed text-[#33453D] sm:p-10 sm:text-base">
        {section === 'privacy' && (
          <>
            <p>
              {SITE_CONFIG.brandName} is built with privacy and safety in mind. Because people visit
              mental health sites during tender moments, we avoid collecting unnecessary personal
              data.
            </p>
            <section className="space-y-2">
              <h2 className="text-2xl font-medium text-[#1F2D27]">1. What this website stores</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Quiet Journal Page &amp; Sky Lantern:</strong> Never saved, logged, or
                  transmitted. Everything disappears when you clear it or close/refresh the tab.
                </li>
                <li>
                  <strong>AI Support Chatbot:</strong> By default, messages stay strictly in
                  temporary browser memory and are discarded on refresh or “New chat.” If you
                  explicitly opt in after reading our consent notice, messages are saved locally in
                  your own browser’s <code className="rounded bg-[#EFEBE2] px-1 text-xs">localStorage</code>{' '}
                  (unencrypted on that device) and can be deleted with one click.
                </li>
                <li>
                  <strong>Display preferences:</strong> If you toggle Reduced Motion, Simple 2D
                  Background, or Larger Text, that simple preference is saved in your browser so it
                  stays comfortable.
                </li>
                <li>
                  <strong>Specialist interest form:</strong> Currently in preview mode and not
                  connected to a backend server — nothing entered is transmitted until an
                  administrator deploys a secure server endpoint and updates this policy.
                </li>
              </ul>
            </section>
            <section className="space-y-2">
              <h2 className="text-2xl font-medium text-[#1F2D27]">2. External services &amp; links</h2>
              <p>
                Clicking “Join Our Community” opens WhatsApp, an external platform governed by
                WhatsApp’s own privacy policy; CalmaraHealth cannot guarantee anonymity or full
                confidentiality inside a WhatsApp group. Emailing{' '}
                <a
                  href={`mailto:${SITE_CONFIG.founder.email}`}
                  className="font-semibold text-[#2E5744] underline underline-offset-4"
                >
                  {SITE_CONFIG.founder.email}
                </a>{' '}
                uses your standard email provider. External educational and helpline links follow
                their own privacy practices.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-2xl font-medium text-[#1F2D27]">3. Please protect your details</h2>
              <p>
                Do not enter full legal names, home addresses, national ID numbers, passwords, or
                sensitive clinical records into the chatbot or unconfigured forms.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-2xl font-medium text-[#1F2D27]">4. Contact &amp; data controller</h2>
              <p className="italic text-[#56685F]">
                {SITE_CONFIG.organization.legalStatusPlaceholder} ·{' '}
                {SITE_CONFIG.organization.locationPlaceholder}. For privacy questions, email{' '}
                <span className="not-italic font-semibold text-[#1F2D27]">
                  {SITE_CONFIG.organization.generalEmail}
                </span>
                .
              </p>
            </section>
          </>
        )}

        {section === 'terms' && (
          <>
            <div className="rounded-2xl border border-[#E7D8CC] bg-[#FBF4EE] p-5 text-sm text-[#4F3627]">
              <strong className="font-semibold text-[#2A1B12]">Educational Disclaimer:</strong> All
              information, self-care tools, interactive visuals, and chatbot responses on{' '}
              {SITE_CONFIG.brandName} are provided strictly for general educational and peer-support
              purposes. They are <strong>not</strong> medical advice, psychological therapy,
              diagnosis, treatment, or emergency care.
            </div>
            <section className="space-y-2">
              <h2 className="text-2xl font-medium text-[#1F2D27]">1. No clinical relationship</h2>
              <p>
                Using this website, messaging the AI guide, joining the WhatsApp community, or
                talking with the founder does not create a doctor–patient, therapist–client, or
                counselor–client relationship. Always consult a qualified healthcare professional
                regarding medical or mental health questions, and never stop prescribed medication
                without clinician guidance.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-2xl font-medium text-[#1F2D27]">2. Founder peer conversations</h2>
              <p>
                While licensed therapist partnerships are coming soon, direct conversations with the
                CalmaraHealth founder (arranged via {SITE_CONFIG.founder.email}) are offered as
                informal peer listening — completely free online, or $10 for an in-person meetup.
                They are not professional therapy or emergency intervention. In-person meetups
                should take place in safe, public daytime locations, and minors (under 18) must
                involve a parent or legal guardian.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-2xl font-medium text-[#1F2D27]">3. Emergencies</h2>
              <p>
                Do not use this website or email for urgent emergencies. If you or someone else is
                in immediate danger, contact local emergency services or visit our{' '}
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'urgent-help' })}
                  className="font-semibold text-[#8C3B36] underline underline-offset-4"
                >
                  Urgent Help page
                </button>
                .
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-2xl font-medium text-[#1F2D27]">4. External links &amp; governing law</h2>
              <p>
                Links to organizations like WHO, NIMH, NHS, Mind UK, BDA, Harvard Health, Find A
                Helpline, and WhatsApp are provided for convenience and transparency; we do not
                control their content.{' '}
                <span className="italic text-[#5A6C63]">
                  [Admin: Add applicable governing jurisdiction and legal review date before formal
                  launch.]
                </span>
              </p>
            </section>
          </>
        )}

        {section === 'accessibility' && (
          <>
            <p>
              We want {SITE_CONFIG.brandName} to feel calm, readable, and usable for everyone —
              including people navigating with keyboards, screen readers, smaller phones, lower
              vision, or sensory and motion sensitivities.
            </p>

            {/* Live Comfort Controls */}
            <div className="rounded-3xl border border-[#DCE5DC] bg-[#F2F7F4] p-6">
              <h2 className="text-xl font-medium text-[#1F2D27]">
                Customize your reading comfort right now
              </h2>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onToggleMotion}
                  aria-pressed={reducedMotion}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                    reducedMotion
                      ? 'bg-[#2E5744] text-white'
                      : 'border border-[#C6DDD0] bg-white text-[#224033] hover:bg-[#FAF8F4]'
                  }`}
                >
                  {reducedMotion ? (
                    <>
                      <Play className="h-4 w-4" aria-hidden="true" /> Animations: Paused (click to resume)
                    </>
                  ) : (
                    <>
                      <Pause className="h-4 w-4" aria-hidden="true" /> Pause 3D &amp; animations
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onToggleBackground3D}
                  aria-pressed={background3D}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                    background3D
                      ? 'bg-[#3B6E57] text-white'
                      : 'border border-[#C6DDD0] bg-white text-[#224033] hover:bg-[#FAF8F4]'
                  }`}
                >
                  <Box className="h-4 w-4" aria-hidden="true" />
                  Background: {background3D ? '3D Sanctuary (On)' : 'Simple 2D'}
                </button>

                <button
                  type="button"
                  onClick={onToggleLargeText}
                  aria-pressed={largeText}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                    largeText
                      ? 'bg-[#3B6980] text-white'
                      : 'border border-[#C6DDD0] bg-white text-[#224033] hover:bg-[#FAF8F4]'
                  }`}
                >
                  <Type className="h-4 w-4" aria-hidden="true" />
                  Text size: {largeText ? 'Larger' : 'Standard'}
                </button>
              </div>
            </div>

            <section className="space-y-2">
              <h2 className="text-2xl font-medium text-[#1F2D27]">Built-in accessibility features</h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Keyboard navigation &amp; focus states:</strong> A “Skip to main content”
                  link appears on Tab focus, all controls work via keyboard, and clear high-contrast
                  focus outlines show where you are.
                </li>
                <li>
                  <strong>Readable contrast &amp; typography:</strong> Deep charcoal-forest ink on
                  soft warm alabaster for comfortable, low-glare reading that meets WCAG AA contrast
                  guidelines.
                </li>
                <li>
                  <strong>Reduced-motion, 3D &amp; sensory safety:</strong> Automatically and
                  reactively respects your device’s{' '}
                  <code className="rounded bg-[#EFEBE2] px-1 text-xs">prefers-reduced-motion</code>{' '}
                  setting, uses a single lightweight 3D renderer that pauses when the tab is hidden,
                  offers both a one-click pause toggle and a Simple 2D backdrop mode, avoids
                  flashing visuals, and keeps all optional audio muted by default.
                </li>
                <li>
                  <strong>Screen-reader structure &amp; alt text:</strong> Semantic HTML landmarks,
                  descriptive button labels, polite live regions for interactive feedback, and
                  descriptive alternative text on every illustration and 3D canvas.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-2xl font-medium text-[#1F2D27]">Feedback &amp; reporting barriers</h2>
              <p>
                Accessibility is an ongoing commitment. If you encounter any barrier or have a
                suggestion to make CalmaraHealth easier to use, please email{' '}
                <a
                  href={`mailto:${SITE_CONFIG.organization.generalEmail}?subject=CalmaraHealth%20Accessibility%20Feedback`}
                  className="font-semibold text-[#2E5744] underline underline-offset-4"
                >
                  {SITE_CONFIG.organization.generalEmail}
                </a>
                .
              </p>
            </section>
          </>
        )}
        </div>
      </div>
    </div>
  );
}
