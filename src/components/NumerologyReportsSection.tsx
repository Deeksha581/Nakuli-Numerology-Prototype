
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  BriefcaseBusiness,
  Heart,
  GraduationCap,
  Hash,
  Grid3X3,
  Star,
  Smartphone,
  Car,
  Wallet,
  Sparkles,
  FileText,
  CheckCircle2,
} from 'lucide-react';

const reports = [
  {
    number: '01',
    title: 'Birth Date & Life Path Report',
    description:
      'Explore your birth number, destiny number, life path, personality traits and important numerological influences.',
    includes: ['Birth number analysis', 'Life path calculation', 'Strengths and challenges'],
    icon: CalendarDays,
    tag: 'Personal Analysis',
  },
  {
    number: '02',
    title: 'Complete Numerology Report',
    description:
      'A detailed overview combining your date of birth, name numbers, personal characteristics and numerology profile.',
    includes: ['Birth and destiny numbers', 'Name number analysis', 'Personal number summary'],
    icon: FileText,
    tag: 'Detailed Report',
  },
  {
    number: '03',
    title: 'Name Numerology Report',
    description:
      'Understand the numerical value of your name through Chaldean and Pythagorean numerology methods.',
    includes: ['Name number calculation', 'Compound number meaning', 'Name vibration insights'],
    icon: Hash,
    tag: 'Name Analysis',
  },
  {
    number: '04',
    title: 'Career & Education Report',
    description:
      'Explore numerological perspectives related to career interests, professional development and educational choices.',
    includes: ['Career number analysis', 'Education insights', 'Personal strengths'],
    icon: GraduationCap,
    tag: 'Career Guidance',
  },
  {
    number: '05',
    title: 'Marriage & Compatibility Report',
    description:
      'Compare two numerology profiles to understand personality similarities and differences in a relationship.',
    includes: ['Partner number comparison', 'Life path compatibility', 'Relationship insights'],
    icon: Heart,
    tag: 'Compatibility',
  },
  {
    number: '06',
    title: 'Business Name & Brand Report',
    description:
      'Analyse business names and brand numbers using numerological methods for naming and identity insights.',
    includes: ['Business name analysis', 'Brand number calculation', 'Name alternatives'],
    icon: BriefcaseBusiness,
    tag: 'Business Advisory',
  },
  {
    number: '07',
    title: 'Lo Shu Grid Analysis',
    description:
      'Study the Lo Shu grid created from your date of birth and explore the presence and absence of numbers.',
    includes: ['3 × 3 Lo Shu grid', 'Missing number analysis', 'Number pattern interpretation'],
    icon: Grid3X3,
    tag: 'Grid Analysis',
  },
  {
    number: '08',
    title: 'Personal Year Forecast',
    description:
      'Understand your personal year number and explore themes associated with your annual numerology cycle.',
    includes: ['Personal year calculation', 'Annual number meaning', 'Month-wise overview'],
    icon: Star,
    tag: 'Annual Forecast',
  },
  {
    number: '09',
    title: 'Mobile Number Numerology',
    description:
      'Calculate the total vibration of a mobile number and understand its numerological interpretation.',
    includes: ['Mobile number total', 'Compound number', 'Number interpretation'],
    icon: Smartphone,
    tag: 'Number Analysis',
  },
  {
    number: '10',
    title: 'Vehicle Number Numerology',
    description:
      'Explore the numerical value of a vehicle registration number and its relationship with your birth number.',
    includes: ['Vehicle number total', 'Birth number comparison', 'Numerology insights'],
    icon: Car,
    tag: 'Vehicle Analysis',
  },
  {
    number: '11',
    title: 'Wealth & Finance Report',
    description:
      'Explore numerology-based perspectives on financial habits, planning and personal number patterns.',
    includes: ['Financial number profile', 'Personal number insights', 'Planning themes'],
    icon: Wallet,
    tag: 'Finance Insights',
  },
  {
    number: '12',
    title: 'Lucky Numbers & Auspicious Dates',
    description:
      'Explore number combinations and date calculations based on your date of birth and selected numerology method.',
    includes: ['Favourable number insights', 'Date calculations', 'Personal number combinations'],
    icon: Sparkles,
    tag: 'Number Guide',
  },
];

const comparison = [
  ['Birth Date & Life Path', 'Birth number, destiny number and life path'],
  ['Complete Numerology', 'Birth date, name numbers and personal profile'],
  ['Name Numerology', 'Chaldean and Pythagorean name calculations'],
  ['Career & Education', 'Career interests and educational insights'],
  ['Marriage Compatibility', 'Comparison of two personal number profiles'],
  ['Business Name', 'Business name and brand number analysis'],
  ['Lo Shu Grid', '3 × 3 grid and missing number interpretation'],
  ['Personal Year', 'Annual number and monthly overview'],
  ['Mobile Number', 'Mobile number total and interpretation'],
  ['Vehicle Number', 'Vehicle number and birth number comparison'],
  ['Wealth & Finance', 'Financial number patterns and planning themes'],
  ['Lucky Numbers & Dates', 'Number combinations and date calculations'],
];

export function NumerologyReportsSection() {
  return (
    <section className="relative overflow-hidden border-y border-[#C59B27]/20 bg-[#080D18] py-16 sm:py-20">

      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#C59B27]/10 blur-[100px]" />
      <div className="pointer-events-none absolute -right-40 bottom-10 h-96 w-96 rounded-full bg-[#C59B27]/10 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">

        {/* SECTION INTRODUCTION */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#C59B27]/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
            <Sparkles className="h-4 w-4" />
            Explore Our Numerology Reports
          </div>

          <h2 className="font-display mt-5 text-3xl font-bold leading-tight text-white sm:text-5xl">
            Discover the Meaning Behind
            <span className="block bg-gradient-to-r from-[#F3E5AB] via-[#E6C76B] to-[#C59B27] bg-clip-text text-transparent">
              Your Numbers
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Explore personalised numerology reports covering birth dates,
            destiny numbers, names, relationships, career, business and more.
            Choose a report to learn about the calculations and insights it includes.
          </p>
        </div>

        {/* REPORT CARDS */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {reports.map((report) => {
            const Icon = report.icon;

            return (
              <article
                key={report.number}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111B2D] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#C59B27]/60 hover:shadow-[0_15px_40px_rgba(197,155,39,0.10)] sm:p-6"
              >
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-[#C59B27]/5 blur-2xl transition group-hover:bg-[#C59B27]/15" />

                <div className="relative flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#C59B27]/35 bg-[#C59B27]/10 text-[#E6C76B]">
                    <Icon className="h-6 w-6" />
                  </div>

                  <span className="font-display text-2xl font-bold text-[#C59B27]/40">
                    {report.number}
                  </span>
                </div>

                <div className="relative mt-5">
                  <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#E6C76B]">
                    {report.tag}
                  </span>

                  <h3 className="font-display mt-2 text-xl font-bold text-white">
                    {report.title}
                  </h3>

                  <p className="mt-3 min-h-[76px] text-sm leading-6 text-slate-300">
                    {report.description}
                  </p>
                </div>

                <div className="relative mt-5 border-t border-white/10 pt-4">
                  <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Report includes
                  </p>

                  <ul className="space-y-2">
                    {report.includes.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs text-slate-300"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E6C76B]" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative mt-auto pt-6">
                  <Link
                    to="/enquiry"
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#C59B27]/50 bg-[#C59B27]/10 px-4 py-3 text-xs font-bold text-[#E6C76B] transition hover:bg-gradient-to-r hover:from-[#C59B27] hover:to-[#E6C76B] hover:text-slate-950"
                  >
                    Enquire About This Report
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            );
          })}

        </div>

        {/* REPORT COMPARISON TABLE */}
        <div className="mt-16 overflow-hidden rounded-2xl border border-[#C59B27]/30 bg-[#111B2D]">

          <div className="border-b border-white/10 bg-[#18243A] px-5 py-6 sm:px-8">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
              Find The Right Report
            </span>

            <h3 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
              Compare Our Numerology Reports
            </h3>

            <p className="mt-2 text-sm text-slate-300">
              Review the main focus of each report before requesting a consultation.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="bg-[#0B1424] text-[#E6C76B]">
                <tr>
                  <th className="px-5 py-4 font-semibold">Report</th>
                  <th className="px-5 py-4 font-semibold">What It Covers</th>
                  <th className="px-5 py-4 text-center font-semibold">Details</th>
                </tr>
              </thead>

              <tbody>
                {comparison.map(([name, details]) => (
                  <tr
                    key={name}
                    className="border-t border-white/10 transition hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-4 font-semibold text-white">
                      {name}
                    </td>

                    <td className="px-5 py-4 text-xs leading-5 text-slate-300">
                      {details}
                    </td>

                    <td className="px-5 py-4 text-center">
                      <Link
                        to="/enquiry"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#E6C76B] hover:text-white"
                      >
                        Enquire
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>

        {/* CONSULTATION CTA */}
        <div className="relative mt-10 overflow-hidden rounded-2xl border border-[#C59B27]/40 bg-gradient-to-r from-[#17243A] via-[#111B2D] to-[#17243A] p-6 sm:p-9">

          <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full border border-[#C59B27]/20" />
          <div className="pointer-events-none absolute -right-4 -top-10 h-40 w-40 rounded-full border border-dashed border-[#C59B27]/30" />

          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">

            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-[#E6C76B]">
                <Sparkles className="h-4 w-4" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                  Personalised Guidance
                </span>
              </div>

              <h3 className="font-display mt-3 text-2xl font-bold text-white sm:text-3xl">
                Not Sure Which Report Is Right for You?
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-300">
                Tell us what you would like to understand. Our team can help
                you identify a suitable numerology consultation or report.
              </p>
            </div>

            <Link
              to="/enquiry"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-[#C59B27]/15 transition hover:-translate-y-1"
            >
              Request a Consultation
              <ArrowRight className="h-4 w-4" />
            </Link>

          </div>
        </div>

        <p className="mx-auto mt-6 max-w-3xl text-center text-[10px] leading-5 text-slate-500">
          Numerology reports are provided for personal reflection and
          informational guidance. They should not replace professional
          medical, financial, legal or educational advice.
        </p>

      </div>
    </section>
  );
}
