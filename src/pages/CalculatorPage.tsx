
import {
  Sparkles,
  Moon,
  Grid3X3,
  Calculator,
  ArrowRight,
} from 'lucide-react';

import { Link } from 'react-router-dom';
import { NumerologyCalculator } from '../components/NumerologyCalculator';
import { KUNDALI_CALCULATOR, NUMEROLOGY_CALCULATORS } from '../data/numerologyCalculators';
import { useLanguage } from '../i18n/LanguageContext';

const explanations = [
  {
    title: 'Angel Numbers',
    text: 'Enter a repeating sequence of three to six digits to view a traditional symbolic theme associated with that repeated digit. These interpretations are beliefs, not predictions.',
  },
  {
    title: 'Name Number Calculator',
    text: 'Name numerology assigns numerical values to the letters in a name. Pythagorean and Chaldean numerology use different letter-value systems and interpretations.',
  },
  {
    title: 'Lo Shu Grid',
    text: 'The Lo Shu Grid arranges the digits of a date of birth in a traditional 3 × 3 pattern. It is used to examine repeated, present and missing digits.',
  },
  {
    title: 'Match Maker',
    text: 'Enter two birth dates to calculate each person’s Life Path number and see the combined number.',
  },
  {
    title: 'Vehicle Number Calculator',
    text: 'The vehicle tool adds the digits in a registration number and reduces the total to a single digit. Letters are ignored.',
  },
];

const popularCalculators = [
  ['Angel Number', '#angel-number'],
  ['Name Numerology', '#name-numerology'],
  ['Lo Shu Grid', '#loshu-grid'],
  ['Match Maker', '#match-maker'],
  ['Vehicle Number', '#vehicle-number'],
  ['Kundali Matching', '/kundali-matching'],
];

export function CalculatorPage() {
  const { t } = useLanguage();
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
              Garuda Nakuli Numerology
            </div>

            <h1 className="font-display text-3xl font-bold leading-tight text-[#F3E5AB] sm:text-4xl lg:text-5xl">
              {t('Free Numerology & Kundali Calculators')}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#C6C9D2] sm:text-base">
              {t('Explore five free numerology tools and a separate 36-Guna Kundali Matching calculator.')}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#all-calculators"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-6 py-3 text-sm font-bold text-[#080D18] shadow-md transition hover:-translate-y-0.5"
              >
                {t('Explore Calculators')}
                <ArrowRight size={16} />
              </a>

              <Link
                to="/contact"
                className="rounded-xl border border-[#C59B27]/50 bg-[#111B2D] px-6 py-3 text-sm font-bold text-[#F3E5AB] transition hover:bg-[#25334A]"
              >
                {t('Talk to a Numerologist')}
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
          ['5 Core Numerology Tools', 'Explore the main calculation methods', Calculator],
          ['Free Calculations', 'Try our available basic calculators', Calculator],
          ['Traditional Systems', 'Pythagorean, Chaldean and Lo Shu', Sparkles],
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
              ['All Calculators', '#all-calculators'],
              ['Angel Numbers', '#angel-number'],
              ['Name Numerology', '#name-numerology'],
              ['Lo Shu Grid', '#loshu-grid'],
              ['Match Maker', '#match-maker'],
              ['Vehicle Number', '#vehicle-number'],
              ['Kundali Matching', '/kundali-matching'],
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
                Your Numerology Journey
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#F3E5AB]">
                Free Numerology Calculation
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#B9C2D0]">
                Choose a calculator below or enter your details to get started.
              </p>
            </div>
            <div className="rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-4 shadow-sm sm:p-7">
              <NumerologyCalculator />
            </div>
          </section>

          <section id="all-calculators" className="scroll-mt-24">

            <div className="mb-5">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#E6C76B]">
                ✨ Free Numerology Tools
              </p>

              <h2 className="font-display mt-2 text-2xl font-bold text-[#F3E5AB] sm:text-3xl">
                {t('Explore All Calculators')}
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#B9C2D0]">
                Choose from five numerology tools or open the separate Vedic 36-Guna match calculator.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {NUMEROLOGY_CALCULATORS.map((tool) => {
                const Icon = tool.icon;

                return (
                  <a
                    id={tool.id}
                    key={tool.id}
                    href="#working-calculator"
                    onClick={(e) => {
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
                  </a>
                );
              })}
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
              How Do Numerology Calculators Work?
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#B9C2D0]">
              Numerology uses number-reduction methods and traditional
              letter-number associations to produce symbolic interpretations.
              {t('Explore the following calculation methods.')}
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
              <Moon size={25} />
            </div>

            <h2 className="font-display mt-4 text-2xl font-bold text-[#F3E5AB]">
              Need a Detailed Numerology Reading?
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#B9C2D0]">
              Get personalised guidance for name analysis, marriage,
              career, business and important life decisions through
              a one-to-one consultation.
            </p>

            <Link
              to="/contact"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-3 text-sm font-bold text-[#080D18] shadow-md transition hover:-translate-y-0.5"
            >
              Book a Consultation <ArrowRight size={16} />
            </Link>
          </section>
        </div>

        {/* Right sidebar */}
        <aside className="flex h-fit flex-col gap-5">

          {/* Popular calculators */}
          <div className="rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-5 shadow-sm">

            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-[#C18B2E]" />
              <h2 className="text-sm font-bold text-[#F3E5AB]">
                Popular Calculators
              </h2>
            </div>

            <div className="mt-4 flex flex-col">
              {popularCalculators.map(([label, href]) => (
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

          {/* Life path numbers */}
          <div className="rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-5 shadow-sm">

            <div className="flex items-center gap-2 text-[#E6C76B]">
              <Grid3X3 size={22} />
              <h2 className="text-sm font-bold text-[#F3E5AB]">
                Life Path Numbers 1–9
              </h2>
            </div>

            <p className="mt-3 text-xs leading-6 text-[#B9C2D0]">
              Explore the traditional symbolic associations of numbers
              one through nine.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
                <div
                  key={number}
                  className="flex h-10 items-center justify-center rounded-lg border border-[#C59B27]/25 bg-[#25334A] text-sm font-bold text-[#F3E5AB]"
                >
                  {number}
                </div>
              ))}
            </div>

            <Link
              to="/life-path"
              className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#E6C76B]"
            >
              Explore Life Path <ArrowRight size={13} />
            </Link>
          </div>

          {/* Personal guidance */}
          <div className="rounded-2xl border border-[#C59B27]/40 bg-gradient-to-br from-[#17243B] to-[#111B2D] p-5">

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#111B2D] text-[#E6C76B] shadow-sm">
              <Sparkles size={23} />
            </div>

            <h2 className="mt-3 text-base font-bold text-[#F3E5AB]">
              Personal Guidance
            </h2>

            <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
              Connect with our team for detailed numerology consultation.
            </p>

            <Link
              to="/contact"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#C59B27] px-4 py-2.5 text-xs font-bold text-[#080D18] transition hover:bg-[#E6C76B]"
            >
              Contact Us <ArrowRight size={13} />
            </Link>
          </div>

        </aside>
      </div>

    </main>
  );
}
