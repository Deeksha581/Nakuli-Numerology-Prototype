import { ArrowRight, Calculator, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';

export function NumerologyPricingSection() {
  const { t } = useLanguage();
  return (
    <section className="bg-[#080D18] px-4 pt-16 pb-10 text-white sm:pt-20 sm:pb-12">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#111B2D] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#E6C76B]">
            <Sparkles size={15} />
            {t('Clear numerology pricing')}
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold md:text-5xl">
            {t('Free Calculations. Optional Personal Guidance.')}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            {t('Use the free tools for calculations and a basic explanation. A paid consultation is a separate, personalized service—not a charge to view the same calculator result.')}
          </p>
        </div>

        <div className="mt-10 grid gap-2 md:grid-cols-2">
          <article className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-6">
            <Calculator className="text-emerald-300" size={24} />
            <h3 className="mt-4 text-xl font-bold text-emerald-100">{t('Free self-service tools')}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">{t('Instant calculations and a free birth-date report. No account or payment required.')}</p>
            <Link to="/calculators" className="mt-5 inline-flex items-center gap-2 font-semibold text-emerald-200">{t('Explore free calculators')} <ArrowRight size={16} /></Link>
          </article>
          <article className="rounded-2xl border border-[#C59B27]/30 bg-[#111B2D] p-6">
            <Sparkles className="text-[#E6C76B]" size={24} />
            <h3 className="mt-4 text-xl font-bold text-[#F3E5AB]">{t('Personalized consultations')}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">{t('Review the consultation scope and listed fees on the services page. Confirm deliverables and price before booking.')}</p>
            <Link to="/services" className="mt-5 inline-flex items-center gap-2 font-semibold text-[#E6C76B]">{t('See services and fees')} <ArrowRight size={16} /></Link>
          </article>
        </div>

        <p className="mx-auto mt-7 max-w-3xl text-center text-xs leading-5 text-slate-500">
          {t('Numerology is a traditional belief system offered for learning and personal reflection, not a guaranteed prediction or a substitute for professional advice.')}
        </p>
      </div>
    </section>
  );
}
