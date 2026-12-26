
import { useMemo, useState, type FormEvent } from 'react';
import { api } from '../api/client';
import {
  Sparkles,
  CalendarDays,
  Hash,
  Sun,
  Moon,
  Star,
  BookOpen,
  ChevronRight,
  Heart,
  ShieldCheck,
  Phone,
  Compass
} from 'lucide-react';
import {
  calculateDateNumbers,
  calculatePersonalYear,
  reduceToSingleDigit,
} from '../../shared/numerology.js';

type Period = 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';

type Forecast = {
  title: string;
  description: string;
  career: string;
  relationships: string;
  finance: string;
  wellness: string;
};

const numberMeanings: Record<number, string> = {
  1: 'Leadership, independence and new beginnings.',
  2: 'Cooperation, patience and emotional balance.',
  3: 'Creativity, communication and self-expression.',
  4: 'Discipline, stability and practical thinking.',
  5: 'Freedom, adaptability and new opportunities.',
  6: 'Family, responsibility and harmony.',
  7: 'Reflection, knowledge and spiritual growth.',
  8: 'Ambition, achievement and financial discipline.',
  9: 'Compassion, completion and generosity.',
};

const forecasts: Record<number, Record<Period, Forecast>> = {
  1: {
    Daily: {
      title: 'A day for leadership',
      description: 'Take initiative and focus on one important goal. Your confidence can help you move forward.',
      career: 'Take responsibility for an important task.',
      relationships: 'Listen to others before making decisions.',
      finance: 'Review your spending before making purchases.',
      wellness: 'Balance ambition with sufficient rest.',
    },
    Weekly: {
      title: 'Build your direction',
      description: 'This week encourages independence, planning and confident action.',
      career: 'Organise your priorities and communicate your ideas.',
      relationships: 'Give others space to express themselves.',
      finance: 'Focus on budgeting and long-term planning.',
      wellness: 'Maintain a consistent daily routine.',
    },
    Monthly: {
      title: 'A month of fresh starts',
      description: 'Use this month to identify goals and take practical first steps.',
      career: 'Explore a new responsibility or learning opportunity.',
      relationships: 'Be open and thoughtful in conversations.',
      finance: 'Avoid unnecessary financial risks.',
      wellness: 'Create a healthy balance between work and rest.',
    },
    Yearly: {
      title: 'A year of initiative',
      description: 'A symbolic period for independence, personal direction and new beginnings.',
      career: 'Develop leadership skills and professional confidence.',
      relationships: 'Build relationships through mutual respect.',
      finance: 'Set realistic savings goals.',
      wellness: 'Make time for physical and mental refreshment.',
    },
  },
  2: {
    Daily: {
      title: 'A day for balance',
      description: 'Patience and cooperation may help you handle conversations and decisions.',
      career: 'Work collaboratively and clarify expectations.',
      relationships: 'Give attention to communication and understanding.',
      finance: 'Review shared expenses carefully.',
      wellness: 'Take a quiet break when needed.',
    },
    Weekly: {
      title: 'Strengthen connections',
      description: 'Focus on teamwork, listening and maintaining emotional balance.',
      career: 'Support colleagues and share ideas.',
      relationships: 'Make time for meaningful conversations.',
      finance: 'Prefer careful planning over impulse purchases.',
      wellness: 'Protect your personal time.',
    },
    Monthly: {
      title: 'A month for cooperation',
      description: 'Build supportive connections and give important decisions enough time.',
      career: 'Partnerships and teamwork deserve attention.',
      relationships: 'Practise patience and clear communication.',
      finance: 'Organise household and shared budgets.',
      wellness: 'Maintain a peaceful routine.',
    },
    Yearly: {
      title: 'A year of partnership',
      description: 'A symbolic period for cooperation, diplomacy and personal balance.',
      career: 'Develop communication and teamwork skills.',
      relationships: 'Build trust through consistency.',
      finance: 'Plan carefully with long-term priorities.',
      wellness: 'Prioritise rest and emotional well-being.',
    },
  },
  3: {
    Daily: {
      title: 'A day for creativity',
      description: 'Express your ideas and use your creativity in practical ways.',
      career: 'Share ideas and communicate clearly.',
      relationships: 'Enjoy meaningful and positive conversations.',
      finance: 'Keep entertainment spending within budget.',
      wellness: 'Make time for an enjoyable activity.',
    },
    Weekly: {
      title: 'Let your ideas grow',
      description: 'Creative thinking and communication are useful themes this week.',
      career: 'Present your ideas and develop useful skills.',
      relationships: 'Reconnect with people who encourage you.',
      finance: 'Review optional expenses.',
      wellness: 'Balance social activity with relaxation.',
    },
    Monthly: {
      title: 'A month of expression',
      description: 'Explore learning, creativity and opportunities to communicate.',
      career: 'Work on presentations or creative projects.',
      relationships: 'Express appreciation openly.',
      finance: 'Plan spending for hobbies and activities.',
      wellness: 'Choose activities that refresh your mind.',
    },
    Yearly: {
      title: 'A year of expression',
      description: 'A symbolic period for creativity, communication and learning.',
      career: 'Build skills that help you communicate your strengths.',
      relationships: 'Develop connections through honest expression.',
      finance: 'Set limits before spending on leisure.',
      wellness: 'Make room for creativity and rest.',
    },
  },
  4: {
    Daily: {
      title: 'A day for structure',
      description: 'Small, organised steps can help you make steady progress.',
      career: 'Complete pending tasks systematically.',
      relationships: 'Be dependable and keep your commitments.',
      finance: 'Check bills and financial details.',
      wellness: 'Follow a regular schedule.',
    },
    Weekly: {
      title: 'Create a strong foundation',
      description: 'Planning and discipline are useful themes for the week.',
      career: 'Break larger tasks into manageable steps.',
      relationships: 'Show care through consistent actions.',
      finance: 'Review savings and recurring expenses.',
      wellness: 'Build sustainable habits.',
    },
    Monthly: {
      title: 'A month for steady progress',
      description: 'Focus on organisation, patience and practical decisions.',
      career: 'Strengthen your knowledge and work processes.',
      relationships: 'Make time for reliable communication.',
      finance: 'Prepare a monthly budget.',
      wellness: 'Avoid overloading your schedule.',
    },
    Yearly: {
      title: 'A year of foundations',
      description: 'A symbolic period for structure, responsibility and long-term planning.',
      career: 'Develop expertise through consistent effort.',
      relationships: 'Build trust through reliability.',
      finance: 'Focus on disciplined saving.',
      wellness: 'Maintain routines that support your energy.',
    },
  },
  5: {
    Daily: {
      title: 'A day for flexibility',
      description: 'Stay open to new ideas while thinking carefully before changing plans.',
      career: 'Explore a new approach to a familiar task.',
      relationships: 'Be flexible and communicate honestly.',
      finance: 'Avoid impulsive purchases.',
      wellness: 'Try a refreshing activity.',
    },
    Weekly: {
      title: 'Explore new possibilities',
      description: 'Adaptability and curiosity may help you discover useful options.',
      career: 'Learn something that expands your skills.',
      relationships: 'Make time for new experiences together.',
      finance: 'Keep a close eye on variable expenses.',
      wellness: 'Balance activity with proper rest.',
    },
    Monthly: {
      title: 'A month of exploration',
      description: 'Consider new experiences while keeping important commitments in view.',
      career: 'Explore professional development opportunities.',
      relationships: 'Make room for meaningful shared experiences.',
      finance: 'Plan before committing to new expenses.',
      wellness: 'Maintain healthy daily habits.',
    },
    Yearly: {
      title: 'A year of adaptability',
      description: 'A symbolic period for flexibility, learning and exploring new directions.',
      career: 'Build adaptable and transferable skills.',
      relationships: 'Respect differences and personal freedom.',
      finance: 'Maintain a financial safety plan.',
      wellness: 'Find a healthy balance between activity and rest.',
    },
  },
  6: {
    Daily: {
      title: 'A day for harmony',
      description: 'Give attention to family, responsibilities and supportive relationships.',
      career: 'Cooperate and support your team.',
      relationships: 'Show appreciation to people close to you.',
      finance: 'Review family-related expenses.',
      wellness: 'Make time for a peaceful break.',
    },
    Weekly: {
      title: 'Focus on what matters',
      description: 'Balance responsibilities with time for the people and activities you value.',
      career: 'Support teamwork and shared responsibilities.',
      relationships: 'Resolve small misunderstandings calmly.',
      finance: 'Organise household priorities.',
      wellness: 'Avoid taking on too many commitments.',
    },
    Monthly: {
      title: 'A month of responsibility',
      description: 'Create harmony between personal responsibilities and individual goals.',
      career: 'Strengthen collaboration and reliability.',
      relationships: 'Give attention to family connections.',
      finance: 'Plan shared financial commitments.',
      wellness: 'Keep space for personal relaxation.',
    },
    Yearly: {
      title: 'A year of harmony',
      description: 'A symbolic period for care, responsibility and stronger connections.',
      career: 'Build a supportive professional environment.',
      relationships: 'Invest in honest and respectful relationships.',
      finance: 'Create a realistic family budget.',
      wellness: 'Protect your time and personal boundaries.',
    },
  },
  7: {
    Daily: {
      title: 'A day for reflection',
      description: 'Take time to learn, think and review your priorities.',
      career: 'Concentrate on research and detailed work.',
      relationships: 'Listen carefully and communicate thoughtfully.',
      finance: 'Study the details before making decisions.',
      wellness: 'Make time for quiet reflection.',
    },
    Weekly: {
      title: 'Learn and understand',
      description: 'Knowledge and thoughtful planning are useful themes this week.',
      career: 'Develop a skill or explore a new subject.',
      relationships: 'Allow time for meaningful conversations.',
      finance: 'Review financial information carefully.',
      wellness: 'Reduce unnecessary distractions.',
    },
    Monthly: {
      title: 'A month of learning',
      description: 'Use this period for study, research and personal reflection.',
      career: 'Focus on training and professional development.',
      relationships: 'Balance personal space with connection.',
      finance: 'Understand your financial commitments.',
      wellness: 'Create time for relaxation.',
    },
    Yearly: {
      title: 'A year of understanding',
      description: 'A symbolic period for knowledge, reflection and personal development.',
      career: 'Build deeper expertise in your field.',
      relationships: 'Practise patience and understanding.',
      finance: 'Make informed, measured decisions.',
      wellness: 'Prioritise a calm and sustainable routine.',
    },
  },
  8: {
    Daily: {
      title: 'A day for achievement',
      description: 'Focus on responsibilities and practical steps towards your goals.',
      career: 'Organise important tasks and deadlines.',
      relationships: 'Balance work commitments with personal time.',
      finance: 'Review your budget and spending.',
      wellness: 'Avoid working without breaks.',
    },
    Weekly: {
      title: 'Strengthen your ambitions',
      description: 'Planning and responsibility can help you move towards long-term goals.',
      career: 'Review progress and set clear priorities.',
      relationships: 'Make time for people outside work.',
      finance: 'Focus on savings and financial discipline.',
      wellness: 'Create a realistic work-rest schedule.',
    },
    Monthly: {
      title: 'A month for progress',
      description: 'Think about professional growth and responsible financial planning.',
      career: 'Identify measurable development goals.',
      relationships: 'Practise clear communication.',
      finance: 'Review financial plans carefully.',
      wellness: 'Maintain healthy boundaries around work.',
    },
    Yearly: {
      title: 'A year of achievement',
      description: 'A symbolic period for ambition, management and responsibility.',
      career: 'Strengthen leadership and decision-making skills.',
      relationships: 'Make room for mutual support.',
      finance: 'Focus on responsible long-term planning.',
      wellness: 'Keep success balanced with well-being.',
    },
  },
  9: {
    Daily: {
      title: 'A day for compassion',
      description: 'Consider how kindness, patience and understanding can improve your day.',
      career: 'Share knowledge and support others.',
      relationships: 'Be generous with your attention.',
      finance: 'Review charitable and personal spending.',
      wellness: 'Make time for activities that bring peace.',
    },
    Weekly: {
      title: 'Complete and reconnect',
      description: 'Review unfinished tasks and focus on meaningful connections.',
      career: 'Finish pending work and share your experience.',
      relationships: 'Offer support while respecting boundaries.',
      finance: 'Review your financial priorities.',
      wellness: 'Make space for rest and reflection.',
    },
    Monthly: {
      title: 'A month of perspective',
      description: 'Reflect on progress and identify what deserves your attention next.',
      career: 'Complete important projects and review lessons.',
      relationships: 'Practise empathy and honest communication.',
      finance: 'Revisit your long-term priorities.',
      wellness: 'Choose activities that support inner balance.',
    },
    Yearly: {
      title: 'A year of completion',
      description: 'A symbolic period for compassion, reflection and completing important cycles.',
      career: 'Use experience to guide your next professional steps.',
      relationships: 'Strengthen meaningful connections.',
      finance: 'Review financial commitments and goals.',
      wellness: 'Balance giving to others with caring for yourself.',
    },
  },
};

function calculateNumbers(dob: string) {
  const numbers = calculateDateNumbers(dob);
  const lifePath = numbers.lifePath;
  const birthNumber = numbers.mulank;
  const personalYear = calculatePersonalYear(
    numbers.day,
    numbers.month,
    new Date().getFullYear(),
  );

  const now = new Date();
  const personalMonth = reduceToSingleDigit(
    personalYear + now.getMonth() + 1,
  );
  const personalDay = reduceToSingleDigit(
    personalMonth + now.getDate(),
  );

  return {
    lifePath,
    birthNumber,
    personalYear,
    personalMonth,
    personalDay,
    masterNumber: numbers.masterNumber,
  };
}

const topics = [
  'Daily Numerology',
  'Weekly Numerology',
  'Monthly Numerology',
  'Yearly Numerology',
  'Life Path Numbers',
  'Birth Number',
  'Personal Year',
  'Number Compatibility',
];

const faqs = [
  {
    q: 'What is a numerology horoscope?',
    a: 'A numerology horoscope is a traditional interpretation based on numbers calculated from your date of birth. It offers symbolic themes for reflection.',
  },
  {
    q: 'How is my Life Path Number calculated?',
    a: 'The digits in your complete date of birth are added together and reduced to a single digit in this basic calculator.',
  },
  {
    q: 'What is a Personal Year Number?',
    a: 'It is calculated using your birth day, birth month and the current calendar year. Traditional numerology associates it with a yearly theme.',
  },
  {
    q: 'Can I view daily, weekly, monthly and yearly forecasts?',
    a: 'Yes. Select the forecast period and choose a number from 1 to 9 to explore its traditional numerology interpretation.',
  },
  {
    q: 'Is this a Vedic astrology horoscope?',
    a: 'No. This page provides numerology-based interpretations. It does not calculate planetary positions, zodiac signs, Moon signs or astrological houses.',
  },
];

export function HoroscopePage() {
  const [period, setPeriod] = useState<Period>('Daily');
  const [selectedNumber, setSelectedNumber] = useState(1);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [shareWithAdmin, setShareWithAdmin] = useState(false);
  const [reportStatus, setReportStatus] = useState('');
  const [personalResult, setPersonalResult] = useState<ReturnType<typeof calculateNumbers> | null>(null);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const today = new Date();

  const formattedDate = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const currentForecast = forecasts[selectedNumber][period];

  const allNumbers = useMemo(() => Array.from({ length: 9 }, (_, i) => i + 1), []);

  async function submitBirthDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setPersonalResult(null);

    if (!dob) {
      setError('Please enter your date of birth.');
      return;
    }

    const [year, month, day] = dob.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day ||
      date > now
    ) {
      setError('Please enter a valid date of birth.');
      return;
    }

    const result = calculateNumbers(dob);
    setPersonalResult(result);
    setSelectedNumber(result.lifePath);
    setReportStatus('');
    if (shareWithAdmin) {
      try {
        await api.saveUserReport({
          reportType: 'horoscope', fullName: name.trim(), dateOfBirth: dob,
          report: { type: 'numerology horoscope', values: result }, shareWithAdmin: true,
        });
        setReportStatus('Your report was shared with the admin team.');
      } catch {
        setReportStatus('The horoscope is ready, but report sharing failed. Please retry.');
      }
    }
  }

  const cardClass =
    'rounded-2xl border border-[#C59B27]/30 bg-[#111B2D] p-5';

  const inputClass =
    'mt-2 w-full rounded-xl border border-[#806522]/50 bg-[#080D18] px-4 py-3 text-sm text-white outline-none focus:border-[#E6C76B]';

  return (
    <main className="min-h-screen bg-[#080D18] text-white">

      {/* HERO */}
      <section className="border-b border-[#C59B27]/30 bg-gradient-to-r from-[#080D18] via-[#17243A] to-[#080D18] px-4 py-12 text-center">
        <div className="mx-auto max-w-4xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#111B2D] px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
            <Sparkles size={15} />
            Garuda Nakuli Numerology
          </span>

          <h1 className="mt-5 text-3xl font-bold text-[#F3E5AB] sm:text-5xl">
            Numerology Horoscope
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#B9C2D0] sm:text-base">
            Browse daily, weekly, monthly and yearly number themes. This page presents general
            numerology interpretations, not a Vedic astrology horoscope.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs text-[#E6C76B]">
            <span className="flex items-center gap-2">
              <ShieldCheck size={15} /> Number-based insights
            </span>
            <span className="flex items-center gap-2">
              <CalendarDays size={15} /> Four forecast periods
            </span>
            <span className="flex items-center gap-2">
              <Star size={15} /> Numbers 1–9
            </span>
          </div>
        </div>
      </section>

      {/* MAIN LAYOUT */}
      <section className="mx-auto max-w-screen-xl px-4 py-9 sm:px-6 lg:px-8">
        <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)_220px]">

          {/* LEFT SIDEBAR */}
          <aside className="order-2 space-y-5 lg:order-1">
            <div className={cardClass}>
              <h2 className="flex items-center gap-2 font-bold text-[#F3E5AB]">
                <BookOpen size={17} className="text-[#E6C76B]" />
                More on This Topic
              </h2>

              <div className="mt-4 space-y-3">
                {topics.map((topic) => (
                  <a
                    key={topic}
                    href="#forecast"
                    className="flex items-center justify-between border-b border-white/10 pb-2 text-xs text-[#B9C2D0] hover:text-[#E6C76B]"
                  >
                    {topic}
                    <ChevronRight size={13} />
                  </a>
                ))}
              </div>
            </div>

            <div className={cardClass}>
              <h2 className="flex items-center gap-2 font-bold text-[#F3E5AB]">
                <CalendarDays size={17} className="text-[#E6C76B]" />
                Today
              </h2>
              <p className="mt-3 text-xs text-[#E6C76B]">
                {formattedDate}
              </p>
              <p className="mt-3 text-xs leading-6 text-[#B9C2D0]">
                Explore your daily number themes and reflect on
                your personal goals.
              </p>
            </div>
          </aside>

          {/* CENTER CONTENT */}
          <div className="order-1 min-w-0 lg:order-2">

            {/* PERIOD TABS */}
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
                Your Numerology Forecast
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#F3E5AB]">
                {period} Horoscope
              </h2>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['Daily', 'Weekly', 'Monthly', 'Yearly'] as Period[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPeriod(item)}
                  className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                    period === item
                      ? 'border-[#E6C76B] bg-gradient-to-r from-[#C59B27] to-[#E6C76B] text-[#080D18]'
                      : 'border-[#C59B27]/30 bg-[#111B2D] text-[#B9C2D0] hover:border-[#E6C76B]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            {/* NUMBER CARDS */}
            <div id="forecast" className="mt-7">
              <h3 className="mb-4 text-center text-lg font-bold text-[#F3E5AB]">
                Select Your Numerology Number
              </h3>

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-3">
                {allNumbers.map((number) => (
                  <button
                    type="button"
                    key={number}
                    onClick={() => setSelectedNumber(number)}
                    className={`rounded-2xl border p-4 text-center transition hover:-translate-y-1 ${
                      selectedNumber === number
                        ? 'border-[#E6C76B] bg-[#25334A] shadow-lg shadow-[#C59B27]/10'
                        : 'border-[#C59B27]/25 bg-[#111B2D] hover:border-[#E6C76B]'
                    }`}
                  >
                    <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#C59B27]/50 bg-[#080D18] text-xl font-bold text-[#E6C76B]">
                      {number}
                    </span>
                    <span className="mt-3 block text-xs font-bold text-[#F3E5AB]">
                      Number {number}
                    </span>
                    <span className="mt-1 block text-[10px] leading-4 text-[#B9C2D0]">
                      {numberMeanings[number]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* SELECTED FORECAST */}
            <div className="mt-7 rounded-3xl border border-[#C59B27]/40 bg-gradient-to-br from-[#17243A] to-[#111B2D] p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full border border-[#C59B27]/40 bg-[#080D18] px-3 py-2 text-xs font-bold text-[#E6C76B]">
                  {period} • Number {selectedNumber}
                </span>
                <Sparkles className="text-[#E6C76B]" size={23} />
              </div>

              <h3 className="mt-5 text-2xl font-bold text-[#F3E5AB]">
                {currentForecast.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#B9C2D0]">
                {currentForecast.description}
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: Compass, title: 'Career & Work', text: currentForecast.career },
                  { icon: Heart, title: 'Love & Relationships', text: currentForecast.relationships },
                  { icon: Hash, title: 'Money & Finance', text: currentForecast.finance },
                  { icon: Sun, title: 'Health & Wellness', text: currentForecast.wellness },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="rounded-xl border border-white/10 bg-[#080D18]/70 p-4">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#E6C76B]">
                        <Icon size={17} />
                        {item.title}
                      </div>
                      <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
                        {item.text}
                      </p>
                    </div>
                  );
                })}
              </div>

              <p className="mt-5 border-t border-white/10 pt-4 text-[11px] leading-5 text-slate-400">
                These are general traditional numerology interpretations
                for personal reflection, not guaranteed predictions.
              </p>
            </div>

            {/* PERSONAL HOROSCOPE FORM */}
            <div className="mt-8 rounded-3xl border border-[#C59B27]/40 bg-[#111B2D] p-5 sm:p-7">
              <div className="text-center">
                <span className="text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
                  Personal Numerology
                </span>
                <h2 className="mt-2 text-2xl font-bold text-[#F3E5AB]">
                  Get Your Personal Horoscope
                </h2>
                <p className="mt-2 text-sm text-[#B9C2D0]">
                  Enter your name and date of birth to calculate your numbers.
                </p>
              </div>

              <form onSubmit={submitBirthDetails} className="mt-6 space-y-4">
                <div>
                  <label className="text-sm font-semibold text-[#F3E5AB]">
                    Full Name
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-[#F3E5AB]">
                    Date of Birth
                  </label>
                  <input
                    required
                    type="date"
                    max={new Date().toISOString().slice(0, 10)}
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className={inputClass}
                  />
                </div>

                {error && (
                  <p className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
                    {error}
                  </p>
                )}

                <label className="flex items-start gap-2 text-xs leading-5 text-[#B9C2D0]">
                  <input type="checkbox" checked={shareWithAdmin} onChange={(event) => setShareWithAdmin(event.target.checked)} className="mt-1" />
                  Optionally share your name, birth date, and generated numerology horoscope with the admin team.
                </label>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-4 text-sm font-extrabold text-[#080D18] transition hover:-translate-y-0.5"
                >
                  <Sparkles size={18} />
                  Calculate My Horoscope
                </button>
              </form>

              {personalResult && (
                <div className="mt-7 rounded-2xl border border-[#C59B27]/40 bg-[#080D18] p-5">
                  {reportStatus && <p className="mb-3 text-center text-xs text-[#E6C76B]">{reportStatus}</p>}
                  <div className="text-center">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
                      Your Personal Results
                    </span>
                    <h3 className="mt-2 text-xl font-bold text-[#F3E5AB]">
                      Welcome, {name}
                    </h3>
                    <p className="mt-2 text-xs text-[#B9C2D0]">
                      Your numerology numbers are ready.
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {[
                      ['Life Path Number', personalResult.lifePath],
                      ['Birth Number', personalResult.birthNumber],
                      ['Personal Year', personalResult.personalYear],
                      ['Personal Month', personalResult.personalMonth],
                      ['Personal Day', personalResult.personalDay],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-xl border border-[#C59B27]/30 bg-[#111B2D] p-4 text-center">
                        <strong className="block text-3xl text-[#E6C76B]">
                          {value}
                        </strong>
                        <span className="mt-2 block text-xs text-[#B9C2D0]">
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-xl bg-[#17243A] p-4">
                    <h4 className="font-bold text-[#E6C76B]">
                      Your Life Path Interpretation
                    </h4>
                    <p className="mt-2 text-sm leading-6 text-[#B9C2D0]">
                      {numberMeanings[reduceToSingleDigit(personalResult.lifePath)]}
                    </p>
                    {personalResult.masterNumber && (
                      <p className="mt-2 text-xs text-[#E6C76B]">
                        Master Number {personalResult.masterNumber} is preserved; this traditional interpretation uses its reduced root number.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedNumber(reduceToSingleDigit(personalResult.lifePath))}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#C59B27]/50 px-4 py-3 text-sm font-bold text-[#E6C76B] hover:bg-[#17243A]"
                  >
                    View My Number Forecast
                    <ChevronRight size={17} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="order-3 space-y-5">
            <div className="rounded-2xl border border-[#C59B27]/40 bg-gradient-to-br from-[#17243A] to-[#111B2D] p-5">
              <Moon size={25} className="text-[#E6C76B]" />
              <h2 className="mt-3 font-bold text-[#F3E5AB]">
                Birth Numerology Report
              </h2>
              <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
                Generate a basic numerology report. This tool does not calculate a Vedic Kundali.
              </p>
              <a href="/free-numerology-report" className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#E6C76B]">
                Open Birth Report <ChevronRight size={14} />
              </a>
            </div>

            <div className={cardClass}>
              <h2 className="font-bold text-[#F3E5AB]">Popular Reports</h2>
              <div className="mt-4 space-y-3">
                {[
                  'Life Path Number',
                  'Birth Number',
                  'Destiny Number',
                  'Name Numerology',
                  'Lo Shu Grid',
                  'Number Compatibility',
                ].map((item) => (
                  <a key={item} href="/calculators" className="flex items-center justify-between border-b border-white/10 pb-2 text-xs text-[#B9C2D0] hover:text-[#E6C76B]">
                    {item}
                    <ChevronRight size={13} />
                  </a>
                ))}
              </div>
            </div>

            <div className={cardClass}>
              <h2 className="font-bold text-[#F3E5AB]">Need Guidance?</h2>
              <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
                Connect with our team for personalised numerology consultations.
              </p>
              <a href="/contact" className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#E6C76B]">
                Contact Us <ChevronRight size={14} />
              </a>
            </div>
          </aside>
        </div>
      </section>

      {/* EDUCATION */}
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <BookOpen className="mx-auto text-[#E6C76B]" size={28} />
          <h2 className="mt-3 text-2xl font-bold text-[#F3E5AB]">
            Understanding Numerology Horoscope
          </h2>
          <p className="mt-3 text-sm leading-7 text-[#B9C2D0]">
            Learn how traditional numerology numbers are calculated and interpreted.
          </p>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {[
            {
              title: 'Life Path Number',
              text: 'Calculated using the complete date of birth. It is traditionally associated with broad life themes and personal tendencies.',
            },
            {
              title: 'Birth Number',
              text: 'Calculated from the day of birth. It is traditionally used to explore symbolic personality themes.',
            },
            {
              title: 'Personal Year',
              text: 'Calculated from the birth day, birth month and current calendar year.',
            },
            {
              title: 'Personal Month and Day',
              text: 'These numbers are derived from the Personal Year and the current calendar month and day in this basic numerology method.',
            },
          ].map((item) => (
            <article key={item.title} className={cardClass}>
              <h3 className="font-bold text-[#E6C76B]">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-[#B9C2D0]">
                {item.text}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <HelpCircleIcon />
          <h2 className="mt-3 text-2xl font-bold text-[#F3E5AB]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-7 space-y-3">
          {faqs.map((faq, index) => (
            <div key={faq.q} className="overflow-hidden rounded-xl border border-[#C59B27]/25 bg-[#111B2D]">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="flex w-full items-center justify-between gap-4 p-4 text-left text-sm font-semibold text-[#F3E5AB]"
              >
                {faq.q}
                <ChevronRight className={`shrink-0 text-[#E6C76B] transition ${openFaq === index ? 'rotate-90' : ''}`} size={18} />
              </button>
              {openFaq === index && (
                <p className="border-t border-white/10 px-4 py-4 text-sm leading-7 text-[#B9C2D0]">
                  {faq.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CONSULTATION */}
      <section className="mx-auto max-w-screen-xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#C59B27]/40 bg-gradient-to-r from-[#111B2D] via-[#17243A] to-[#111B2D] p-7 text-center sm:p-10">
          <Sparkles className="mx-auto text-[#E6C76B]" size={32} />
          <h2 className="mt-4 text-2xl font-bold text-[#F3E5AB]">
            Want a Personal Numerology Consultation?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#B9C2D0]">
            Ask about numerology topics such as your Life Path Number, Birth Number, career,
            relationships or business. Consultations use traditional interpretations for reflection.
          </p>
          <a href="/contact" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-6 py-3 text-sm font-bold text-[#080D18]">
            <Phone size={16} />
            Book a Consultation
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#C59B27]/30 bg-[#080D18] px-4 py-7 text-center">
        <p className="text-lg font-bold text-[#F3E5AB]">
          Garuda Nakuli Numerology
        </p>
        <p className="mt-2 text-xs text-[#B9C2D0]">
          Traditional numerology insights for personal reflection.
        </p>
        <p className="mt-3 text-[11px] text-slate-500">
          Explore numerology themes, compare numbers with the free marriage compatibility tool, or enquire about separate Kundali matching and horoscope consultation packages in Bengaluru.
        </p>
      </footer>
    </main>
  );
}

function HelpCircleIcon() {
  return <Star className="mx-auto text-[#E6C76B]" size={30} />;
}
