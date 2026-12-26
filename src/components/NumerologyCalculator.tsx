
import { useState, useEffect } from 'react';
import { Calculator, Grid3X3, Sparkles } from 'lucide-react';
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

type CalculatorType =
  | 'angel'
  | 'name'
  | 'loshu'
  | 'compatibility'
  | 'vehicle';

const validDate = (value: string): boolean => Boolean(getDateParts(value));

const labels: Record<CalculatorType, string> = {
  angel: 'Angel Number Calculator',
  name: 'Name Numerology',
  compatibility: 'Match Maker',
  loshu: 'Lo Shu Grid Calculator',
  vehicle: 'Vehicle Number Calculator',
};

const LO_SHU_LAYOUT = [4, 9, 2, 3, 5, 7, 8, 1, 6];

const angelNumberMeanings: Record<string, string> = {
  '0': 'Traditionally associated with potential, cycles and new beginnings.',
  '1': 'Traditionally associated with initiative, focus and fresh starts.',
  '2': 'Traditionally associated with balance, patience and cooperation.',
  '3': 'Traditionally associated with creativity, expression and growth.',
  '4': 'Traditionally associated with stability, effort and foundations.',
  '5': 'Traditionally associated with change, adaptability and exploration.',
  '6': 'Traditionally associated with care, harmony and responsibility.',
  '7': 'Traditionally associated with reflection, learning and intuition.',
  '8': 'Traditionally associated with ambition, confidence and abundance.',
  '9': 'Traditionally associated with compassion, completion and service.',
};

const vehicleNumberThemes: Record<number, string> = {
  1: 'Initiative & independence',
  2: 'Balance & cooperation',
  3: 'Creativity & expression',
  4: 'Stability & structure',
  5: 'Change & adaptability',
  6: 'Harmony & responsibility',
  7: 'Reflection & insight',
  8: 'Ambition & achievement',
  9: 'Compassion & completion',
};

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

export function NumerologyCalculator() {
  const { t } = useLanguage();
  const [type, setType] = useState<CalculatorType>('angel');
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

  // Listen for calculator type changes from URL or events
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get('type');
    if (typeParam && typeParam in labels) {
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
  }, []);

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
        output.push(`First Life Path Number: ${first}`);
        output.push(`Second Life Path Number: ${second}`);
        output.push(
          `Combined Number: ${reduceToSingleDigit(first + second, true)}`
        );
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
        <Calculator className="h-4 w-4" />
        {t('Free Numerology Tools')}
      </div>

      <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">
        {t('Nakshatra Numerology Calculators')}
      </h2>
      <p className="mt-2 text-sm text-slate-300">
        {t('Select a calculator, enter your details and get an instant result. All these basic calculations are free.')}
      </p>

      <div className="mt-6">
        <label className="block text-sm font-semibold text-slate-200">
          {t('Select Calculator')}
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
          {Object.entries(labels).map(([key, label]) => (
            <option key={key} value={key}>{t(label)}</option>
          ))}
        </select>
      </div>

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
            <label className="text-sm text-slate-200">{t('Repeating Number')}</label>
            <input
              type="text"
              inputMode="numeric"
              required
              value={angelNumber}
              onChange={e => setAngelNumber(e.target.value)}
              placeholder={t('For example, 111 or 4444')}
              className={inputClass}
            />
            <p className="mt-2 text-xs text-slate-400">
              {t('Enter a repeating sequence of 3–6 digits to see its traditional symbolic theme.')}
            </p>
          </div>
        )}

        {type === 'name' && (
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-200">{t('Full Name')}</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder={t('Enter your full birth name (A–Z)')}
              className={inputClass}
            />
            <p className="mt-2 text-xs text-slate-400">
              {t('Soul Urge uses A, E, I, O and U as vowels; Y is treated as a consonant.')}
            </p>
          </div>
        )}

        {type === 'compatibility' && (
          <div>
            <label className="text-sm text-slate-200">{t('Second Date of Birth')}</label>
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
            <label className="text-sm text-slate-200">{t('Vehicle Registration Number')}</label>
            <input
              type="text"
              required
              value={vehicleRegistration}
              onChange={e => setVehicleRegistration(e.target.value)}
              placeholder={t('For example, KA 03 MJ 1234')}
              className={inputClass}
            />
            <p className="mt-2 text-xs text-slate-400">
              {t('Only the digits are used; letters are ignored. Your registration is not sent anywhere unless you opt in to sharing.')}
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
          {t('Calculate Free')}
        </button>
      </form>

      {result.length > 0 && (
        <div className="mt-6 rounded-2xl border border-[#C59B27]/40 bg-slate-900 p-5">
          {reportStatus && <p className="mb-3 text-xs text-[#E6C76B]">{reportStatus}</p>}
          <h3 className="mb-4 text-lg font-bold text-[#E6C76B]">
            {t('Your Calculation Result')}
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
