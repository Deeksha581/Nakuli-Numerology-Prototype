
import {
  Sparkles,
  Moon,
  Grid3X3,
  Calculator,
  ArrowRight,
  Heart,
  Hash,
  Share2,
  Download,
} from 'lucide-react';

import { Link, Navigate, useLocation } from 'react-router-dom';
import { NumerologyCalculator } from '../components/NumerologyCalculator';
import { KUNDALI_CALCULATOR, NUMEROLOGY_CALCULATORS } from '../data/numerologyCalculators';
import { useLanguage } from '../i18n/LanguageContext';

const explanations = [
  {
    title: 'Angel Numbers → Cosmic Winks',
    text: 'Seeing 1111, 444, 888? The universe is winking at you. Enter a repeated 3–6 digit sequence to see its traditional symbolic theme — cosmic winks, not predictions. Your Main Character Era might be loading.',
  },
  {
    title: 'Name Numerology → Main Character Code',
    text: 'Your name holds a vibration code. Compare Chaldean (ancient/OG) and Pythagorean (modern/standard) name numbers. Spelling tweaks = Glow Up your vibration. Luckmaxxing activated.',
  },
  {
    title: 'Lo Shu Grid → Spiritual Ick / OP Stats',
    text: 'Your birth date digits mapped to a 3×3 grid. Missing numbers = your Spiritual Icks (growth edges). Repeated numbers = your OP Stats (strengths). Not a flaw — a feature map.',
  },
  {
    title: 'Match Maker → Green Flag Scanner',
    text: 'Compare two Life Path numbers from birth dates. Green Flag = vibe aligns. Beige Flag = neutral. Red Flag = friction zones. Not a verdict — a vibe check for situationships or soulmates.',
  },
  {
    title: 'Vehicle Number → Whip Vibe Check',
    text: 'Your ride has a vibration too. Reduce registration digits to a single number. Whip Vibe Check for safe journeys. Letters ignored, energy counted.',
  },
];

const popularCalculators = [
  ['Numerology Calculator by Date of Birth', '/free-numerology-report'],
  ['Numerology Name Calculator', '/calculators/name-number-numerology'],
  ['1111 Meaning & Angel Numbers', '#angel-number'],
  ['Lo Shu Grid', '#loshu-grid'],
  ['Match Maker', '/calculators/match-maker'],
  ['Vehicle Number', '#vehicle-number'],
  ['Kundali Matching', '/kundali-matching'],
];

export function CalculatorPage() {
  const { t } = useLanguage();
  const { search } = useLocation();
  const requestedType = new URLSearchParams(search).get('type');
  if (requestedType === 'name') {
    return <Navigate to="/calculators/name-number-numerology" replace />;
  }
  if (requestedType === 'compatibility') {
    return <Navigate to="/calculators/match-maker" replace />;
  }

  return (
    <main className="min-h-screen bg-[#080D18] text-white">

      {/* Decorative background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-40 h-96 w-96 rounded-full bg-[#C59B27]/10 blur-3xl" />
        <div className="absolute -right-40 top-60 h-96 w-96 rounded-full bg-[#25334A]/40 blur-3xl" />
      </div>

      {/* Hero section */}
      <section className="relative overflow-hidden border-b border-[#C59B27]/30 bg-gradient-to-r from-[#080D18] via-[#101827] to-[#151B28]">

        <div className="mx-auto grid max-w-screen-xl items-center gap-8 px-5 py-12 md:grid-cols-[1.4fr_0.6fr] lg:px-8">

          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#111B2D] px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
              <Sparkles size={15} />
              Gen Z Numerology • Quick Vibe Checks
            </div>

            <h1 className="font-display text-3xl font-bold leading-tight text-[#F3E5AB] sm:text-4xl lg:text-5xl">
              {t('Find Your Main Character Code: Name, Birth Date & Cosmic Winks')}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#C6C9D2] sm:text-base">
              {t('Quick checks, clear math: calculate your Main Character Code (Name Number), Core Vibe (Life Path), Spiritual Icks (Lo Shu), Cosmic Winks (1111/444/888), and Green Flag compatibility. No destiny verdicts — just vibe checks.')}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#all-calculators"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-6 py-3 text-sm font-bold text-[#080D18] shadow-md transition hover:-translate-y-0.5"
              >
                {t('Run Your Vibe Checks')}
                <ArrowRight size={16} />
              </a>

              <Link
                to="/contact"
                className="rounded-xl border border-[#C59B27]/50 bg-[#111B2D] px-6 py-3 text-sm font-bold text-[#F3E5AB] transition hover:bg-[#25334A]"
              >
                {t('Book a Vibe Reading')}
              </Link>
            </div>
          </div>

          {/* Numerology decorative graphic */}
          <div className="relative mx-auto flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">

            <div className="absolute inset-2 rounded-full border border-[#C59B27]/60" />
            <div className="absolute inset-7 rounded-full border border-dashed border-[#C59B27]/60" />
            <div className="absolute inset-12 rounded-full border border-[#E6C76B]/70" />

            <div className="absolute left-3 top-14 text-3xl text-[#E6C76B]">✦</div>
            <div className="absolute right-5 top-10 text-2xl text-[#F3E5AB]">✧</div>
            <div className="absolute bottom-9 left-8 text-2xl text-[#F3E5AB]">✦</div>
            <div className="absolute bottom-12 right-5 text-3xl text-[#E6C76B]">✧</div>

            <div className="relative flex h-36 w-36 flex-col items-center justify-center rounded-full border-4 border-[#C59B27] bg-gradient-to-br from-[#25334A] to-[#080D18] text-white shadow-2xl">
              <Sparkles size={25} className="mb-2 text-[#F7D77B]" />
              <span className="font-display text-5xl font-bold">9</span>
              <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-[#F3E5AB]">
                Life Path
              </span>
            </div>

            <span className="absolute left-2 top-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-[#111B2D] text-sm font-bold text-[#E6C76B] shadow">1</span>
            <span className="absolute right-1 top-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-[#111B2D] text-sm font-bold text-[#E6C76B] shadow">3</span>
            <span className="absolute left-1/2 top-0 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-[#111B2D] text-sm font-bold text-[#E6C76B] shadow">5</span>
            <span className="absolute bottom-0 left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-[#111B2D] text-sm font-bold text-[#E6C76B] shadow">7</span>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section className="relative mx-auto grid max-w-screen-xl grid-cols-1 gap-4 px-5 py-7 sm:grid-cols-3 lg:px-8">

        {[
          ['5 Vibe Checks', 'Main Character Code, Core Vibe, Cosmic Winks, Spiritual Icks, Green Flags', Calculator],
          ['Free & Instant', 'No email, no account, browser-only calculations', Sparkles],
          ['Traditional + Gen Z', 'Chaldean/Pythagorean, Lo Shu, 36-Guna — remapped for your feed', Hash],
        ].map(([title, description, Icon]) => {
          const FeatureIcon = Icon as typeof Calculator;

          return (
            <div
              key={title as string}
              className="flex items-center gap-4 rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-5 shadow-sm"
            >
              <div className="rounded-xl bg-[#25334A] p-3 text-[#E6C76B]">
                <FeatureIcon size={25} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#F3E5AB]">
                  {t(title as string)}
                </h3>
                <p className="mt-1 text-xs text-[#B9C2D0]">
                  {t(description as string)}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Main three-column layout */}
      <div className="relative mx-auto grid max-w-screen-xl grid-cols-1 gap-6 px-5 pb-12 sm:px-8 lg:grid-cols-[210px_minmax(0,1fr)_230px]">

        {/* Left sidebar */}
        <aside className="h-fit rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-5 shadow-sm">

          <h2 className="mb-4 text-xs font-extrabold uppercase tracking-wider text-[#E6C76B]">
            Browse Calculators
          </h2>

          <nav className="flex flex-col">
            {[
              ['All Vibe Checks', '#all-calculators'],
              ['Cosmic Winks (1111/444/888)', '#angel-number'],
              ['Main Character Code (Name)', '#name-numerology'],
              ['Spiritual Icks / OP Stats (Lo Shu)', '#loshu-grid'],
              ['Green Flag Scanner (Match Maker)', '#match-maker'],
              ['Whip Vibe Check (Vehicle)', '#vehicle-number'],
              ['36-Guna Vibe Check (Kundali)', '/kundali-matching'],
              ['Shareable Vibe Card', '/vibe-card'],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="border-b border-dashed border-[#C59B27]/25 py-3 text-xs font-semibold text-[#D6D0C4] transition hover:pl-2 hover:text-[#E6C76B]"
              >
                {label}
              </a>
            ))}
          </nav>

        </aside>

        {/* Centre section */}
        <div className="min-w-0">

          <section id="working-calculator" className="scroll-mt-24">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
                Your Vibe Check Journey
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#F3E5AB]">
                Run Your Vibe Check
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#B9C2D0]">
                Pick a check below or enter your details. All calculations happen in your browser — private, instant, free.
              </p>
            </div>
            <div className="rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-4 shadow-sm sm:p-7">
              <NumerologyCalculator />
            </div>
          </section>

          <section id="all-calculators" className="scroll-mt-24">

            <div className="mb-5">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#E6C76B]">
                ✨ Free Vibe Checks
              </p>

              <h2 className="font-display mt-2 text-2xl font-bold text-[#F3E5AB] sm:text-3xl">
                {t('Explore All Vibe Checks')}
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#B9C2D0]">
                Five quick checks + 36-Guna Kundali. Each tool shows its method and where it stops. No destiny verdicts.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {NUMEROLOGY_CALCULATORS.map((tool) => {
                const Icon = tool.icon;

                return (
                  <Link
                    id={tool.id}
                    key={tool.id}
                    to={tool.href}
                    onClick={(e) => {
                      if (tool.type === 'name' || tool.type === 'compatibility') return;
                      e.preventDefault();
                      const params = new URLSearchParams(window.location.search);
                      params.set('type', tool.type);
                      window.history.pushState(
                        {},
                        '',
                        `${window.location.pathname}?${params.toString()}#working-calculator`
                      );
                      document.getElementById('working-calculator')?.scrollIntoView({ behavior: 'smooth' });
                      // Trigger a custom event to notify the calculator component
                      window.dispatchEvent(new CustomEvent('calculator-type-change', { detail: tool.type }));
                    }}
                    className="group scroll-mt-28 overflow-hidden rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#D5A84C] hover:shadow-lg"
                  >
                    <div className="flex items-center justify-between">
                      <div className="rounded-xl bg-[#25334A] p-3 text-[#E6C76B] transition group-hover:bg-[#C59B27]/20 group-hover:text-[#F3E5AB]">
                        <Icon size={24} />
                      </div>

                      <ArrowRight
                        size={18}
                        className="text-[#9AA7BA] transition group-hover:translate-x-1 group-hover:text-[#E6C76B]"
                      />
                    </div>

                    <p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-[#E6C76B]">
                      {tool.category}
                    </p>

                    <h3 className="mt-2 text-base font-bold text-[#F3E5AB]">
                      {t(tool.title)}
                    </h3>

                    <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
                      {t(tool.description)}
                    </p>

                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#E6C76B]">
                      {t('Explore Tool')} <ArrowRight size={13} />
                    </span>
                  </Link>
                );
              })}
              <Link
                to="/free-numerology-report"
                className="group scroll-mt-28 overflow-hidden rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#D5A84C] hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-[#25334A] p-3 text-[#E6C76B]">
                    <Calculator size={24} />
                  </div>
                  <ArrowRight
                    size={18}
                    className="text-[#9AA7BA] transition group-hover:translate-x-1 group-hover:text-[#E6C76B]"
                  />
                </div>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-[#E6C76B]">
                  Birth Numerology
                </p>
                <h3 className="mt-2 text-base font-bold text-[#F3E5AB]">
                  Numerology Calculator by Date of Birth
                </h3>
                <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
                  Calculate a Life Path number, Birthday Number and Lo Shu grid from a birth date.
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#E6C76B]">
                  Open Report <ArrowRight size={13} />
                </span>
              </Link>
              <Link
                to={KUNDALI_CALCULATOR.href}
                className="group scroll-mt-28 overflow-hidden rounded-2xl border border-[#C59B27]/40 bg-[#111B2D] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#D5A84C] hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-[#25334A] p-3 text-[#E6C76B] transition group-hover:bg-[#C59B27]/20 group-hover:text-[#F3E5AB]">
                    <KUNDALI_CALCULATOR.icon size={24} />
                  </div>
                  <ArrowRight
                    size={18}
                    className="text-[#9AA7BA] transition group-hover:translate-x-1 group-hover:text-[#E6C76B]"
                  />
                </div>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-[#E6C76B]">
                  {KUNDALI_CALCULATOR.category}
                </p>
                <h3 className="mt-2 text-base font-bold text-[#F3E5AB]">
                  {t(KUNDALI_CALCULATOR.title)}
                </h3>
                <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
                  {t(KUNDALI_CALCULATOR.description)}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#E6C76B]">
                  Open Calculator <ArrowRight size={13} />
                </span>
              </Link>
            </div>
          </section>

          {/* Explanation content */}
          <section className="mt-12">

            <h2 className="font-display text-2xl font-bold text-[#F3E5AB]">
              How Do Vibe Checks Work? (The Method, Not Magic)
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#B9C2D0]">
              Numerology uses number-reduction and letter-value systems to produce symbolic themes.
              {t('Each check below shows its math and its limits.')}
            </p>

            <div className="mt-6 space-y-4">
              {explanations.map((item, index) => (
                <article
                  key={item.title}
                  className="rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-5 shadow-sm"
                >
                  <h3 className="font-bold text-[#F3E5AB]">
                    {index + 1}. {t(item.title)}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-[#B9C2D0]">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Consultation banner */}
          <section className="mt-10 overflow-hidden rounded-2xl border border-[#C59B27]/40 bg-gradient-to-r from-[#111B2D] to-[#17243B] p-6 sm:p-8">

            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#111B2D] text-[#E6C76B] shadow-sm">
              <Sparkles size={25} />
            </div>

            <h2 className="font-display mt-4 text-2xl font-bold text-[#F3E5AB]">
              Need a Deep-Dive Vibe Reading?
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#B9C2D0]">
              Get personalised guidance for name glow-up, relationship green flags,
              career era timing, business name CEO energy, and major life decisions.
              One-to-one, no cookie-cutter scripts.
            </p>

            <Link
              to="/contact"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-3 text-sm font-bold text-[#080D18] shadow-md transition hover:-translate-y-0.5"
            >
              Book Your Vibe Reading <ArrowRight size={16} />
            </Link>
          </section>
        </div>

        {/* Right sidebar */}
        <aside className="flex h-fit flex-col gap-5">

          {/* Popular vibe checks */}
          <div className="rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-5 shadow-sm">

            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-[#C18B2E]" />
              <h2 className="text-sm font-bold text-[#F3E5AB]">
                Popular Vibe Checks
              </h2>
            </div>

            <div className="mt-4 flex flex-col">
              {[
                ['Main Character Code (Name)', '/calculators/name-number-numerology'],
                ['Core Vibe (Life Path by DOB)', '/free-numerology-report'],
                ['Cosmic Winks (1111/444/888)', '#angel-number'],
                ['Spiritual Icks / OP Stats (Lo Shu)', '#loshu-grid'],
                ['Green Flag Scanner (Match Maker)', '/calculators/match-maker'],
                ['Whip Vibe Check (Vehicle)', '#vehicle-number'],
                ['36-Guna Vibe Check (Kundali)', '/kundali-matching'],
                ['Shareable Vibe Card', '/vibe-card'],
              ].map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  className="border-b border-dashed border-[#C59B27]/25 py-3 text-xs font-semibold text-[#D6D0C4] transition hover:pl-2 hover:text-[#E6C76B]"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          {/* Core Vibe Numbers 1–9 */}
          <div className="rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-5 shadow-sm">

            <div className="flex items-center gap-2 text-[#E6C76B]">
              <Grid3X3 size={22} />
              <h2 className="text-sm font-bold text-[#F3E5AB]">
                Core Vibe Numbers 1–9
              </h2>
            </div>

            <p className="mt-3 text-xs leading-6 text-[#B9C2D0]">
              Each number = a Main Character archetype. 1=CEO Energy, 2=Pookie Energy, 3=Creative Genius,
              4=Built Different, 5=Chaotic Good, 6=Green Flag, 7=Mysterious/Deep, 8=Sigma Grindset, 9=Old Soul.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                [1, 'CEO'],
                [2, 'Pookie'],
                [3, 'Creative'],
                [4, 'Built Diff'],
                [5, 'Chaotic Good'],
                [6, 'Green Flag'],
                [7, 'Deep Thinker'],
                [8, 'Sigma'],
                [9, 'Old Soul'],
              ].map(([number, label]) => (
                <div
                  key={number}
                  className="flex flex-col items-center justify-center rounded-lg border border-[#C59B27]/25 bg-[#25334A] text-xs font-bold text-[#F3E5AB] p-2"
                >
                  <span className="text-lg">{number}</span>
                  <span className="text-[9px] uppercase tracking-wide">{label}</span>
                </div>
              ))}
            </div>

            <Link
              to="/blog"
              className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#E6C76B]"
            >
              Read Number Archetypes <ArrowRight size={13} />
            </Link>
          </div>

          {/* Deep-dive vibe reading */}
          <div className="rounded-2xl border border-[#C59B27]/40 bg-gradient-to-br from-[#17243B] to-[#111B2D] p-5">

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#111B2D] text-[#E6C76B] shadow-sm">
              <Sparkles size={23} />
            </div>

            <h2 className="mt-3 text-base font-bold text-[#F3E5AB]">
              Deep-Dive Vibe Reading
            </h2>

            <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
              Name glow-up, relationship green flags, career era timing, business CEO energy.
              One-to-one on Zoom, WhatsApp, or phone. No scripts — just your numbers.
            </p>

            <Link
              to="/contact"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#C59B27] px-4 py-2.5 text-xs font-bold text-[#080D18] transition hover:bg-[#E6C76B]"
            >
              Book Your Reading <ArrowRight size={13} />
            </Link>
          </div>

        </aside>
      </div>

    </main>
  );
}
