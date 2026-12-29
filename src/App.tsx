import { useCallback, useEffect, useRef, useState } from 'react';
import type { HeroOrbitState, PageId, RouteState } from './types';
import { getTopicBySlug } from './data/topics';
import { Sanctuary3DBackground } from './components/Sanctuary3DBackground';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { SelfCarePage } from './pages/SelfCarePage';
import { SafeSpacePage } from './pages/SafeSpacePage';
import { ChatbotPage } from './pages/ChatbotPage';
import { FindSupportPage } from './pages/FindSupportPage';
import { UrgentHelpPage } from './pages/UrgentHelpPage';
import { AboutPage } from './pages/AboutPage';
import { LegalPage } from './pages/LegalPage';

const VALID_PAGES: PageId[] = [
  'home',
  'learn',
  'self-care',
  'safe-space',
  'talk-ai',
  'find-support',
  'urgent-help',
  'about',
  'privacy',
  'terms',
  'accessibility',
];

function parseHash(hash: string): RouteState {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { page: 'home' };
  const [rawPage, rawSlug] = cleaned.split('/');
  if (VALID_PAGES.includes(rawPage as PageId)) {
    const page = rawPage as PageId;
    if (page === 'learn' && rawSlug) {
      const decoded = decodeURIComponent(rawSlug);
      if (getTopicBySlug(decoded)) {
        return { page: 'learn', topicSlug: decoded };
      }
      return { page: 'learn' };
    }
    return { page };
  }
  return { page: 'home' };
}

function toHash(route: RouteState): string {
  if (route.page === 'learn' && route.topicSlug) {
    return `#learn/${encodeURIComponent(route.topicSlug)}`;
  }
  return `#${route.page}`;
}

const PAGE_TITLES: Record<PageId, string> = {
  home: 'CalmaraHealth — You don’t have to go through it alone',
  learn: 'Learning Hub — CalmaraHealth',
  'self-care': 'Self-Care & Unwind — CalmaraHealth',
  'safe-space': 'Safe Space — Anonymous Vent Box — CalmaraHealth',
  'talk-ai': 'Talk to the AI Guide — CalmaraHealth',
  'find-support': 'Find Support & Specialists — CalmaraHealth',
  'urgent-help': 'Urgent Help & Crisis Directories — CalmaraHealth',
  about: 'About CalmaraHealth',
  privacy: 'Privacy Policy — CalmaraHealth',
  terms: 'Terms & Educational Disclaimer — CalmaraHealth',
  accessibility: 'Accessibility Statement — CalmaraHealth',
};

const MOTION_KEY = 'calmarahealth_reduced_motion';
const TEXT_KEY = 'calmarahealth_large_text';
const BG_3D_KEY = 'calmarahealth_bg_3d';

export function App() {
  const [route, setRoute] = useState<RouteState>(() => parseHash(window.location.hash));
  const manualMotionOverrideRef = useRef<boolean>(false);
  const heroOrbitRef = useRef<HeroOrbitState>({ yaw: 0, pitch: 0, dragging: false });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(MOTION_KEY);
      if (saved === 'true' || saved === 'false') {
        manualMotionOverrideRef.current = true;
        return saved === 'true';
      }
    } catch {
      // Ignore storage errors
    }
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  const [background3D, setBackground3D] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(BG_3D_KEY);
      if (saved === 'false') return false;
    } catch {
      // Ignore
    }
    return true;
  });

  const [largeText, setLargeText] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(TEXT_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Reactively listen to OS prefers-reduced-motion when user hasn't manually overridden
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => {
      if (!manualMotionOverrideRef.current) {
        setReducedMotion(e.matches);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Sync accessibility & 2D-fallback classes to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    document.documentElement.classList.toggle('simple-2d', !background3D);
    try {
      window.localStorage.setItem(BG_3D_KEY, String(background3D));
    } catch {
      // Ignore
    }
  }, [background3D]);

  useEffect(() => {
    document.documentElement.classList.toggle('text-scale-lg', largeText);
    try {
      window.localStorage.setItem(TEXT_KEY, String(largeText));
    } catch {
      // Ignore
    }
  }, [largeText]);

  // Listen for browser back/forward navigation
  useEffect(() => {
    const onRouteChange = () => {
      const next = parseHash(window.location.hash);
      setRoute(next);
      if (next.page !== 'home') {
        heroOrbitRef.current = { yaw: 0, pitch: 0, dragging: false };
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onRouteChange);
    window.addEventListener('popstate', onRouteChange);
    return () => {
      window.removeEventListener('hashchange', onRouteChange);
      window.removeEventListener('popstate', onRouteChange);
    };
  }, []);

  // Update browser document title
  useEffect(() => {
    if (route.page === 'learn' && route.topicSlug) {
      const topic = getTopicBySlug(route.topicSlug);
      if (topic) {
        document.title = `${topic.title} — CalmaraHealth`;
        return;
      }
    }
    document.title = PAGE_TITLES[route.page];
  }, [route]);

  const navigate = useCallback(
    (next: RouteState) => {
      const targetHash = toHash(next);
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      if (next.page !== 'home') {
        heroOrbitRef.current = { yaw: 0, pitch: 0, dragging: false };
      }
      setRoute(next);
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [reducedMotion]
  );

  const toggleMotion = useCallback(() => {
    manualMotionOverrideRef.current = true;
    setReducedMotion((m) => {
      const next = !m;
      try {
        window.localStorage.setItem(MOTION_KEY, String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const toggleBackground3D = useCallback(() => setBackground3D((b) => !b), []);
  const toggleLargeText = useCallback(() => setLargeText((t) => !t), []);

  return (
    <>
      {/* Single persistent full-viewport 3D sanctuary renderer */}
      <Sanctuary3DBackground
        currentPage={route.page}
        reducedMotion={reducedMotion}
        enabled={background3D}
        heroOrbitRef={heroOrbitRef}
      />

      <div
        className="relative flex min-h-screen flex-col overflow-x-clip text-[#1F2D27]"
        style={{ zIndex: 'var(--z-content)' as unknown as number }}
      >
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <Header
          currentPage={route.page}
          onNavigate={navigate}
          reducedMotion={reducedMotion}
          onToggleMotion={toggleMotion}
          background3D={background3D}
          onToggleBackground3D={toggleBackground3D}
        />

        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          {route.page === 'home' && (
            <HomePage
              onNavigate={navigate}
              reducedMotion={reducedMotion}
              onToggleMotion={toggleMotion}
              background3D={background3D}
              onToggleBackground3D={toggleBackground3D}
              heroOrbitRef={heroOrbitRef}
            />
          )}
          {route.page === 'learn' && (
            <LearnPage topicSlug={route.topicSlug} onNavigate={navigate} />
          )}
          {route.page === 'self-care' && (
            <SelfCarePage reducedMotion={reducedMotion} onNavigate={navigate} />
          )}
          {route.page === 'safe-space' && <SafeSpacePage onNavigate={navigate} />}
          {route.page === 'talk-ai' && (
            <ChatbotPage onNavigate={navigate} reducedMotion={reducedMotion} />
          )}
          {route.page === 'find-support' && <FindSupportPage onNavigate={navigate} />}
          {route.page === 'urgent-help' && <UrgentHelpPage onNavigate={navigate} />}
          {route.page === 'about' && <AboutPage onNavigate={navigate} />}
          {(route.page === 'privacy' ||
            route.page === 'terms' ||
            route.page === 'accessibility') && (
            <LegalPage
              section={route.page}
              onNavigate={navigate}
              reducedMotion={reducedMotion}
              onToggleMotion={toggleMotion}
              background3D={background3D}
              onToggleBackground3D={toggleBackground3D}
              largeText={largeText}
              onToggleLargeText={toggleLargeText}
            />
          )}
        </main>

        <Footer onNavigate={navigate} />
      </div>
    </>
  );
}

export default App;
