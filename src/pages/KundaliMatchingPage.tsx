import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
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
        {t('Back to calculators')}
      </Link>
      <header className="mb-8 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
          {t('Guna Milan')}
        </p>
        <h1 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
          {t('Kundali Matching Calculator')}
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-300">
          {t('Get a traditional 36-point Ashtakoota score with a breakdown of all eight Kootas.')}
        </p>
      </header>
      <KundaliMatchingCalculator />
    </main>
  );
}
