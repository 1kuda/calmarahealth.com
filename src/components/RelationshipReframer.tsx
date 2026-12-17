import { useState } from 'react';
import { ArrowRight, MessageCircleHeart } from 'lucide-react';
import { RELATIONSHIP_REFRAMES } from '../data/topicsInteractive';

export function RelationshipReframer() {
  const [activeId, setActiveId] = useState(RELATIONSHIP_REFRAMES[0].id);
  const current = RELATIONSHIP_REFRAMES.find((r) => r.id === activeId) ?? RELATIONSHIP_REFRAMES[0];

  return (
    <section
      aria-labelledby="reframer-heading"
      className="my-10 rounded-[2rem] border border-[#DCE5EB] bg-[#F1F6F9] p-6 sm:p-8"
    >
      <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3B6980]">
        <MessageCircleHeart className="h-3.5 w-3.5" aria-hidden="true" />
        Interactive Tool · Pause &amp; Phrase It
      </p>
      <h2 id="reframer-heading" className="mt-1.5 text-2xl font-medium text-[#1F2D27] sm:text-3xl">
        Softening hard conversations without shrinking yourself
      </h2>
      <p className="mt-1.5 max-w-2xl text-sm text-[#455963]">
        When emotions run high, it is easy to reach for phrases that spark defensiveness. Pick a
        common moment below to see a calmer, honest alternative.
      </p>

      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Choose a relationship situation">
        {RELATIONSHIP_REFRAMES.map((item) => {
          const active = item.id === current.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(item.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#3B6980] text-white'
                  : 'border border-[#CEDCE4] bg-white text-[#344B57] hover:bg-[#E4EEF3]'
              }`}
            >
              {item.situation}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="mt-6 grid items-stretch gap-4 md:grid-cols-11">
        <div className="rounded-2xl border border-[#EAD4CC] bg-[#FDF6F3] p-5 md:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8F4A3A]">
            When we feel hurt or rushed
          </p>
          <p className="mt-2 font-display text-lg text-[#2C201C]">{current.tensePhrase}</p>
          <p className="mt-3 text-xs leading-relaxed text-[#5E4740]">{current.whyItStings}</p>
        </div>

        <div className="flex items-center justify-center md:col-span-1" aria-hidden="true">
          <span className="flex h-9 w-9 rotate-90 items-center justify-center rounded-full bg-white text-[#3B6980] shadow-sm md:rotate-0">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>

        <div className="rounded-2xl border border-[#C6DDD0] bg-[#F2F7F4] p-5 md:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2E5744]">
            A calmer, grounded option
          </p>
          <p className="mt-2 font-display text-lg text-[#1B2E25]">{current.calmerPhrase}</p>
          <p className="mt-3 text-xs leading-relaxed text-[#3E554A]">{current.whyItHelps}</p>
        </div>
      </div>

      <p className="mt-4 text-xs text-[#546873]">
        Note: Healthy wording only works when the other person respects you and wants to listen.
        If someone is abusive or unsafe, no “perfect phrasing” makes their behavior your fault.
      </p>
    </section>
  );
}
