import { useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Globe,
  HeartHandshake,
  Info,
  LifeBuoy,
  PhoneCall,
  Sparkles,
} from 'lucide-react';
import type { RouteState } from '../types';
import {
  EMERGENCY_REGIONS,
  VERIFIED_GLOBAL_DIRECTORIES,
} from '../data/siteConfig';

interface UrgentHelpPageProps {
  onNavigate: (route: RouteState) => void;
}

export function UrgentHelpPage({ onNavigate }: UrgentHelpPageProps) {
  const [regionId, setRegionId] = useState(EMERGENCY_REGIONS[0].id);
  const region = EMERGENCY_REGIONS.find((r) => r.id === regionId) ?? EMERGENCY_REGIONS[0];

  return (
    <div className="animate-fade-in">
      {/* Calm, unmistakably clear urgent header (high-opacity for effortless legibility) */}
      <section className="border-b border-[#E8C9C4] bg-[#FBF1EF]/92 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 pb-10 pt-10 sm:px-6 sm:pb-12 sm:pt-14 lg:px-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8C3B36]">
            <LifeBuoy className="h-4 w-4" aria-hidden="true" />
            Urgent Support Resources
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-tight text-[#2F1715] sm:text-5xl">
            If you are in danger or crisis, you deserve live human help right now.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#572B27]">
            Take one slow breath. You do not have to carry this moment alone. Because
            CalmaraHealth is an educational website — not an emergency service — please connect with
            one of the options below right away.
          </p>

          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E5C2BC] bg-white p-5">
              <PhoneCall className="h-5 w-5 text-[#8C3B36]" aria-hidden="true" />
              <p className="mt-2.5 text-sm font-semibold text-[#1F2D27]">
                1. Call local emergency services
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#524341]">
                If you or someone nearby is in immediate physical danger, dial your country’s
                official emergency number or go to the nearest hospital emergency department.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5C2BC] bg-white p-5">
              <HeartHandshake className="h-5 w-5 text-[#8C3B36]" aria-hidden="true" />
              <p className="mt-2.5 text-sm font-semibold text-[#1F2D27]">
                2. Reach out to someone nearby
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#524341]">
                If safe, tell a trusted friend, relative, neighbor, teacher, or colleague: “I’m not
                feeling safe right now — please stay with me.”
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5C2BC] bg-white p-5">
              <Globe className="h-5 w-5 text-[#8C3B36]" aria-hidden="true" />
              <p className="mt-2.5 text-sm font-semibold text-[#1F2D27]">
                3. Contact a vetted helpline
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#524341]">
                Use Find A Helpline below to get free, confidential local phone, text, or chat
                support for your exact country.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <a
              href="https://findahelpline.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#8C3B36] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#732F2B]"
            >
              Find a free local helpline (findahelpline.com)
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <p className="mt-2 text-xs text-[#6B3A36]">
              Opens the verified external Find A Helpline directory in a new tab.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Verified global directories */}
        <section aria-labelledby="global-dir-heading">
          <h2 id="global-dir-heading" className="text-2xl font-medium text-[#1F2D27]">
            Verified international helpline directories
          </h2>
          <p className="mt-1.5 text-sm text-[#4A5D54]">
            These trusted directories match you to official, locally vetted support services across
            countries without guessing or risking outdated numbers.
          </p>

          <div className="mt-5 grid gap-4">
            {VERIFIED_GLOBAL_DIRECTORIES.map((dir) => (
              <a
                key={dir.url}
                href={dir.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-article depth-lift group flex flex-col justify-between gap-3 rounded-2xl p-5 hover:border-[#A8C9B5] sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-display text-lg font-medium text-[#1F2D27] group-hover:text-[#234535]">
                    {dir.name}
                  </p>
                  <p className="mt-1 text-sm text-[#4E6057]">{dir.description}</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#3B6E57] px-4 py-2 text-xs font-semibold text-white">
                  Open directory <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* Configurable regional numbers (NO invented local numbers!) */}
        <section
          aria-labelledby="regional-heading"
          className="glass-article rounded-[2rem] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="regional-heading" className="text-2xl font-medium text-[#1F2D27]">
                Regional &amp; local emergency resources
              </h2>
              <p className="mt-1 text-xs text-[#54665D] sm:text-sm">
                Choose a region to view verified directories or configurable local slots.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Select region">
            {EMERGENCY_REGIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={r.id === region.id}
                onClick={() => setRegionId(r.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  r.id === region.id
                    ? 'bg-[#2E5744] text-white'
                    : 'border border-[#D8D3C6] bg-[#FAF8F4] text-[#3F5149] hover:bg-[#EFEBE2]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div role="tabpanel" className="mt-6 space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-[#E5DFD2] bg-[#FAF8F4] p-4 text-sm">
              <AlertTriangle
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  region.emergencyVerified ? 'text-[#8C3B36]' : 'text-[#A85E3B]'
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#54665D]">
                  Emergency medical / police services
                </p>
                <p className={`mt-0.5 font-medium ${region.emergencyVerified ? 'text-[#1F2D27]' : 'italic text-[#6A5243]'}`}>
                  {region.emergencyNumber}
                </p>
              </div>
            </div>

            {region.helplines.map((line) => (
              <div
                key={line.name}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5DFD2] p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-sans text-base font-semibold text-[#1F2D27]">{line.name}</h3>
                    {line.isPlaceholder && (
                      <span className="rounded-full bg-[#FBF2E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#8A5422]">
                        To be verified by admin
                      </span>
                    )}
                  </div>
                  <p className={`mt-1 text-sm ${line.isPlaceholder ? 'italic text-[#655950]' : 'font-semibold text-[#2E5744]'}`}>
                    {line.contact}
                  </p>
                  <p className="mt-1 text-xs text-[#5A6C63]">
                    Hours: {line.hours} · {line.notes}
                  </p>
                </div>
                {line.url && (
                  <a
                    href={line.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#C6DDD0] bg-[#F2F7F4] px-4 py-2 text-xs font-semibold text-[#224033] hover:bg-[#E2EFE7]"
                  >
                    Visit site <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-[#F3EFE6] p-4 text-xs leading-relaxed text-[#4C5E55]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6E57]" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-[#1F2D27]">Why some local slots say “to be verified”:</strong>{' '}
              CalmaraHealth never invents or guesses phone numbers — an outdated or wrong crisis
              number can cause harm. Administrators can add personally verified local numbers inside{' '}
              <code className="rounded bg-white px-1">src/data/siteConfig.ts</code>.
            </p>
          </div>
        </section>

        {/* While waiting for help / grounding */}
        <section className="glass-card-sky rounded-3xl p-6 sm:p-8">
          <h2 className="text-xl font-medium text-[#1F2D27]">While you wait to connect</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#354B57]">
            <li>• Move away from anything you could use to hurt yourself, or step into a room with other people.</li>
            <li>• Take one slow sip of cool water or place a cool cloth on your face or wrists.</li>
            <li>• Focus only on getting safely through the next 10 minutes — not the whole week.</li>
            <li>• If you are helping someone else in crisis, stay calm, listen without judgment, do not leave them alone if safe, and call for help together.</li>
          </ul>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'self-care' })}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#234354] ring-1 ring-[#C9DCE6] hover:bg-[#FAF8F4]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Open simple breathing &amp; grounding
          </button>
        </section>
      </div>
    </div>
  );
}
