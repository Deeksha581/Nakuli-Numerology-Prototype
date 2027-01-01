import { useState, useRef, useEffect } from 'react';
import { Download, Share2, Sparkles, Heart, Hash, Grid3X3, Moon, ArrowRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { YouTubeSubscriptionGate } from './YouTubeSubscriptionGate';
import {
  calculateDateNumbers,
  calculateLoShuCounts,
  getDateParts,
  reduceToSingleDigit,
  calculateNameNumbers,
} from '../../shared/numerology.js';

const LO_SHU_ORDER = [4, 9, 2, 3, 5, 7, 8, 1, 6];

const VIBE_ARCHETYPES: Record<number, { label: string; emoji: string }> = {
  1: { label: 'CEO Energy', emoji: '👑' },
  2: { label: 'Pookie Energy', emoji: '🤝' },
  3: { label: 'Creative Genius', emoji: '🎨' },
  4: { label: 'Built Different', emoji: '🏗️' },
  5: { label: 'Chaotic Good', emoji: '🌪️' },
  6: { label: 'Green Flag', emoji: '💚' },
  7: { label: 'Deep Thinker', emoji: '🔮' },
  8: { label: 'Sigma Grindset', emoji: '💼' },
  9: { label: 'Old Soul', emoji: '🕊️' },
};

const ANGEL_MEANINGS: Record<string, string> = {
  '0': 'Portal Opening',
  '1': 'Main Character Era',
  '2': 'Balance Era',
  '3': 'Creative Download',
  '4': 'Protection Era',
  '5': 'Plot Twist',
  '6': 'Green Flag Era',
  '7': 'Mystery Era',
  '8': 'Money Magnet',
  '9': 'Chapter Closure',
};

const VIBE_CARD_GATE_ID = 'vibe-card-svg';

export function VibeCardGenerator() {
  const { t } = useLanguage();
  const [birthDate, setBirthDate] = useState('');
  const [name, setName] = useState('');
  const [result, setResult] = useState<{
    coreVibe: number | null;
    birthdayNumber: number | null;
    mulank: number | null;
    rootLifePath: number | null;
    loShuCounts: Record<number, number>;
    nameNumbers: { pythagorean: number; chaldean: number } | null;
    angelNumber: string | null;
  } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [shareText, setShareText] = useState('');
  const [resultsUnlocked, setResultsUnlocked] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const unlocked = localStorage.getItem(`nakuli-unlock-${VIBE_CARD_GATE_ID}`);
    setResultsUnlocked(unlocked === 'true');
  }, []);

  const handleUnlock = () => {
    setResultsUnlocked(true);
  };

  const generateCard = () => {
    if (!birthDate) return;
    setIsGenerating(true);

    try {
      const parts = getDateParts(birthDate);
      if (!parts) throw new Error('Invalid date');

      const today = new Date();
      const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
      if (Date.UTC(parts.year, parts.month - 1, parts.day) > todayUtc) {
        throw new Error('Birth date cannot be in the future');
      }

      const dateNumbers = calculateDateNumbers(birthDate);
      const loShuCounts = calculateLoShuCounts(birthDate);
      const lifePath = dateNumbers.lifePath ?? null;
      const birthdayNumber = dateNumbers.birthdayNumber ?? null;
      const mulank = dateNumbers.mulank ?? null;
      const rootLifePath = lifePath === null ? null : reduceToSingleDigit(lifePath);

      let nameNumbers: { pythagorean: number; chaldean: number } | null = null;
      if (name.trim()) {
        const nn = calculateNameNumbers(name);
        nameNumbers = {
          pythagorean: nn.expressionNumber,
          chaldean: nn.chaldeanNumber,
        };
      }

      setResult({
        coreVibe: lifePath,
        birthdayNumber,
        mulank,
        rootLifePath,
        loShuCounts,
        nameNumbers,
        angelNumber: null,
      });

      // Generate share text
      const archetype = VIBE_ARCHETYPES[rootLifePath ?? 1];
      const shareLines = [
        `✨ My Vibe Check Results ✨`,
        `🎯 Core Vibe (Life Path): ${lifePath} — ${archetype.emoji} ${archetype.label}`,
        `🎂 Birthday Number: ${birthdayNumber}`,
        `🚗 Driver (Mulank): ${mulank}`,
        `📊 Lo Shu: ${Object.entries(loShuCounts).filter(([,c]) => c > 0).map(([d,c]) => `${d}×${c}`).join(', ') || '—'}`,
        nameNumbers ? `📝 Name Numbers — Pythagorean: ${nameNumbers.pythagorean} | Chaldean: ${nameNumbers.chaldean}` : '',
        `Made with @NakshatraNumerology`,
        `#Numerology #VibeCheck #MainCharacterCode`,
      ].filter(Boolean).join('\n');

      setShareText(shareLines);
    } catch (err) {
      console.error('Card generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadSVG = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vibe-check-${birthDate}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copyShareText = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      alert('Copied! Paste to share your vibe. 💚');
    } catch {
      alert('Could not copy. Try manually selecting the text.');
    }
  };

  const getMissingCount = (counts: Record<number, number>) =>
    Object.entries(counts).filter(([, c]) => c === 0).length;

  const getRepeatedCount = (counts: Record<number, number>) =>
    Object.entries(counts).filter(([, c]) => c > 1).length;

  return (
    <section className="rounded-3xl border border-[#C59B27]/30 bg-[#0F172A] p-5 text-white shadow-2xl sm:p-8">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#E6C76B]">
        <Sparkles className="h-4 w-4" />
        {t('Shareable Vibe Card')}
      </div>

      <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">
        {t('Generate Your Vibe Card')}
      </h2>
      <p className="mt-2 text-sm text-slate-300">
        {t('Enter your birth date (and optionally name) to generate a shareable card with your Core Vibe, Driver, Lo Shu stats, and Name Numbers.')}
      </p>

      <form onSubmit={(e) => { e.preventDefault(); generateCard(); }} className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-slate-200 mb-1">
            {t('Date of Birth')}
          </label>
          <input
            type="date"
            required
            max={new Date().toISOString().slice(0, 10)}
            value={birthDate}
            onChange={e => setBirthDate(e.target.value)}
            className="w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-[#E6C76B] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-200 mb-1">
            {t('Full Name (optional)')}
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder={t('For Name Number (Chaldean + Pythagorean)')}
            className="w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-[#E6C76B] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="sm:col-span-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-3.5 font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-50"
          disabled={isGenerating}
        >
          <Sparkles className="h-4 w-4" />
          {isGenerating ? t('Generating...') : t('Generate Vibe Card')}
        </button>
      </form>

      {result && !resultsUnlocked && (
        <YouTubeSubscriptionGate
          gateId={VIBE_CARD_GATE_ID}
          contentTitle={t('Shareable Vibe Card (SVG)')}
          contentDescription={t('Your Core Vibe, Lo Shu Grid, Name Numbers, and archetype as a shareable SVG image.')}
          onUnlock={handleUnlock}
          price={20}
          unlockButtonText={t('Unlock Vibe Card')}
        />
      )}

      {result && resultsUnlocked && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h3 className="text-lg font-bold text-[#E6C76B]">{t('Your Vibe Card')}</h3>
            <div className="flex items-center gap-2 flex-wrap">
              <YouTubeSubscriptionGate
                gateId={VIBE_CARD_GATE_ID}
                contentTitle={t('Shareable Vibe Card (SVG)')}
                contentDescription={t('Your Core Vibe, Lo Shu Grid, Name Numbers, and archetype as a shareable SVG image.')}
                onUnlock={downloadSVG}
                price={20}
                unlockButtonText={t('Download SVG')}
                initiallyUnlocked={true}
              />
              <button
                onClick={copyShareText}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold hover:bg-slate-800 transition"
              >
                <Share2 className="h-4 w-4" />
                {t('Copy Text')}
              </button>
            </div>
          </div>

          {/* SVG Card */}
          <div className="rounded-2xl overflow-hidden border border-[#C59B27]/30 bg-gradient-to-br from-[#11152B] via-[#17112F] to-[#080D18] shadow-2xl">
            <svg
              ref={svgRef}
              viewBox="0 0 400 580"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full max-w-xs mx-auto"
              role="img"
              aria-label={t('Vibe Check Results Card')}
            >
              {/* Background decorative elements */}
              <defs>
                <linearGradient id="cardGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#11152B" />
                  <stop offset="50%" stopColor="#17112F" />
                  <stop offset="100%" stopColor="#080D18" />
                </linearGradient>
                <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#C59B27" />
                  <stop offset="100%" stopColor="#E6C76B" />
                </linearGradient>
              </defs>

              <rect width="400" height="580" fill="url(#cardGradient)" />

              {/* Top accent bar */}
              <rect x="0" y="0" width="400" height="6" fill="url(#goldGradient)" />

              {/* Header */}
              <text x="200" y="50" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="14" fontWeight="bold" fill="#E6C76B" letterSpacing="2">
                ✨ VIBE CHECK RESULTS ✨
              </text>

              <text x="200" y="75" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="11" fill="#E6C76B" opacity="0.8" letterSpacing="1">
                GENERATED WITH NAKSHATRA NUMEROLOGY
              </text>

              {/* Core Vibe - Main Card */}
              <g transform="translate(30, 100)">
                <rect x="0" y="0" width="340" height="120" rx="16" fill="#0D1424" stroke="#E6C76B" strokeWidth="1.5" opacity="0.3" />

                <text x="20" y="35" fontFamily="system-ui, sans-serif" fontSize="11" fontWeight="bold" fill="#E6C76B" letterSpacing="1.5">
                  {t('CORE VIBE (LIFE PATH)').toUpperCase()}
                </text>

                <text x="20" y="80" fontFamily="Georgia, serif" fontSize="56" fontWeight="bold" fill="#E6C76B">
                  {result.coreVibe}
                </text>

                <text x="100" y="85" fontFamily="system-ui, sans-serif" fontSize="14" fontWeight="bold" fill="white">
                  {VIBE_ARCHETYPES[result.rootLifePath ?? 1]?.emoji} {VIBE_ARCHETYPES[result.rootLifePath ?? 1]?.label}
                </text>

                <text x="20" y="110" fontFamily="system-ui, sans-serif" fontSize="10" fill="#9CA3AF">
                  Birthday: {result.birthdayNumber}  •  Driver (Mulank): {result.mulank}
                </text>
              </g>

              {/* Lo Shu Grid */}
              <g transform="translate(30, 240)">
                <text x="0" y="20" fontFamily="system-ui, sans-serif" fontSize="11" fontWeight="bold" fill="#E6C76B" letterSpacing="1.5">
                  {t('SPIRITUAL IKKS / OP STATS (LO SHU)').toUpperCase()}
                </text>

                <g transform="translate(0, 35)">
                  {LO_SHU_ORDER.map((digit, idx) => {
                    const count = result.loShuCounts[digit] || 0;
                    const col = idx % 3;
                    const row = Math.floor(idx / 3);
                    const x = col * 105 + 10;
                    const y = row * 80;
                    const isPresent = count > 0;
                    const isRepeated = count > 1;

                    return (
                      <g key={digit} transform={`translate(${x}, ${y})`}>
                        <rect x="0" y="0" width="90" height="70" rx="12"
                          fill={isPresent ? (isRepeated ? '#E6C76B' : '#1E2B41') : '#0D1424'}
                          stroke={isPresent ? '#E6C76B' : '#374151'}
                          strokeWidth={isRepeated ? 2 : 1}
                          opacity={isPresent ? 1 : 0.5} />

                        <text x="45" y="28" textAnchor="middle" fontFamily="Georgia, serif" fontSize="28" fontWeight="bold"
                          fill={isRepeated ? '#080D18' : (isPresent ? '#E6C76B' : '#6B7280')}>
                          {digit}
                        </text>

                        <text x="45" y="52" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="9" fontWeight="bold"
                          fill={isRepeated ? '#080D18' : (isPresent ? '#E6C76B' : '#6B7280')} letterSpacing="0.5">
                          {isRepeated ? `${count}× ${t('OP STAT').toUpperCase()}` : isPresent ? t('PRESENT').toUpperCase() : t('SPIRITUAL ICK').toUpperCase()}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Lo Shu Summary */}
                <g transform="translate(0, 280)">
                  <text x="0" y="15" fontFamily="system-ui, sans-serif" fontSize="10" fill="#9CA3AF">
                    {t('OP Stats')}: {getRepeatedCount(result.loShuCounts)}  •  {t('Spiritual Icks')}: {getMissingCount(result.loShuCounts)}
                  </text>
                </g>
              </g>

              {/* Name Numbers */}
              {result.nameNumbers && (
                <g transform="translate(30, 480)">
                  <rect x="0" y="0" width="340" height="70" rx="12" fill="#0D1424" stroke="#E6C76B" strokeWidth="1.5" opacity="0.3" />

                  <text x="20" y="22" fontFamily="system-ui, sans-serif" fontSize="11" fontWeight="bold" fill="#E6C76B" letterSpacing="1.5">
                    {t('MAIN CHARACTER CODE (NAME NUMBERS)').toUpperCase()}
                  </text>

                  <text x="20" y="48" fontFamily="system-ui, sans-serif" fontSize="12" fill="white">
                    {t('Chaldean (OG)')}: <tspan fill="#E6C76B" fontWeight="bold">{result.nameNumbers.chaldean}</tspan>   •   {t('Pythagorean (Standard)')}: <tspan fill="#E6C76B" fontWeight="bold">{result.nameNumbers.pythagorean}</tspan>
                  </text>

                  <text x="20" y="62" fontFamily="system-ui, sans-serif" fontSize="9" fill="#9CA3AF">
                    {t('Spelling tweaks = Glow Up your vibration')}
                  </text>
                </g>
              )}

              {/* Footer */}
              <g transform="translate(30, 540)">
                <text x="170" y="0" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="10" fill="#6B7280">
                  {t('Made with 💫 at nakshatranumerology.in  •  Not a prediction — a vibe check')}
                </text>
              </g>
            </svg>

            {/* Text fallback for sharing */}
            <div className="mt-4 p-4 rounded-xl bg-slate-900/50 border border-slate-700">
              <p className="text-xs font-semibold text-slate-400 mb-2">{t('Copy this text to share:')}</p>
              <textarea
                readOnly
                rows={6}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-slate-200 focus:outline-none"
                value={shareText}
                onClick={(e) => (e.target as HTMLTextAreaElement).select()}
              />
            </div>
          </div>
        </div>
      )}

      {!result && !birthDate && (
        <div className="mt-8 text-center">
          <Sparkles className="mx-auto mb-4 text-slate-600" size={48} />
          <p className="text-slate-400">{t('Enter your birth date above to generate your personalized Vibe Card.')}</p>
        </div>
      )}
    </section>
  );
}

export default VibeCardGenerator;