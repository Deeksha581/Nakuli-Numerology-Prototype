
import { useState } from 'react';
import { Calculator, Sparkles } from 'lucide-react';
import { api } from '../api/client';

type CalculatorType =
  | 'birth'
  | 'name'
  | 'personalYear'
  | 'mobile'
  | 'vehicle'
  | 'house'
  | 'loshu'
  | 'compatibility'
  | 'chinese'
  | 'ghati';

const PYTHAGOREAN: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const CHALDEAN: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

const reduceNumber = (value: number): number => {
  let number = Math.abs(value);
  while (number > 9) {
    number = String(number)
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return number;
};

const sumDigits = (value: string): number =>
  value.replace(/\D/g, '').split('').reduce(
    (sum, digit) => sum + Number(digit), 0
  );

const validDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
};

const nameNumber = (
  name: string,
  map: Record<string, number>
): { total: number; root: number } => {
  const letters = name.toUpperCase().replace(/[^A-Z]/g, '');
  const total = [...letters].reduce(
    (sum, letter) => sum + (map[letter] || 0), 0
  );
  return { total, root: reduceNumber(total) };
};

const labels: Record<CalculatorType, string> = {
  birth: 'Birth Date Numerology',
  name: 'Name Numerology',
  personalYear: 'Personal Year',
  mobile: 'Mobile Number Numerology',
  vehicle: 'Vehicle Number Numerology',
  house: 'House Number Numerology',
  loshu: 'Lo Shu Grid',
  compatibility: 'Numerology Compatibility',
  chinese: 'Chinese Zodiac',
  ghati: 'Ghati – Hour Converter',
};

export function NumerologyCalculator() {
  const [type, setType] = useState<CalculatorType>('birth');
  const [dob, setDob] = useState('');
  const [secondDob, setSecondDob] = useState('');
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [ghati, setGhati] = useState('');
  const [pala, setPala] = useState('');
  const [result, setResult] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [shareWithAdmin, setShareWithAdmin] = useState(false);
  const [reportStatus, setReportStatus] = useState('');

  const calculate = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setResult([]);

    try {
      const output: string[] = [];

      if (type === 'birth' || type === 'loshu' ||
          type === 'personalYear' || type === 'compatibility') {
        if (!validDate(dob)) {
          throw new Error('Please enter a valid date of birth.');
        }
      }

      if (type === 'birth') {
        const [y, m, d] = dob.split('-').map(Number);
        const lifePath = reduceNumber(sumDigits(dob));
        const mulank = reduceNumber(d);
        const bhagyank = lifePath;

        output.push(`Date of Birth: ${d}-${m}-${y}`);
        output.push(`Mulank (Birth Number): ${mulank}`);
        output.push(`Bhagyank (Destiny Number): ${bhagyank}`);
        output.push(`Life Path Number: ${lifePath}`);
        output.push(
          `Birth Month Number: ${reduceNumber(m)}`
        );
      }

      if (type === 'name') {
        if (!name.trim()) throw new Error('Enter your full name.');
        const p = nameNumber(name, PYTHAGOREAN);
        const c = nameNumber(name, CHALDEAN);
        output.push(`Name: ${name}`);
        output.push(`Pythagorean Total: ${p.total}`);
        output.push(`Pythagorean Name Number: ${p.root}`);
        output.push(`Chaldean Total: ${c.total}`);
        output.push(`Chaldean Name Number: ${c.root}`);
      }

      if (type === 'personalYear') {
        const selectedYear = Number(year);
        if (!Number.isInteger(selectedYear) ||
            selectedYear < 1900 || selectedYear > 2100) {
          throw new Error('Enter a year between 1900 and 2100.');
        }
        const [, month, day] = dob.split('-').map(Number);
        const personalYear = reduceNumber(
          day + month + sumDigits(String(selectedYear))
        );
        output.push(`Year: ${selectedYear}`);
        output.push(`Personal Year Number: ${personalYear}`);
      }

      if (type === 'mobile' || type === 'vehicle' || type === 'house') {
        const digits = number.replace(/\D/g, '');
        if (!digits) throw new Error('Enter a valid number.');
        output.push(`Entered Number: ${number}`);
        output.push(`Total of Digits: ${sumDigits(digits)}`);
        output.push(`Root Number: ${reduceNumber(sumDigits(digits))}`);
      }

      if (type === 'loshu') {
        const digits = dob.replace(/\D/g, '').split('');
        const grid = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        output.push('Lo Shu Grid (birth-date digit counts):');
        for (const digit of grid) {
          const count = digits.filter(
            item => Number(item) === digit
          ).length;
          output.push(`${digit}: ${count > 0 ? `${digit} `.repeat(count) : 'Missing'}`);
        }
        output.push('Zero is not included in the Lo Shu Grid.');
      }

      if (type === 'compatibility') {
        if (!validDate(secondDob)) {
          throw new Error('Enter the second valid date of birth.');
        }
        const first = reduceNumber(sumDigits(dob));
        const second = reduceNumber(sumDigits(secondDob));
        output.push(`First Life Path Number: ${first}`);
        output.push(`Second Life Path Number: ${second}`);
        output.push(
          `Combined Number: ${reduceNumber(first + second)}`
        );
        output.push(
          'This is a basic numerology comparison, not a scientific compatibility assessment.'
        );
      }

      if (type === 'chinese') {
        const birthYear = Number(year);
        if (!Number.isInteger(birthYear) ||
            birthYear < 1900 || birthYear > 2100) {
          throw new Error('Enter a year between 1900 and 2100.');
        }
        const animals = [
          'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake',
          'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'
        ];
        const animal = animals[((birthYear - 1900) % 12 + 12) % 12];
        output.push(`Birth Year: ${birthYear}`);
        output.push(`Chinese Zodiac Animal: ${animal}`);
        output.push(
          'Approximate result: the Chinese zodiac year starts on Chinese New Year, not January 1.'
        );
      }

      if (type === 'ghati') {
        const g = Number(ghati);
        const p = Number(pala || 0);
        if (!Number.isFinite(g) || !Number.isFinite(p) ||
            g < 0 || p < 0 || p >= 60) {
          throw new Error('Enter valid Ghati and Pala values. Pala must be below 60.');
        }
        const totalMinutes = g * 24 + p * 24 / 60;
        output.push(`Ghati: ${g}`);
        output.push(`Pala: ${p}`);
        output.push(`Equivalent Minutes: ${totalMinutes.toFixed(2)}`);
        output.push(`Equivalent Hours: ${(totalMinutes / 60).toFixed(2)}`);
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
        Free Numerology & Astrology Tools
      </div>

      <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">
        Nagika Free Calculators
      </h2>
      <p className="mt-2 text-sm text-slate-300">
        Select a calculator, enter your details and get an instant result.
        All these basic calculations are free.
      </p>

      <div className="mt-6">
        <label className="block text-sm font-semibold text-slate-200">
          Select Calculator
        </label>
        <select
          value={type}
          onChange={e => {
            setType(e.target.value as CalculatorType);
            setResult([]);
            setError('');
          }}
          className={inputClass}
        >
          {Object.entries(labels).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      <form onSubmit={calculate} className="mt-5 grid gap-4 sm:grid-cols-2">
        {(type === 'birth' || type === 'loshu' ||
          type === 'personalYear' || type === 'compatibility') && (
          <div>
            <label className="text-sm text-slate-200">Date of Birth</label>
            <input
              type="date"
              required
              value={dob}
              onChange={e => setDob(e.target.value)}
              className={inputClass}
            />
          </div>
        )}

        {type === 'name' && (
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-200">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter your full name"
              className={inputClass}
            />
          </div>
        )}

        {type === 'personalYear' && (
          <div>
            <label className="text-sm text-slate-200">Select Year</label>
            <input
              type="number"
              min="1900"
              max="2100"
              value={year}
              onChange={e => setYear(e.target.value)}
              className={inputClass}
            />
          </div>
        )}

        {type === 'compatibility' && (
          <div>
            <label className="text-sm text-slate-200">Second Date of Birth</label>
            <input
              type="date"
              required
              value={secondDob}
              onChange={e => setSecondDob(e.target.value)}
              className={inputClass}
            />
          </div>
        )}

        {(type === 'mobile' || type === 'vehicle' || type === 'house') && (
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-200">
              {type === 'mobile' ? 'Mobile Number' :
                type === 'vehicle' ? 'Vehicle Registration Number' :
                  'House Number'}
            </label>
            <input
              type="text"
              required
              value={number}
              onChange={e => setNumber(e.target.value)}
              placeholder="Enter number"
              className={inputClass}
            />
          </div>
        )}

        {type === 'chinese' && (
          <div>
            <label className="text-sm text-slate-200">Birth Year</label>
            <input
              type="number"
              min="1900"
              max="2100"
              value={year}
              onChange={e => setYear(e.target.value)}
              className={inputClass}
            />
          </div>
        )}

        {type === 'ghati' && (
          <>
            <div>
              <label className="text-sm text-slate-200">Ghati</label>
              <input
                type="number"
                min="0"
                step="any"
                value={ghati}
                onChange={e => setGhati(e.target.value)}
                placeholder="Enter Ghati"
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-sm text-slate-200">Pala (0–59)</label>
              <input
                type="number"
                min="0"
                max="59"
                step="any"
                value={pala}
                onChange={e => setPala(e.target.value)}
                placeholder="Enter Pala"
                className={inputClass}
              />
            </div>
          </>
        )}

        {error && (
          <p className="sm:col-span-2 rounded-xl bg-red-950 p-3 text-sm text-red-200">
            {error}
          </p>
        )}

        <label className="sm:col-span-2 flex items-start gap-2 text-xs leading-5 text-slate-300">
          <input type="checkbox" checked={shareWithAdmin} onChange={(event) => setShareWithAdmin(event.target.checked)} className="mt-1" />
          Share this calculation and the details entered above with the admin team for follow-up. This is optional.
        </label>

        <button
          type="submit"
          className="sm:col-span-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-3.5 font-bold text-slate-950 transition hover:brightness-110"
        >
          <Sparkles className="h-4 w-4" />
          Calculate Free
        </button>
      </form>

      {result.length > 0 && (
        <div className="mt-6 rounded-2xl border border-[#C59B27]/40 bg-slate-900 p-5">
          {reportStatus && <p className="mb-3 text-xs text-[#E6C76B]">{reportStatus}</p>}
          <h3 className="mb-4 text-lg font-bold text-[#E6C76B]">
            Your Calculation Result
          </h3>
          <div className="space-y-2">
            {result.map((line, index) => (
              <p key={index} className="rounded-lg bg-slate-950/70 p-3 text-sm text-slate-100">
                {line}
              </p>
            ))}
          </div>
        </div>
      )}

      <p className="mt-5 text-xs leading-relaxed text-slate-400">
        These tools provide traditional numerology calculations for
        educational and personal-interest purposes. They are not scientific
        predictions or a substitute for professional advice.
      </p>
    </section>
  );
}
