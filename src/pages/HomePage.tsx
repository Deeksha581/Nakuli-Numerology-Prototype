import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link } from 'react-router-dom';
import { HomeExtraSections } from './HomeExtraSections';
import {
  Calculator,
  CalendarDays,
  Heart,
  Hash,
  MessageCircle,
  Phone,
  Video,
  BookOpen,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Clock,
  CheckCircle2,
  MessageSquarePlus,
  ShieldCheck,
  Grid3X3,
  Share2,
} from 'lucide-react';
import { NumerologyPricingSection } from '../components/NumerologyPricingSection';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../api/client';
import type { GalleryMediaItem } from '../types';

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

const homepageRecommendations = [
  {
    title: 'Main Character Code (Name)',
    description: 'Your name\'s vibration code. Compare Chaldean (OG) vs Pythagorean (Standard). Spelling tweaks = Glow Up.',
    href: '/calculators/name-number-numerology',
    icon: Hash,
  },
  {
    title: '36-Guna Vibe Check (Kundali)',
    description: 'Traditional 36-point Ashtakoota. Green Flags = aligned. Beige = neutral. Red = friction. Not a verdict.',
    href: '/kundali-matching',
    icon: Heart,
  },
  {
    title: 'Green Flag Scanner (Match Maker)',
    description: 'Compare two Core Vibes (Life Paths). Green Flag / Beige Flag / Red Flag. Situationship or soulmate?',
    href: '/calculators/match-maker',
    icon: MessageCircle,
  },
  {
    title: 'Cosmic Winks (1111/444/888)',
    description: 'Universe winking at you. 1111=Main Character Era, 444=Protection, 888=Money Magnet. Symbolic, not predictive.',
    href: '/calculators?type=angel#working-calculator',
    icon: Sparkles,
  },
  {
    title: 'Spiritual Icks / OP Stats (Lo Shu)',
    description: 'Birth date digits in 3×3 grid. Missing = Spiritual Icks (growth edges). Repeated = OP Stats (strengths).',
    href: '/calculators?type=loshu#working-calculator',
    icon: Grid3X3,
  },
  {
    title: 'Shareable Vibe Card',
    description: 'Generate your personal Vibe Card with Core Vibe, Driver, Lo Shu, and Name Numbers. Download SVG or share text.',
    href: '/vibe-card',
    icon: Share2,
  },
];

const browseCategories = [
  { label: 'Gen Z Vibe Checks', href: '/gen-z-numerology', icon: Sparkles },
  { label: 'All Vibe Checks', href: '/calculators', icon: Sparkles },
  { label: 'Calculators', href: '/calculators', icon: Calculator },
  { label: 'Green Flag Scanner', href: '/calculators/match-maker', icon: Heart },
  { label: 'Main Character Code', href: '/calculators/name-number-numerology', icon: Hash },
  { label: 'Learn Vibe Guides', href: '/numerology-guides', icon: BookOpen },
  { label: 'Deep-Dive Readings', href: '/services', icon: CalendarDays },
];

const featuredNumerology = [
  {
    eyebrow: 'Main Character Code (Name)',
    title: 'Find Your Main Character Code',
    description: 'Compare Chaldean (OG) vs Pythagorean (Standard). Spelling tweaks = Glow Up your vibration.',
    href: '/calculators/name-number-numerology',
    cta: 'Get My Main Character Code',
  },
  {
    eyebrow: 'Cosmic Winks (1111/444/888)',
    title: 'Decode Cosmic Winks',
    description: 'Universe winking at you. 1111=Main Character Era, 444=Protection, 888=Money Magnet. Symbolic, not predictive.',
    href: '/calculators?type=angel#working-calculator',
    cta: 'Check Cosmic Winks',
  },
  {
    eyebrow: '36-Guna Vibe Check (Kundali)',
    title: 'See Your 36-Guna Vibe Check',
    description: 'Traditional Ashtakoota breakdown. Green Flags = aligned. Beige = neutral. Red = friction zones.',
    href: '/kundali-matching',
    cta: 'Run 36-Guna Check',
  },
  {
    eyebrow: 'Green Flag Scanner (Match Maker)',
    title: 'Compare Core Vibes',
    description: 'Two Life Paths compared. Green Flag / Beige Flag / Red Flag. Not a verdict — a vibe check.',
    href: '/calculators/match-maker',
    cta: 'Scan Green Flags',
  },
  {
    eyebrow: 'Core Vibe Check (DOB)',
    title: 'Get Your Core Vibe Snapshot',
    description: 'Life Path, Birthday Number, Driver (Mulank), Lo Shu Spiritual Icks/OP Stats. Math shown, no verdicts.',
    href: '/free-numerology-report',
    cta: 'Run Core Vibe Check',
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
      aria-label="Featured Gen Z numerology tools"
      className="mx-auto mt-5 max-w-4xl"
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
          key={activeIndex}
          src="/media/numerology-mandala-hero.svg"
          alt=""
          className="feature-hero-image"
        />
        <div className="feature-hero-shade" />
        <div className="feature-hero-content">
          <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#F3D77C] sm:text-sm">
            {activeFeature.eyebrow}
          </span>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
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
          <nav aria-label="Browse numerology topics" className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-4">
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
              Gen Z Numerology • Quick Vibe Checks
            </div>

            <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              {t('Numerology Name Calculator')}
              <span className="mt-2 block text-[#E6C76B]">{t('Kundali Matching & Match Maker')}</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 md:text-lg">
              Quick checks, clear math, no destiny verdicts. Explore a name number calculator,
              calculate your Life Path number by date of birth, compare two Life Paths, try
              36-Guna Kundali matching, or see a Lo Shu grid.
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

      {/* AGE-BASED NUMEROLOGY STARTING POINTS */}
      <section className="bg-[#11152B] px-5 py-14 md:px-8" aria-labelledby="age-based-numerology">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-[#E6C76B]">
              Choose your starting point
            </p>
            <h2 id="age-based-numerology" className="mt-3 font-display text-3xl font-bold md:text-4xl">
              Numerology for Your Age &amp; Life Stage
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              Pick the path that feels relevant. These are navigation options, not age restrictions;
              the calculators are open to everyone and any consultation price is shown separately.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <article className="rounded-3xl border border-[#E6C76B]/40 bg-gradient-to-br from-[#211936] to-[#111B2D] p-7 sm:p-9">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
                Gen Z • Ages 18–29
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                Quick Numerology Vibe Checks
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Explore a numerology name calculator, 1111 meaning, birth-date number or Match Maker.
                Get the calculation first—no account or paid consultation required for the basic tools.
              </p>
              <Link
                to="/gen-z-numerology"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#E6C76B] px-5 py-3 font-bold text-[#111827] transition hover:bg-[#C59B27]"
              >
                Explore Gen Z Numerology Guide <ArrowRight size={17} />
              </Link>
            </article>

            <article className="rounded-3xl border border-white/15 bg-[#151D31] p-7 sm:p-9">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
                Adults • Ages 30+
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                Personal Numerology &amp; Guidance
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Start with the same free name-number, birth-date and Kundali matching tools, or review
                consultation options for personal, relationship, career and business questions.
              </p>
              <Link
                to="/services"
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#E6C76B]/70 px-5 py-3 font-bold text-[#E6C76B] transition hover:bg-[#E6C76B]/10"
              >
                Explore Consultation Options <ArrowRight size={17} />
              </Link>
            </article>
          </div>
        </div>
      </section>

      <NumerologyPricingSection />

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
                Quick Numerology Vibe Checks
              </h2>
              <p className="mt-3 text-slate-400">
                Name number, Kundali, compatibility and repeating-number checks, with the method up front.
              </p>
            </div>

            <Link
              to="/calculators"
              className="flex items-center gap-2 font-semibold text-[#E6C76B] hover:underline"
            >
              View All Calculators <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {homepageRecommendations.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  to={tool.href}
                  key={tool.title}
                  className="group rounded-2xl border border-white/10 bg-[#151D31] p-6 transition hover:-translate-y-1 hover:border-[#E6C76B]/60 hover:bg-[#202943]"
                >
                  <div className="flex items-center justify-between">
                    <div className="rounded-xl bg-[#6D4B7D]/40 p-3 text-[#E6C76B]">
                      <Icon size={25} />
                    </div>
                    <span className="rounded-full bg-[#E6C76B]/10 px-3 py-1 text-[10px] font-bold text-[#E6C76B]">
                      FREE INSTANT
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
