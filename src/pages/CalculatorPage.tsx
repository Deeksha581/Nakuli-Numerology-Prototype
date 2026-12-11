
import {
  Sparkles,
  Moon,
  Heart,
  Smartphone,
  Car,
  CalendarDays,
  Grid3X3,
  Star,
  BookOpen,
  ArrowRight,
  Hash,
  Sun,
  Calculator,
} from 'lucide-react';

import { Link } from 'react-router-dom';
import { NumerologyCalculator } from '../components/NumerologyCalculator';

const calculatorTools = [
  {
    id: 'birth-numerology',
    title: 'Birth Number & Life Path',
    description:
      'Discover your birth number and life path number using your date of birth.',
    icon: CalendarDays,
    category: 'Birth Numerology',
  },
  {
    id: 'name-numerology',
    title: 'Name Numerology',
    description:
      'Explore your name number through Pythagorean and Chaldean systems.',
    icon: Moon,
    category: 'Name Analysis',
  },
  {
    id: 'mobile-numerology',
    title: 'Mobile Number Numerology',
    description:
      'Calculate the root number of your mobile number and explore its traditional meaning.',
    icon: Smartphone,
    category: 'Number Analysis',
  },
  {
    id: 'loshu-grid',
    title: 'Lo Shu Grid Calculator',
    description:
      'Study the number patterns and missing numbers in your date of birth.',
    icon: Grid3X3,
    category: 'Birth Numerology',
  },
  {
    id: 'personal-year',
    title: 'Personal Year Number',
    description:
      'Calculate your personal year number and explore its traditional interpretation.',
    icon: Sun,
    category: 'Yearly Numerology',
  },
  {
    id: 'vehicle-number',
    title: 'Vehicle Number Numerology',
    description:
      'Calculate the numerological value of your vehicle registration number.',
    icon: Car,
    category: 'Number Analysis',
  },
  {
    id: 'compatibility',
    title: 'Marriage Compatibility',
    description:
      'Compare two birth numbers and explore traditional numerology compatibility.',
    icon: Heart,
    category: 'Compatibility',
  },
  {
    id: 'lucky-number',
    title: 'Lucky Number Calculator',
    description:
      'Explore your birth number, destiny number and associated lucky numbers.',
    icon: Star,
    category: 'Personal Numerology',
  },
];

const explanations = [
  {
    title: 'Birth Number and Life Path Number',
    text: 'The birth number is calculated from the day of birth. The life path number is calculated using the complete date of birth. In traditional numerology, these numbers are associated with personality themes and life direction.',
  },
  {
    title: 'Name Numerology',
    text: 'Name numerology assigns numerical values to the letters in a name. Pythagorean and Chaldean numerology use different letter-value systems and interpretations.',
  },
  {
    title: 'Mobile Number Numerology',
    text: 'Mobile number numerology adds the digits of a phone number to obtain a root number. Some traditional numerology practices interpret this number symbolically.',
  },
  {
    title: 'Lo Shu Grid',
    text: 'The Lo Shu Grid arranges the digits of a date of birth in a traditional 3 × 3 pattern. It is used to examine repeated, present and missing digits.',
  },
  {
    title: 'Personal Year Number',
    text: 'The personal year number is calculated using the day and month of birth together with the current calendar year. It is traditionally associated with yearly themes.',
  },
];

const popularCalculators = [
  ['Birth Number', '#birth-numerology'],
  ['Name Numerology', '#name-numerology'],
  ['Lo Shu Grid', '#loshu-grid'],
  ['Mobile Numerology', '#mobile-numerology'],
  ['Marriage Compatibility', '#compatibility'],
  ['Personal Year', '#personal-year'],
];

export function CalculatorPage() {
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
              Naganiaka, Nakuli Numerology
            </div>

            <h1 className="font-display text-3xl font-bold leading-tight text-[#F3E5AB] sm:text-4xl lg:text-5xl">
              Discover the Power of Your Numbers
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#C6C9D2] sm:text-base">
              Explore traditional numerology calculations for your birth date,
              name, mobile number, personal year and more. Discover the
              symbolic meaning behind your numbers.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#all-calculators"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-6 py-3 text-sm font-bold text-[#080D18] shadow-md transition hover:-translate-y-0.5"
              >
                Explore Calculators
                <ArrowRight size={16} />
              </a>

              <Link
                to="/contact"
                className="rounded-xl border border-[#C59B27]/50 bg-[#111B2D] px-6 py-3 text-sm font-bold text-[#F3E5AB] transition hover:bg-[#25334A]"
              >
                Talk to a Numerologist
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
          ['10+ Numerology Tools', 'Explore different calculation methods', Calculator],
          ['Free Calculations', 'Try our available basic calculators', Star],
          ['Traditional Systems', 'Vedic, Pythagorean and Chaldean', Sparkles],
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
                  {title as string}
                </h3>
                <p className="mt-1 text-xs text-[#B9C2D0]">
                  {description as string}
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
              ['Birth Numerology', '#birth-numerology'],
              ['Name Numerology', '#name-numerology'],
              ['Mobile Numerology', '#mobile-numerology'],
              ['Lo Shu Grid', '#loshu-grid'],
              ['Compatibility', '#compatibility'],
              ['Vehicle Number', '#vehicle-number'],
              ['Personal Year', '#personal-year'],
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

          <div className="mt-6 border-t border-[#C59B27]/25 pt-5">
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#E6C76B]">
              Our Services
            </h3>

            <p className="text-xs leading-7 text-[#B9C2D0]">
              Personal Numerology<br />
              Name Correction<br />
              Marriage Numerology<br />
              Career Guidance<br />
              Business Numerology
            </p>

            <Link
              to="/services"
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#E6C76B]"
            >
              View Services <ArrowRight size={13} />
            </Link>
          </div>
        </aside>

        {/* Centre section */}
        <div className="min-w-0">

          <section id="all-calculators" className="scroll-mt-24">

            <div className="mb-5">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#E6C76B]">
                ✨ Free Numerology Tools
              </p>

              <h2 className="font-display mt-2 text-2xl font-bold text-[#F3E5AB] sm:text-3xl">
                Explore All Calculators
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#B9C2D0]">
                Choose a calculator to explore its purpose and traditional method.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {calculatorTools.map((tool) => {
                const Icon = tool.icon;

                return (
                  <a
                    id={tool.id}
                    key={tool.id}
                    href="#working-calculator"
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
                      {tool.title}
                    </h3>

                    <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
                      {tool.description}
                    </p>

                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#E6C76B]">
                      Explore Tool <ArrowRight size={13} />
                    </span>
                  </a>
                );
              })}
            </div>
          </section>

          {/* Existing working calculator */}
          <section
            id="working-calculator"
            className="mt-10 scroll-mt-24"
          >
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
                Your Numerology Journey
              </p>

              <h2 className="font-display mt-2 text-2xl font-bold text-[#F3E5AB]">
                Free Numerology Calculation
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#B9C2D0]">
                Enter your details below to explore your numerology results.
              </p>
            </div>

            <div className="rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-4 shadow-sm sm:p-7">
              <NumerologyCalculator />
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
              Explore the following calculation methods.
            </p>

            <div className="mt-6 space-y-4">
              {explanations.map((item, index) => (
                <article
                  key={item.title}
                  className="rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-5 shadow-sm"
                >
                  <h3 className="font-bold text-[#F3E5AB]">
                    {index + 1}. {item.title}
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
              <BookOpen size={25} />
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
              <Star size={18} className="text-[#C18B2E]" />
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
              <Hash size={22} />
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

      {/* Disclaimer */}
      <section className="relative border-t border-[#C59B27]/30 bg-[#080D18] px-5 py-7 text-center">
        <p className="mx-auto max-w-4xl text-xs leading-6 text-[#B9C2D0]">
          Numerology calculations and interpretations are based on
          traditional systems and are intended for educational and
          personal-interest purposes. They are not scientific predictions
          or a substitute for professional advice.
        </p>
      </section>
    </main>
  );
}
