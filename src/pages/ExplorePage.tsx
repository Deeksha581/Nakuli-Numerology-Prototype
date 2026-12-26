
import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { api } from '../api/client';
import {
  Sun,
  Sparkles,
  Calculator,
  Hash,
  Star,
  ChevronRight,
  RotateCcw,
  CalendarDays,
  UserRound,
  Heart,
  BriefcaseBusiness,
  Palette,
  ShieldCheck,
} from "lucide-react";

type Method = "chaldean" | "pythagorean";

type Reading = {
  name: string;
  nameNumber: number;
  nameTotal: number;
  universalNumber: number;
  universalTotal: number;
  dailyNumber: number;
  dailyTotal: number;
  date: string;
  method: Method;
};

const chaldeanValues: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

const pythagoreanValues: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const numberGuidance: Record<number, {
  title: string;
  energy: string;
  career: string;
  love: string;
  colour: string;
  luckyNumber: string;
  affirmation: string;
}> = {
  1: {
    title: "Leadership & New Beginnings",
    energy: "A day to focus on independence, confidence and taking initiative. Set a clear intention for what you want to achieve.",
    career: "Focus on one important task. Taking responsibility and showing initiative may help you make progress.",
    love: "Communicate openly. Give others space to share their thoughts and feelings.",
    colour: "Gold",
    luckyNumber: "1",
    affirmation: "I trust myself and move forward with confidence.",
  },
  2: {
    title: "Balance & Cooperation",
    energy: "Today's theme is patience, understanding and cooperation. Give yourself time before making important decisions.",
    career: "Teamwork and thoughtful communication can help you work through challenges.",
    love: "Listen carefully and appreciate the small gestures in your relationships.",
    colour: "White",
    luckyNumber: "2",
    affirmation: "I welcome peace, patience and meaningful connections.",
  },
  3: {
    title: "Creativity & Expression",
    energy: "A good opportunity to express your ideas, learn something new and connect with people.",
    career: "Use your creativity and communication skills. Share your ideas clearly.",
    love: "Make time for positive conversations and enjoyable moments with loved ones.",
    colour: "Yellow",
    luckyNumber: "3",
    affirmation: "I express my ideas with joy and confidence.",
  },
  4: {
    title: "Discipline & Stability",
    energy: "Today's focus is organisation, responsibility and building strong foundations.",
    career: "Plan your tasks, organise your work and pay attention to important details.",
    love: "Consistency and honesty can strengthen personal relationships.",
    colour: "Blue",
    luckyNumber: "4",
    affirmation: "Small consistent steps create meaningful progress.",
  },
  5: {
    title: "Change & Opportunities",
    energy: "Today's theme is flexibility, curiosity and being open to new experiences.",
    career: "Explore new ideas and approaches, while considering your decisions carefully.",
    love: "Enjoy meaningful conversations and remain open to different perspectives.",
    colour: "Green",
    luckyNumber: "5",
    affirmation: "I welcome positive change and new possibilities.",
  },
  6: {
    title: "Love & Responsibility",
    energy: "Focus on relationships, family, responsibility and creating a comfortable environment.",
    career: "Balance your professional responsibilities with personal commitments.",
    love: "Show appreciation and make time for the people who matter to you.",
    colour: "Pink",
    luckyNumber: "6",
    affirmation: "I create harmony through kindness and understanding.",
  },
  7: {
    title: "Reflection & Learning",
    energy: "A day to slow down, reflect, learn and pay attention to your inner thoughts.",
    career: "Research, learning and careful analysis may be especially useful today.",
    love: "Take time to understand your feelings and communicate them honestly.",
    colour: "Purple",
    luckyNumber: "7",
    affirmation: "I give myself time to learn, reflect and grow.",
  },
  8: {
    title: "Ambition & Achievement",
    energy: "Today's theme is determination, responsibility and thoughtful financial decisions.",
    career: "Prioritise important goals and review your progress with a practical mindset.",
    love: "Balance your ambitions with attention and care for your relationships.",
    colour: "Dark Blue",
    luckyNumber: "8",
    affirmation: "I work with purpose and use my opportunities wisely.",
  },
  9: {
    title: "Completion & Compassion",
    energy: "Reflect on what you have learned and consider what you are ready to complete or improve.",
    career: "Finish pending work and use your experience to make thoughtful decisions.",
    love: "Practise patience, forgiveness and understanding in your relationships.",
    colour: "Red",
    luckyNumber: "9",
    affirmation: "I release what no longer serves me and welcome growth.",
  },
};

const featureLinks = [
  {
    title: "Birth Number & Life Path",
    description: "Use your date of birth to calculate your core numerology numbers.",
    icon: Star,
    href: "/calculators?type=birth#working-calculator",
  },
  {
    title: "Name Numerology",
    description: "Compare name-number results using Chaldean or Pythagorean values.",
    icon: UserRound,
    href: "/calculators?type=name#working-calculator",
  },
  {
    title: "Lo Shu Grid",
    description: "View the date digits in the traditional Lo Shu grid arrangement.",
    icon: Hash,
    href: "/calculators?type=loshu#working-calculator",
  },
  {
    title: "Marriage Compatibility",
    description: "Compare two Life Path numbers with the basic numerology tool.",
    icon: Heart,
    href: "/calculators?type=compatibility#working-calculator",
  },
  {
    title: "Personal Year",
    description: "Calculate a Personal Year number using your birth date and a selected year.",
    icon: CalendarDays,
    href: "/calculators?type=personalYear#working-calculator",
  },
  {
    title: "Business Name Guidance",
    description: "Ask about business-name numerology through a consultation enquiry.",
    icon: BriefcaseBusiness,
    href: "/services",
  },
];

function reduceNumber(value: number): number {
  let result = Math.abs(value);

  while (result > 9) {
    result = String(result)
      .split("")
      .reduce((sum, digit) => sum + Number(digit), 0);
  }

  return result;
}

function getNameTotal(name: string, method: Method): number {
  const values =
    method === "chaldean" ? chaldeanValues : pythagoreanValues;

  return name
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .split("")
    .reduce((total, letter) => total + (values[letter] || 0), 0);
}

function getDateTotal(date: Date): number {
  const dateDigits = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("");

  return dateDigits
    .split("")
    .reduce((total, digit) => total + Number(digit), 0);
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function ExplorePage() {
  const [name, setName] = useState("");
  const [method, setMethod] = useState<Method>("chaldean");
  const [reading, setReading] = useState<Reading | null>(null);
  const [error, setError] = useState("");
  const [liked, setLiked] = useState(false);

  const today = new Date();
  const todayGuidance = reading
    ? numberGuidance[reading.dailyNumber]
    : null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const cleanName = name.trim().replace(/\s+/g, " ");

    if (cleanName.length < 2 || !/[a-zA-Z]/.test(cleanName)) {
      setError("Please enter your valid full name.");
      return;
    }

    const currentDate = new Date();
    const nameTotal = getNameTotal(cleanName, method);

    if (nameTotal === 0) {
      setError("Please enter a name containing English letters.");
      return;
    }

    const universalTotal = getDateTotal(currentDate);
    const nameNumber = reduceNumber(nameTotal);
    const universalNumber = reduceNumber(universalTotal);
    const dailyTotal = nameNumber + universalNumber;
    const dailyNumber = reduceNumber(dailyTotal);

    setReading({
      name: cleanName,
      nameNumber,
      nameTotal,
      universalNumber,
      universalTotal,
      dailyNumber,
      dailyTotal,
      date: formatDate(currentDate),
      method,
    });
  }

  function resetReading() {
    setReading(null);
    setName("");
    setError("");
  }

  const handleShare = () => {
    if (!reading || !todayGuidance) return;
    void api.logSiteEvent('share', '/explore').catch(() => {});

    const message = [
      "My Today's Numerology Reading",
      `Name: ${reading.name}`,
      `Date: ${reading.date}`,
      `Name Number: ${reading.nameNumber}`,
      `Today's Number: ${reading.dailyNumber}`,
      `Daily Theme: ${todayGuidance.title}`,
      `Lucky Colour: ${todayGuidance.colour}`,
      "Discover your daily numerology at Nakshatra Numerology.",
    ].join("\n");

    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#080E1B] text-[#F8F5ED]">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_15%_10%,rgba(80,55,130,.25),transparent_45%),radial-gradient(ellipse_at_85%_80%,rgba(201,164,76,.10),transparent_40%)]" />

      <div className="relative mx-auto max-w-5xl px-4 pb-28 pt-10 sm:px-6">

        {/* Page heading */}
        <header className="mb-10 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C9A44C]/30 bg-[#C9A44C]/10 px-4 py-2 text-xs font-bold uppercase tracking-[.2em] text-[#E8C66A]">
            <Sparkles size={15} />
            Garuda • Nakuli Numerology
          </div>

          <h1 className="text-3xl font-bold leading-tight text-[#F8F5ED] sm:text-5xl">
            Name Numerology &amp; Daily Number
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-[#C4CAD4] sm:text-base">
            Compare your name number using Chaldean or Pythagorean values, then see the date-based
            number and its traditional reflection for today.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#C9A44C]/30 bg-[#172238] px-4 py-2 text-sm text-[#E8C66A]">
            <CalendarDays size={16} />
            {formatDate(today)}
          </div>
        </header>

        <section id="featured-tools" className="mb-10 scroll-mt-24">
          <div className="mb-6 text-center">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#E8C66A]">
              Explore Features
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Choose a Numerology Tool
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#C4CAD4]">
              Select a feature to open its details or the matching calculator.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featureLinks.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.title}
                  to={feature.href}
                  className="group rounded-2xl border border-[#C9A44C]/25 bg-[#101827] p-5 transition hover:-translate-y-1 hover:border-[#C9A44C]/60"
                >
                  <Icon className="text-[#E8C66A]" size={23} />
                  <h3 className="mt-4 font-bold text-white group-hover:text-[#E8C66A]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#C4CAD4]">
                    {feature.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#E8C66A]">
                    Open Feature <ChevronRight size={14} />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Name input form */}
        <section className="mx-auto max-w-2xl rounded-3xl border border-[#C9A44C]/30 bg-[#101827] p-6 shadow-2xl sm:p-9">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C9A44C]/30 bg-[#C9A44C]/10 text-[#E8C66A]">
              <UserRound size={28} />
            </div>

            <h2 className="text-2xl font-bold">
              Get Your Daily Reading
            </h2>

            <p className="mt-2 text-sm text-[#C4CAD4]">
              Enter your name to discover your numerology for today.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="daily-name"
                className="mb-2 block text-sm font-semibold text-[#E8C66A]"
              >
                Enter Your Full Name
              </label>

              <input
                id="daily-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Example: Deeksha N C"
                autoComplete="name"
                maxLength={80}
                className="w-full rounded-xl border border-[#C9A44C]/30 bg-[#080E1B] px-4 py-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-[#C9A44C] focus:ring-2 focus:ring-[#C9A44C]/20"
              />
            </div>

            <div>
              <label className="mb-3 block text-sm font-semibold text-[#E8C66A]">
                Choose Numerology Method
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMethod("chaldean");
                    setReading(null);
                  }}
                  className={`rounded-xl border p-4 text-left transition ${
                    method === "chaldean"
                      ? "border-[#C9A44C] bg-[#C9A44C]/15 text-[#E8C66A]"
                      : "border-white/10 bg-[#080E1B] text-[#C4CAD4] hover:border-[#C9A44C]/50"
                  }`}
                >
                  <span className="block font-bold">Chaldean</span>
                  <span className="mt-1 block text-xs opacity-70">
                    Traditional name numerology
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMethod("pythagorean");
                    setReading(null);
                  }}
                  className={`rounded-xl border p-4 text-left transition ${
                    method === "pythagorean"
                      ? "border-[#C9A44C] bg-[#C9A44C]/15 text-[#E8C66A]"
                      : "border-white/10 bg-[#080E1B] text-[#C4CAD4] hover:border-[#C9A44C]/50"
                  }`}
                >
                  <span className="block font-bold">Pythagorean</span>
                  <span className="mt-1 block text-xs opacity-70">
                    Alphabet number system
                  </span>
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C9A44C] to-[#E8C66A] px-5 py-4 font-bold text-[#101827] shadow-lg transition hover:brightness-110"
            >
              <Sparkles size={19} />
              Discover Today's Reading
            </button>
          </form>

          <p className="mt-5 text-center text-xs leading-5 text-[#9DA7B7]">
            Your reading is calculated using your name and the current
            calendar date. No date of birth is required.
          </p>
        </section>

        {/* Results */}
        {reading && todayGuidance && (
          <section className="mx-auto mt-10 max-w-4xl space-y-6">

            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-[.2em] text-[#E8C66A]">
                Your Personal Daily Reading
              </span>

              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Hello, {reading.name}!
              </h2>

              <p className="mt-2 text-sm text-[#C4CAD4]">
                Your numerology reading for {reading.date}
              </p>
            </div>

            {/* Number cards */}
            <div className="grid gap-4 sm:grid-cols-3">
              <NumberCard
                label="Your Name Number"
                number={reading.nameNumber}
                detail={`${reading.method === "chaldean" ? "Chaldean" : "Pythagorean"} method`}
                icon={<UserRound size={20} />}
              />

              <NumberCard
                label="Universal Day Number"
                number={reading.universalNumber}
                detail={`Date total: ${reading.universalTotal}`}
                icon={<Sun size={20} />}
              />

              <NumberCard
                label="Your Daily Number"
                number={reading.dailyNumber}
                detail={`${reading.nameNumber} + ${reading.universalNumber} = ${reading.dailyTotal}`}
                icon={<Sparkles size={20} />}
                featured
              />
            </div>

            {/* Daily theme */}
            <div className="rounded-3xl border border-[#C9A44C]/40 bg-gradient-to-br from-[#172238] to-[#201B35] p-7 sm:p-9">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C9A44C]/15 text-[#E8C66A]">
                  <Sparkles size={25} />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#E8C66A]">
                    Today's Energy
                  </p>
                  <h3 className="text-xl font-bold sm:text-2xl">
                    {todayGuidance.title}
                  </h3>
                </div>
              </div>

              <p className="mt-6 text-sm leading-7 text-[#D4D9E2]">
                {todayGuidance.energy}
              </p>
            </div>

            {/* Career and love */}
            <div className="grid gap-4 md:grid-cols-2">
              <GuidanceCard
                icon={<BriefcaseBusiness size={22} />}
                title="Career & Business"
                description={todayGuidance.career}
              />

              <GuidanceCard
                icon={<Heart size={22} />}
                title="Love & Relationships"
                description={todayGuidance.love}
              />
            </div>

            {/* Lucky details */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#C9A44C]/30 bg-[#101827] p-6">
                <div className="flex items-center gap-3">
                  <Star className="text-[#E8C66A]" size={23} />
                  <span className="font-semibold">Lucky Number</span>
                </div>

                <p className="mt-4 text-3xl font-bold text-[#E8C66A]">
                  {todayGuidance.luckyNumber}
                </p>
              </div>

              <div className="rounded-2xl border border-[#C9A44C]/30 bg-[#101827] p-6">
                <div className="flex items-center gap-3">
                  <Palette className="text-[#E8C66A]" size={23} />
                  <span className="font-semibold">Lucky Colour</span>
                </div>

                <p className="mt-4 text-3xl font-bold text-[#E8C66A]">
                  {todayGuidance.colour}
                </p>
              </div>
            </div>

            {/* Affirmation */}
            <div className="rounded-2xl border border-[#C9A44C]/30 bg-[#101827] p-7 text-center">
              <Sparkles className="mx-auto text-[#E8C66A]" size={25} />

              <p className="mt-3 text-xs font-bold uppercase tracking-widest text-[#E8C66A]">
                Your Positive Affirmation
              </p>

              <h3 className="mt-3 text-xl font-semibold leading-relaxed">
                “{todayGuidance.affirmation}”
              </h3>
            </div>

            {/* Share and reset */}
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  if (liked) return;
                  const likeKey = `liked:${reading.date}:${reading.nameNumber}`;
                  if (!localStorage.getItem(likeKey)) {
                    localStorage.setItem(likeKey, '1');
                    void api.logSiteEvent('like', '/explore').catch(() => {});
                  }
                  setLiked(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C9A44C]/50 bg-[#172238] px-7 py-3 font-semibold text-[#E8C66A]"
              >
                <Heart size={17} /> {liked ? 'Liked' : 'Like this reading'}
              </button>
              <button
                onClick={handleShare}
                className="rounded-xl bg-[#C9A44C] px-7 py-3 font-bold text-[#101827] transition hover:brightness-110"
              >
                Share on WhatsApp
              </button>

              <button
                onClick={resetReading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C9A44C]/40 bg-[#172238] px-7 py-3 font-semibold text-[#E8C66A] transition hover:bg-[#C9A44C]/10"
              >
                <RotateCcw size={17} />
                Try Another Name
              </button>
            </div>

            {/* Method transparency */}
            <div className="rounded-2xl border border-white/10 bg-white/[.03] p-5">
              <div className="flex items-center gap-2 text-[#E8C66A]">
                <ShieldCheck size={19} />
                <h3 className="font-semibold">How your number is calculated</h3>
              </div>

              <p className="mt-3 text-sm leading-6 text-[#C4CAD4]">
                Your name is converted into numbers using the selected
                numerology system. Those values are added and reduced
                to a single digit. The universal day number is calculated
                from today's date. Your daily number is the reduced sum
                of your name number and today's universal number.
              </p>

              <p className="mt-3 text-xs leading-5 text-[#9DA7B7]">
                Numerology is a traditional belief system and is offered
                here for entertainment and personal reflection. It is
                not a scientific prediction or a substitute for
                professional advice.
              </p>
            </div>
          </section>
        )}

        {/* How it works */}
        {!reading && (
          <section className="mx-auto mt-12 max-w-4xl">
            <h2 className="mb-6 text-center text-2xl font-bold">
              How Today's Numerology Works
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <StepCard
                number="01"
                title="Enter Your Name"
                description="Type your full name to calculate your name number."
              />

              <StepCard
                number="02"
                title="Calculate Today's Number"
                description="We use the current date and your selected numerology method."
              />

              <StepCard
                number="03"
                title="Explore Your Reading"
                description="View your daily number, traditional guidance and lucky colour."
              />
            </div>
          </section>
        )}

        {/* Trust section */}
        <section className="mx-auto mt-12 max-w-4xl rounded-3xl border border-[#C9A44C]/25 bg-[#101827] p-7 text-center">
          <Sparkles className="mx-auto text-[#E8C66A]" size={27} />

          <h2 className="mt-3 text-xl font-bold">
            Explore Another Number Theme
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#C4CAD4]">
            Return to compare a name number or view the date-based numerology theme for today.
          </p>

          <Link
            to="/contact"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#C9A44C] px-6 py-3 text-sm font-bold text-[#101827] transition hover:brightness-110"
          >
            Contact Garuda
            <ChevronRight size={17} />
          </Link>
        </section>

{/* Bottom Link Directory - Drik Panchang Style */}
<section className="mt-16 border-t border-[#C9A44C]/30 bg-[#101827] px-5 py-12 sm:px-8">
  <div className="mx-auto max-w-7xl">

    <div className="mb-10">
      <h2 className="text-center text-2xl font-bold text-[#E8C66A] sm:text-3xl">
        Explore Nakshatra Numerology
      </h2>
      <p className="mt-3 text-center text-sm text-[#C4CAD4]">
        Discover our numerology tools, astrology services and learning resources.
      </p>
    </div>

    <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">

      {/* Numerology */}
      <div>
        <h3 className="mb-4 border-b border-[#C9A44C]/50 pb-2 font-bold text-[#E8C66A]">
          ✨ Numerology
        </h3>
        <ul className="space-y-3 text-sm text-[#C4CAD4]">
          <li><Link to="/today" className="hover:text-[#E8C66A]">Daily Numerology</Link></li>
          <li><Link to="/explore" className="hover:text-[#E8C66A]">Name Numerology</Link></li>
          <li><Link to="/horoscope" className="hover:text-[#E8C66A]">Numerology Horoscope</Link></li>
          <li><Link to="/services" className="hover:text-[#E8C66A]">Numerology Consultation</Link></li>
        </ul>
      </div>

      {/* Calculators */}
      <div>
        <h3 className="mb-4 border-b border-[#C9A44C]/50 pb-2 font-bold text-[#E8C66A]">
          🔢 Calculators
        </h3>
        <ul className="space-y-3 text-sm text-[#C4CAD4]">
          <li><Link to="/calculators" className="hover:text-[#E8C66A]">Life Path Calculator</Link></li>
          <li><Link to="/calculators" className="hover:text-[#E8C66A]">Birth Number Calculator</Link></li>
          <li><Link to="/calculators" className="hover:text-[#E8C66A]">Name Number Calculator</Link></li>
          <li><Link to="/calculators" className="hover:text-[#E8C66A]">Lo Shu Grid Calculator</Link></li>
        </ul>
      </div>

      {/* Astrology */}
      <div>
        <h3 className="mb-4 border-b border-[#C9A44C]/50 pb-2 font-bold text-[#E8C66A]">
          🌙 Astrology
        </h3>
        <ul className="space-y-3 text-sm text-[#C4CAD4]">
          <li><Link to="/free-numerology-report" className="hover:text-[#E8C66A]">Free Birth-Date Report</Link></li>
          <li><Link to="/horoscope" className="hover:text-[#E8C66A]">Numerology Forecast</Link></li>
          <li><Link to="/marriage-compatibility" className="hover:text-[#E8C66A]">Marriage Compatibility</Link></li>
          <li><Link to="/services" className="hover:text-[#E8C66A]">Astrology Services</Link></li>
        </ul>
      </div>

      {/* Learning */}
      <div>
        <h3 className="mb-4 border-b border-[#C9A44C]/50 pb-2 font-bold text-[#E8C66A]">
          📚 Learning
        </h3>
        <ul className="space-y-3 text-sm text-[#C4CAD4]">
          <li><Link to="/explore" className="hover:text-[#E8C66A]">Numerology Basics</Link></li>
          <li><Link to="/blog" className="hover:text-[#E8C66A]">Numerology Articles</Link></li>
          <li><Link to="/student-login" className="hover:text-[#E8C66A]">Student Portal</Link></li>
          <li><Link to="/media" className="hover:text-[#E8C66A]">Videos & Media</Link></li>
        </ul>
      </div>

      {/* Company */}
      <div>
        <h3 className="mb-4 border-b border-[#C9A44C]/50 pb-2 font-bold text-[#E8C66A]">
          🏢 Company
        </h3>
        <ul className="space-y-3 text-sm text-[#C4CAD4]">
          <li><Link to="/about" className="hover:text-[#E8C66A]">About Us</Link></li>
          <li><Link to="/why-choose-us" className="hover:text-[#E8C66A]">Why Choose Us</Link></li>
          <li><Link to="/services" className="hover:text-[#E8C66A]">Our Services</Link></li>
          <li><Link to="/contact" className="hover:text-[#E8C66A]">Contact Us</Link></li>
        </ul>
      </div>

      {/* Reports */}
      <div>
        <h3 className="mb-4 border-b border-[#C9A44C]/50 pb-2 font-bold text-[#E8C66A]">
          📄 Reports & Booking
        </h3>
        <ul className="space-y-3 text-sm text-[#C4CAD4]">
          <li><Link to="/free-numerology-report" className="hover:text-[#E8C66A]">Free Birth-Date Report</Link></li>
          <li><Link to="/marriage-compatibility" className="hover:text-[#E8C66A]">Marriage Report</Link></li>
          <li><Link to="/enquiry" className="hover:text-[#E8C66A]">Book a Consultation</Link></li>
          <li><Link to="/contact" className="hover:text-[#E8C66A]">Get in Touch</Link></li>
        </ul>
      </div>

    </div>

    <div className="mt-12 border-t border-white/10 pt-6 text-center">
      <p className="text-xs text-[#9DA7B7]">
        Explore free numerology calculators, Life Path guides, and marriage compatibility consultations in Bengaluru.
      </p>
    </div>

  </div>
</section>

      </div>

      {/* Bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#101827]/95 px-3 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-xl items-center justify-around">
          <BottomLink to="/today" icon={<Sun size={19} />} label="Today" active />
          <BottomLink to="/calculators" icon={<Calculator size={19} />} label="Calculators" />
          <BottomLink to="/explore" icon={<Sparkles size={19} />} label="Explore" />
          <BottomLink to="/free-numerology-report" icon={<Hash size={19} />} label="Free Report" />
          <BottomLink to="/contact" icon={<Star size={19} />} label="Contact" />
        </div>
      </nav>
    </main>
  );
}

function NumberCard({
  label,
  number,
  detail,
  icon,
  featured = false,
}: {
  label: string;
  number: number;
  detail: string;
  icon: ReactNode;
  featured?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-6 ${
        featured
          ? "border-[#C9A44C] bg-gradient-to-br from-[#29223A] to-[#172238]"
          : "border-white/10 bg-[#101827]"
      }`}
    >
      <div className="flex items-center gap-2 text-[#E8C66A]">
        {icon}
        <span className="text-xs font-semibold">{label}</span>
      </div>

      <p className="mt-4 text-5xl font-bold text-[#E8C66A]">
        {number}
      </p>

      <p className="mt-2 text-xs text-[#C4CAD4]">{detail}</p>
    </div>
  );
}

function GuidanceCard({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#101827] p-6">
      <div className="flex items-center gap-3 text-[#E8C66A]">
        {icon}
        <h3 className="font-bold text-[#F8F5ED]">{title}</h3>
      </div>

      <p className="mt-4 text-sm leading-7 text-[#C4CAD4]">
        {description}
      </p>
    </div>
  );
}

function StepCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#101827] p-6">
      <p className="text-sm font-black tracking-widest text-[#C9A44C]">
        {number}
      </p>

      <h3 className="mt-3 font-bold">{title}</h3>

      <p className="mt-2 text-xs leading-6 text-[#C4CAD4]">
        {description}
      </p>
    </div>
  );
}

function BottomLink({
  to,
  icon,
  label,
  active = false,
}: {
  to: string;
  icon: ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      to={to}
      className={`flex min-w-14 flex-col items-center gap-1 text-[10px] font-semibold ${
        active ? "text-[#E8C66A]" : "text-[#C4CAD4]/60 hover:text-white"
      }`}
    >
      <span className={`rounded-full p-2 ${active ? "bg-[#C9A44C]/15" : ""}`}>
        {icon}
      </span>
      {label}
    </Link>
  );
}
