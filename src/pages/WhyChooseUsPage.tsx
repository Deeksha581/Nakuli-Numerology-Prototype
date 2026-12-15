import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Briefcase,
  CreditCard,
  HeartHandshake,
  Lock,
  MessageSquare,
} from 'lucide-react';

const STRENGTHS = [
  {
    icon: BadgeCheck,
    title: 'Structured, Non-Fatalistic Approach',
    desc: 'We translate birth-date and name calculations into practical decision frameworks—never fear-driven predictions.',
  },
  {
    icon: Briefcase,
    title: 'Proven B2C & B2B Versatility',
    desc: 'Equally equipped for personal marriage/career guidance and corporate naming, employee synergy, and expansion timing.',
  },
  {
    icon: HeartHandshake,
    title: 'Compassion-Led Social Responsibility',
    desc: 'Dedicated free consultation slots reserved weekly for people facing serious difficulties and financial hardship.',
  },
  {
    icon: CreditCard,
    title: 'Transparent Domestic & Global Payments',
    desc: 'Online payments use Razorpay with server-side verification. Contact us for international payment arrangements.',
  },
  {
    icon: Lock,
    title: 'Confidential Client Records',
    desc: 'Every birth chart, corporate inquiry, and personal horoscope question is handled under strict privacy.',
  },
  {
    icon: MessageSquare,
    title: 'Multi-Channel Accessibility',
    desc: 'BOOT Chat support, contact forms, WhatsApp desk, and our Fraser Town in-person studio.',
  },
];

export function WhyChooseUsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
          Our Strengths &amp; Client Benefits
        </span>
        <h1 className="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
          Why Choose Nagaika, Nakuli, Nakshatra Numerology
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-300">
          Clients choose us for analytical depth, transparent pricing, and clear communication
          across personal, educational, financial, and corporate consultations.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {STRENGTHS.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs transition hover:border-[#C59B27]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F172A] text-[#E6C76B]">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="font-display mt-5 text-2xl font-bold text-slate-950">{title}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-3xl bg-[#0F172A] p-8 text-white sm:flex sm:items-center sm:justify-between sm:p-10">
        <div>
          <h2 className="font-display text-3xl font-bold">Ready to Experience the Difference?</h2>
          <p className="mt-2 max-w-xl text-sm text-slate-300">
            Book a personalized 1-on-1 reading or reach out for corporate &amp; financial timing
            consultation today.
          </p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3 sm:mt-0">
          <Link
            to="/enquiry"
            className="rounded-xl bg-[#C59B27] px-5 py-3 text-sm font-bold text-slate-950 hover:bg-[#B2891E]"
          >
            Book Consultation
          </Link>
          <Link
            to="/contact"
            className="rounded-xl border border-slate-600 px-5 py-3 text-sm font-semibold text-white hover:border-[#C59B27]"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
