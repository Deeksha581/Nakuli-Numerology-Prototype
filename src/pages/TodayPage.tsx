
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import {
  Sun, CalendarDays, Sparkles, Hash, Heart,
  BriefcaseBusiness, Wallet, Activity, ChevronRight,
  Moon, Star
} from 'lucide-react';

const reduceNumber = (value: number): number => {
  while (value > 9 && value !== 11 && value !== 22) {
    value = String(value)
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return value;
};

const numberDetails: Record<number, {
  title: string;
  message: string;
  colour: string;
}> = {
  1: { title: 'Leadership', message: 'Focus on initiative and new beginnings today.', colour: 'Gold' },
  2: { title: 'Cooperation', message: 'Patience and understanding can help your relationships.', colour: 'White' },
  3: { title: 'Creativity', message: 'Express your ideas and communicate confidently.', colour: 'Yellow' },
  4: { title: 'Discipline', message: 'Organise your plans and complete pending work.', colour: 'Blue' },
  5: { title: 'Change', message: 'Stay flexible and welcome new opportunities.', colour: 'Green' },
  6: { title: 'Harmony', message: 'Give attention to family, relationships and balance.', colour: 'Pink' },
  7: { title: 'Reflection', message: 'Take time to learn, think and recharge.', colour: 'Purple' },
  8: { title: 'Ambition', message: 'Focus on responsibilities and practical decisions.', colour: 'Dark Blue' },
  9: { title: 'Completion', message: 'Finish pending tasks and make space for new goals.', colour: 'Red' },
};

const lifeAreas = [
  { title: 'Career', icon: BriefcaseBusiness, message: 'Plan your tasks and focus on priorities.' },
  { title: 'Money', icon: Wallet, message: 'Review your expenses and financial goals.' },
  { title: 'Love & relationships', icon: Heart, message: 'Make time for honest conversations.' },
  { title: 'Wellbeing', icon: Activity, message: 'Maintain a balanced daily routine.' },
];

const quickLinks = [
  { title: 'Numerology Calculator by Date of Birth', icon: Hash, path: '/free-numerology-report', label: 'Life Path, Birthday and Lo Shu numbers' },
  { title: 'Angel Number & 1111 Meaning', icon: Sparkles, path: '/calculators?type=angel#working-calculator', label: 'A repeating-number vibe check' },
  { title: 'Numerology Name Calculator', icon: Hash, path: '/calculators/name-number-numerology', label: 'Compare Chaldean and Pythagorean values' },
  { title: 'Online Kundali Matching', icon: Heart, path: '/kundali-matching', label: 'See the 36-Guna score breakdown' },
  { title: 'Numerology Match Maker', icon: Heart, path: '/calculators/match-maker', label: 'Compare two Life Path numbers' },
];

export function TodayPage() {
  const { t } = useLanguage();
  const today = new Date();

  const dailyNumber = useMemo(() => {
    const dateTotal = Number(
      `${today.getFullYear()}${today.getMonth() + 1}${today.getDate()}`
        .split('')
        .reduce((sum, digit) => sum + Number(digit), 0)
    );
    return reduceNumber(dateTotal);
  }, []);

  const details = numberDetails[dailyNumber] ?? numberDetails[1];

  return (
    <main className="min-h-screen bg-[#0b0820] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_20%_80%,rgba(115,55,130,.22),transparent_45%),radial-gradient(ellipse_at_85%_10%,rgba(65,55,160,.22),transparent_40%)]" />

      <div className="relative mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6">

        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.25em] text-amber-300">
              Garuda • Nakuli Numerology
            </p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              {t("Today's Number Vibe")}
            </h1>
            <p className="mt-2 text-sm text-violet-200/70">
              A quick date-based numerology check—clear, symbolic, and not a prediction.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-xs text-violet-200/60">Today</p>
            <p className="font-semibold">
              {today.toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </p>
          </div>
        </header>

        {/* Quick navigation */}
        <section className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {quickLinks.map(item => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.path}
                className="rounded-2xl border border-white/10 bg-white/[.06] p-4 transition hover:border-amber-300/50 hover:bg-white/10"
              >
                <Icon className="mb-3 text-amber-300" size={25} />
                <h2 className="font-bold">{item.title}</h2>
                <p className="mt-1 text-xs text-violet-200/60">{item.label}</p>
              </Link>
            );
          })}
        </section>

        {/* Daily number */}
        <section className="mb-8 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-amber-300/30 bg-gradient-to-br from-[#302047] to-[#17142f] p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                Today's numerology
              </p>
              <Sparkles className="text-amber-300" />
            </div>

            <div className="mt-5 flex items-center gap-5">
              <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-4 border-amber-300/50 bg-amber-300/10">
                <span className="text-6xl font-bold text-amber-300">
                  {dailyNumber}
                </span>
              </div>

              <div>
                <h2 className="text-2xl font-bold">{details.title}</h2>
                <p className="mt-2 text-sm leading-6 text-violet-100/70">
                  {details.message}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-black/20 p-3">
                <p className="text-xs text-violet-200/60">Number</p>
                <p className="mt-1 font-bold text-amber-300">{dailyNumber}</p>
              </div>
              <div className="rounded-xl bg-black/20 p-3">
                <p className="text-xs text-violet-200/60">Associated colour</p>
                <p className="mt-1 font-bold text-amber-300">{details.colour}</p>
              </div>
            </div>
            <p className="mt-4 text-xs text-violet-200/50">
              General date-based numerology reflection, not an individual birth-chart reading.
            </p>
          </div>

          {/* Daily guidance */}
          <div className="rounded-3xl border border-white/10 bg-white/[.06] p-6">
            <div className="flex items-center gap-3">
              <Sun className="text-amber-300" size={25} />
              <h2 className="text-xl font-bold">{t('Your day')}</h2>
            </div>

            <p className="mt-2 text-sm text-violet-200/60">
              Simple reflections for different areas of life.
            </p>

            <div className="mt-5 space-y-4">
              {lifeAreas.map(area => {
                const Icon = area.icon;
                return (
                  <div key={area.title} className="flex gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-400/15 text-amber-300">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold">{area.title}</h3>
                      <p className="mt-1 text-xs leading-5 text-violet-100/60">
                        {area.message}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Calendar preview */}
        <section id="calendar" className="mb-8 rounded-3xl border border-white/10 bg-white/[.06] p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{t('Calendar')}</h2>
              <p className="mt-1 text-sm text-violet-200/60">
                Plan your month and explore important dates.
              </p>
            </div>
            <CalendarDays className="text-amber-300" size={30} />
          </div>

          <div className="mt-5 grid grid-cols-7 gap-2 text-center">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <span key={day} className="text-xs text-violet-200/50">{day}</span>
            ))}
            {Array.from({ length: new Date(
              today.getFullYear(), today.getMonth(), 1
            ).getDay() }, (_, index) => (
              <span key={`blank-${index}`} />
            ))}
            {Array.from({ length: new Date(
              today.getFullYear(), today.getMonth() + 1, 0
            ).getDate() }, (_, index) => {
              const day = index + 1;
              return (
                <div
                  key={day}
                  className={`rounded-lg py-2 text-sm ${
                    day === today.getDate()
                      ? 'bg-amber-300 font-bold text-slate-950'
                      : 'bg-white/5 text-violet-100'
                  }`}
                >
                  {day}
                </div>
              );
            })}
          </div>

          <Link
            to="/today#calendar"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-amber-300"
          >
            Open full calendar <ChevronRight size={17} />
          </Link>
        </section>

        {/* Premium feature */}
        <section className="rounded-3xl border border-amber-300/30 bg-gradient-to-r from-violet-950 to-amber-950/40 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <Star className="text-amber-300" size={28} />
            <span className="rounded-full bg-amber-300 px-3 py-1 text-xs font-bold text-slate-950">
              BIRTH NUMEROLOGY REPORT
            </span>
          </div>

          <h2 className="mt-4 text-2xl font-bold">
            Create a Basic Birth Numerology Report
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-violet-100/70">
            Review a free report with Birth Number, Destiny Number, Personal Year and Lo Shu Grid.
            This tool does not calculate a Vedic Kundali.
          </p>

          <Link
            to="/free-numerology-report"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 to-orange-400 px-6 py-3 text-sm font-bold text-slate-950"
          >
            Open Birth Report <ChevronRight size={17} />
          </Link>
          <p className="mt-3 text-xs text-violet-200/50">
            Use the report for learning and reflection; interpretations are traditional themes, not predictions.
          </p>
        </section>
      </div>

      {/* Bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#100d29]/95 px-3 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-xl items-center justify-around">
          <BottomLink to="/today" icon={<Sun size={19} />} label="Today" active />
          <BottomLink to="/today#calendar" icon={<CalendarDays size={19} />} label="Calendar" />
          <BottomLink to="/calculators" icon={<Sparkles size={19} />} label="Calculators" />
          <BottomLink to="/free-numerology-report" icon={<Moon size={19} />} label="Free Birth Report" />
          <BottomLink to="/contact" icon={<Star size={19} />} label="Contact" />
        </div>
      </nav>
    </main>
  );
}

function BottomLink({
  to,
  icon,
  label,
  active = false,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      to={to}
      className={`flex min-w-14 flex-col items-center gap-1 text-[10px] font-semibold ${
        active ? 'text-amber-300' : 'text-violet-200/60 hover:text-white'
      }`}
    >
      <span className={`rounded-full p-2 ${active ? 'bg-amber-300/15' : ''}`}>
        {icon}
      </span>
      {label}
    </Link>
  );
}
