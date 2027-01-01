import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { NumerologyCalculator, type CalculatorType } from '../components/NumerologyCalculator';

const toolContent: Record<CalculatorType, {
  title: string;
  description: string;
  relatedSearches: string;
  note: string;
  faqQuestion: string;
  faqAnswer: string;
}> = {
  angel: {
    title: '1111 Meaning & Angel Number Calculator',
    description: 'Decode the traditional theme of a repeating number like 1111 with a quick, transparent calculation.',
    relatedSearches: 'People also look for 1111 meaning in numerology, angel number 1111 meaning, or a repeating number meaning calculator. This tool accepts repeated 3–6 digit sequences and shows the traditional theme of the repeated digit.',
    note: 'This is a symbolic reflection prompt, not a prediction or a promise about what will happen.',
    faqQuestion: 'What does 1111 mean in this angel number calculator?',
    faqAnswer: 'The calculator identifies the repeating digit and displays its traditional theme. For 1111, it uses the theme associated with digit 1; interpretations are beliefs, not predictions.',
  },
  name: {
    title: 'Numerology Name Calculator',
    description: 'Quick name vibe check: compare Pythagorean and Chaldean results for the spelling you enter.',
    relatedSearches: 'This is also useful for searches such as name numerology calculator, Chaldean numerology name calculator, Pythagorean name number calculator, and name number meaning calculator. It accepts English A–Z letters; a different transliteration can change the result.',
    note: 'This calculator currently accepts English A–Z letters only. If you use another writing system, enter your own Latin transliteration; changing spelling can change the result.',
    faqQuestion: 'How does the name number calculator work?',
    faqAnswer: 'It maps English A–Z letters to number values under the Pythagorean and Chaldean systems, totals the values, and reduces them using the displayed method. Both name number calculator and name numerology calculator describe this same tool.',
  },
  compatibility: {
    title: 'Numerology Match Maker: Life Path Vibe Check',
    description: 'Compare two Life Path numbers from birth dates with a quick, transparent numerology check.',
    relatedSearches: 'You may also see this described as a numerology compatibility calculator or Life Path compatibility calculator. The Match Maker compares two birth-date Life Path numbers; it does not calculate Kundali matching or predict relationship success.',
    note: 'This simple numerology comparison is not a relationship verdict or a Kundali assessment.',
    faqQuestion: 'What does the Match Maker calculate?',
    faqAnswer: 'This numerology compatibility calculator calculates each entered birth date’s Life Path number and reduces their combined total. It is not Kundali matching or a relationship verdict.',
  },
  loshu: {
    title: 'Lo Shu Grid Calculator',
    description: 'See which date-of-birth digits appear in the traditional Lo Shu arrangement.',
    relatedSearches: 'This page also matches searches for a Lo Shu grid calculator by date of birth or a Lo Shu missing numbers calculator. It counts date digits in the traditional 3 × 3 grid; an absent digit is not a judgment about a person.',
    note: 'A missing grid digit is a feature of this calculation, not a judgment about a person.',
    faqQuestion: 'How are digits placed in a Lo Shu grid?',
    faqAnswer: 'The date-of-birth digits are counted and shown in the traditional 3 × 3 Lo Shu arrangement. Zero is omitted.',
  },
  vehicle: {
    title: 'Vehicle Number Calculator',
    description: 'Reduce the digits in a registration number using the displayed method.',
    relatedSearches: 'This is a vehicle registration number numerology calculator: it uses the registration digits shown in the calculator and does not assess the vehicle or its history.',
    note: 'Only the registration digits are included; interpretations are for reflection.',
    faqQuestion: 'Which characters are used for a vehicle number?',
    faqAnswer: 'The calculator uses the digits in the registration and ignores letters before reducing the digit total.',
  },
};

export function CoreNumerologyToolPage({ type }: { type: CalculatorType }) {
  const content = toolContent[type];
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 text-white sm:px-6">
      <Link to="/calculators" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#E6C76B]">
        <ArrowLeft size={16} /> All calculators
      </Link>
      <header className="mb-8 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">FREE INSTANT</p>
        <h1 className="font-display mt-3 text-3xl font-bold sm:text-4xl">{content.title}</h1>
        <p className="mt-3 text-sm leading-7 text-slate-300">{content.description}</p>
      </header>
      <NumerologyCalculator initialType={type} />
      <p className="mt-5 rounded-xl border border-slate-700 bg-[#111B2D] p-4 text-sm leading-6 text-slate-300">
        {content.note}
      </p>
      <p className="mt-4 text-sm leading-6 text-slate-300">{content.relatedSearches}</p>
      <section className="mt-8 rounded-2xl border border-slate-700 bg-[#111B2D] p-5">
        <h2 className="text-lg font-bold">A quick method note</h2>
        <p className="mt-2 text-sm font-semibold text-[#E6C76B]">{content.faqQuestion}</p>
        <p className="mt-2 text-sm leading-6 text-slate-300">{content.faqAnswer}</p>
      </section>
    </main>
  );
}
