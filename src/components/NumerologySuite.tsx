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

const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

const LO_SHU_LAYOUT = [4, 9, 2, 3, 5, 7, 8, 1, 6];

function reduceSingle(num: number): number {
  let current = Math.abs(num);
  while (current > 9) {
    current = String(current)
      .split('')
      .reduce((acc, d) => acc + Number(d), 0);
  }
  return current;
}

function calcChaldeanName(name: string): { total: number; single: number } {
  const letters = name.toUpperCase().replace(/[^A-Z]/g, '').split('');
  const total = letters.reduce((sum, ch) => sum + (CHALDEAN_MAP[ch] || 0), 0);
  return { total, single: total > 0 ? reduceSingle(total) : 0 };
}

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
  const [dob, setDob] = useState('1994-07-15');
  const [gender, setGender] = useState('Female');
  const [partnerDob, setPartnerDob] = useState('');

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [shareCount, setShareCount] = useState(0);
  const [savedNotice, setSavedNotice] = useState('');
  const [savingReport, setSavingReport] = useState(false);

  const analysis = useMemo(() => {
    const cleanDob = dob.replace(/\D/g, '');
    const digits = cleanDob.split('').map(Number).filter((n) => n >= 1 && n <= 9);

    const parts = dob.split('-');
    const day = Number(parts[2] || 0);
    const month = Number(parts[1] || 0);
    const year = Number(parts[0] || 2026);

    const mulank = day > 0 ? reduceSingle(day) : 0;
    const bhagyank = digits.length > 0 ? reduceSingle(digits.reduce((a, b) => a + b, 0)) : 0;
    const personalYear =
      month > 0 && day > 0 ? reduceSingle(day + month + reduceSingle(2026)) : 0;

    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
    if (mulank > 0) counts[mulank] += 1;
    if (bhagyank > 0) counts[bhagyank] += 1;
    for (const d of digits) counts[d] += 1;

    const missingNumbers = Object.entries(counts)
      .filter(([, count]) => count === 0)
      .map(([num]) => Number(num));

    const nameScore = calcChaldeanName(fullName);

    const spellingSuggestions: string[] = [];
    if (fullName.trim() && bhagyank > 0 && nameScore.single !== bhagyank) {
      spellingSuggestions.push(`${fullName.trim()}a`);
      spellingSuggestions.push(`${fullName.trim()}i`);
      spellingSuggestions.push(`${fullName.trim()}ee`);
    }

    let partnerBhagyank = 0;
    if (partnerDob) {
      const pDigits = partnerDob.replace(/\D/g, '').split('').map(Number).filter((n) => n > 0);
      if (pDigits.length > 0) {
        partnerBhagyank = reduceSingle(pDigits.reduce((a, b) => a + b, 0));
      }
    }

    const compatibilityScore =
      partnerBhagyank > 0 && bhagyank > 0
        ? Math.max(55, 95 - Math.abs(bhagyank - partnerBhagyank) * 5)
        : null;

    return {
      mulank,
      bhagyank,
      personalYear,
      year,
      counts,
      missingNumbers,
      nameScore,
      spellingSuggestions,
      partnerBhagyank,
      compatibilityScore,
    };
  }, [fullName, dob, partnerDob]);

  const handleLike = async () => {
    if (liked) return;
    setLiked(true);
    setLikeCount((c) => c + 1);
    try {
      await api.logSiteEvent('like', 'numerology-suite', getVisitorKey());
    } catch {
      // Ignore network errors
    }
  };

  const handleShare = async () => {
    setShareCount((c) => c + 1);
    const shareText = `${fullName || 'Numerology Chart'} — Mulank: ${analysis.mulank}, Bhagyank: ${analysis.bhagyank}, 2026 Personal Year: ${analysis.personalYear}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Nagaika Numerology Reading',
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
    setSavingReport(true);
    setSavedNotice('');
    try {
      await api.saveUserReport({
        reportType: 'numerology',
        fullName: fullName.trim(),
        dateOfBirth: dob,
        gender,
        report: {
          mulank: analysis.mulank,
          bhagyank: analysis.bhagyank,
          personalYear2026: analysis.personalYear,
          chaldeanNameNumber: analysis.nameScore,
          missingNumbers: analysis.missingNumbers,
          compatibilityScore: analysis.compatibilityScore,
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
            Complete Numerology Reading Suite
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
            <span>Like ({likeCount})</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-[#C59B27]"
          >
            <Share2 className="h-3.5 w-3.5 text-[#8F6B12]" />
            <span>Share ({shareCount})</span>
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
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Gender</label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          >
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Other">Other</option>
          </select>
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
          <div className="text-[11px] font-bold uppercase text-slate-500">2026 Personal Year</div>
          <div className="font-display mt-1 text-3xl font-bold text-[#8F6B12]">
            {analysis.personalYear || '—'}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-[#FAF8F5] p-4">
          <div className="text-[11px] font-bold uppercase text-slate-500">Chaldean Name #</div>
          <div className="font-display mt-1 text-3xl font-bold text-slate-950">
            {analysis.nameScore.single || '—'}
            {analysis.nameScore.total > 0 && (
              <span className="ml-1.5 text-xs font-normal text-slate-500">
                (Total {analysis.nameScore.total})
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
            {analysis.missingNumbers.length > 0 ? analysis.missingNumbers.join(', ') : 'None'}
          </p>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 p-5 text-xs">
          <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-[#8F6B12]">
            <Users className="h-4 w-4" />
            <span>Spelling &amp; Compatibility Insights</span>
          </div>
          <p className="text-slate-600">
            <strong>Spelling Variations to Test:</strong>{' '}
            {analysis.spellingSuggestions.length > 0
              ? analysis.spellingSuggestions.join(', ')
              : 'Enter a name to explore variations.'}
          </p>
          <p className="text-slate-600">
            <strong>Compatibility Index:</strong>{' '}
            {analysis.compatibilityScore !== null
              ? `${analysis.compatibilityScore}% alignment (Partner Destiny #${analysis.partnerBhagyank})`
              : 'Select a partner or co-founder DOB above to compare.'}
          </p>
        </div>
      </div>
    </div>
  );
}