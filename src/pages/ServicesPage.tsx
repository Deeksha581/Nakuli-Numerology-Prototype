import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, Filter, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import type { ServiceItem } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

const FILTERS = ['ALL', 'B2C', 'B2B', 'COMPASSION'] as const;

export function ServicesPage() {
  const { t } = useLanguage();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getServices()
      .then((d) => setServices(d.services))
      .finally(() => setLoading(false));
  }, []);

  const visible = services.filter((s) => {
    if (filter === 'ALL') return true;
    return s.category.toUpperCase().includes(filter);
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
            {t('Consultation Options')}
          </span>
          <h1 className="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
            {t('Numerology & Consultancy Services')}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            {t('Review personal, relationship, career, education and business numerology options. Each listing shows its scope, duration and price where available. Fees apply only to the listed consultations or deliverables; the site’s basic calculators and birth-date report remain free.')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="mr-1 h-4 w-4 text-slate-400" />
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                filter === item
                  ? 'border border-[#C59B27] bg-[#C59B27] text-slate-950 font-bold'
                  : 'glass-panel text-slate-300 hover:border-[#C59B27]'
              }`}
            >
              {item === 'ALL'
                ? t('All Services (12)')
                : item === 'COMPASSION'
                  ? t('Free / Compassion')
                  : item}
            </button>
          ))}
        </div>
      </div>

      {/* Business and Corporate Consultation Highlight */}
      <div className="glass-panel mt-8 rounded-3xl border border-[#C59B27]/40 p-6 text-white sm:flex sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E6C76B]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t('Business & Corporate Numerology')}</span>
          </div>
          <p className="mt-1.5 text-sm text-slate-300">
            {t('Have a business or corporate numerology question? Review the available service listings and contact us to discuss which consultation may be relevant.')}
          </p>
        </div>
        <Link
          to="/enquiry?service=corporate-consultation"
          className="mt-4 inline-block shrink-0 rounded-xl bg-[#C59B27] px-4 py-2.5 text-xs font-bold text-slate-950 sm:ml-6 sm:mt-0 hover:bg-[#E6C76B] transition"
        >
          {t('Ask About Business Services')}
        </Link>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-700 bg-[#111B2D] p-5">
        <h2 className="font-display text-xl font-bold text-white">
          Want a quick check before booking?
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Try the free numerology name calculator, online Kundali matching or Match Maker first.
          Each shows what it calculates; a consultation is a separate service.
        </p>
        <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-[#E6C76B]">
          <Link to="/calculators/name-number-numerology" className="underline underline-offset-4">Name Number Calculator</Link>
          <Link to="/kundali-matching" className="underline underline-offset-4">Kundali Matching</Link>
          <Link to="/calculators/match-maker" className="underline underline-offset-4">Match Maker</Link>
        </div>
      </section>

      {loading ? (
        <div className="py-20 text-center text-sm text-slate-400">{t('Loading services...')}</div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((service) => {
            const isMarriageService = /marriage|compatibility/i.test(service.title);
            return (
              <div
                key={service.id}
                className="glass-panel flex flex-col justify-between rounded-3xl p-6 transition hover:border-[#C59B27] hover:scale-[1.01]"
              >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#0F172A] border border-[#C59B27]/40 px-3 py-1 text-[11px] font-bold text-[#E6C76B]">
                    {t(service.category)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-[#C59B27]" />
                    {service.durationMinutes} min
                  </span>
                </div>

                <div className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-[#E6C76B]">
                  {t(service.vertical)}
                </div>
                <h2 className="font-display mt-1 text-2xl font-bold text-white">
  {isMarriageService
    ? t('Marriage Compatibility & Complete Match Analysis')
    : t(service.title)}
</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {t(service.description)}
                </p>

                <ul className="mt-4 space-y-2 border-t border-slate-800 pt-4">
                  {service.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2 text-xs text-slate-300">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E6C76B]" />
                      <span>{t(d)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-slate-800 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                  {service.priceInr === 0 ? (
                    <div className="text-sm font-bold text-emerald-400">
                      {t('No Fee (Subject to Availability)')}
                    </div>
                  ) : (
                    <div>
                      <span className="text-lg font-bold text-[#E6C76B]">
                        ₹{service.priceInr.toLocaleString('en-IN')}
                      </span>
                      <span className="ml-1.5 text-xs text-slate-400">
                        (${service.priceUsd} USD)
                      </span>
                    </div>
                  )}
                  </div>
                  {!isMarriageService && (
                    <Link
                      to={`/enquiry?service=${service.id}`}
                      className="rounded-xl bg-[#C59B27] px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-[#E6C76B]"
                    >
                      {t('Select & Book')}
                    </Link>
                  )}
                </div>
                {isMarriageService && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Link
                      to="/marriage-compatibility"
                      className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#C59B27] px-2 py-2 text-center text-xs font-bold text-[#E6C76B] transition hover:bg-[#C59B27]/10"
                    >
                      {t('View Packages')}
                    </Link>
                    <Link
                      to={`/enquiry?service=${service.id}`}
                      className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#C59B27] px-2 py-2 text-center text-xs font-bold text-slate-950 transition hover:bg-[#E6C76B]"
                    >
                      {t('Select & Book')}
                    </Link>
                  </div>
                )}
              </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
