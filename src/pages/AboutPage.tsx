import { Link } from 'react-router-dom';
import { Award, Building2, Compass, Globe, Target } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
          About Our Consultancy
        </span>
        <h1 className="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
          Nagaika, Nakuli, Nakshatra Numerology
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-300">
          Founded in Bengaluru with a mission to make classical numerological wisdom practical,
          transparent, and empowering for modern individuals and enterprises. We provide educational
          guidance, date-of-birth analysis, financial &amp; career clarity, and strategic B2B
          corporate alignment.
        </p>
      </div>

      {/* Vision & Mission */}
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F172A] text-[#E6C76B]">
            <Target className="h-5 w-5" />
          </div>
          <h2 className="font-display mt-4 text-2xl font-bold text-slate-950">Our Mission</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            To bridge ancient number symbolism with contemporary decision-making—helping clients
            navigate career milestones, educational choices, financial planning, marriage
            compatibility, and business growth without fear or ambiguity.
          </p>
        </div>

        <div className="rounded-3xl border border-[#C59B27]/40 bg-white p-8 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C59B27] text-slate-950">
            <Compass className="h-5 w-5" />
          </div>
          <h2 className="font-display mt-4 text-2xl font-bold text-slate-950">Our Vision</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            To serve as India’s most trusted numerology consultancy platform across both B2C and B2B
            verticals—combining compassionate community outreach (free sessions for people in need)
            with enterprise-grade naming and timing advisory.
          </p>
        </div>
      </div>

      {/* B2B + B2C Framework */}
      <div className="mt-12 rounded-3xl bg-[#0F172A] p-8 text-white sm:p-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#E6C76B]">
              <Building2 className="h-4 w-4" />
              <span>B2C &amp; B2B Consultancy Architecture</span>
            </div>
            <h2 className="font-display mt-3 text-3xl font-bold">
              Dual-Engine Personal &amp; Corporate Advisory
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Whether you are a graduate selecting a career track, a family evaluating Kundli &amp;
              Griha Pravesh dates, or a corporate team evaluating brand names, financial cycles, and
              key leadership synergy—our analytical process delivers actionable clarity.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                B2C Services
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Personal readings, DOB number analysis, Marriage &amp; Kundli matching, Job &amp;
                Career guidance, and compassion-led hardship sessions.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                B2B Services
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Corporate consultations, employee numerology insights, business &amp; brand name
                recommendations, and future-oriented expansion timing.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Brand & Domain Architecture */}
      <div className="mt-12 rounded-3xl border border-slate-200 bg-white p-8">
        <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest text-[#8F6B12]">
          <Globe className="h-4 w-4" />
          <span>Brand Identity &amp; Digital Presence</span>
        </div>
        <h2 className="font-display mt-2 text-2xl font-bold text-slate-950">
          Consistent Identity Across Every Channel
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-[#FAF8F5] p-5">
            <div className="text-xs font-semibold text-slate-500">Primary Brand &amp; Domain</div>
            <div className="mt-1 font-bold text-slate-950">numerologybangalore.in</div>
            <p className="mt-1.5 text-xs text-slate-600">
              Primary Indian (.in) corporate identity for Nagaika, Nakuli, Nakshatra Numerology.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF8F5] p-5">
            <div className="text-xs font-semibold text-slate-500">Expansion Extensions</div>
            <div className="mt-1 font-bold text-slate-950">.co.in • .com • .co</div>
            <p className="mt-1.5 text-xs text-slate-600">
              Supporting future domestic and international digital expansion cleanly without hyphens.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF8F5] p-5">
            <div className="text-xs font-semibold text-slate-500">Online Training &amp; Content</div>
            <div className="mt-1 font-bold text-slate-950">Educational Numerology</div>
            <p className="mt-1.5 text-xs text-slate-600">
              Structured Life Path 1–9 guides, webinars, and consultative workshops.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
          <div className="inline-flex items-center gap-2 text-sm text-slate-700">
            <Award className="h-5 w-5 text-[#8F6B12]" />
            <span>Serving Bengaluru &amp; Global Clients Online</span>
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
