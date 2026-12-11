
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  BriefcaseBusiness,
  Heart,
  Wallet,
  UserRound,
  Grid3X3,
  Sparkles,
  Star,
  Compass,
  BookOpen,
  Hash,
} from 'lucide-react';

const reports = [
  {
    title: 'Birth Date Numerology',
    subtitle: 'Discover the numbers connected with your date of birth.',
    icon: CalendarDays,
    number: '01',
    tag: 'PERSONAL INSIGHT',
  },
  {
    title: 'Career & Business Numbers',
    subtitle: 'Explore numerology patterns related to career and business.',
    icon: BriefcaseBusiness,
    number: '02',
    tag: 'CAREER GUIDANCE',
  },
  {
    title: 'Marriage Compatibility',
    subtitle: 'Explore number-based compatibility and relationship insights.',
    icon: Heart,
    number: '03',
    tag: 'RELATIONSHIPS',
  },
  {
    title: 'Wealth & Financial Numbers',
    subtitle: 'Understand traditional numerology perspectives on financial numbers.',
    icon: Wallet,
    number: '04',
    tag: 'FINANCIAL INSIGHT',
  },
  {
    title: 'Name Numerology',
    subtitle: 'Explore the numerical vibration associated with a name.',
    icon: UserRound,
    number: '05',
    tag: 'NAME ANALYSIS',
  },
  {
    title: 'Lo Shu Grid Analysis',
    subtitle: 'Explore the traditional 3×3 numerology energy grid.',
    icon: Grid3X3,
    number: '06',
    tag: 'ENERGY GRID',
  },
];

const topics = [
  'Birth Number & Life Path',
  'Name Numerology',
  'Career Guidance',
  'Marriage Compatibility',
  'Lo Shu Grid',
  'Personal Year Number',
  'Lucky Number Analysis',
];

export function NumerologyInsightsSection() {
  return (
    <section className="relative overflow-hidden border-y border-[#C59B27]/15 bg-[#080D18] py-16 sm:py-20">
      {/* Decorative numerology background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#C59B27]/[0.07] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#C59B27]/[0.06] blur-3xl"
      />

      <div className="relative mx-auto max-w-screen-2xl px-4 sm:px-6 xl:px-10">
        {/* Heading */}
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C59B27]/30 bg-[#C59B27]/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#E6C76B]">
            <Sparkles className="h-4 w-4" />
            Explore the Science of Numbers
          </div>

          <h2 className="font-display text-3xl font-bold leading-tight text-[#F3E5AB] sm:text-4xl lg:text-5xl">
            Discover the Meaning Behind Your Numbers
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#B9C2D0] sm:text-base">
            Explore traditional Vedic, Chaldean and Pythagorean numerology
            concepts through personal insights, number patterns and
            interactive calculators.
          </p>
        </div>

        <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_290px]">
          {/* Report cards */}
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C59B27]">
                  Numerology Library
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                  Explore Your Numerology
                </h3>
              </div>

              <Link
                to="/calculators"
                className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 px-4 py-2 text-xs font-semibold text-[#E6C76B] transition hover:bg-[#C59B27]/10"
              >
                View All Calculators <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {reports.map((report) => {
                const Icon = report.icon;

                return (
                  <article
                    key={report.number}
                    className="group relative flex min-h-[245px] flex-col overflow-hidden rounded-2xl border border-[#C59B27]/20 bg-[#111B2D] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#C59B27]/60 hover:shadow-[0_15px_45px_rgba(197,155,39,0.10)]"
                  >
                    <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full border border-[#C59B27]/10 transition duration-500 group-hover:scale-125" />
                    <div className="absolute -right-3 -top-3 h-20 w-20 rounded-full border border-dashed border-[#C59B27]/15" />

                    <div className="relative flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#C59B27]/40 bg-[#C59B27]/10 text-[#E6C76B]">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="font-display text-3xl text-[#C59B27]/40">
                        {report.number}
                      </span>
                    </div>

                    <div className="relative mt-6">
                      <span className="text-[9px] font-bold tracking-[0.17em] text-[#C59B27]">
                        {report.tag}
                      </span>
                      <h4 className="mt-2 font-display text-lg font-semibold text-[#F3E5AB]">
                        {report.title}
                      </h4>
                      <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
                        {report.subtitle}
                      </p>
                    </div>

                    <Link
                      to="/calculators"
                      className="relative mt-auto inline-flex items-center gap-2 pt-5 text-xs font-bold text-[#E6C76B] transition group-hover:gap-3"
                    >
                      EXPLORE NOW <ArrowRight className="h-4 w-4" />
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Right-side discovery panel */}
          <aside className="space-y-5">
            <div className="relative overflow-hidden rounded-2xl border border-[#C59B27]/35 bg-gradient-to-br from-[#17243A] via-[#111B2D] to-[#080D18] p-6">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full border border-[#C59B27]/20" />
              <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-dashed border-[#C59B27]/25" />

              <div className="relative">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#C59B27]/50 bg-[#C59B27]/10 text-[#E6C76B]">
                  <Compass className="h-6 w-6" />
                </div>

                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
                  Start Your Journey
                </span>

                <h3 className="mt-3 font-display text-2xl font-semibold text-white">
                  What Do Your Numbers Say?
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#B9C2D0]">
                  Begin with your date of birth and explore your numerology
                  numbers using our interactive tools.
                </p>

                <Link
                  to="/calculators"
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-4 py-3 text-sm font-bold text-[#080D18] transition hover:brightness-110"
                >
                  Discover Your Numbers <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111B2D] p-5">
              <div className="mb-4 flex items-center gap-2">
                <Star className="h-4 w-4 text-[#E6C76B]" />
                <h3 className="font-display text-lg font-semibold text-[#F3E5AB]">
                  Popular Topics
                </h3>
              </div>

              <div className="space-y-1">
               {topics.map((topic) => (
                  <Link
                    key={topic}
                    to="/calculators"
                    className="flex items-center justify-between border-b border-white/[0.07] py-3 text-xs text-[#B9C2D0] transition last:border-0 hover:text-[#E6C76B]"
                  >
                    <span>{topic}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C59B27]" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#C59B27]/20 bg-[#C59B27]/[0.06] p-5">
              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-[#E6C76B]" />
                <p className="text-sm font-semibold text-white">
                  Learn About Numerology
                </p>
              </div>
              <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
                Explore number meanings, traditional systems and
                numerology concepts.
              </p>
              <Link
                to="/life-path"
                className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#E6C76B]"
              >
                Read Life Path Guide <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>

        {/* Bottom numerology strip */}
        <div className="mt-8 grid grid-cols-2 gap-3 rounded-2xl border border-[#C59B27]/20 bg-[#111B2D]/80 p-5 sm:grid-cols-4">
          {[
            { icon: Hash, title: 'Birth Numbers', value: '1 – 9' },
            { icon: Grid3X3, title: 'Lo Shu Grid', value: '3 × 3' },
            { icon: Sparkles, title: 'Number Systems', value: 'Vedic & Chaldean' },
            { icon: Compass, title: 'Personal Insights', value: 'Explore & Learn' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3 p-2">
                <Icon className="h-5 w-5 shrink-0 text-[#E6C76B]" />
                <div>
                  <p className="text-xs font-semibold text-white">{item.title}</p>
                  <p className="mt-1 text-[10px] text-[#B9C2D0]">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
