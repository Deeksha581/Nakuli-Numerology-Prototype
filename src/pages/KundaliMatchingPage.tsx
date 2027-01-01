import { Link } from 'react-router-dom';
import { ArrowLeft, Heart, ShieldCheck, AlertTriangle, MinusCircle } from 'lucide-react';
import { KundaliMatchingCalculator } from '../components/KundaliMatchingCalculator';
import { useLanguage } from '../i18n/LanguageContext';

export function KundaliMatchingPage() {
  const { t } = useLanguage();
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-12 text-white sm:px-6">
      <Link
        to="/calculators"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#E6C76B] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('Back to Vibe Checks')}
      </Link>
      <header className="mb-8 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
          {t('36-Guna Vibe Check • Green Flag Scanner')}
        </p>
        <h1 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
          {t('Kundali Matching: 36-Guna Vibe Check for Marriage')}
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-300">
          {t('Enter two birth details (date, time, place) for a traditional 36-point Ashtakoota breakdown. Green Flags = aligned. Beige Flags = neutral. Red Flags = friction zones. Not a verdict — a vibe check for your rishta.')}
        </p>
      </header>
      <KundaliMatchingCalculator />
      <section className="mt-8 max-w-3xl rounded-2xl border border-slate-700 bg-[#111B2D] p-5">
        <h2 className="text-lg font-bold">{t('What Your 36-Guna Score Means')}</h2>
        <p className="mt-2 text-sm font-semibold text-[#E6C76B]">
          {t('How to read the Green/Beige/Red Flags:')}
        </p>
        <div className="mt-4 space-y-3 text-sm leading-6 text-slate-300">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-green-400" size={18} />
            <span><strong>Green Flag (28–36):</strong> Strong alignment — vibrational harmony on core life themes.</span>
          </div>
          <div className="flex items-center gap-2">
            <MinusCircle className="text-yellow-400" size={18} />
            <span><strong>Beige Flag (18–27):</strong> Mixed — some pillars align, others need conscious work.</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-red-400" size={18} />
            <span><strong>Red Flag ({'&lt;18'}):</strong> Significant friction — not a dealbreaker, but eyes wide open.</span>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-400">
          {t('This calculator uses birth details only (not names) and shows all eight Kootas: Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, Nadi. It is a traditional Ashtakoota breakdown, not a complete chart reading or relationship guarantee.')}
        </p>
      </section>
    </main>
  );
}
