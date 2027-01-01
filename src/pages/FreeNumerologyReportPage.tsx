import { useState, useEffect, type FormEvent } from 'react';
import { ArrowRight, Download, LockKeyhole, Sparkles, Share2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { YouTubeSubscriptionGate } from '../components/YouTubeSubscriptionGate';
import {
  calculateDateNumbers,
  calculateLoShuCounts,
  getDateParts,
  reduceToSingleDigit,
} from '../../shared/numerology.js';

const GATE_ID = 'core-vibe-report';

const LO_SHU_ORDER = [4, 9, 2, 3, 5, 7, 8, 1, 6];
const THEMES: Record<number, string> = {
  1: 'CEO Energy / Initiative / Main Character / Taking the first step',
  2: 'Pookie Energy / Cooperation / Empathetic Bestie / Listening deeply',
  3: 'Creative Genius / Expression / Life of the Party / Unfiltered',
  4: 'Built Different / Structure / Lowkey Hustler / Plot-Twist Magnet',
  5: 'Chaotic Good / Adaptability / Rizz Master / Travel Era / Freedom',
  6: 'Green Flag / Care / Aesthetic Queen/King / Hopeless Romantic / Balance',
  7: 'Mysterious / Deep Thinker / Reflection / Ghosting Pro / Observation',
  8: 'Sigma Grindset / Organisation / Boss Era / Generational Wealth / Karma Collector',
  9: 'Old Soul / Compassion / Protective / Fiery Energy / Stands on Business',
};

export function FreeNumerologyReportPage() {
  const { t } = useLanguage();
  const [birthDate, setBirthDate] = useState('');
  const [result, setResult] = useState<ReturnType<typeof getDateParts> | null>(null);
  const [error, setError] = useState('');
  const [resultsUnlocked, setResultsUnlocked] = useState(false);

  useEffect(() => {
    const unlocked = localStorage.getItem(`nakuli-unlock-${GATE_ID}`);
    setResultsUnlocked(unlocked === 'true');
  }, []);

  const handleUnlock = () => {
    setResultsUnlocked(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parts = getDateParts(birthDate);
    if (!parts) {
      setError('Enter a valid date of birth to create your report.');
      setResult(null);
      return;
    }
    const today = new Date();
    const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    if (Date.UTC(parts.year, parts.month - 1, parts.day) > todayUtc) {
      setError('The birth date cannot be in the future.');
      setResult(null);
      return;
    }
    setError('');
    setResult(parts);
  };

  const numbers = result ? calculateDateNumbers(birthDate) : null;
  const dateDigits = result
    ? `${result.year}${String(result.month).padStart(2, '0')}${String(result.day).padStart(2, '0')}`.split('').map(Number)
    : [];
  const loShuCounts = result ? calculateLoShuCounts(birthDate) : {};
  const lifePath = numbers?.lifePath ?? null;
  const birthdayNumber = numbers?.birthdayNumber ?? null;
  const mulank = numbers?.mulank ?? null;
  const rootLifePath = lifePath === null ? null : reduceToSingleDigit(lifePath);
  const dateLabel = result ? new Date(Date.UTC(result.year, result.month - 1, result.day)).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#111B2D] px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#E6C76B]"><Sparkles size={15} /> {t('Free Vibe Check')}</span>
        <h1 className="mt-5 font-display text-4xl font-bold text-white sm:text-5xl">{t('Core Vibe Check: Your Main Character Code by Date of Birth')}</h1>
        <p className="mt-4 leading-7 text-slate-300">{t('Enter your birth date to reveal your Core Vibe (Life Path), Birthday Number, Driver (Mulank), and Spiritual Icks/OP Stats (Lo Shu grid). The math and method are shown — no destiny verdicts, just vibe checks.')}</p>
      </header>

      <section className="mx-auto mt-8 max-w-2xl rounded-3xl border border-slate-700 bg-[#111B2D] p-6 sm:p-8 print:hidden">
        <form onSubmit={handleSubmit} className="space-y-4">
          <label htmlFor="birth-date" className="block text-sm font-semibold text-white">{t('Date of birth')}</label>
          <input id="birth-date" type="date" required max={new Date().toISOString().slice(0, 10)} value={birthDate} onChange={(event) => setBirthDate(event.target.value)} className="w-full rounded-xl border border-slate-600 bg-[#080D18] px-4 py-3 text-white focus:border-[#E6C76B] focus:outline-none" />
          <p className="text-xs leading-5 text-slate-400"><LockKeyhole className="mr-1 inline" size={13} />{t("This calculation happens in your browser. Your birth date isn't sent to or stored by the site.")}</p>
          {error && <p role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-sm text-rose-200">{error}</p>}
          <button type="submit" className="w-full rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-3 font-bold text-slate-950 hover:brightness-110">{t('Create my free report')}</button>
        </form>
      </section>

      {result && lifePath !== null && birthdayNumber !== null && mulank !== null && rootLifePath !== null && numbers && !resultsUnlocked && (
        <YouTubeSubscriptionGate
          gateId={GATE_ID}
          contentTitle={t('Core Vibe Check Report')}
          contentDescription={t('Your Core Vibe (Life Path), Birthday Number, Driver (Mulank), and Spiritual Icks/OP Stats (Lo Shu grid) as a printable PDF.')}
          onUnlock={handleUnlock}
          price={20}
          unlockButtonText={t('Unlock Report')}
        />
      )}

      {result && lifePath !== null && birthdayNumber !== null && mulank !== null && rootLifePath !== null && numbers && resultsUnlocked && (
        <section aria-live="polite" className="mx-auto mt-8 max-w-5xl space-y-6">
          <div className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 sm:p-9">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8F6B12]">{t('Your Vibe Report')}</p><h2 className="mt-2 font-display text-3xl font-bold">{t('Your Core Vibe at a Glance')}</h2><p className="mt-1 text-sm text-slate-600">{t('Date used:')} {dateLabel}</p></div>
              <div className="flex items-center gap-2 w-full md:w-auto">
                <YouTubeSubscriptionGate
                  gateId={GATE_ID}
                  contentTitle={t('Core Vibe Check Report')}
                  contentDescription={t('Your Core Vibe (Life Path), Birthday Number, Driver (Mulank), and Spiritual Icks/OP Stats (Lo Shu grid) as a printable PDF.')}
                  onUnlock={handlePrint}
                  price={20}
                  unlockButtonText={t('Download PDF Report')}
                  initiallyUnlocked={true}
                />
                <button type="button" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 print:hidden"><Share2 size={16} /> {t('Share Vibe Card')}</button>
              </div>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <article className="rounded-2xl bg-[#F8F5EC] p-5"><p className="text-sm font-semibold text-slate-600">{t('Core Vibe (Life Path)')}</p><p className="mt-1 font-display text-5xl font-bold text-[#8F6B12]">{lifePath}</p><p className="mt-3 text-sm leading-6 text-slate-700">{t('Your Main Character Archetype:')} {t(THEMES[rootLifePath])}.</p><p className="mt-3 border-t border-amber-900/10 pt-3 text-xs leading-5 text-slate-600">{t('Calculation:')} {dateDigits.join(' + ')} = {numbers.dateTotal} → {lifePath}{numbers.masterNumber ? ` (${t('Master Number preserved')})` : ''}</p></article>
              <article className="rounded-2xl bg-[#F8F5EC] p-5"><p className="text-sm font-semibold text-slate-600">{t('Birthday Number')}</p><p className="mt-1 font-display text-5xl font-bold text-[#8F6B12]">{birthdayNumber}</p><p className="mt-3 text-sm leading-6 text-slate-700">{t('Your day of birth — the raw number, unreduced.')}</p></article>
              <article className="rounded-2xl bg-[#F8F5EC] p-5"><p className="text-sm font-semibold text-slate-600">{t('Driver (Mulank)')}</p><p className="mt-1 font-display text-5xl font-bold text-[#8F6B12]">{mulank}</p><p className="mt-3 text-sm leading-6 text-slate-700">{t('How you drive life — your Built Different energy:')} {t(THEMES[mulank])}.</p></article>
            </div>
            <div className="mt-6 rounded-2xl border border-slate-200 p-5">
              <h3 className="font-semibold">{t('Spiritual Icks / OP Stats (Lo Shu Grid)')}</h3>
              <p className="mt-1 text-sm text-slate-600">{t('Your birth date digits mapped to the 3×3 Lo Shu grid. Missing = Spiritual Icks (growth edges). Repeated = OP Stats (strengths).')}</p>
              <div className="mx-auto mt-4 grid max-w-sm grid-cols-3 gap-2" aria-label="Lo Shu grid showing Spiritual Icks and OP Stats">
                {LO_SHU_ORDER.map((digit) => {
                  const count = loShuCounts[digit] || 0;
                  return <div key={digit} className={`flex min-h-20 flex-col items-center justify-center rounded-xl border ${count ? 'border-[#C59B27]/50 bg-amber-50' : 'border-slate-200 bg-slate-50'} print:min-h-16`}><span className="font-display text-2xl font-bold">{count ? Array(count).fill(digit).join(' ') : '—'}</span><span className="text-[10px] uppercase tracking-wide text-slate-500">{count > 1 ? `${count}× OP Stat` : count === 1 ? `Present` : `${digit} Spiritual Ick`}</span></div>;
                })}
              </div>
              <p className="mx-auto mt-4 max-w-2xl text-center text-xs leading-5 text-slate-500">{t('A Spiritual Ick is just a growth edge — not a flaw. An OP Stat is a strength — not a guarantee.')}</p>
            </div>
            <p className="mt-6 border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500">This report preserves 11, 22, 33 for Core Vibe (Life Path), shows Birthday Number as the day, reduces Driver (Mulank) to one digit. Other traditions differ. Numerology is a traditional belief system, not scientific prediction. Use for learning & personal reflection.</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-700 bg-[#111B2D] p-5 print:hidden"><p className="text-sm text-slate-300">{t('Want to learn how each vibe check works?')}</p><Link to="/numerology-guides" className="inline-flex items-center gap-2 font-semibold text-[#E6C76B]">{t('Read the free vibe guides')} <ArrowRight size={16} /></Link></div>
        </section>
      )}
      {!result && <p className="mx-auto mt-6 max-w-3xl text-center text-sm text-slate-400">{t('No email or account is needed. The report stays on this page and can be printed or saved from your browser.')}</p>}
    </main>
  );
}
