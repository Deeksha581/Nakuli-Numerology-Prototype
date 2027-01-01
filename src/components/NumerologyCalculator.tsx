
import { useState, useEffect } from 'react';
import { Calculator, Grid3X3, Sparkles, ShieldCheck, MinusCircle, AlertTriangle, Heart, Share2, Download } from 'lucide-react';
import { api } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';
import {
  calculateLoShuCounts,
  calculateNameNumbers,
  calculateDateNumbers,
  calculateVehicleNumber,
  getDateParts,
  reduceToSingleDigit,
} from '../../shared/numerology.js';
import { YouTubeSubscriptionGate } from './YouTubeSubscriptionGate';

export type CalculatorType =
  | 'angel'
  | 'name'
  | 'loshu'
  | 'compatibility'
  | 'vehicle';

const validDate = (value: string): boolean => Boolean(getDateParts(value));

const labels: Record<CalculatorType, string> = {
  angel: 'Cosmic Winks (1111/444/888)',
  name: 'Main Character Code (Name)',
  compatibility: 'Green Flag Scanner (Match Maker)',
  loshu: 'Spiritual Icks / OP Stats (Lo Shu)',
  vehicle: 'Whip Vibe Check (Vehicle)',
};
const selectableTypes = Object.keys(labels).filter(
  (value) => value !== 'name' && value !== 'compatibility',
) as CalculatorType[];

const LO_SHU_LAYOUT = [4, 9, 2, 3, 5, 7, 8, 1, 6];

const angelNumberMeanings: Record<string, string> = {
  '0': 'Portal opening / Infinite potential / Reset era',
  '1': 'Main Character Era loading / Fresh start / Initiative',
  '2': 'Balance era / Trust the process / Patience / Cooperation',
  '3': 'Creative download / Expression era / Growth / Unfiltered',
  '4': 'Protection era / Stability / Foundations / Angels got you',
  '5': 'Plot twist incoming / Change / Adaptability / Freedom',
  '6': 'Green Flag energy / Harmony / Care / Aesthetic era',
  '7': 'Mysterious era / Deep thinker / Reflection / Intuition',
  '8': 'Money magnet / Abundance portal / Boss era / Karma collector',
  '9': 'Chapter closure / Completion / Old soul / Compassion / Service',
};

const vehicleNumberThemes: Record<number, string> = {
  1: 'CEO Energy / Initiative / Independence',
  2: 'Pookie Energy / Balance / Cooperation',
  3: 'Creative Genius / Expression / Unfiltered',
  4: 'Built Different / Stability / Lowkey Hustler',
  5: 'Chaotic Good / Change / Rizz Master / Travel Era',
  6: 'Green Flag / Harmony / Care / Aesthetic',
  7: 'Mysterious / Deep Thinker / Reflection / Insight',
  8: 'Sigma Grindset / Ambition / Boss Era / Wealth',
  9: 'Old Soul / Compassion / Completion / Service',
};

function getCompatibilityFlag(score: number): { label: string; icon: React.ReactNode; color: string } {
  if (score >= 7) return { label: 'Green Flag', icon: <ShieldCheck className="h-4 w-4" />, color: 'text-green-400' };
  if (score >= 4) return { label: 'Beige Flag', icon: <MinusCircle className="h-4 w-4" />, color: 'text-yellow-400' };
  return { label: 'Red Flag', icon: <AlertTriangle className="h-4 w-4" />, color: 'text-red-400' };
}

function getDigitReductionSteps(total: number): number[] {
  const steps = [total];
  while (steps[steps.length - 1] > 9) {
    const next = String(steps[steps.length - 1])
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
    steps.push(next);
  }
  return steps;
}

export function NumerologyCalculator({ initialType }: { initialType?: CalculatorType } = {}) {
  const { t } = useLanguage();
  const [type, setType] = useState<CalculatorType>(initialType ?? 'angel');
  const [dob, setDob] = useState('');
  const [secondDob, setSecondDob] = useState('');
  const [name, setName] = useState('');
  const [angelNumber, setAngelNumber] = useState('');
  const [vehicleRegistration, setVehicleRegistration] = useState('');
  const [result, setResult] = useState<string[]>([]);
  const [loShuCounts, setLoShuCounts] = useState<Record<number, number> | null>(null);
  const [vehicleNumberResult, setVehicleNumberResult] =
    useState<ReturnType<typeof calculateVehicleNumber> | null>(null);
  const [error, setError] = useState('');
  const [shareWithAdmin, setShareWithAdmin] = useState(false);
  const [reportStatus, setReportStatus] = useState('');
  const [resultsUnlocked, setResultsUnlocked] = useState(false);

  // Check if results are unlocked for current calculator type
  const gateId = `numerology-${type}`;
  useEffect(() => {
    const unlocked = localStorage.getItem(`nakuli-unlock-${gateId}`);
    setResultsUnlocked(unlocked === 'true');
  }, [type, gateId]);

  const handleUnlock = () => {
    setResultsUnlocked(true);
  };

  // Listen for calculator type changes from URL or events
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get('type');
    if (!initialType && typeParam && typeParam in labels) {
      setType(typeParam as CalculatorType);
      setResult([]);
      setLoShuCounts(null);
      setVehicleNumberResult(null);
      setError('');
    }

    const handleTypeChange = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail && customEvent.detail in labels) {
        setType(customEvent.detail as CalculatorType);
        setResult([]);
        setLoShuCounts(null);
        setVehicleNumberResult(null);
        setError('');
      }
    };

    window.addEventListener('calculator-type-change', handleTypeChange);
    return () => window.removeEventListener('calculator-type-change', handleTypeChange);
  }, [initialType]);

  const calculate = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setResult([]);
    setLoShuCounts(null);
    setVehicleNumberResult(null);

    try {
      const output: string[] = [];

      if (type === 'loshu' || type === 'compatibility') {
        if (!validDate(dob)) {
          throw new Error('Please enter a valid date of birth.');
        }
      }

      if (type === 'angel') {
        const sequence = angelNumber.trim();
        if (!/^\d{3,6}$/.test(sequence) || ![...sequence].every((digit) => digit === sequence[0])) {
          throw new Error('Enter a repeating 3–6 digit number, such as 111 or 4444.');
        }
        output.push(`Angel Number: ${sequence}`);
        output.push(`Traditional theme: ${angelNumberMeanings[sequence[0]]}`);
        output.push('Angel number meanings are symbolic beliefs, not predictions.');
      }

      if (type === 'name') {
        if (!name.trim()) throw new Error('Enter your full name.');
        const numbers = calculateNameNumbers(name);
        output.push(`Name: ${name}`);
        output.push(`Pythagorean Expression Number: ${numbers.expressionNumber} (total ${numbers.pythagoreanTotal})`);
        output.push(`Pythagorean Soul Urge Number: ${numbers.soulUrgeNumber ?? 'No vowels found'} (total ${numbers.soulUrgeTotal})`);
        output.push(`Pythagorean Personality Number: ${numbers.personalityNumber ?? 'No consonants found'} (total ${numbers.personalityTotal})`);
        output.push(`Chaldean Name Number: ${numbers.chaldeanNumber} (total ${numbers.chaldeanTotal})`);
      }

      if (type === 'loshu') {
        const counts = calculateLoShuCounts(dob);
        setLoShuCounts(counts);
        const presentNumbers = Object.entries(counts)
          .filter(([, count]) => count > 0)
          .map(([digit, count]) => `${digit}${count > 1 ? ` (×${count})` : ''}`);
        const missingNumbers = Object.entries(counts)
          .filter(([, count]) => count === 0)
          .map(([digit]) => digit);
        output.push(`Numbers present: ${presentNumbers.join(', ')}`);
        output.push(`Numbers missing: ${missingNumbers.join(', ')}`);
        output.push('Zero is omitted from the Lo Shu Grid.');
      }

      if (type === 'compatibility') {
        if (!validDate(secondDob)) {
          throw new Error('Enter the second valid date of birth.');
        }
        const first = calculateDateNumbers(dob).lifePath;
        const second = calculateDateNumbers(secondDob).lifePath;
        const combined = reduceToSingleDigit(first + second, true);
        const diff = Math.abs(first - second);
        const flag = getCompatibilityFlag(9 - diff); // Higher similarity = higher score

        output.push(`First Core Vibe (Life Path): ${first}`);
        output.push(`Second Core Vibe (Life Path): ${second}`);
        output.push(`Combined Vibe: ${combined}`);
        output.push(`Compatibility: ${flag.label} (Difference: ${diff}/8)`);
        output.push('Green Flag = aligned • Beige Flag = neutral • Red Flag = friction zones. Not a verdict — a vibe check.');
      }

      if (type === 'vehicle') {
        const vehicleNumber = calculateVehicleNumber(vehicleRegistration);
        setVehicleNumberResult(vehicleNumber);
        output.push(`Registration digits used: ${vehicleNumber.digits}`);
        output.push(`Digit total: ${vehicleNumber.total}`);
        output.push(`Vehicle Number: ${vehicleNumber.number}`);
        output.push(`Traditional theme: ${vehicleNumberThemes[vehicleNumber.number]}`);
        output.push('Only the registration digits are included in this calculation.');
      }

      setResult(output);
      setReportStatus('');
      if (shareWithAdmin) {
        try {
          await api.saveUserReport({
            reportType: 'numerology',
            fullName: name.trim() || 'Website visitor',
            dateOfBirth: dob,
            report: { calculator: labels[type], result: output },
            shareWithAdmin: true,
          });
          setReportStatus('Your report was shared with the admin team.');
        } catch {
          setReportStatus('The calculation is ready, but report sharing failed. Please retry.');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to calculate.');
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-[#E6C76B] focus:outline-none';

  return (
    <section className="rounded-3xl border border-[#C59B27]/30 bg-[#0F172A] p-5 text-white shadow-2xl sm:p-8">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#E6C76B]">
        <Sparkles className="h-4 w-4" />
        {t('Free Vibe Checks')}
      </div>

      <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">
        {t('Nakshatra Numerology Vibe Checks')}
      </h2>
      <p className="mt-2 text-sm text-slate-300">
        {t('Pick a check, enter details, get instant results. Free, private, browser-only. No destiny verdicts — just vibe checks.')}
      </p>

      {!initialType && <div className="mt-6">
        <label className="block text-sm font-semibold text-slate-200">
          {t('Select Vibe Check')}
        </label>
        <select
          value={type}
          onChange={e => {
            setType(e.target.value as CalculatorType);
            setResult([]);
            setLoShuCounts(null);
            setVehicleNumberResult(null);
            setError('');
          }}
          className={inputClass}
        >
          {selectableTypes.map((key) => (
            <option key={key} value={key}>{labels[key]}</option>
          ))}
        </select>
      </div>}

      <form onSubmit={calculate} className="mt-5 grid gap-4 sm:grid-cols-2">
        {(type === 'loshu' || type === 'compatibility') && (
          <div>
            <label className="text-sm text-slate-200">{t('Date of Birth')}</label>
            <input
              type="date"
              required
              max={new Date().toISOString().slice(0, 10)}
              value={dob}
              onChange={e => setDob(e.target.value)}
              className={inputClass}
            />
          </div>
        )}

        {type === 'angel' && (
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-200">{t('Repeating Number (Cosmic Wink)')}</label>
            <input
              type="text"
              inputMode="numeric"
              required
              value={angelNumber}
              onChange={e => setAngelNumber(e.target.value)}
              placeholder="1111, 444, 888, 2222..."
              className={inputClass}
            />
            <p className="mt-2 text-xs text-slate-400">
              {t('Decode the cosmic wink — 1111=Main Character Era, 444=Protection, 888=Money Magnet...')}
            </p>
          </div>
        )}

        {type === 'name' && (
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-200">{t('Full Name (Main Character Code)')}</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={t('Enter your full birth name (A–Z)')}
              className={inputClass}
            />
            <p className="mt-2 text-xs text-slate-400">
              {t('Compares Chaldean (OG) vs Pythagorean (Standard). Spelling tweaks = Glow Up your vibration.')}
            </p>
          </div>
        )}

        {type === 'compatibility' && (
          <div>
            <label className="text-sm text-slate-200">{t('Second Date of Birth (Green Flag Scan)')}</label>
            <input
              type="date"
              required
              max={new Date().toISOString().slice(0, 10)}
              value={secondDob}
              onChange={e => setSecondDob(e.target.value)}
              className={inputClass}
            />
          </div>
        )}

        {type === 'vehicle' && (
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-200">{t('Vehicle Registration (Whip Vibe)')}</label>
            <input
              type="text"
              required
              value={vehicleRegistration}
              onChange={e => setVehicleRegistration(e.target.value)}
              placeholder={t('For example, KA 03 MJ 1234')}
              className={inputClass}
            />
            <p className="mt-2 text-xs text-slate-400">
              {t('Only digits count. Your whip\'s vibration for safe journeys.')}
            </p>
          </div>
        )}
        {error && (
          <p className="sm:col-span-2 rounded-xl bg-red-950 p-3 text-sm text-red-200">
            {t(error)}
          </p>
        )}

        <label className="sm:col-span-2 flex items-start gap-2 text-xs leading-5 text-slate-300">
          <input type="checkbox" checked={shareWithAdmin} onChange={(event) => setShareWithAdmin(event.target.checked)} className="mt-1" />
          {t('Share this calculation and the details entered above with the admin team for follow-up. This is optional.')}
        </label>

        <button
          type="submit"
          className="sm:col-span-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-3.5 font-bold text-slate-950 transition hover:brightness-110"
        >
          <Sparkles className="h-4 w-4" />
          {t('Run Vibe Check')}
        </button>
      </form>

      {result.length > 0 && !resultsUnlocked && (
        <YouTubeSubscriptionGate
          gateId={`numerology-${type}`}
          contentTitle={labels[type]}
          contentDescription={t('Your personalized vibe check results are ready. Subscribe to our YouTube channel and pay ₹20 to unlock full access.')}
          onUnlock={handleUnlock}
          price={20}
          unlockButtonText={t('Unlock Results')}
        />
      )}

      {result.length > 0 && resultsUnlocked && (
        <div className="mt-6 rounded-2xl border border-[#C59B27]/40 bg-slate-900 p-5">
          {reportStatus && <p className="mb-3 text-xs text-[#E6C76B]">{reportStatus}</p>}
          <h3 className="mb-4 text-lg font-bold text-[#E6C76B]">
            {t('Your Vibe Check Result')}
          </h3>
          {type === 'vehicle' && vehicleNumberResult ? (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-2xl border border-[#C59B27]/50 bg-gradient-to-br from-[#1E2B41] via-[#111B2D] to-[#0B1220] p-5 sm:p-6">
                <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full border border-[#E6C76B]/20" />
                <div className="pointer-events-none absolute -right-2 -top-4 h-28 w-28 rounded-full border border-dashed border-[#E6C76B]/20" />
                <div className="relative flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E6C76B]">
                      {t('Vehicle Number Profile')}
                    </p>
                    <p className="mt-2 text-sm text-slate-300">{t('Traditional numerology theme')}</p>
                    <p className="mt-1 text-lg font-bold text-[#F3E5AB]">
                      {vehicleNumberThemes[vehicleNumberResult.number]}
                    </p>
                  </div>
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-[#E6C76B] bg-[#C59B27]/10 shadow-[0_0_30px_rgba(230,199,107,0.12)] sm:h-24 sm:w-24">
                    <span className="font-display text-5xl font-bold text-[#F3E5AB]">
                      {vehicleNumberResult.number}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-700 bg-slate-950/70 p-4 sm:p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {t('Number Breakdown')}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {vehicleNumberResult.digits.split('').map((digit, index) => (
                    <span key={`${digit}-${index}`} className="flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C59B27]/40 bg-[#111B2D] font-bold text-[#F3E5AB]">
                        {digit}
                      </span>
                      {index < vehicleNumberResult.digits.length - 1 && (
                        <span className="text-slate-500">+</span>
                      )}
                    </span>
                  ))}
                  <span className="px-1 text-slate-400">=</span>
                  <span className="rounded-lg bg-[#C59B27]/15 px-3 py-2 font-bold text-[#E6C76B]">
                    {vehicleNumberResult.total}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-300">
                  <span>{t('Reduction:')}</span>
                  {getDigitReductionSteps(vehicleNumberResult.total).map((step, index, steps) => (
                    <span key={`${step}-${index}`} className="inline-flex items-center gap-2">
                      {index > 0 && <span className="text-slate-500">→</span>}
                      <span className={index === steps.length - 1 ? 'font-bold text-[#E6C76B]' : ''}>
                        {step}
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-xs text-slate-400">
                {t('Calculated from the registration digits only; letters are ignored.')}
              </p>
            </div>
          ) : type === 'loshu' && loShuCounts ? (
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-200">
                <Grid3X3 className="h-4 w-4 text-[#E6C76B]" />
                <span>{t('Birth-date digits in the standard Lo Shu layout')}</span>
              </div>
              <div className="grid max-w-sm grid-cols-3 gap-2">
                {LO_SHU_LAYOUT.map((digit) => {
                  const count = loShuCounts[digit];
                  return (
                    <div
                      key={digit}
                      aria-label={`${digit}: ${count ? `${count} occurrence${count === 1 ? '' : 's'}` : 'missing'}`}
                      className={`flex min-h-20 flex-col items-center justify-center rounded-xl border ${
                        count
                          ? 'border-[#C59B27]/70 bg-[#C59B27]/10 text-[#F3E5AB]'
                          : 'border-slate-700 bg-slate-950/70 text-slate-400'
                      }`}
                    >
                      <span className="text-xl font-bold">{digit}</span>
                      <span className="mt-1 text-[11px]">
                        {count ? `${count} occurrence${count === 1 ? '' : 's'}` : 'Missing'}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 space-y-2 text-sm text-slate-200">
                {result.map((line) => (
                  <p key={line} className="rounded-lg bg-slate-950/70 p-3">
                    {t(line)}
                  </p>
                ))}
              </div>
            </div>
          ) : type === 'compatibility' ? (
            <div className="space-y-4">
              {/* Compatibility Flag Display */}
              {(() => {
                const diffLine = result.find(l => l.includes('Difference:'));
                if (diffLine) {
                  const diff = parseInt(diffLine.match(/Difference: (\d+)/)?.[1] || '0');
                  const flag = getCompatibilityFlag(9 - diff);
                  return (
                    <div className="relative overflow-hidden rounded-2xl border border-[#C59B27]/50 bg-gradient-to-br from-[#1E2B41] via-[#111B2D] to-[#0B1220] p-5 sm:p-6">
                      <div className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full border border-[#E6C76B]/20" />
                      <div className="relative flex items-center justify-between gap-4">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E6C76B]">
                            {t('Vibe Check Result')}
                          </p>
                          <p className="mt-2 text-sm text-slate-300">{t('Life Path compatibility')}</p>
                          <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-black/30">
                            <span className={flag.color}>{flag.icon}</span>
                            <span className="font-bold text-lg">{flag.label}</span>
                          </div>
                        </div>
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-[#E6C76B] bg-[#C59B27]/10 shadow-[0_0_30px_rgba(230,199,107,0.12)]">
                          <Heart className="h-10 w-10 text-[#E6C76B]" />
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              })()}
              <div className="rounded-2xl border border-slate-700 bg-slate-950/70 p-4 sm:p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {t('Breakdown')}
                </p>
                <div className="mt-3 space-y-2">
                  {result.map((line, index) => (
                    <p key={index} className="rounded-lg bg-slate-950/70 p-3 text-sm text-slate-100">
                      {t(line)}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {result.map((line, index) => (
                <p key={index} className="rounded-lg bg-slate-950/70 p-3 text-sm text-slate-100">
                  {t(line)}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

    </section>
  );
}
