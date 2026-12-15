import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link } from 'react-router-dom';
import { HomeExtraSections } from './HomeExtraSections';
import {
  Calculator,
  CalendarDays,
  Hash,
  Star,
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
  Car,
  Smartphone,
  MessageSquarePlus,
  ShieldCheck,
} from 'lucide-react';
import GenZPricingSection from '../components/GenZPricingSection';
import { api } from '../api/client';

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

const DEFAULT_QUERIES: VisitorQueryComment[] = [
  {
    id: 'q-home-1',
    author: 'Ananya R.',
    topic: "Women's 50% Offer",
    comment:
      'How does admin verification work for the Women 50% offer on compatibility packages?',
    createdAt: 'Recently',
    adminReply:
      "Select Female and check the Women's 50% Offer option during verification. Admin confirms eligibility before final payment.",
    repliedAt: 'Admin',
  },
  {
    id: 'q-home-2',
    author: 'Karthik M.',
    topic: 'General Question',
    comment:
      'Can I check my Life Path number here first and then book a personal consultation?',
    createdAt: 'Recently',
  },
];

const tools = [
  {
    title: 'Life Path Number',
    description: 'Discover your life purpose using your date of birth.',
    icon: Star,
    tag: 'FREE',
  },
  {
    title: 'Birth Number',
    description: 'Understand your personality and natural strengths.',
    icon: Hash,
    tag: 'FREE',
  },
  {
    title: 'Name Numerology',
    description: 'Explore the numerical value and vibration of your name.',
    icon: UserRound,
    tag: 'FREE',
  },
  {
    title: 'Lo Shu Grid',
    description: 'Explore present, missing and repeated numbers.',
    icon: Calculator,
    tag: 'FREE',
  },
  {
    title: 'Mobile Number',
    description: 'Check the numerological value of your mobile number.',
    icon: Smartphone,
    tag: 'FREE',
  },
  {
    title: 'Vehicle Number',
    description: 'Explore the number value of your vehicle registration.',
    icon: Car,
    tag: 'FREE',
  },
  {
    title: 'Business Name',
    description: 'Discover the numerical value of your business name.',
    icon: Building2,
    tag: 'EXPLORE',
  },
  {
    title: 'Personal Year',
    description: 'Explore your personal year number and its meaning.',
    icon: CalendarDays,
    tag: 'PREMIUM',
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

function reduceNumber(value: number): number {
  while (value > 9) {
    value = String(value)
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return value;
}

function calculateLifePath(date: string): number | null {
  if (!date) return null;
  const digits = date.replaceAll('-', '');
  if (digits.length !== 8) return null;

  return reduceNumber(
    digits.split('').reduce((sum, digit) => sum + Number(digit), 0)
  );
}

function getApiBaseUrl(): string {
  const clientWithBase = api as unknown as { baseUrl?: string; apiUrl?: string };
  if (clientWithBase.baseUrl) return clientWithBase.baseUrl.replace(/\/+$/, '');
  if (clientWithBase.apiUrl) return clientWithBase.apiUrl.replace(/\/+$/, '');
  return 'http://localhost:3001';
}

export function HomePage() {
  const [dob, setDob] = useState('');
  const [lifePath, setLifePath] = useState<number | null>(null);

  const [comments, setComments] = useState<VisitorQueryComment[]>(() => {
    try {
      const raw = localStorage.getItem(COMMENTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as VisitorQueryComment[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#11152B] via-[#17112F] to-[#080D18]">
        <div className="pointer-events-none absolute -right-20 top-10 h-80 w-80 rounded-full bg-purple-700/20 blur-[100px]" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-yellow-500/10 blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:px-8 lg:py-24">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E6C76B]/30 bg-[#E6C76B]/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
              <Sparkles size={15} />
              Nagaika • Nakuli Numerology
            </div>

            <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Discover the Power of Your
              <span className="mt-2 block text-[#E6C76B]">Numbers</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 md:text-lg">
              Discover your birth number, life path, name numerology and personal
              number patterns. Explore traditional numerology guidance for your
              personal and professional journey.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/calculators"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-6 py-3.5 font-bold text-[#111827] shadow-lg transition hover:-translate-y-1"
              >
                Explore Calculators
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/enquiry"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E6C76B]/60 px-6 py-3.5 font-semibold text-[#E6C76B] transition hover:bg-[#E6C76B]/10"
              >
                Book Consultation
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-7 text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="text-[#E6C76B]" size={17} />
                Free Numerology Tools
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="text-[#E6C76B]" size={17} />
                Personal Guidance
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute inset-5 rounded-full bg-[#C59B27]/20 blur-3xl" />

            <div className="relative rounded-[2rem] border border-[#E6C76B]/30 bg-[#11152B]/80 p-7 shadow-2xl backdrop-blur-xl sm:p-10">
              <div className="text-center">
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#E6C76B]">
                  The World of Numerology
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold">
                  Numbers 1–9
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Every number carries a unique traditional meaning.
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
                    <div className="mt-1 text-xs text-slate-300">{name}</div>
                  </Link>
                ))}
              </div>

              <div className="mt-7 rounded-xl border border-[#E6C76B]/20 bg-[#E6C76B]/10 p-4 text-center">
                <Sparkles className="mx-auto mb-2 text-[#E6C76B]" />
                <p className="text-sm text-slate-200">
                  Explore your numbers. Understand yourself.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <GenZPricingSection />

      {/* QUICK LIFE PATH CALCULATOR */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-[#E6C76B]/25 bg-gradient-to-r from-[#17172E] to-[#211936] p-7 md:grid-cols-2 md:p-10">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-[#E6C76B]">
              Free Numerology Calculator
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">
              Find Your Life Path Number
            </h2>
            <p className="mt-4 leading-7 text-slate-300">
              Enter your date of birth to calculate your life path number using a
              traditional digit-reduction method.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D1424] p-6">
            <label className="mb-3 block text-sm font-semibold text-slate-200">
              Your Date of Birth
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
              Calculate My Number
            </button>

            {lifePath !== null && (
              <div className="mt-5 rounded-xl border border-[#E6C76B]/40 bg-[#E6C76B]/10 p-5 text-center">
                <p className="text-sm text-slate-300">Your Life Path Number</p>
                <div className="my-2 font-display text-6xl font-bold text-[#E6C76B]">
                  {lifePath}
                </div>
                <p className="font-semibold text-white">
                  {lifePaths[lifePath - 1][1]}
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  {lifePaths[lifePath - 1][2]}
                </p>
                <Link
                  to="/calculators"
                  className="mt-4 inline-block text-sm font-semibold text-[#E6C76B] underline"
                >
                  Explore More Calculators
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <div className="mb-9 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-[#E6C76B]">
            Simple and Easy
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">
            How It Works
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
              <h3 className="mt-4 text-xl font-bold">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                {description}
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
                Explore different numerology calculations in one place.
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
                  to="/calculators"
                  key={tool.title}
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
                    Explore Feature <ArrowRight size={16} />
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
              Why Choose Nagaika, Nakuli?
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
          <Link
            to="/blog"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#E6C76B] px-6 py-3 font-semibold text-[#E6C76B] hover:bg-[#E6C76B]/10"
          >
            Read Articles <ArrowRight size={18} />
          </Link>
        </div>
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
            Start with our free numerology tools or book a personal consultation
            to explore your numerology profile.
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