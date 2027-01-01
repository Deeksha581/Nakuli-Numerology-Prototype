import { ArrowRight, BookOpen, Grid3X3, Heart, Hash, Moon, Sparkles, Share2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const tools = [
  {
    title: 'Core Vibe Check (Life Path)',
    detail: 'Your birth date → Life Path (Main Character Code), Birthday Number, Driver (Mulank), Lo Shu Spiritual Icks/OP Stats.',
    href: '/free-numerology-report',
    icon: Sparkles,
  },
  {
    title: 'Main Character Code (Name)',
    detail: 'Compare Chaldean (OG) vs Pythagorean (Standard) name numbers. Spelling tweaks = Glow Up your vibration.',
    href: '/calculators/name-number-numerology',
    icon: Hash,
  },
  {
    title: 'Spiritual Icks / OP Stats (Lo Shu)',
    detail: 'Birth date digits in 3×3 grid. Missing = Spiritual Icks (growth edges). Repeated = OP Stats (strengths).',
    href: '/calculators?type=loshu#working-calculator',
    icon: Grid3X3,
  },
  {
    title: 'Cosmic Winks (1111/444/888)',
    detail: 'Universe winking at you. 1111=Main Character Era, 444=Protection, 888=Money Magnet. Symbolic, not predictive.',
    href: '/calculators?type=angel#working-calculator',
    icon: Moon,
  },
  {
    title: '36-Guna Vibe Check (Kundali)',
    detail: 'Traditional Ashtakoota breakdown. Green Flags = aligned. Beige = neutral. Red = friction zones. Not a verdict.',
    href: '/kundali-matching',
    icon: Heart,
  },
  {
    title: 'Green Flag Scanner (Match Maker)',
    detail: 'Two Core Vibes (Life Paths) compared. Green Flag / Beige Flag / Red Flag. Situationship or soulmate?',
    href: '/calculators/match-maker',
    icon: Sparkles,
  },
  {
    title: 'Shareable Vibe Card',
    detail: 'Generate your personal Vibe Card with Core Vibe, Driver, Lo Shu, and Name Numbers. Download SVG or share text.',
    href: '/vibe-card',
    icon: Share2,
  },
];

export function GenZNumerologyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-12 text-white sm:px-6">
      <header className="rounded-3xl border border-[#C59B27]/35 bg-gradient-to-br from-[#211936] via-[#111B2D] to-[#0B1020] p-7 sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
          Gen Z Numerology • Quick Vibe Checks, Clear Methods
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-4xl font-bold sm:text-5xl">
          Your Main Character Code, Core Vibe & Cosmic Winks — All in One Place
        </h1>
        <p className="mt-4 max-w-3xl leading-7 text-slate-300">
          Explore your Core Vibe (Life Path), Main Character Code (Name), Spiritual Icks/OP Stats (Lo Shu),
          Cosmic Winks (1111/444/888), 36-Guna Vibe Check (Kundali), and Green Flag Scanner (Match Maker).
          Each tool shows its math and where it stops. No destiny verdicts — just vibe checks.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/free-numerology-report"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-3 font-bold text-slate-950"
          >
            Run Core Vibe Check <ArrowRight size={16} />
          </Link>
          <Link
            to="/numerology-guides"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E6C76B]/60 px-5 py-3 font-semibold text-[#E6C76B]"
          >
            <BookOpen size={16} /> Read Number Archetypes
          </Link>
        </div>
      </header>

      <section className="mt-10" aria-labelledby="gen-z-tools">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E6C76B]">Start here</p>
          <h2 id="gen-z-tools" className="mt-2 font-display text-3xl font-bold">
            Pick Your Vibe Check
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
            Separate tools, not copies. Open only what matches your question. All free, private, browser-only.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map(({ title, detail, href, icon: Icon }) => (
            <Link
              key={title}
              to={href}
              className="group rounded-2xl border border-slate-700 bg-[#111B2D] p-5 transition hover:-translate-y-0.5 hover:border-[#E6C76B]/60"
            >
              <span className="inline-flex rounded-xl bg-[#25334A] p-3 text-[#E6C76B]">
                <Icon size={22} />
              </span>
              <h3 className="mt-4 text-lg font-bold group-hover:text-[#E6C76B]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{detail}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#E6C76B]">
                Open <ArrowRight size={15} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-6 lg:grid-cols-2" aria-label="Gen Z keyword guide">
        <article className="rounded-2xl border border-slate-700 bg-white p-6 text-slate-900">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8F6B12]">Core Vibe (DOB)</p>
          <h2 className="mt-2 font-display text-2xl font-bold">Your Core Vibe = Main Character Code</h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            Life Path from your full birth date. The free calculator shows the addition, Birthday Number,
            Driver (Mulank), and Lo Shu grid. 1=CEO Energy, 2=Pookie Energy, 3=Creative Genius,
            4=Built Different, 5=Chaotic Good, 6=Green Flag, 7=Deep Thinker, 8=Sigma Grindset, 9=Old Soul.
          </p>
          <Link to="/blog" className="mt-4 inline-flex items-center gap-2 font-semibold text-[#72540A]">
            Explore Number Archetypes <ArrowRight size={15} />
          </Link>
        </article>

        <article className="rounded-2xl border border-slate-700 bg-white p-6 text-slate-900">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8F6B12]">Main Character Code (Name)</p>
          <h2 className="mt-2 font-display text-2xl font-bold">Chaldean (OG) vs Pythagorean (Standard)</h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            Compare both name-number totals and see letter values. Spelling tweaks = Glow Up your vibration.
            English A–Z only; no name correction or multilingual yet.
          </p>
          <Link to="/calculators/name-number-numerology" className="mt-4 inline-flex items-center gap-2 font-semibold text-[#72540A]">
            Get My Main Character Code <ArrowRight size={15} />
          </Link>
        </article>

        <article className="rounded-2xl border border-slate-700 bg-white p-6 text-slate-900">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8F6B12]">Cosmic Winks</p>
          <h2 className="mt-2 font-display text-2xl font-bold">1111, 444, 888 — Universe Winking at You</h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            1111=Main Character Era, 444=Protection Era, 888=Money Magnet. Traditional themes, not predictions.
            The calculator identifies the repeated digit and shows its symbolic meaning.
          </p>
          <Link to="/calculators?type=angel#working-calculator" className="mt-4 inline-flex items-center gap-2 font-semibold text-[#72540A]">
            Decode Cosmic Winks <ArrowRight size={15} />
          </Link>
        </article>

        <article className="rounded-2xl border border-slate-700 bg-white p-6 text-slate-900">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8F6B12]">36-Guna Vibe Check</p>
          <h2 className="mt-2 font-display text-2xl font-bold">Kundali Milan: Green Flag Scanner for Rishtas</h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            Traditional 36-point Ashtakoota from birth details. Green Flag (28–36) = aligned.
            Beige Flag (18–27) = mixed. Red Flag (&lt;18) = friction. Not a verdict — a vibe check for your rishta.
          </p>
          <Link to="/kundali-matching" className="mt-4 inline-flex items-center gap-2 font-semibold text-[#72540A]">
            Run 36-Guna Vibe Check <ArrowRight size={15} />
          </Link>
        </article>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-700 bg-white p-6 text-slate-900">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8F6B12]">Spiritual Icks / OP Stats</p>
          <h2 className="mt-2 font-display text-2xl font-bold">Lo Shu Grid: Missing = Icks, Repeated = OP Stats</h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            Birth date digits in 3×3 Lo Shu grid. Missing numbers = Spiritual Icks (growth edges, not flaws).
            Repeated numbers = OP Stats (strengths, not guarantees). Describes the input, not your personality.
          </p>
          <Link to="/calculators?type=loshu#working-calculator" className="mt-4 inline-flex items-center gap-2 font-semibold text-[#72540A]">
            Check My Lo Shu Grid <ArrowRight size={15} />
          </Link>
        </article>

        <article className="rounded-2xl border border-slate-700 bg-white p-6 text-slate-900">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8F6B12]">Number Archetypes</p>
          <h2 className="mt-2 font-display text-2xl font-bold">1–9 = Main Character Archetypes</h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            Each Core Vibe number maps to a Gen Z archetype. Different systems interpret differently — use as learning prompts.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[1,2,3,4,5,6,7,8,9].map((number) => (
              <Link
                key={number}
                to={`/blog#number-${number}`}
                className="rounded-lg border border-amber-900/20 bg-amber-50 px-3 py-2 text-sm font-semibold text-[#72540A]"
              >
                {number} = {['CEO','Pookie','Creative','Built Diff','Chaotic Good','Green Flag','Deep Thinker','Sigma','Old Soul'][number-1]}
              </Link>
            ))}
          </div>
        </article>
      </section>

      <section className="mt-10 rounded-2xl border border-[#C59B27]/30 bg-[#111B2D] p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold">Keep Your Vibe Check Private & Grounded</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">
          No birth date, phone, password, or PIN needed in comments. Numerology = cultural/personal reflection.
          Don't use for health, money, or relationship decisions. Your data stays in your browser.
        </p>
      </section>
    </main>
  );
}
