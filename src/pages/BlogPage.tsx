import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Search, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import type { LifePathItem } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

export function BlogPage() {
  const { t } = useLanguage();
  const [lifePaths, setLifePaths] = useState<LifePathItem[]>([]);
  const [query, setQuery] = useState('');
  const [selectedNumber, setSelectedNumber] = useState<number | 'ALL'>('ALL');

  useEffect(() => {
    api
      .getLifePaths()
      .then((d) => setLifePaths(d.lifePaths))
      .catch(() => {});
  }, []);

  const filtered = lifePaths.filter((lp) => {
    const matchesNumber = selectedNumber === 'ALL' || lp.number === selectedNumber;
    const q = query.trim().toLowerCase();
    const matchesText =
      !q ||
      lp.archetype.toLowerCase().includes(q) ||
      lp.characteristics.toLowerCase().includes(q) ||
      String(lp.number) === q;
    return matchesNumber && matchesText;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
            <BookOpen className="h-4 w-4" />
            <span>{t('Numerology Learning Library')}</span>
          </div>
          <h1 className="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
            {t('Life Path Numbers 1–9: Traditional Themes')}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            {t('Browse the number summaries and traditional interpretations currently available for Life Path numbers 1 through 9. Use the filters to find a number or search by a listed theme; interpretations can vary between numerology systems.')}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search trait or number..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900/90 py-2.5 pl-10 pr-4 text-sm text-white focus:border-[#C59B27] focus:outline-none"
          />
        </div>
      </div>

      <article className="mt-8 rounded-3xl border border-[#C59B27]/30 bg-[#111B2D] p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
          <Sparkles className="h-4 w-4" />
          Repeating-number quick read
        </div>
        <h2 className="mt-3 font-display text-2xl font-bold text-white">
          1111 Meaning: A Quick Angel Number Check
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300">
          If you searched for 1111 meaning or what does 11:11 angel number mean, this calculator treats four repeating 1s as a
          symbolic prompt and shows the traditional theme associated with digit 1. It is a
          reflection—not a prediction or a promise about what happens next.
        </p>
        <Link
          to="/calculators?type=angel#working-calculator"
          className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#E6C76B] hover:text-white"
        >
          Try the Angel Number &amp; 1111 Meaning check <ArrowRight className="h-4 w-4" />
        </Link>
      </article>

      <section className="mt-8" aria-labelledby="repeating-number-meanings">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E6C76B]">
          Repeating number meanings
        </p>
        <h2 id="repeating-number-meanings" className="mt-2 font-display text-2xl font-bold text-white">
          1111, 222, 444 and 777 Angel Number Meaning
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-300">
          Search for “what does 1111 mean,” “222 meaning angel numbers,” “444 angel number
          meaning” or “4444 angel number meaning”? The repeated-number calculator shows a
          traditional theme for a repeated digit. These meanings are spiritual beliefs for
          reflection, not predictions or guarantees.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['1111 meaning', 'What does 1111 mean? Check the traditional theme for repeated 1s.'],
            ['222 angel number meaning', 'Explore a traditional reflection for repeated 2s.'],
            ['444 angel number meaning', 'Explore a traditional reflection for repeated 4s.'],
            ['777 angel number meaning', 'Explore a traditional reflection for repeated 7s.'],
          ].map(([title, detail]) => (
            <Link
              key={title}
              to="/calculators?type=angel#working-calculator"
              className="rounded-2xl border border-slate-700 bg-[#111B2D] p-4 transition hover:border-[#E6C76B]/60"
            >
              <h3 className="font-semibold text-white">{title}</h3>
              <p className="mt-2 text-xs leading-5 text-slate-400">{detail}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Number Selector Pills */}
      <div className="mt-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedNumber('ALL')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
            selectedNumber === 'ALL'
              ? 'border border-[#C59B27] bg-[#C59B27] text-slate-950'
              : 'glass-panel text-slate-300 hover:border-[#C59B27]'
          }`}
        >
          All (1–9)
        </button>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => setSelectedNumber(num)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              selectedNumber === num
                ? 'border border-[#C59B27] bg-[#C59B27] text-slate-950'
                : 'glass-panel text-slate-300 hover:border-[#C59B27]'
            }`}
          >
            Number {num}
          </button>
        ))}
      </div>

      {/* Summary Reference Table */}
      <div className="glass-panel mt-8 overflow-x-auto rounded-3xl border border-slate-800 shadow-xl">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#C59B27]/30 bg-[#090D16] text-xs uppercase tracking-wider text-[#E6C76B]">
            <tr>
              <th className="px-5 py-3.5">Number</th>
              <th className="px-5 py-3.5">Core Significance &amp; Archetype</th>
              <th className="px-5 py-3.5">Key Characteristics</th>
              <th className="px-5 py-3.5">Element &amp; Planetary Ruler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {lifePaths.map((lp) => (
              <tr key={lp.number} className="hover:bg-slate-900/50 transition">
                <td className="px-5 py-3.5 font-bold text-[#E6C76B]">Number {lp.number}</td>
                <td className="px-5 py-3.5 font-semibold text-white">                {t(lp.archetype)}</td>
                <td className="px-5 py-3.5 text-slate-300">                {t(lp.characteristics)}</td>
                <td className="px-5 py-3.5 text-xs font-medium text-slate-400">{lp.element}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detailed Articles with Thematic Archetype Images */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((lp) => (
          <article
            key={lp.number}
            id={`number-${lp.number}`}
            className="glass-panel group overflow-hidden rounded-3xl border border-slate-800 shadow-lg transition hover:border-[#C59B27] hover:scale-[1.01]"
          >
            {/* Thematic Archetype Graphic */}
            <div className="aspect-[400/260] overflow-hidden bg-slate-950">
              <img
                src={`/media/lifepath-${lp.number}.svg`}
                alt={`Life Path ${lp.number} Archetype Artwork`}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C59B27] font-display text-xl font-bold text-slate-950">
                  {lp.number}
                </span>
                <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-semibold text-[#E6C76B]">
                  {lp.element}
                </span>
              </div>

              <h2 className="font-display mt-4 text-2xl font-bold text-white group-hover:text-[#F3E5AB]">
                Number {lp.number} in Numerology: {lp.archetype}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{lp.characteristics}</p>

              <div className="mt-4 space-y-2 border-t border-slate-800 pt-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                  Key Strengths
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {lp.strengths.map((s) => (
                    <li key={s} className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C59B27]" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/80 p-3 text-xs text-slate-300">
                <div>
                  <strong className="text-white">Growth Focus:</strong> {lp.growthFocus}
                </div>
                <div className="mt-1.5 text-slate-400">
                  <strong className="text-slate-300">Lucky Days:</strong> {lp.luckyDays} • <strong className="text-slate-300">Colors:</strong>{' '}
                  {lp.luckyColors}
                </div>
              </div>

              <div className="mt-5 border-t border-slate-800 pt-4">
                <Link
                  to={`/enquiry?service=${lp.recommendedServiceId}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E6C76B] hover:text-white transition"
                >
                  <span>Book Consultation for Number {lp.number}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
