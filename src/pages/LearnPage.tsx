import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  ExternalLink,
  HeartHandshake,
  Info,
  MessageCircle,
  Printer,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { RouteState, TopicCategory } from '../types';
import { ALL_TOPICS, TOPIC_CATEGORIES, getTopicBySlug } from '../data/topics';
import { ASSETS } from '../data/assets';
import { NutrientExplorer } from '../components/NutrientExplorer';
import { RelationshipReframer } from '../components/RelationshipReframer';

interface LearnPageProps {
  topicSlug?: string;
  onNavigate: (route: RouteState) => void;
}

export function LearnPage({ topicSlug, onNavigate }: LearnPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | TopicCategory>('All');

  const activeTopic = getTopicBySlug(topicSlug);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_TOPICS.filter((t) => {
      const matchesCat = category === 'All' || t.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.shortTitle.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  // ========== SINGLE TOPIC READING VIEW ==========
  if (activeTopic) {
    const related = activeTopic.relatedSlugs
      .map((s) => getTopicBySlug(s))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
    const heroImage = activeTopic.imageKey ? ASSETS[activeTopic.imageKey] : null;

    return (
      <div className="animate-fade-in mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <article className="glass-article rounded-[2.25rem] p-6 sm:p-10 lg:p-12">
        {/* Top bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'learn' })}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCD6C8] bg-white px-4 py-2 text-xs font-semibold text-[#2E4239] transition-colors hover:bg-[#EFEBE2]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All {ALL_TOPICS.length} topics
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'self-care' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E2DA] bg-[#F2F7F4] px-3.5 py-2 text-xs font-semibold text-[#2A4D3C] hover:bg-[#E3EFE8]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Need a breather?
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCD6C8] bg-white px-3.5 py-2 text-xs font-medium text-[#46574F] hover:bg-[#EFEBE2]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print
            </button>
          </div>
        </div>

        {/* Header */}
        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="rounded-full bg-[#E5F0E9] px-3 py-1 font-semibold text-[#224033]">
              {activeTopic.category}
            </span>
            {activeTopic.featuredBadge && (
              <span className="rounded-full bg-[#F2DFD3] px-3 py-1 font-semibold text-[#5E321B]">
                {activeTopic.featuredBadge}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-[#5A6C63]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {activeTopic.readMinutes} min read
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-medium leading-tight tracking-tight text-[#1C2A24] sm:text-5xl">
            {activeTopic.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#46584F] sm:text-lg">
            {activeTopic.summary}
          </p>
        </header>

        {/* Optional gentle content note */}
        {activeTopic.contentNote && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#E7D8CC] bg-[#FBF4EE] p-4 text-xs leading-relaxed text-[#4F3627] sm:text-sm">
            <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-[#A85E3B]" aria-hidden="true" />
            <p>{activeTopic.contentNote}</p>
          </div>
        )}

        {/* Non-diagnostic honesty notice */}
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#D8E5DD] bg-[#F3F8F5] p-4 text-xs leading-relaxed text-[#385044]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6E57]" aria-hidden="true" />
          <p>
            <strong className="font-semibold text-[#1F2D27]">Everyone’s experience is unique.</strong>{' '}
            This guide is for plain-language learning only. Only a qualified healthcare or mental
            health professional can assess or diagnose a condition.
          </p>
        </div>

        {/* Optional illustration */}
        {heroImage && (
          <figure className="mt-8 overflow-hidden rounded-[2rem] border border-[#E2DDD0] bg-[#EFE8DB]">
            <img
              src={heroImage.src}
              alt={heroImage.alt}
              className="max-h-[420px] w-full object-cover"
            />
          </figure>
        )}

        {/* Plain-language introduction */}
        <section className="mt-9 space-y-5 text-base leading-[1.78] text-[#2F3F38]">
          {activeTopic.intro.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </section>

        {/* Optional interactive widget (Food & Mood / Relationships) */}
        {activeTopic.interactiveWidget === 'nutrients' && <NutrientExplorer />}
        {activeTopic.interactiveWidget === 'relationships' && <RelationshipReframer />}

        {/* Common signs */}
        <section className="mt-10 rounded-3xl border border-[#E5DFD2] bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-medium text-[#1F2D27]">
            Signs some people notice
          </h2>
          <p className="mt-1.5 text-sm text-[#54665D]">
            You do not have to experience all of these — and having one or two does not automatically
            mean you have a specific condition.
          </p>
          <ul className="mt-5 space-y-3">
            {activeTopic.commonSigns.map((sign) => (
              <li key={sign} className="flex items-start gap-3 text-sm leading-relaxed text-[#34463E] sm:text-base">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#4C8067]" aria-hidden="true" />
                <span>{sign}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Gentle next steps */}
        <section className="mt-8 rounded-3xl border border-[#DCE6DF] bg-[#F2F7F4] p-6 sm:p-8">
          <h2 className="text-2xl font-medium text-[#1F2D27]">
            Gentle steps that can help
          </h2>
          <p className="mt-1.5 text-sm text-[#4B5F55]">
            Take what fits your energy and skip the rest — small, steady choices count.
          </p>
          <ul className="mt-5 space-y-3">
            {activeTopic.helpfulSteps.map((step) => (
              <li key={step} className="flex items-start gap-3 text-sm leading-relaxed text-[#2D4037] sm:text-base">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#3B6980]" aria-hidden="true" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Seeking support */}
        <section className="mt-8 rounded-3xl border border-[#DCE5EB] bg-[#F1F6F9] p-6 sm:p-8">
          <h2 className="text-2xl font-medium text-[#1F2D27]">
            Ways to seek support
          </h2>
          <ul className="mt-4 space-y-3">
            {activeTopic.seekingSupport.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-[#30444F] sm:text-base">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#A85E3B]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Reach out sooner */}
        {activeTopic.reachOutSooner && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#E8C9C4] bg-[#FBF1EF] p-5 text-sm leading-relaxed text-[#5C2D2A]">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#8C3B36]" aria-hidden="true" />
            <div>
              <p>{activeTopic.reachOutSooner}</p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'urgent-help' })}
                className="mt-2 font-semibold text-[#8C3B36] underline underline-offset-4"
              >
                Open Urgent Help resources →
              </button>
            </div>
          </div>
        )}

        {/* Sources */}
        <section className="mt-10 border-t border-[#E4DEC9] pt-8">
          <h2 className="text-xl font-medium text-[#1F2D27]">Reliable sources &amp; further reading</h2>
          <p className="mt-1 text-xs text-[#5A6C63]">
            External links open in a new tab. CalmaraHealth is not responsible for external site content.
          </p>
          <ul className="mt-4 space-y-2.5">
            {activeTopic.sources.map((src) => (
              <li
                key={src.label}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5DFD2] bg-white px-4 py-3 text-sm"
              >
                <div>
                  {src.url && !src.isPlaceholder ? (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-[#2E5744] hover:underline underline-offset-4"
                    >
                      {src.label}
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="font-medium italic text-[#5B6D64]">{src.label}</span>
                  )}
                  <p className="text-xs text-[#63756C]">
                    {src.organization}
                    {src.note ? ` · ${src.note}` : ''}
                  </p>
                </div>
                {src.isPlaceholder && (
                  <span className="rounded-full bg-[#F2EDE2] px-2.5 py-0.5 text-[11px] font-medium text-[#5C6D64]">
                    Admin placeholder
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Next step CTA */}
        <div className="no-print mt-10 flex flex-col justify-between gap-4 rounded-3xl border border-[#D4E2DA] bg-[#E8F2EC] p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-xl font-medium text-[#1F2D27]">
              Want to talk through what you just read?
            </p>
            <p className="mt-1 text-sm text-[#3F544A]">
              Explore our friendly AI info guide or see honest ways to talk with a real person.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'talk-ai' })}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3B6E57] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2E5744] sm:text-sm"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Talk to the AI
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'find-support' })}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#1F3A2E] ring-1 ring-[#C6DDD0] hover:bg-[#FAF8F4] sm:text-sm"
            >
              Find Support
            </button>
          </div>
        </div>

        {/* Related topics */}
        {related.length > 0 && (
          <section className="no-print mt-12">
            <h2 className="text-xl font-medium text-[#1F2D27]">Related topics</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map((rt) => (
                <button
                  key={rt.slug}
                  type="button"
                  onClick={() => onNavigate({ page: 'learn', topicSlug: rt.slug })}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-[#E5DFD2] bg-white p-4 text-left transition-colors hover:border-[#BBD4C6] hover:bg-[#F2F7F4]"
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C7A63]">
                      {rt.category}
                    </p>
                    <p className="mt-0.5 font-display text-base font-medium text-[#1F2D27]">
                      {rt.title}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#3B6E57] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}
      </article>
      </div>
    );
  }

  // ========== LEARNING HUB DIRECTORY VIEW ==========
  const featured = ALL_TOPICS.filter((t) => t.featured);

  return (
    <div className="animate-fade-in">
      {/* Header band */}
      <section className="glass-header-band">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pb-14 sm:pt-16 lg:px-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3B6E57]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Mental Health Learning Hub · {ALL_TOPICS.length} Guides
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-medium tracking-tight text-[#1C2A24] sm:text-5xl">
            Clear, compassionate guides — zero jargon, zero judgment.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#46584F]">
            Explore plain-language introductions, common signs, gentle ways to cope, and links to
            reputable health sources. No two people experience mental health the exact same way, and
            only qualified professionals can assess or diagnose conditions.
          </p>

          {/* Search bar */}
          <div className="mt-7 max-w-xl">
            <label htmlFor="topic-search" className="sr-only">
              Search mental health topics
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64776E]"
                aria-hidden="true"
              />
              <input
                id="topic-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search topics (e.g., diet, vitamins, anxiety, heartbreak, sleep)…"
                className="w-full rounded-full border border-[#D4CFC2] bg-white py-3.5 pl-11 pr-10 text-sm text-[#1F2D27] shadow-sm placeholder:text-[#788A81] focus:border-[#3B6E57]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#5A6C63] hover:bg-[#EFEBE2]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category filter pills */}
          <div
            className="mt-5 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter topics by category"
          >
            {TOPIC_CATEGORIES.map((cat) => {
              const active = cat === category;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={active}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'bg-[#2E5744] text-white'
                      : 'border border-[#D8D3C6] bg-white text-[#3F5149] hover:bg-[#EAE5DA]'
                  }`}
                >
                  {cat === 'All' ? `All (${ALL_TOPICS.length})` : cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Featured guides (shown when no search active and All selected) */}
        {!query.trim() && category === 'All' && (
          <section className="mb-14" aria-labelledby="featured-guides-heading">
            <h2 id="featured-guides-heading" className="hero-text-halo inline-block text-2xl font-medium text-[#1F2D27]">
              Featured interactive guides
            </h2>
            <div className="mt-5 grid gap-6 lg:grid-cols-2">
              {featured.map((topic) => {
                const img = topic.imageKey ? ASSETS[topic.imageKey] : null;
                return (
                  <button
                    key={topic.slug}
                    type="button"
                    onClick={() => onNavigate({ page: 'learn', topicSlug: topic.slug })}
                    className="glass-card depth-lift group grid overflow-hidden rounded-[1.75rem] text-left sm:grid-cols-12"
                  >
                    {img && (
                      <div className="aspect-[16/10] bg-[#EDE5D7] sm:col-span-5 sm:aspect-auto">
                        <img
                          src={img.src}
                          alt={img.alt}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}
                    <div className="flex flex-col justify-center p-6 sm:col-span-7">
                      <span className="self-start rounded-full bg-[#E5F0E9] px-3 py-1 text-[11px] font-semibold text-[#224033]">
                        {topic.featuredBadge}
                      </span>
                      <h3 className="mt-2.5 text-xl font-medium text-[#1F2D27] group-hover:text-[#2E5744] sm:text-2xl">
                        {topic.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#4C5F56] sm:text-sm">
                        {topic.summary}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#3B6E57]">
                        Open guide ({topic.readMinutes} min)
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Topic Grid */}
        <section aria-live="polite">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="hero-text-halo inline-block text-2xl font-medium text-[#1F2D27]">
              {category === 'All' && !query.trim()
                ? 'All mental health topics'
                : `Showing ${filteredTopics.length} ${filteredTopics.length === 1 ? 'guide' : 'guides'}`}
            </h2>
          </div>

          {filteredTopics.length === 0 ? (
            <div className="rounded-3xl border border-[#E4DEC9] bg-white p-10 text-center">
              <p className="font-display text-2xl font-medium text-[#1F2D27]">
                No guides matched “{query}”
              </p>
              <p className="mt-2 text-sm text-[#4F6158]">
                Try a broader word like “sleep,” “stress,” “food,” or “friend,” or ask our AI
                support tool to point you in a helpful direction.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                  }}
                  className="rounded-full bg-[#3B6E57] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2E5744]"
                >
                  Show all {ALL_TOPICS.length} guides
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'talk-ai' })}
                  className="rounded-full border border-[#D4CFC2] bg-white px-5 py-2.5 text-sm font-semibold text-[#2C3F36] hover:bg-[#EFEBE2]"
                >
                  Talk to the AI
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTopics.map((topic) => (
                <button
                  key={topic.slug}
                  type="button"
                  onClick={() => onNavigate({ page: 'learn', topicSlug: topic.slug })}
                  className="glass-card depth-lift group flex flex-col items-start rounded-2xl p-6 text-left hover:border-[#B2CFC0]"
                >
                  <div className="flex w-full items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold uppercase tracking-wider text-[#46745D]">
                      {topic.category}
                    </span>
                    <span className="text-[#6B7C73]">{topic.readMinutes} min</span>
                  </div>
                  <h3 className="mt-2 text-lg font-medium leading-snug text-[#1F2D27] group-hover:text-[#234535]">
                    {topic.title}
                  </h3>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-[#506259] sm:text-sm">
                    {topic.summary}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#3B6E57]">
                    Read guide
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Bottom disclaimer */}
        <div className="glass-card mt-14 rounded-2xl p-5 text-xs leading-relaxed text-[#42544C]">
          <strong className="font-semibold text-[#1F2D27]">Editorial integrity note:</strong>{' '}
          CalmaraHealth never promises cures, uses sensational or graphic imagery, or invents
          research statistics. Each guide links to recognized public-health organizations (such as
          WHO, NIMH, NHS, Mind UK, BDA, and Harvard Health) plus clearly marked placeholders for
          locally verified sources.
        </div>
      </div>
    </div>
  );
}
