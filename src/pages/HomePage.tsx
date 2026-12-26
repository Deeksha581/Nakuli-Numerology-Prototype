import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link } from 'react-router-dom';
import { HomeExtraSections } from './HomeExtraSections';
import {
  Calculator,
  CalendarDays,
  Heart,
  Hash,
  UserRound,
  MessageCircle,
  Phone,
  Video,
  BookOpen,
  ArrowRight,
  Sparkles,
  Clock,
  CheckCircle2,
  Building2,
  MessageSquarePlus,
  ShieldCheck,
  Wallet,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { NumerologyPricingSection } from '../components/NumerologyPricingSection';
import GenZPricingSection from '../components/GenZPricingSection';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../api/client';
import { KUNDALI_CALCULATOR, NUMEROLOGY_CALCULATORS } from '../data/numerologyCalculators';
import type { GalleryMediaItem } from '../types';
import {
  calculateDateNumbers,
  getDateParts,
  reduceToSingleDigit,
} from '../../shared/numerology.js';

interface VisitorQueryComment {
  id: string;
  author: string;
  topic: string;
  comment: string;
  createdAt: string;
  adminReply?: string;
  repliedAt?: string;
}

const COMMENTS_STORAGE_KEY = 'nakuli_visitor_queries_v1';

const DEFAULT_QUERIES: VisitorQueryComment[] = [];
const SAMPLE_QUERY_IDS = new Set(['q-home-1', 'q-home-2']);

const tools = [
  ...NUMEROLOGY_CALCULATORS.map((tool) => ({ ...tool, tag: 'FREE' })),
  { ...KUNDALI_CALCULATOR, tag: 'FREE' },
];

const homepageRecommendations = [
  {
    title: 'Angel Number Calculator',
    description: 'Explore a traditional symbolic theme for a repeating number.',
    href: '/calculators#angel-number',
    icon: Calculator,
  },
  {
    title: 'Match Maker',
    description: 'Compare two Life Path numbers with the basic numerology match tool.',
    href: '/calculators#match-maker',
    icon: MessageCircle,
  },
  {
    title: 'Kundali & Horoscope Matching',
    description: 'Explore marriage consultation packages that include Kundali analysis and horoscope matching.',
    href: '/marriage-compatibility',
    icon: Heart,
  },
  {
    title: 'Name Number Calculator',
    description: 'Explore your name number with Pythagorean and Chaldean methods.',
    href: '/calculators#name-numerology',
    icon: Hash,
  },
  {
    title: 'Lo Shu Grid Calculator',
    description: 'View repeated and missing digits from your date of birth.',
    href: '/calculators#loshu-grid',
    icon: Hash,
  },
  {
    title: 'Vehicle Number Calculator',
    description: 'Reduce the digits in a vehicle registration to a single number.',
    href: '/calculators#vehicle-number',
    icon: Calculator,
  },
  {
    title: 'Career & Education Guidance',
    description: 'Explore personal guidance options and ask about a consultation.',
    href: '/services',
    icon: BookOpen,
  },
  {
    title: 'Business & Corporate Numerology',
    description: 'Find business-oriented consultation options for names and planning.',
    href: '/services',
    icon: Building2,
  },
  {
    title: 'Learn Numerology',
    description: 'Read beginner-friendly guides to numbers and calculation methods.',
    href: '/numerology-guides',
    icon: UserRound,
  },
  {
    title: 'Customer Wallet',
    description: 'Recharge wallet balance and use it for eligible consultation bookings. Guest checkout remains available.',
    href: '/customer-wallet',
    icon: Wallet,
  },
];

const browseCategories = [
  { label: 'For You', href: '/calculators', icon: Sparkles },
  { label: 'Calculators', href: '/calculators', icon: Calculator },
  { label: 'Marriage Match', href: '/marriage-compatibility', icon: Heart },
  { label: 'Name Numbers', href: '/calculators#name-numerology', icon: Hash },
  { label: 'Learn Numerology', href: '/numerology-guides', icon: BookOpen },
  { label: 'Consultations', href: '/services', icon: CalendarDays },
];

const featuredNumerology = [
  {
    eyebrow: 'Free Numerology Tool',
    title: 'Discover Your Life Path Number',
    description: 'Explore the numerology themes calculated from your date of birth.',
    href: '/calculators',
    cta: 'Explore Calculators',
    image: '/media/numerology-mandala-hero.svg',
  },
  {
    eyebrow: 'Name Numerology',
    title: 'Find Your Name Number',
    description: 'Explore Chaldean and Pythagorean name-number calculations.',
    href: '/calculators#name-numerology',
    cta: 'Calculate Your Name Number',
    image: '/media/numerology-mandala-hero.svg',
  },
  {
    eyebrow: 'Lo Shu Numerology',
    title: 'Explore Your Lo Shu Grid',
    description: 'See repeated and missing numbers in your date of birth.',
    href: '/calculators#loshu-grid',
    cta: 'Explore the Grid',
    image: '/media/lo-shu-grid-diagram.svg',
  },
  {
    eyebrow: 'Number Meaning',
    title: 'Explore Angel Numbers',
    description: 'Read traditional numerology interpretations for repeating numbers.',
    href: '/calculators#angel-number',
    cta: 'Explore Angel Numbers',
    image: '/media/numerology-mandala-hero.svg',
  },
  {
    eyebrow: 'Numerology Guides',
    title: 'Learn the Meaning of Numbers',
    description: 'Browse beginner-friendly guides to numerology methods and number patterns.',
    href: '/numerology-guides',
    cta: 'Read Numerology Guides',
    image: '/media/gallery-consultation.svg',
  },
];

const lifePaths = [
  ['1', 'The Leader', 'Leadership, independence and ambition.'],
  ['2', 'The Diplomat', 'Cooperation, sensitivity and harmony.'],
  ['3', 'The Communicator', 'Creativity, expression and enthusiasm.'],
  ['4', 'The Builder', 'Discipline, stability and responsibility.'],
  ['5', 'The Explorer', 'Freedom, adventure and adaptability.'],
  ['6', 'The Nurturer', 'Care, family and responsibility.'],
  ['7', 'The Seeker', 'Knowledge, analysis and introspection.'],
  ['8', 'The Achiever', 'Ambition, management and achievement.'],
  ['9', 'The Humanitarian', 'Compassion, wisdom and generosity.'],
];

function calculateLifePath(date: string): number | null {
  if (!date) return null;
  const parts = getDateParts(date);
  if (!parts || parts.year < 1900 || parts.year > new Date().getFullYear()) return null;
  return calculateDateNumbers(date).lifePath;
}

function getApiBaseUrl(): string {
  // Keep public visitor questions on the same origin in local and hosted environments.
  return '';
}

function FeaturedImageCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (paused || hovered || focused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % featuredNumerology.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused, hovered, focused, reducedMotion]);

  const activeFeature = featuredNumerology[activeIndex];

  return (
    <section
      aria-label="Featured numerology tools"
      className="mt-5"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div
        className="feature-hero"
        role="group"
        aria-roledescription="slide"
        aria-label={`${activeIndex + 1} of ${featuredNumerology.length}: ${activeFeature.title}`}
      >
        <img
          key={activeFeature.image}
          src={activeFeature.image}
          alt=""
          className="feature-hero-image"
        />
        <div className="feature-hero-shade" />
        <div className="feature-hero-content">
          <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#F3D77C] sm:text-sm">
            {activeFeature.eyebrow}
          </span>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
            {activeFeature.title}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-blue-50 sm:text-base sm:leading-7">
            {activeFeature.description}
          </p>
          <Link
            to={activeFeature.href}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#A64A0A] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#FFF8E7]"
          >
            {activeFeature.cta}
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setActiveIndex((index) => (index - 1 + featuredNumerology.length) % featuredNumerology.length)}
          aria-label="Previous featured slide"
          className="feature-hero-arrow feature-hero-arrow-left"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          onClick={() => setActiveIndex((index) => (index + 1) % featuredNumerology.length)}
          aria-label="Next featured slide"
          className="feature-hero-arrow feature-hero-arrow-right"
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="mt-3 flex min-h-9 items-center justify-center gap-3">
        <div className="flex items-center gap-2" aria-label="Choose featured slide">
          {featuredNumerology.map((feature, index) => (
            <button
              key={feature.title}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show slide ${index + 1}: ${feature.title}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              className={`h-2.5 rounded-full transition-all ${
                index === activeIndex ? 'w-7 bg-[#E6C76B]' : 'w-2.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? 'Resume automatic scrolling' : 'Pause automatic scrolling'}
          className="rounded-full border border-[#E6C76B]/40 px-3 py-1 text-xs font-semibold text-[#E6C76B] hover:bg-white/5"
        >
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>
    </section>
  );
}

export function HomePage() {
  const { t } = useLanguage();
  const [dob, setDob] = useState('');
  const [lifePath, setLifePath] = useState<number | null>(null);
  const [browseSearch, setBrowseSearch] = useState('');
  const [testimonials, setTestimonials] = useState<GalleryMediaItem[]>([]);
  const [testimonialsUnavailable, setTestimonialsUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    api.getMedia()
      .then(({ gallery }) => {
        if (active) {
          setTestimonials((gallery || []).filter((item) => item.category === 'Testimonials').slice(0, 3));
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to load published testimonials:', error);
        if (active) setTestimonialsUnavailable(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const [comments, setComments] = useState<VisitorQueryComment[]>(() => {
    try {
      const raw = localStorage.getItem(COMMENTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as VisitorQueryComment[];
        if (Array.isArray(parsed)) return parsed.filter((item) => !SAMPLE_QUERY_IDS.has(item.id));
      }
    } catch {
      // Ignore storage read errors
    }
    return DEFAULT_QUERIES;
  });

  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentTopic, setCommentTopic] = useState('General Question');
  const [commentText, setCommentText] = useState('');
  const [commentNotice, setCommentNotice] = useState('');
  const [isAdminReplyMode, setIsAdminReplyMode] = useState(false);
  const [adminReplyDrafts, setAdminReplyDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(comments));
    } catch {
      // Ignore storage write errors
    }
  }, [comments]);

  useEffect(() => {
    let active = true;
    const baseUrl = getApiBaseUrl();

    fetch(`${baseUrl}/api/visitor-queries`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { queries?: VisitorQueryComment[] } | VisitorQueryComment[] | null) => {
        if (!active || !data) return;
        const list = Array.isArray(data) ? data : data.queries;
        if (Array.isArray(list) && list.length > 0) {
          setComments(list);
        }
      })
      .catch(() => {
        // Fallback to localStorage / default items if endpoint is not active yet
      });

    return () => {
      active = false;
    };
  }, []);

  const calculate = () => {
    const result = calculateLifePath(dob);
    setLifePath(result);
  };

  const searchMatches = browseSearch.trim()
    ? homepageRecommendations.filter((item) =>
        `${item.title} ${item.description}`.toLowerCase().includes(browseSearch.trim().toLowerCase())
      ).slice(0, 5)
    : [];

  async function handleCommentSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setCommentNotice('');

    const cleaned = commentText
      .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[Aadhaar Redacted]')
      .trim();

    if (!cleaned) return;

    const newComment: VisitorQueryComment = {
      id: `q-${Date.now()}`,
      author: commentAuthor.trim() || 'Visitor',
      topic: commentTopic,
      comment: cleaned,
      createdAt: 'Just now',
    };

    setComments((prev) => [newComment, ...prev]);
    setCommentText('');
    setCommentNotice('Your note has been posted below.');

    const baseUrl = getApiBaseUrl();
    try {
      await fetch(`${baseUrl}/api/visitor-queries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newComment),
      });
    } catch {
      // Kept locally in state & localStorage if backend endpoint is unavailable
    }

    try {
      if (typeof api.logSiteEvent === 'function') {
        await api.logSiteEvent('share', 'home_visitor_query_posted');
      }
    } catch {
      // Non-blocking telemetry
    }
  }

  async function handleSaveAdminReply(id: string) {
    const replyText = (adminReplyDrafts[id] ?? '').trim();
    if (!replyText) return;

    const repliedAt = 'Admin';

    setComments((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              adminReply: replyText,
              repliedAt,
            }
          : item
      )
    );
    setCommentNotice('Admin answer saved.');

    const baseUrl = getApiBaseUrl();
    try {
      await fetch(`${baseUrl}/api/visitor-queries/${encodeURIComponent(id)}/reply`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminReply: replyText, repliedAt }),
      });
    } catch {
      // Kept locally in state & localStorage if backend endpoint is unavailable
    }
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#080D18] text-white">
      <section className="no-print overflow-hidden border-y border-[#C59B27]/20 bg-[#111827]" aria-label="Popular numerology topics">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
          <div className="relative mx-auto max-w-4xl">
            <label htmlFor="numerology-site-search" className="sr-only">
              Search numerology tools, reports, and services
            </label>
            <div className="flex items-center rounded-2xl border border-[#C59B27]/40 bg-[#080D18] px-4 shadow-inner">
              <Search className="h-5 w-5 shrink-0 text-[#E6C76B]" aria-hidden="true" />
              <input
                id="numerology-site-search"
                type="search"
                value={browseSearch}
                onChange={(event) => setBrowseSearch(event.target.value)}
                placeholder="Search calculators, reports, and consultations"
                className="w-full bg-transparent px-3 py-3.5 text-sm text-white outline-none placeholder:text-slate-500"
                autoComplete="off"
              />
            </div>
            {browseSearch.trim() && (
              <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-slate-700 bg-[#0D1424] shadow-2xl">
                {searchMatches.length ? searchMatches.map((item) => (
                  <Link
                    key={item.title}
                    to={item.href}
                    onClick={() => setBrowseSearch('')}
                    className="block border-b border-slate-800 px-4 py-3 last:border-0 hover:bg-slate-800"
                  >
                    <span className="block text-sm font-semibold text-white">{item.title}</span>
                    <span className="mt-1 block text-xs text-slate-400">{item.description}</span>
                  </Link>
                )) : (
                  <p role="status" className="px-4 py-3 text-sm text-slate-400">
                    No matching numerology topics found.
                  </p>
                )}
              </div>
            )}
          </div>

          <nav aria-label="Browse numerology topics" className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-4">
            {browseCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.label}
                  to={category.href}
                  className="group flex flex-col items-center gap-2 rounded-xl px-2 py-2 text-center text-[11px] font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-[#E6C76B] sm:text-xs"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C59B27]/30 bg-[#172238] text-[#E6C76B] transition group-hover:border-[#E6C76B]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {category.label}
                </Link>
              );
            })}
          </nav>

          <FeaturedImageCarousel />
        </div>
      </section>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#11152B] via-[#17112F] to-[#080D18]">
        <div className="pointer-events-none absolute -right-20 top-10 h-80 w-80 rounded-full bg-purple-700/20 blur-[100px]" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-yellow-500/10 blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:px-8 lg:py-24">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E6C76B]/30 bg-[#E6C76B]/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
              <Sparkles size={15} />
              Garuda • Nakuli Numerology
            </div>

            <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              {t('Discover the Power of')}
              <span className="mt-2 block text-[#E6C76B]">{t('Your Number')}</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 md:text-lg">
              {t('Explore free Angel Number, Name Number, Match Maker, Lo Shu Grid and Vehicle Number calculators. Then enquire about personal, career, education, marriage or business consultations in Bengaluru or online.')}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/calculators"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-6 py-3.5 font-bold text-[#111827] shadow-lg transition hover:-translate-y-1"
              >
                {t('Explore Calculators')}
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/enquiry"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E6C76B]/60 px-6 py-3.5 font-semibold text-[#E6C76B] transition hover:bg-[#E6C76B]/10"
              >
                {t('Book Consultation')}
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-7 text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="text-[#E6C76B]" size={17} />
                {t('Free Calculators')}
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="text-[#E6C76B]" size={17} />
                {t('Personal Guidance')}
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute inset-5 rounded-full bg-[#C59B27]/20 blur-3xl" />

            <div className="relative rounded-[2rem] border border-[#E6C76B]/30 bg-[#11152B]/80 p-7 shadow-2xl backdrop-blur-xl sm:p-10">
              <div className="text-center">
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#E6C76B]">
                  {t('The World of Numerology')}
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold">
                  {t('Numbers 1–9')}
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  {t('Number meanings vary across numerology traditions.')}
                </p>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3">
                {lifePaths.map(([number, name]) => (
                  <Link
                    to="/blog"
                    key={number}
                    className="rounded-2xl border border-[#E6C76B]/20 bg-[#1C2540] p-4 text-center transition hover:border-[#E6C76B] hover:bg-[#302744]"
                  >
                    <div className="font-display text-4xl font-bold text-[#E6C76B]">
                      {number}
                    </div>
                    <div className="mt-1 text-xs text-slate-300">{t(name)}</div>
                  </Link>
                ))}
              </div>

              <div className="mt-7 rounded-xl border border-[#E6C76B]/20 bg-[#E6C76B]/10 p-4 text-center">
                <Sparkles className="mx-auto mb-2 text-[#E6C76B]" />
                <p className="text-sm text-slate-200">
                  {t('See the method. Explore a traditional theme.')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <NumerologyPricingSection />
      <GenZPricingSection />

      {/* QUICK LIFE PATH CALCULATOR */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-[#E6C76B]/25 bg-gradient-to-r from-[#17172E] to-[#211936] p-7 md:grid-cols-2 md:p-10">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-[#E6C76B]">
              {t('Free Numerology Calculator')}
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">
              {t('Find Your Life Path Number')}
            </h2>
            <p className="mt-4 leading-7 text-slate-300">
              {t('Use your date of birth with this calculator to find a Life Path number.')}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D1424] p-6">
            <label className="mb-3 block text-sm font-semibold text-slate-200">
              {t('Your Date of Birth')}
            </label>

            <input
              type="date"
              value={dob}
              onChange={(e) => {
                setDob(e.target.value);
                setLifePath(null);
              }}
              className="w-full rounded-xl border border-slate-600 bg-[#172238] px-4 py-3 text-white outline-none focus:border-[#E6C76B]"
            />

            <button
              onClick={calculate}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E6C76B] px-5 py-3 font-bold text-[#111827] transition hover:bg-[#C59B27]"
            >
              <Calculator size={18} />
              {t('Calculate My Number')}
            </button>

            {lifePath !== null && (
              <div className="mt-5 rounded-xl border border-[#E6C76B]/40 bg-[#E6C76B]/10 p-5 text-center">
                <p className="text-sm text-slate-300">{t('Your Life Path Number')}</p>
                <div className="my-2 font-display text-6xl font-bold text-[#E6C76B]">
                  {lifePath}
                </div>
                <p className="font-semibold text-white">
                  {t(lifePaths[reduceToSingleDigit(lifePath) - 1][1])}
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  {t(lifePaths[reduceToSingleDigit(lifePath) - 1][2])}
                </p>
                {lifePath === 11 || lifePath === 22 || lifePath === 33 ? (
                  <p className="mt-2 text-xs text-[#E6C76B]">
                    {t('Master Number preserved by the selected calculation method.')}
                  </p>
                ) : null}
                <Link
                  to="/calculators"
                  className="mt-4 inline-block text-sm font-semibold text-[#E6C76B] underline"
                >
                  {t('Explore More Calculators')}
                </Link>
              </div>
            )}
            <Link to="/free-numerology-report" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E6C76B]/60 px-5 py-3 text-sm font-semibold text-[#F3E5AB] transition hover:bg-[#E6C76B]/10">
              {t('Create a Free Birth Date Report')} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <div className="mb-9 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-[#E6C76B]">
            {t('Simple and Easy')}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">
            {t('How It Works')}
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            [
              '01',
              'Enter Your Details',
              'Enter your name or date of birth in the numerology tool.',
            ],
            [
              '02',
              'Discover Your Numbers',
              'Explore your birth number, life path and name number.',
            ],
            [
              '03',
              'Consult Our Expert',
              'Book a personal consultation for detailed guidance.',
            ],
          ].map(([number, title, description]) => (
            <div
              key={number}
              className="rounded-2xl border border-white/10 bg-[#111B2D] p-7 transition hover:-translate-y-1 hover:border-[#E6C76B]/50"
            >
              <span className="font-display text-4xl font-bold text-[#E6C76B]">
                {number}
              </span>
              <h3 className="mt-4 text-xl font-bold">{t(title)}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                {t(description)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FREE NUMEROLOGY TOOLS */}
      <section className="bg-[#0D1424] py-16">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#E6C76B]">
                Discover Your Numbers
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">
                Free Numerology Tools
              </h2>
              <p className="mt-3 text-slate-400">
                The same five numerology calculators and separate 36-Guna Kundali tool are available on the calculators page.
              </p>
            </div>

            <Link
              to="/calculators"
              className="flex items-center gap-2 font-semibold text-[#E6C76B] hover:underline"
            >
              View All Calculators <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  to={tool.href}
                  key={tool.id}
                  className="group rounded-2xl border border-white/10 bg-[#151D31] p-6 transition hover:-translate-y-1 hover:border-[#E6C76B]/60 hover:bg-[#202943]"
                >
                  <div className="flex items-center justify-between">
                    <div className="rounded-xl bg-[#6D4B7D]/40 p-3 text-[#E6C76B]">
                      <Icon size={25} />
                    </div>
                    <span className="rounded-full bg-[#E6C76B]/10 px-3 py-1 text-[10px] font-bold text-[#E6C76B]">
                      {tool.tag}
                    </span>
                  </div>

                  <h3 className="mt-6 text-lg font-bold group-hover:text-[#E6C76B]">
                    {tool.title}
                  </h3>
                  <p className="mt-3 min-h-12 text-sm leading-6 text-slate-400">
                    {tool.description}
                  </p>
                  <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-[#E6C76B]">
                    Open Calculator <ArrowRight size={16} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ONLINE CONSULTATION (Single Clean Section) */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="overflow-hidden rounded-3xl border border-[#E6C76B]/30 bg-gradient-to-br from-[#272044] to-[#101A30] p-8 md:p-12">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#E6C76B]">
                Connect From Anywhere
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold md:text-4xl">
                Book Your Online Consultation
              </h2>
              <p className="mt-5 leading-8 text-slate-300">
                Cannot visit in person? Connect with our numerologist through an
                online consultation. Choose your preferred consultation method
                when submitting your enquiry.
              </p>

              <div className="mt-7 space-y-4 text-sm text-slate-200">
                <div className="flex items-center gap-3">
                  <Video className="text-[#E6C76B]" />
                  Zoom or Google Meet video consultation
                </div>
                <div className="flex items-center gap-3">
                  <MessageCircle className="text-[#E6C76B]" />
                  WhatsApp consultation
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="text-[#E6C76B]" />
                  Phone consultation
                </div>
                <div className="flex items-center gap-3">
                  <CalendarDays className="text-[#E6C76B]" />
                  Appointment request
                </div>
              </div>

              <Link
                to="/enquiry"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#E6C76B] px-6 py-3.5 font-bold text-[#111827] hover:bg-[#C59B27]"
              >
                Schedule Consultation <ArrowRight size={18} />
              </Link>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#0D1424]/70 p-8 text-center">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-[#E6C76B]/40 bg-[#E6C76B]/10">
                <Video size={43} className="text-[#E6C76B]" />
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold">
                One-to-One Guidance
              </h3>
              <p className="mt-3 leading-7 text-slate-400">
                A convenient way to discuss your numerology questions privately
                from your home.
              </p>
              <div className="mt-6 flex items-center justify-center gap-2 text-sm text-[#E6C76B]">
                <Clock size={17} /> By appointment
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-[#0D1424] py-16">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mb-9 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-[#E6C76B]">
              Our Commitment
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">
              Why Choose Garuda Nakuli?
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              [
                'Personalised Guidance',
                'Numerology consultation based on your name and date of birth.',
              ],
              [
                'Online & Offline Support',
                'Connect through phone, WhatsApp, Zoom or in-person appointments.',
              ],
              [
                'Honest Consultation',
                'Traditional numerology as reflective guidance, without promises or guarantees.',
              ],
            ].map(([title, description]) => (
              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-[#151D31] p-7 text-center"
              >
                <CheckCircle2 className="mx-auto text-[#E6C76B]" size={34} />
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LEARNING AND BLOG */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#E6C76B]/20 bg-[#17172D] p-8 md:flex-row md:items-center md:p-10">
          <div>
            <div className="flex items-center gap-3 text-[#E6C76B]">
              <BookOpen size={22} />
              <span className="text-xs font-bold uppercase tracking-widest">
                Learn Numerology
              </span>
            </div>
            <h2 className="mt-4 font-display text-3xl font-bold">
              Learn the Meaning Behind Numbers
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-slate-400">
              Explore numerology articles, life path meanings, birth numbers,
              name numbers and traditional numerology concepts.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/blog" className="inline-flex items-center gap-2 rounded-xl border border-[#E6C76B] px-5 py-3 font-semibold text-[#E6C76B] hover:bg-[#E6C76B]/10">Life Path Articles <ArrowRight size={18} /></Link>
            <Link to="/numerology-guides" className="inline-flex items-center gap-2 rounded-xl bg-[#E6C76B] px-5 py-3 font-semibold text-slate-950 hover:bg-[#C59B27]">Learning Guides <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      {/* RECOMMENDED STARTING POINTS */}
      <section className="bg-[#0D1424] px-5 py-16 md:px-8" aria-labelledby="recommended-starting-points">
        <div className="mx-auto max-w-7xl">
          <div className="mb-9 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-[#E6C76B]">
              Explore by Goal
            </p>
            <h2 id="recommended-starting-points" className="mt-3 font-display text-3xl font-bold md:text-4xl">
              Recommended Numerology Tools &amp; Guidance
            </h2>
            <p className="mx-auto mt-3 max-w-2xl leading-7 text-slate-400">
              Choose a starting point, from a free calculator to a personal or business consultation.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {homepageRecommendations.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  to={item.href}
                  className="group rounded-2xl border border-white/10 bg-[#151D31] p-6 transition hover:-translate-y-1 hover:border-[#E6C76B]/60"
                >
                  <Icon className="text-[#E6C76B]" size={27} />
                  <h3 className="mt-4 text-lg font-bold group-hover:text-[#E6C76B]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{item.description}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#E6C76B]">
                    Explore <ArrowRight size={16} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* PUBLISHED TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8" aria-labelledby="client-testimonials">
        <div className="mb-9 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-[#E6C76B]">
            Client Experiences
          </p>
          <h2 id="client-testimonials" className="mt-3 font-display text-3xl font-bold md:text-4xl">
            Testimonials
          </h2>
          <p className="mx-auto mt-3 max-w-2xl leading-7 text-slate-400">
            Published feedback from the Testimonials gallery.
          </p>
        </div>

        {testimonialsUnavailable ? (
          <p role="status" className="rounded-2xl border border-slate-700 bg-[#111B2D] p-6 text-center text-sm text-slate-400">
            Testimonials are temporarily unavailable. Please try again later.
          </p>
        ) : testimonials.length > 0 ? (
          <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2">
            {testimonials.map((item) => (
              <article key={item.id} className="min-w-[280px] snap-start overflow-hidden rounded-2xl border border-white/10 bg-[#151D31]">
                {item.imageUrl && (
                  <img src={item.imageUrl} alt={item.title} loading="lazy" className="aspect-video w-full object-cover" />
                )}
                <div className="p-6">
                  <MessageCircle className="text-[#E6C76B]" size={22} />
                  <h3 className="mt-3 text-lg font-bold">{item.title}</h3>
                  {item.caption && <p className="mt-2 text-sm leading-6 text-slate-300">{item.caption}</p>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-700 bg-[#111B2D] p-6 text-center text-sm text-slate-400">
            No testimonials have been published yet. Add genuine customer feedback in the Media gallery to show it here.
          </p>
        )}
      </section>

      {/* GALLERY & INTERACTIVE LIFE PATH EXPLORER */}
      <HomeExtraSections />

      {/* VISITOR NOTES & QUICK QUESTIONS (with Admin Reply support) */}
      <section className="mx-auto max-w-7xl px-5 pb-16 md:px-8">
        <div className="rounded-3xl border border-[#C59B27]/40 bg-[#101827] p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <MessageSquarePlus className="h-5 w-5 text-[#FFD700]" />
              <h2 className="font-display text-2xl font-bold text-white">
                Visitor Notes &amp; Quick Questions
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setIsAdminReplyMode((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C59B27]/60 bg-[#172238] px-3.5 py-1.5 text-xs font-bold text-[#E6C76B] transition hover:border-[#FFD700] hover:text-[#FFD700]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{isAdminReplyMode ? 'Close Admin Mode' : 'Admin Reply'}</span>
            </button>
          </div>

          <p className="mt-1.5 text-sm text-slate-400">
            Have a question about numerology tools, compatibility packages, or the Women&apos;s 50% offer? Leave a note below.
          </p>

          <form onSubmit={handleCommentSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                placeholder="Your name (optional)"
                className="rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFD700] focus:outline-none"
              />
              <select
                value={commentTopic}
                onChange={(e) => setCommentTopic(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFD700] focus:outline-none"
              >
                <option value="General Question">General Question</option>
                <option value="Women's 50% Offer">Women&apos;s 50% Offer</option>
                <option value="Ashtakoota & Numerology">Ashtakoota &amp; Numerology</option>
                <option value="Financial & Loan Analysis">Financial &amp; Loan Analysis</option>
              </select>
            </div>

            <textarea
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write your comment or question..."
              className="w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFD700] focus:outline-none"
            />

            {commentNotice && (
              <p className="text-xs font-semibold text-emerald-400">{commentNotice}</p>
            )}

            <button
              type="submit"
              className="rounded-xl bg-[#FFD700] px-5 py-2.5 text-xs font-black text-[#080E1B] transition hover:bg-[#E6C76B]"
            >
              Post Note
            </button>
          </form>

          <div className="mt-6 space-y-3 border-t border-slate-800 pt-5">
            {comments.map((entry) => {
              const draftValue =
                adminReplyDrafts[entry.id] !== undefined
                  ? adminReplyDrafts[entry.id]
                  : entry.adminReply ?? '';

              return (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-slate-800 bg-[#172238] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#FFD700]">{entry.author}</span>
                    <span className="rounded-full bg-[#080E1B] px-2.5 py-0.5 text-[11px] text-amber-200">
                      {entry.topic}
                    </span>
                    <span className="text-slate-400">{entry.createdAt}</span>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-slate-200">
                    {entry.comment}
                  </p>

                  {entry.adminReply && (
                    <div className="mt-3 rounded-xl border border-[#C59B27]/50 bg-[#080E1B] p-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#E6C76B]">
                        Admin Answer {entry.repliedAt ? `• ${entry.repliedAt}` : ''}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-amber-100 sm:text-sm">
                        {entry.adminReply}
                      </p>
                    </div>
                  )}

                  {isAdminReplyMode && (
                    <div className="mt-3 flex flex-col gap-2 border-t border-slate-700/80 pt-3 sm:flex-row">
                      <input
                        type="text"
                        value={draftValue}
                        onChange={(e) =>
                          setAdminReplyDrafts((prev) => ({
                            ...prev,
                            [entry.id]: e.target.value,
                          }))
                        }
                        placeholder="Type admin answer to this query..."
                        className="flex-1 rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-xs text-white focus:border-[#FFD700] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveAdminReply(entry.id)}
                        className="rounded-xl bg-[#C59B27] px-4 py-2 text-xs font-black text-[#080E1B] transition hover:bg-[#E6C76B]"
                      >
                        Save Answer
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-16">
        <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-r from-[#B88B24] to-[#E6C76B] px-7 py-12 text-center text-[#111827] md:px-12">
          <Sparkles className="mx-auto mb-4" size={35} />
          <h2 className="font-display text-3xl font-bold md:text-4xl">
            Ready to Explore Your Numbers?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-7 text-[#302719]">
            Try a free numerology tool or ask about a consultation for your personal or professional questions.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              to="/calculators"
              className="rounded-xl bg-[#111827] px-6 py-3 font-bold text-white hover:bg-[#253047]"
            >
              Explore Calculators
            </Link>
            <Link
              to="/enquiry"
              className="rounded-xl border border-[#111827] px-6 py-3 font-bold text-[#111827] hover:bg-black/5"
            >
              Book Consultation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
