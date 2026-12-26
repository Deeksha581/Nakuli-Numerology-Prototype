import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  CheckCircle2,
  Compass,
  Heart,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import { api } from '../api/client';
import {
  calculateDateNumbers,
  calculateLoShuCounts,
  calculateNameNumbers,
  calculatePersonalYear,
  getDateParts,
} from '../../shared/numerology.js';

const LO_SHU_LAYOUT = [4, 9, 2, 3, 5, 7, 8, 1, 6];

function getVisitorKey(): string {
  try {
    let key = localStorage.getItem('nakuli_visitor_key');
    if (!key) {
      key = `v-${Math.random().toString(36).slice(2, 11)}`;
      localStorage.setItem('nakuli_visitor_key', key);
    }
    return key;
  } catch {
    return 'guest';
  }
}

export function NumerologySuite() {
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [partnerDob, setPartnerDob] = useState('');

  const [liked, setLiked] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [savingReport, setSavingReport] = useState(false);

  const analysis = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const parts = getDateParts(dob);
    const hasBirthDate = Boolean(
      parts && parts.year >= 1900 && parts.year <= currentYear,
    );
    const dateNumbers = hasBirthDate ? calculateDateNumbers(dob) : null;
    const mulank = dateNumbers?.mulank ?? 0;
    const bhagyank = dateNumbers?.lifePath ?? 0;
    const personalYear = dateNumbers
      ? calculatePersonalYear(dateNumbers.day, dateNumbers.month, currentYear)
      : 0;
    const counts: Record<number, number> = hasBirthDate
      ? calculateLoShuCounts(dob)
      : { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };

    const missingNumbers = Object.entries(counts)
      .filter(([, count]) => count === 0 && hasBirthDate)
      .map(([num]) => Number(num));

    const supportedName = fullName.trim() &&
      !/[^A-Z\s.'’-]/i.test(fullName) &&
      /[A-Z]/i.test(fullName);
    const nameScore = supportedName ? calculateNameNumbers(fullName) : null;

    const partnerParts = getDateParts(partnerDob);
    const partnerBhagyank = partnerParts &&
      partnerParts.year >= 1900 &&
      partnerParts.year <= currentYear
      ? calculateDateNumbers(partnerDob).lifePath
      : 0;

    return {
      mulank,
      bhagyank,
      personalYear,
      currentYear,
      hasBirthDate,
      counts,
      missingNumbers,
      nameScore,
      partnerBhagyank,
    };
  }, [fullName, dob, partnerDob]);

  const handleLike = async () => {
    if (liked) return;
    setLiked(true);
    try {
      await api.logSiteEvent('like', 'numerology-suite', getVisitorKey());
    } catch {
      // Ignore network errors
    }
  };

  const handleShare = async () => {
    const shareText = `${fullName || 'Numerology Chart'} — Mulank: ${analysis.mulank}, Bhagyank: ${analysis.bhagyank}, ${analysis.currentYear} Personal Year: ${analysis.personalYear}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Nakshatra Numerology Reading',
          text: shareText,
          url: window.location.href,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} — ${window.location.href}`);
      }
      await api.logSiteEvent('share', 'numerology-suite', getVisitorKey());
    } catch {
      // Ignore cancelled share dialog
    }
  };

  const handleSaveReport = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setSavedNotice('Please enter your name before saving the report.');
      return;
    }
    if (!analysis.hasBirthDate) {
      setSavedNotice('Please enter a valid date of birth before saving the report.');
      return;
    }
    setSavingReport(true);
    setSavedNotice('');
    try {
      await api.saveUserReport({
        reportType: 'numerology',
        fullName: fullName.trim(),
        dateOfBirth: dob,
        report: {
          mulank: analysis.mulank,
          bhagyank: analysis.bhagyank,
          personalYear: analysis.personalYear,
          personalYearCalculationYear: analysis.currentYear,
          chaldeanNameNumber: analysis.nameScore
            ? {
                number: analysis.nameScore.chaldeanNumber,
                total: analysis.nameScore.chaldeanTotal,
              }
            : null,
          missingNumbers: analysis.missingNumbers,
          partnerBhagyank: analysis.partnerBhagyank || null,
        },
        shareWithAdmin: true,
      });
      setSavedNotice('Report saved to Admin Portal.');
    } catch (err) {
      setSavedNotice(err instanceof Error ? err.message : 'Unable to save report.');
    } finally {
      setSavingReport(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 shadow-lg sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
            <Sparkles className="h-4 w-4" />
            <span>Chaldean • Lo Shu Grid • Compatibility</span>
          </div>
          <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">
            Numerology Calculation Summary
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLike}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              liked
                ? 'border-rose-500 bg-rose-50 text-rose-700'
                : 'border-slate-300 bg-white text-slate-700 hover:border-rose-400'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
            <span>{liked ? 'Liked' : 'Like'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-[#C59B27]"
          >
            <Share2 className="h-3.5 w-3.5 text-[#8F6B12]" />
            <span>Share</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSaveReport} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-bold text-slate-700">Full Name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Date of Birth</label>
          <input
            type="date"
            required
            max={new Date().toISOString().slice(0, 10)}
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">
            Partner / Co-founder DOB (Optional)
          </label>
          <input
            type="date"
            value={partnerDob}
            onChange={(e) => setPartnerDob(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
          <button
            type="submit"
            disabled={savingReport}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2.5 text-xs font-bold text-[#E6C76B] hover:bg-slate-800 disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{savingReport ? 'Saving...' : 'Save Report to Admin'}</span>
          </button>
          {savedNotice && <span className="text-xs font-semibold text-emerald-700">{savedNotice}</span>}
        </div>
      </form>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-[#FAF8F5] p-4">
          <div className="text-[11px] font-bold uppercase text-slate-500">Mulank (Driver)</div>
          <div className="font-display mt-1 text-3xl font-bold text-slate-950">
            {analysis.mulank || '—'}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-[#FAF8F5] p-4">
          <div className="text-[11px] font-bold uppercase text-slate-500">Bhagyank (Destiny)</div>
          <div className="font-display mt-1 text-3xl font-bold text-slate-950">
            {analysis.bhagyank || '—'}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-[#FAF8F5] p-4">
          <div className="text-[11px] font-bold uppercase text-slate-500">
            {analysis.currentYear} Personal Year
          </div>
          <div className="font-display mt-1 text-3xl font-bold text-[#8F6B12]">
            {analysis.personalYear || '—'}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-[#FAF8F5] p-4">
          <div className="text-[11px] font-bold uppercase text-slate-500">Chaldean Name #</div>
          <div className="font-display mt-1 text-3xl font-bold text-slate-950">
            {analysis.nameScore?.chaldeanNumber ?? '—'}
            {analysis.nameScore && (
              <span className="ml-1.5 text-xs font-normal text-slate-500">
                (Total {analysis.nameScore.chaldeanTotal})
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
            <Compass className="h-4 w-4" />
            <span>3×3 Lo Shu Grid</span>
          </div>
          <div className="mt-4 grid w-48 grid-cols-3 gap-2">
            {LO_SHU_LAYOUT.map((num) => {
              const count = analysis.counts[num] || 0;
              return (
                <div
                  key={num}
                  className={`flex h-14 flex-col items-center justify-center rounded-xl border text-xs font-bold ${
                    count > 0
                      ? 'border-[#C59B27] bg-[#C59B27]/15 text-slate-950'
                      : 'border-slate-200 bg-slate-50 text-slate-400'
                  }`}
                >
                  <span>{num}</span>
                  <span className="text-[10px] font-semibold">
                    {count > 0 ? `${num}`.repeat(count) : '·'}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-slate-600">
            <strong>Missing Numbers:</strong>{' '}
            {analysis.hasBirthDate
              ? analysis.missingNumbers.length > 0
                ? analysis.missingNumbers.join(', ')
                : 'None'
              : 'Enter a date of birth to calculate.'}
          </p>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 p-5 text-xs">
          <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-[#8F6B12]">
            <Users className="h-4 w-4" />
            <span>Name &amp; Compatibility</span>
          </div>
          <p className="text-slate-600">
            <strong>Chaldean Name Number:</strong>{' '}
            {analysis.nameScore
              ? `${analysis.nameScore.chaldeanNumber} (total ${analysis.nameScore.chaldeanTotal})`
              : 'Enter an English name to calculate its number.'}
          </p>
          <p className="text-slate-600">
            <strong>Basic Life Path comparison:</strong>{' '}
            {analysis.partnerBhagyank > 0 && analysis.bhagyank > 0
              ? `Your number is ${analysis.bhagyank}; the other person's number is ${analysis.partnerBhagyank}. This shows the calculated numbers only, not a compatibility score.`
              : 'Enter both dates of birth to compare the calculated numbers.'}
          </p>
        </div>
      </div>
    </div>
  );
}