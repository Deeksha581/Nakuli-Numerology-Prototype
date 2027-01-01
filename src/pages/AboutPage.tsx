import { Link } from 'react-router-dom';
import { Award, Building2, Compass, Globe, Target } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export function AboutPage() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
          {t('About Our Consultancy')}
        </span>
        <h1 className="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
          {t('Garuda Nakuli & Nakshatra Numerology')}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-300">
          Explore a numerology name calculator, online Kundali matching, a birth-date Match Maker,
          and quick repeating-number checks such as the 1111 meaning. The tools show their methods
          without presenting symbolic numerology as a destiny verdict. Guides and consultation
          options are available for visitors in Bengaluru and online.
        </p>
        <nav aria-label="Popular numerology tools" className="mt-6 flex flex-wrap gap-3">
          <Link to="/calculators/name-number-numerology" className="rounded-full border border-[#C59B27]/50 px-4 py-2 text-sm font-semibold text-[#E6C76B] hover:bg-[#C59B27]/10">
            Numerology Name Calculator
          </Link>
          <Link to="/kundali-matching" className="rounded-full border border-[#C59B27]/50 px-4 py-2 text-sm font-semibold text-[#E6C76B] hover:bg-[#C59B27]/10">
            Online Kundali Matching
          </Link>
          <Link to="/calculators/match-maker" className="rounded-full border border-[#C59B27]/50 px-4 py-2 text-sm font-semibold text-[#E6C76B] hover:bg-[#C59B27]/10">
            Match Maker
          </Link>
        </nav>
      </div>

      {/* Vision & Mission */}
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F172A] text-[#E6C76B]">
            <Target className="h-5 w-5" />
          </div>
          <h2 className="font-display mt-4 text-2xl font-bold text-slate-950">{t('Our Mission')}</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            To make our numerology tools and consultation options easy to understand. Visitors can
            review the calculation method shown by a tool, browse learning material, or ask about a
            consultation for a personal, family, career, education, relationship or business topic.
          </p>
        </div>

        <div className="rounded-3xl border border-[#C59B27]/40 bg-white p-8 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C59B27] text-slate-950">
            <Compass className="h-5 w-5" />
          </div>
          <h2 className="font-display mt-4 text-2xl font-bold text-slate-950">{t('Our Vision')}</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            To provide a clear starting point for people exploring numerology: accessible calculators,
            introductory guides, student learning resources, and ways to contact a numerologist in
            Bengaluru or online.
          </p>
        </div>
      </div>

      {/* B2B + B2C Framework */}
      <div className="mt-12 rounded-3xl bg-[#0F172A] p-8 text-white sm:p-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#E6C76B]">
              <Building2 className="h-4 w-4" />
              <span>{t('Personal & Business Consultation')}</span>
            </div>
            <h2 className="font-display mt-3 text-3xl font-bold">
              {t('Numerology for Personal and Business Questions')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Ask about a personal numerology consultation, career or education guidance, marriage
              analysis, or business and corporate numerology. Review the service details and enquire
              about the option that fits your question.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                B2C Services
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Birth-date readings, name numerology, relationship and marriage consultations, and
                career or education questions.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                B2B Services
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Business and corporate numerology enquiries, including questions about business names.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Brand & Domain Architecture */}
      <div className="mt-12 rounded-3xl border border-slate-200 bg-white p-8">
        <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest text-[#8F6B12]">
          <Globe className="h-4 w-4" />
          <span>Online Learning &amp; Tools</span>
        </div>
        <h2 className="font-display mt-2 text-2xl font-bold text-slate-950">
          Explore Resources at Your Own Pace
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-[#FAF8F5] p-5">
            <div className="text-xs font-semibold text-slate-500">Website</div>
            <div className="mt-1 font-bold text-slate-950">nakshatranumerology.in</div>
            <p className="mt-1.5 text-xs text-slate-600">
              Find our calculators, guides, service information and contact options here.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF8F5] p-5">
            <div className="text-xs font-semibold text-slate-500">Consultation Topics</div>
            <div className="mt-1 font-bold text-slate-950">Personal • Career • Business</div>
            <p className="mt-1.5 text-xs text-slate-600">
              Browse the services page for current consultation descriptions and enquire with your question.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF8F5] p-5">
            <div className="text-xs font-semibold text-slate-500">Learning Resources</div>
            <div className="mt-1 font-bold text-slate-950">Guides &amp; Student Portal</div>
            <p className="mt-1.5 text-xs text-slate-600">
              Read the available articles and guides, or use the student portal for course access.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
          <div className="inline-flex items-center gap-2 text-sm text-slate-700">
            <Award className="h-5 w-5 text-[#8F6B12]" />
            <span>Bengaluru &amp; Online Consultation Options</span>
          </div>
          <Link
            to="/enquiry"
            className="rounded-xl bg-[#C59B27] px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-[#B2891E]"
          >
            Schedule a Consultation
          </Link>
        </div>
      </div>
    </div>
  );
}
