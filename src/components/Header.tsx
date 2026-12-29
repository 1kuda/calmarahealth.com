import { useEffect, useState } from 'react';
import { Box, ExternalLink, LifeBuoy, Menu, Pause, Play, X } from 'lucide-react';
import type { PageId, RouteState } from '../types';
import { SITE_CONFIG } from '../data/siteConfig';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (route: RouteState) => void;
  reducedMotion: boolean;
  onToggleMotion: () => void;
  background3D: boolean;
  onToggleBackground3D: () => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'learn', label: 'Learn' },
  { id: 'self-care', label: 'Self-Care' },
  { id: 'safe-space', label: 'Safe Space' },
  { id: 'talk-ai', label: 'Talk to the AI' },
  { id: 'find-support', label: 'Find Support' },
  { id: 'about', label: 'About' },
];

export function Header({
  currentPage,
  onNavigate,
  reducedMotion,
  onToggleMotion,
  background3D,
  onToggleBackground3D,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer on route change or Escape key
  useEffect(() => {
    setMobileOpen(false);
  }, [currentPage]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen]);

  return (
    <header className="glass-nav sticky top-0 z-40">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate({ page: 'home' });
          }}
          className="flex shrink-0 items-center gap-2.5 rounded-full py-1 pr-2 text-[#1F2D27] transition-opacity hover:opacity-85"
          aria-label="CalmaraHealth — Go to homepage"
        >
          <BrandMark className="h-9 w-9 shrink-0" />
          <span className="font-display text-lg font-medium tracking-tight sm:text-xl">
            Calmara<span className="text-[#3B6E57]">Health</span>
          </span>
        </a>

        {/* Primary Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate({ page: item.id });
                }}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap rounded-full px-2 py-2 text-[13px] font-medium transition-colors xl:px-3.5 xl:text-sm ${
                  active
                    ? 'bg-[#E4EFE8] text-[#1E3B2E]'
                    : 'text-[#42544C] hover:bg-[#EFEBE2] hover:text-[#1F2D27]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Utility & Primary CTA */}
        <div className="hidden shrink-0 items-center gap-1.5 lg:flex xl:gap-2">
          <button
            type="button"
            onClick={onToggleBackground3D}
            title={background3D ? 'Switch to simple flat 2D background' : 'Turn on 3D sanctuary background'}
            aria-pressed={background3D}
            aria-label={background3D ? '3D background on — click for simple 2D' : 'Simple 2D background — click for 3D'}
            className={`inline-flex h-9 items-center justify-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold transition-colors ${
              background3D
                ? 'border-[#C6DDD0] bg-[#E8F2EC]/85 text-[#224033] hover:bg-[#D7E8DE]'
                : 'border-[#DDD7CA] bg-white/75 text-[#54665D] hover:bg-[#EFEBE2]'
            }`}
          >
            <Box className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{background3D ? '3D' : '2D'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMotion}
            title={reducedMotion ? 'Turn subtle animations on' : 'Pause animations for comfort'}
            aria-pressed={reducedMotion}
            aria-label={reducedMotion ? 'Resume animations' : 'Pause animations'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD7CA] bg-white/75 text-[#495B53] transition-colors hover:bg-[#EFEBE2] hover:text-[#1F2D27]"
          >
            {reducedMotion ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>

          <a
            href="#urgent-help"
            onClick={(e) => {
              e.preventDefault();
              onNavigate({ page: 'urgent-help' });
            }}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
              currentPage === 'urgent-help'
                ? 'border-[#8C3B36] bg-[#8C3B36] text-white'
                : 'border-[#E5C5BF] bg-[#FBF1EF] text-[#843631] hover:bg-[#F5E3DF]'
            }`}
          >
            <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
            Urgent Help
          </a>

          <a
            href={SITE_CONFIG.whatsappCommunityUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Opens the external CalmaraHealth WhatsApp community in a new tab"
            aria-label="Join Our Community (opens external WhatsApp community in a new tab)"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#3B6E57] px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#2E5744] xl:px-4 xl:text-sm"
          >
            Join Our Community
            <ExternalLink className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
          </a>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <a
            href="#urgent-help"
            onClick={(e) => {
              e.preventDefault();
              onNavigate({ page: 'urgent-help' });
            }}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5C5BF] bg-[#FBF1EF] px-3 py-1.5 text-xs font-semibold text-[#843631]"
          >
            <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
            Urgent
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD7CA] bg-white text-[#1F2D27] transition-colors hover:bg-[#EFEBE2]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-[#E6E0D4] bg-[#FAF8F4]/96 px-4 pb-6 pt-3 shadow-lg backdrop-blur-xl lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = currentPage === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate({ page: item.id });
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-2xl px-4 py-3 text-base font-medium transition-colors ${
                    active
                      ? 'bg-[#E4EFE8] text-[#1E3B2E]'
                      : 'text-[#31423B] hover:bg-[#EFEBE2]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E6E0D4] pt-4">
            <a
              href={SITE_CONFIG.whatsappCommunityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3B6E57] px-5 py-3 text-sm font-semibold text-white hover:bg-[#2E5744]"
            >
              Join Our Community
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <p className="text-center text-xs text-[#596B62]">
              Opens our external WhatsApp community in a new tab.
            </p>

            <div className="mt-1 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onToggleBackground3D}
                aria-pressed={background3D}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DDD7CA] bg-white px-3 py-2.5 text-xs font-semibold text-[#2E4239]"
              >
                <Box className="h-3.5 w-3.5 text-[#3B6E57]" aria-hidden="true" />
                {background3D ? '3D scene: On' : 'Simple 2D'}
              </button>
              <button
                type="button"
                onClick={onToggleMotion}
                aria-pressed={reducedMotion}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DDD7CA] bg-white px-3 py-2.5 text-xs font-semibold text-[#2E4239]"
              >
                {reducedMotion ? (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" /> Resume motion
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" /> Pause motion
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
