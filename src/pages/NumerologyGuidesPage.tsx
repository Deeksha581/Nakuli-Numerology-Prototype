import { ArrowRight, BookOpen, Calculator, Grid3X3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';

const guideLinks = [
  ['life-path', 'Life Path calculation'],
  ['birth-number', 'Birth Number'],
  ['lo-shu', 'Reading a Lo Shu grid'],
  ['systems', 'Why numerology systems differ'],
  ['responsible-use', 'Using a reading thoughtfully'],
];

export function NumerologyGuidesPage() {
  const { t } = useLanguage();
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="rounded-3xl border border-[#C59B27]/35 bg-gradient-to-br from-[#17233A] to-[#0B1020] p-7 sm:p-10">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]"><BookOpen size={16} /> {t('Free learning library')}</p>
        <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-5xl">{t('Numerology guides for curious learners')}</h1>
        <p className="mt-4 max-w-3xl leading-7 text-slate-300">{t('Quick, clear guides to a numerology birth calculator, Life Path number meaning, name number calculation, and the Lo Shu grid with missing or repeated numbers. Treat traditional number meanings as a reflection prompt, not a prediction.')}</p>
        <Link to="/free-numerology-report" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-3 font-bold text-slate-950">{t('Create your free report')} <ArrowRight size={16} /></Link>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/calculators/name-number-numerology" className="text-sm font-semibold text-[#E6C76B] underline underline-offset-4">Numerology Name Calculator</Link>
          <Link to="/kundali-matching" className="text-sm font-semibold text-[#E6C76B] underline underline-offset-4">Online Kundali Matching</Link>
          <Link to="/calculators/match-maker" className="text-sm font-semibold text-[#E6C76B] underline underline-offset-4">Life Path Match Maker</Link>
        </div>
      </header>

      <nav aria-label="Guide contents" className="mt-7 rounded-2xl border border-slate-700 bg-[#111B2D] p-5">
        <h2 className="font-semibold text-white">{t('In this guide')}</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {guideLinks.map(([id, label]) => <li key={id}><a className="text-sm text-[#E6C76B] underline decoration-[#C59B27]/40 underline-offset-4 hover:text-white" href={`#${id}`}>{t(label)}</a></li>)}
        </ul>
      </nav>

      <div className="mt-7 space-y-6">
        <article id="life-path" className="scroll-mt-8 rounded-3xl border border-slate-700 bg-white p-6 text-slate-900 sm:p-8">
          <div className="flex items-center gap-3"><Calculator className="text-[#8F6B12]" /><h2 className="font-display text-2xl font-bold sm:text-3xl">{t('How to calculate a Life Path number')}</h2></div>
          <p className="mt-4 leading-7 text-slate-700">{t('This site adds every digit in the full date of birth. If the final total reduces to 11, 22 or 33, the calculator preserves that Master Number; other totals are reduced to one digit.')}</p>
          <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-6"><strong>Example: 24 July 1990.</strong> Add 2 + 4 + 0 + 7 + 1 + 9 + 9 + 0 = 32, then 3 + 2 = 5. In this method, the Life Path result is 5.</div>
          <div className="mt-3 rounded-xl bg-amber-50 p-4 text-sm leading-6"><strong>Master Number example: 15 August 1995.</strong> Add 1 + 9 + 9 + 5 + 0 + 8 + 1 + 5 = 38, then 3 + 8 = 11. This site preserves 11 as the Life Path result.</div>
          <p className="mt-4 leading-7 text-slate-700">Other numerology traditions may group the date differently or keep selected two-digit totals. When comparing reports, check the calculation method before comparing the result.</p>
        </article>

        <article id="birth-number" className="scroll-mt-8 rounded-3xl border border-slate-700 bg-white p-6 text-slate-900 sm:p-8">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{t('What is a Birth Number?')}</h2>
          <p className="mt-4 leading-7 text-slate-700">{t('The Birthday Number is the day of the month as written, from 1 to 31. Mulank is a separate Indian numerology value made by reducing that day: for a birthday on the 24th, the Birthday Number is 24 and Mulank is 2 + 4 = 6. Both are separate from the Life Path calculation.')}</p>
          <p className="mt-4 leading-7 text-slate-700">{t('Numerology traditions attach symbolic themes to numbers. Those meanings vary by system and practitioner; they are not a diagnosis, scientific personality test, or guarantee about someone’s future.')}</p>
        </article>

        <article id="lo-shu" className="scroll-mt-8 rounded-3xl border border-slate-700 bg-white p-6 text-slate-900 sm:p-8">
          <div className="flex items-center gap-3"><Grid3X3 className="text-[#8F6B12]" /><h2 className="font-display text-2xl font-bold sm:text-3xl">{t('Lo Shu Grid Calculator: Missing and Repeated Numbers')}</h2></div>
          <p className="mt-4 leading-7 text-slate-700">A commonly used Lo Shu layout is arranged as 4, 9, 2 on the first row; 3, 5, 7 on the second; and 8, 1, 6 on the third. In birth-date versions of the exercise, the date digits are placed in their matching squares. Repeated digits appear more than once; zero is commonly left out of the grid.</p>
          <div className="mt-5 grid max-w-md grid-cols-3 gap-2 text-center font-display text-2xl font-bold">
            {[4, 9, 2, 3, 5, 7, 8, 1, 6].map((digit) => <div key={digit} className="rounded-xl border border-amber-200 bg-amber-50 p-4">{digit}</div>)}
          </div>
          <p className="mt-4 leading-7 text-slate-700">Some searches ask about a missing number 2, 5, or 7 in numerology. In this Lo Shu grid calculator, that only describes which date digits were not present in the input; it is not proof that a person lacks a skill or has a problem. Some schools add lines, arrows, or interpret counts differently.</p>
        </article>

        <article id="systems" className="scroll-mt-8 rounded-3xl border border-slate-700 bg-white p-6 text-slate-900 sm:p-8">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{t('Why do numerology systems give different results?')}</h2>
          <p className="mt-4 leading-7 text-slate-700">Numerology is a family of traditions rather than one universal calculation standard. Systems can differ in how letters map to numbers, how compound numbers are handled, and which cultural interpretations are used. That means the same name or birth date can produce different readings under different methods.</p>
          <p className="mt-4 leading-7 text-slate-700">A useful report should name its system, show its arithmetic, and explain any special rules. This site’s free date report labels its simplified method so you can see how the result was produced.</p>
        </article>

        <article id="responsible-use" className="scroll-mt-8 rounded-3xl border border-slate-700 bg-white p-6 text-slate-900 sm:p-8">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{t('Use a numerology reading as a reflection prompt')}</h2>
          <p className="mt-4 leading-7 text-slate-700">You can use a traditional reading to prompt questions about goals, habits, or priorities. Keep practical evidence and your own judgment central when making decisions. Numerology and astrology are belief systems, not scientifically established ways to predict health, finances, relationships, or life events. Consult qualified professionals for medical, legal, financial, or mental-health matters.</p>
          <Link to="/free-numerology-report" className="mt-5 inline-flex items-center gap-2 font-semibold text-[#72540A] underline underline-offset-4">Try the free birth-date report <ArrowRight size={16} /></Link>
        </article>
      </div>
      <p className="mt-7 text-center text-xs leading-5 text-slate-500">These original educational notes describe selected common approaches. They do not represent every numerology school or practitioner.</p>
    </main>
  );
}
