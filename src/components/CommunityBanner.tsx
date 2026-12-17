import { CheckCircle2, ExternalLink, Info, ShieldAlert } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { COMMUNITY_GUIDELINES } from '../data/selfCare';
import { ASSETS } from '../data/assets';

interface CommunityBannerProps {
  compact?: boolean;
}

export function CommunityBanner({ compact = false }: CommunityBannerProps) {
  return (
    <div className="glass-card-sage overflow-hidden rounded-[2rem]">
      <div className="grid items-center lg:grid-cols-12">
        <div className="p-7 sm:p-10 lg:col-span-7">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3B6E57]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3B6E57]" aria-hidden="true" />
            Peer Support Community
          </p>
          <h3 className="mt-3 text-2xl font-medium tracking-tight text-[#1F2D27] sm:text-3xl">
            Join Our Community on WhatsApp
          </h3>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#44574E] sm:text-base">
            Connect with people who care about honest, stigma-free conversations around mental health,
            everyday encouragement, and checking in gently with one another.
          </p>

          <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <a
              href={SITE_CONFIG.whatsappCommunityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#3B6E57] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2E5744]"
            >
              Join Our Community
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#4D6157]">
              <Info className="h-3.5 w-3.5 shrink-0 text-[#3B6E57]" aria-hidden="true" />
              Opens an external WhatsApp community in a new tab.
            </span>
          </div>

          {!compact && (
            <div className="mt-8 border-t border-[#D6E4DC] pt-6">
              <h4 className="font-sans text-sm font-semibold text-[#1F2D27]">
                Our shared community guidelines
              </h4>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {COMMUNITY_GUIDELINES.map((g) => (
                  <li key={g.title} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#40524A]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6E57]" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold text-[#1F2D27]">{g.title}:</strong> {g.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-[#D7E3DC] bg-white/80 p-3.5 text-xs leading-relaxed text-[#495B53]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#A85E3B]" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-[#1F2D27]">Please note on privacy &amp; safety:</strong>{' '}
              WhatsApp is an external platform. CalmaraHealth cannot guarantee that a WhatsApp group is
              fully confidential, anonymous (your phone number or profile may be visible depending on
              your WhatsApp settings), or professionally or 24/7 moderated. It does not replace therapy
              or emergency care.
            </p>
          </div>
        </div>

        <div className="h-64 bg-[#EFE4D4] sm:h-80 lg:col-span-5 lg:h-full">
          <img
            src={ASSETS.communityCircle.src}
            alt={ASSETS.communityCircle.alt}
            className="h-full w-full object-cover object-center"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}
