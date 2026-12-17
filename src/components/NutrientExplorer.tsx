import { useState } from 'react';
import { AlertCircle, Check, Lightbulb, Sparkles, Utensils } from 'lucide-react';
import { NUTRIENTS, QUICK_MEAL_PAIRINGS } from '../data/topicsInteractive';

export function NutrientExplorer() {
  const [selectedId, setSelectedId] = useState<string>(NUTRIENTS[0].id);
  const [showBudget, setShowBudget] = useState<boolean>(true);
  const [mealIdx, setMealIdx] = useState<number>(0);

  const selected = NUTRIENTS.find((n) => n.id === selectedId) ?? NUTRIENTS[0];
  const meal = QUICK_MEAL_PAIRINGS[mealIdx];

  const accentBadge = {
    sage: 'bg-[#E3EFE8] text-[#224033]',
    sky: 'bg-[#E1ECF2] text-[#214152]',
    clay: 'bg-[#F2DFD3] text-[#5B311B]',
  }[selected.accent];

  return (
    <section
      aria-labelledby="nutrient-explorer-heading"
      className="my-10 overflow-hidden rounded-[2rem] border border-[#DCE5DC] bg-[#F4F8F5] p-6 sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#3B6E57]">
            <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
            Interactive Vitamin &amp; Food Guide
          </p>
          <h2 id="nutrient-explorer-heading" className="mt-1.5 text-2xl font-medium text-[#1F2D27] sm:text-3xl">
            What to eat to support how you feel
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#495B53]">
            Tap any nutrient below to see how it supports the brain and mood, along with everyday
            global and affordable African staples.
          </p>
        </div>
      </div>

      {/* Nutrient pills */}
      <div
        className="mt-6 flex flex-wrap gap-2"
        role="tablist"
        aria-label="Choose a nutrient to explore"
      >
        {NUTRIENTS.map((item) => {
          const active = item.id === selected.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(item.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                active
                  ? 'bg-[#2E5744] text-white shadow-sm'
                  : 'border border-[#D1DFD6] bg-white text-[#354940] hover:bg-[#E7F1EB]'
              }`}
            >
              {item.name.split(' (')[0]}
            </button>
          );
        })}
      </div>

      {/* Detail panel */}
      <div
        role="tabpanel"
        className="mt-6 rounded-3xl border border-[#DCE5DC] bg-white p-6 sm:p-7"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${accentBadge}`}>
            {selected.group}
          </span>
          <span className="text-xs font-medium text-[#54665D]">{selected.shortRole}</span>
        </div>

        <h3 className="mt-3 text-2xl font-medium text-[#1F2D27]">{selected.name}</h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[#3F5149] sm:text-base">
          {selected.whyItMatters}
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl bg-[#FAF8F4] p-5">
            <h4 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#2F453B]">
              Common food sources
            </h4>
            <ul className="mt-3 space-y-2">
              {selected.everydayFoods.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-[#35473F]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6E57]" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-[#F2F7F4] p-5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#224033]">
                Everyday &amp; budget-friendly picks
              </h4>
              <button
                type="button"
                onClick={() => setShowBudget((b) => !b)}
                className="text-[11px] font-semibold text-[#3B6E57] underline underline-offset-2 sm:hidden"
              >
                {showBudget ? 'Hide' : 'Show'}
              </button>
            </div>
            {showBudget && (
              <ul className="mt-3 space-y-2">
                {selected.africanAndBudgetFriendly.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-[#2C4238]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4C8067]" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#F0DEC9] bg-[#FDF7F2] p-4 text-sm text-[#4D3425]">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#A85E3B]" aria-hidden="true" />
          <p>
            <strong className="font-semibold">Practical tip:</strong> {selected.smartTip}
          </p>
        </div>

        {selected.cautionNote && (
          <div className="mt-3 flex items-start gap-2.5 text-xs text-[#54665D]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6980]" aria-hidden="true" />
            <p>{selected.cautionNote}</p>
          </div>
        )}
      </div>

      {/* Quick mood-friendly pairing idea shuffler */}
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-3xl border border-[#D4E2DA] bg-[#E8F2EC]/75 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#224033]">
            <Sparkles className="h-3.5 w-3.5 text-[#3B6E57]" aria-hidden="true" />
            Low-energy meal idea ({mealIdx + 1}/{QUICK_MEAL_PAIRINGS.length}) · {meal.vibe}
          </p>
          <p className="mt-1 font-display text-lg font-medium text-[#1F2D27]">{meal.title}</p>
          <p className="mt-1 text-sm text-[#35483F]">{meal.items}</p>
          <p className="mt-1 text-xs font-medium text-[#3B6E57]">Gives you: {meal.highlights}</p>
        </div>
        <button
          type="button"
          onClick={() => setMealIdx((i) => (i + 1) % QUICK_MEAL_PAIRINGS.length)}
          className="shrink-0 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#224033] shadow-sm ring-1 ring-[#C6DDD0] transition-colors hover:bg-[#FAF8F4]"
        >
          Show another idea →
        </button>
      </div>
    </section>
  );
}
