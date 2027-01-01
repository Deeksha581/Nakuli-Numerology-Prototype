import { useState, useEffect, type FormEvent } from 'react';
import { AlertCircle, Calculator, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import type { KundaliBirthInput, KundaliMatchResult } from '../api/client';
import { YouTubeSubscriptionGate } from './YouTubeSubscriptionGate';
import { useLanguage } from '../i18n/LanguageContext';

const inputClass =
  'mt-1.5 w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-[#E6C76B] focus:outline-none';

function BirthDetails({
  role,
  value,
  onChange,
}: {
  role: 'Groom' | 'Bride';
  value: KundaliBirthInput;
  onChange: (next: KundaliBirthInput) => void;
}) {
  return (
    <fieldset className="rounded-2xl border border-slate-700 bg-slate-950/60 p-4 sm:p-5">
      <legend className="px-2 text-base font-bold text-[#F3E5AB]">
        {role} birth details
      </legend>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm text-slate-200">
          Date of birth
          <input
            type="date"
            required
            min="1900-01-01"
            max={new Date().toISOString().slice(0, 10)}
            value={value.date}
            onChange={(event) => onChange({ ...value, date: event.target.value })}
            className={inputClass}
          />
        </label>
        <label className="text-sm text-slate-200">
          Birth time
          <input
            type="time"
            required
            value={value.time}
            onChange={(event) => onChange({ ...value, time: event.target.value })}
            className={inputClass}
          />
        </label>
        <label className="text-sm text-slate-200">
          Time zone offset
          <input
            type="text"
            required
            inputMode="text"
            maxLength={6}
            pattern="[+-](0[0-9]|1[0-4]):[0-5][0-9]"
            title="Use an offset such as +05:30 for India."
            value={value.utcOffset}
            onChange={(event) =>
              onChange({ ...value, utcOffset: event.target.value })
            }
            className={inputClass}
          />
        </label>
      </div>
      <p className="mt-2 text-xs text-slate-400">
        For births in India, use +05:30. For other locations, enter the offset
        that applied on the birth date.
      </p>
    </fieldset>
  );
}

export function KundaliMatchingCalculator() {
  const { t } = useLanguage();
  const [groom, setGroom] = useState<KundaliBirthInput>({
    date: '',
    time: '',
    utcOffset: '+05:30',
  });
  const [bride, setBride] = useState<KundaliBirthInput>({
    date: '',
    time: '',
    utcOffset: '+05:30',
  });
  const [result, setResult] = useState<KundaliMatchResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultsUnlocked, setResultsUnlocked] = useState(false);

  const gateId = 'kundali-matching';
  useEffect(() => {
    const unlocked = localStorage.getItem(`nakuli-unlock-${gateId}`);
    setResultsUnlocked(unlocked === 'true');
  }, [gateId]);

  const handleUnlock = () => {
    setResultsUnlocked(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      setResult(await api.calculateKundaliMatch({ groom, bride }));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'We could not calculate the Guna Milan score. Check the birth details and try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const moonProfiles = result
    ? [
        { role: 'Groom', moon: result.groomMoon },
        { role: 'Bride', moon: result.brideMoon },
      ]
    : [];

  return (
    <section className="rounded-3xl border border-[#C59B27]/30 bg-[#0F172A] p-5 text-white shadow-2xl sm:p-8">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#E6C76B]">
        <Calculator className="h-4 w-4" />
        36-Point Guna Milan
      </div>
      <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">
        Quick Online Kundali Matching
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
        Enter both birth details for a 36-Guna Ashtakoota score and all eight koota results.
        A clear matching snapshot—not a complete chart or relationship verdict.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <BirthDetails role="Groom" value={groom} onChange={setGroom} />
        <BirthDetails role="Bride" value={bride} onChange={setBride} />

        <p className="rounded-xl border border-slate-700 bg-slate-950/60 p-3 text-xs leading-5 text-slate-300">
          This calculator shows the Ashtakoota score only. A complete Kundali
          assessment may consider other factors, including Manglik Dosha.
        </p>

        {error && (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-xl bg-red-950 p-3 text-sm text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-3.5 font-bold text-slate-950 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          {loading ? 'Calculating...' : 'Calculate Guna Milan'}
        </button>
      </form>

      {result && !resultsUnlocked && (
        <YouTubeSubscriptionGate
          gateId="kundali-matching"
          contentTitle={t('36-Guna Vibe Check • Green Flag Scanner')}
          contentDescription={t('Your personalized Kundali matching results are ready. Subscribe to our YouTube channel and pay ₹20 to unlock full access.')}
          onUnlock={handleUnlock}
          price={20}
          unlockButtonText={t('Unlock Results')}
        />
      )}

      {result && resultsUnlocked && (
        <section
          aria-live="polite"
          className="mt-6 rounded-2xl border border-[#C59B27]/40 bg-slate-900 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                {result.system} · {result.ayanamsa} Ayanamsa
              </p>
              <h3 className="font-display mt-1 text-2xl font-bold text-white">
                Ashtakoota Score
              </h3>
            </div>
            <div className="rounded-2xl border border-[#C59B27]/50 bg-[#111B2D] px-5 py-3 text-center">
              <span className="block text-3xl font-black text-[#F3E5AB]">
                {result.score.toLocaleString('en-IN', {
                  maximumFractionDigits: 1,
                })}
                <span className="text-lg text-slate-400"> / {result.maxScore}</span>
              </span>
              <span className="text-[11px] text-slate-400">traditional points</span>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {moonProfiles.map(({ role, moon }) => (
              <div
                key={role}
                className="rounded-xl border border-slate-700 bg-[#111B2D] p-4"
              >
                <h4 className="text-sm font-bold text-[#E6C76B]">{role}</h4>
                <p className="mt-2 text-sm text-slate-200">
                  Moon sign: <strong>{moon.rashi}</strong>
                </p>
                <p className="mt-1 text-sm text-slate-200">
                  Nakshatra:{' '}
                  <strong>{moon.nakshatra}</strong>
                </p>
              </div>
            ))}
          </div>

          <h4 className="mt-6 text-sm font-bold text-[#F3E5AB]">
            Eight Koota breakdown
          </h4>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {result.kootas.map((koota) => (
              <article
                key={koota.name}
                className="rounded-xl border border-slate-700 bg-[#111B2D] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <h5 className="text-sm font-bold text-[#E6C76B]">{koota.name}</h5>
                  <span className="shrink-0 text-sm font-bold text-white">
                    {koota.score.toLocaleString('en-IN', {
                      maximumFractionDigits: 1,
                    })}{' '}
                    / {koota.maxScore}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{koota.area}</p>
                {koota.groom && koota.bride && (
                  <p className="mt-2 text-xs text-slate-300">
                    Groom: {koota.groom} · Bride: {koota.bride}
                  </p>
                )}
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  {koota.details}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      <p className="mt-4 text-xs text-slate-500">
        Your birth details are used for this calculation and are not stored.
      </p>
    </section>
  );
}
