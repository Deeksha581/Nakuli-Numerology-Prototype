import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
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
    title: 'Traditional Guidance, Clearly Framed',
    desc: 'Our numerology readings draw on traditional interpretations and are offered for reflection, not as promises about what will happen.',
  },
  {
    icon: Briefcase,
    title: 'A Range of Consultation Topics',
    desc: 'Ask about personal readings, relationships, career or education questions, and business or corporate numerology.',
  },
  {
    icon: HeartHandshake,
    title: 'Start with Free Tools and Guides',
    desc: 'Try the available birth-date calculators and read introductory material before deciding whether to enquire about a consultation.',
  },
  {
    icon: CreditCard,
    title: 'Review Service Details First',
    desc: 'The services page lists available consultation options, durations and prices where provided. Contact us if you need clarification.',
  },
  {
    icon: Lock,
    title: 'Choose How to Connect',
    desc: 'The site provides online enquiry options and contact details for the Bengaluru consultancy.',
  },
  {
    icon: MessageSquare,
    title: 'Online and In-Person Enquiries',
    desc: 'Ask about online or face-to-face consultation options through the enquiry form, phone or WhatsApp.',
  },
];

export function WhyChooseUsPage() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
          {t('Our Approach')}
        </span>
        <h1 className="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
          {t('Why Explore Nakshatra Numerology')}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-300">
          Compare the calculators, learning resources and consultation options available here. Each
          reading reflects a traditional numerology approach; your own judgment and practical
          information remain important when making decisions.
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
            <h2 className="font-display mt-5 text-2xl font-bold text-slate-950">{t(title)}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{t(desc)}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-3xl bg-[#0F172A] p-8 text-white sm:flex sm:items-center sm:justify-between sm:p-10">
        <div>
          <h2 className="font-display text-3xl font-bold">{t('Find the Right Next Step')}</h2>
          <p className="mt-2 max-w-xl text-sm text-slate-300">
            {t('Browse current services or send an enquiry about a personal or business numerology consultation.')}
          </p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3 sm:mt-0">
          <Link
            to="/enquiry"
            className="rounded-xl bg-[#C59B27] px-5 py-3 text-sm font-bold text-slate-950 hover:bg-[#B2891E]"
          >
            {t('Book Consultation')}
          </Link>
          <Link
            to="/contact"
            className="rounded-xl border border-slate-600 px-5 py-3 text-sm font-semibold text-white hover:border-[#C59B27]"
          >
            {t('Contact Us')}
          </Link>
        </div>
      </div>
    </div>
  );
}
