
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Star,
  Crown,
  Heart,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Compass,
} from "lucide-react";
import { PaymentQr } from "./PaymentQr";

type Audience = "genz" | "adults";

type Plan = {
  name: string;
  price: number;
  label: string;
  description?: string;
  features: string[];
};

const genZServices = [
  { name: "Basic DOB Reading", price: 0 },
  { name: "Mulank & Bhagyank", price: 29 },
  { name: "Personality Analysis", price: 49 },
  { name: "Lo Shu Grid Reading", price: 79 },
  { name: "Career Insights", price: 99 },
  { name: "Love Compatibility", price: 99 },
  { name: "Name Numerology", price: 149 },
  { name: "Name Correction", price: 199 },
  { name: "Baby Name Suggestions", price: 199 },
  { name: "Business Name Analysis", price: 249 },
  { name: "Complete Numerology Report", price: 299 },
  { name: "Personal Video Consultation", price: 399 },
  { name: "Premium Consultation", price: 599 },
];

const adultServices = [
  { name: "Basic DOB Analysis", price: 0 },
  { name: "Mulank & Bhagyank", price: 99 },
  { name: "Personality Analysis", price: 199 },
  { name: "Lo Shu Grid Analysis", price: 299 },
  { name: "Career & Business Guidance", price: 499 },
  { name: "Love & Marriage Compatibility", price: 499 },
  { name: "Personal Name Analysis", price: 499 },
  { name: "Name Correction", price: 799 },
  { name: "Baby Name Consultation", price: 999 },
  { name: "Business Name Numerology", price: 1499 },
  { name: "Complete Numerology Report", price: 1499 },
  { name: "Personal Consultation (45 min)", price: 1999 },
  { name: "Premium Consultation (60–90 min)", price: 2999 },
];

const genZPlans: Plan[] = [
  {
    name: "Know Your Vibe",
    price: 99,
    label: "STARTER",
    description: "A starting option covering the listed number themes and personality notes.",
    features: [
      "Mulank and Bhagyank",
      "Personality insights",
      "Lucky numbers and colours",
    ],
  },
  {
    name: "Love & Career Decode",
    price: 199,
    label: "POPULAR",
    description: "A bundle of the relationship, career, Lo Shu and Personal Year items listed below.",
    features: [
      "Love compatibility",
      "Career insights",
      "Lo Shu Grid",
      "Personal year analysis",
    ],
  },
  {
    name: "Your Life Blueprint",
    price: 299,
    label: "PREMIUM",
    description: "A packaged review of the date-of-birth and name topics listed below.",
    features: [
      "Complete DOB analysis",
      "Name numerology",
      "Lo Shu Grid report",
      "Career and relationship insights",
      "Personalised PDF",
    ],
  },
  {
    name: "1:1 Numerology Session",
    price: 599,
    label: "PERSONAL SESSION",
    description: "A scheduled one-to-one video session with the listed report and Q&A items.",
    features: [
      "30-minute video consultation",
      "Personalised reading",
      "Questions and answers",
      "Digital report",
    ],
  },
];

const adultPlans: Plan[] = [
  {
    name: "Personal Life Analysis",
    price: 799,
    label: "ESSENTIAL",
    features: [
      "DOB and name analysis",
      "Lo Shu Grid",
      "Personality insights",
      "Career insights",
    ],
  },
  {
    name: "Career & Business Growth",
    price: 1499,
    label: "PROFESSIONAL",
    features: [
      "Career numerology",
      "Business name analysis",
      "Mobile number analysis",
      "Personalised report",
    ],
  },
  {
    name: "Complete Life Blueprint",
    price: 1999,
    label: "PREMIUM",
    features: [
      "Complete DOB analysis",
      "Name correction guidance",
      "Relationship compatibility",
      "Lo Shu Grid",
      "Detailed PDF report",
    ],
  },
  {
    name: "VIP Personal Consultation",
    price: 3499,
    label: "VIP",
    features: [
      "60–90 minute consultation",
      "Detailed personal analysis",
      "Career, family and business discussion",
      "Personalised recommendations",
      "Follow-up support",
    ],
  },
];

const formatPrice = (price: number) =>
  price === 0 ? "FREE" : `₹${price.toLocaleString("en-IN")}`;

const GenZPricingSection: React.FC = () => {
  const [audience, setAudience] = useState<Audience | null>(null);
  const [showServices, setShowServices] = useState(false);

  const isGenZ = audience === "genz";
  const services = isGenZ ? genZServices : adultServices;
  const plans = isGenZ ? genZPlans : adultPlans;

  const selectPlanUrl = (name: string, price: number) =>
    `/contact?plan=${encodeURIComponent(name)}&price=${price}&category=${audience}`;

  return (
    <section className="bg-[#080D18] px-4 pt-10 pb-20 text-white">
      <div className="max-w-7xl mx-auto">

        {/* Main Heading */}
        <div className="text-center mb-14">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#111B2D] px-5 py-2 text-sm font-semibold text-[#E6C76B]">
            <Sparkles size={17} />
            DISCOVER YOUR NUMBERS
          </div>

          <h2 className="mb-5 text-3xl font-bold text-white md:text-5xl">
            Choose Your Numerology Journey
          </h2>

          <p className="mx-auto max-w-2xl leading-relaxed text-slate-300">
            Start with free tools and a basic birth-date report, or enquire about a
            personalized reading, consultation or detailed PDF report.
          </p>

          <div className="mx-auto mt-7 h-1 w-24 rounded-full bg-[#C59B27]" />
        </div>

        <div className="mx-auto mb-12 grid max-w-5xl gap-5 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-700 bg-[#111B2D] p-6">
            <h3 className="text-lg font-bold text-[#E6C76B]">Free to use</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              All five online calculators and the basic birth-date report are free.
              The report can be printed or saved as a PDF.
            </p>
            <Link
              to="/free-numerology-report"
              className="mt-4 inline-flex font-semibold text-[#E6C76B] underline"
            >
              Open the free report
            </Link>
          </article>
          <article className="rounded-2xl border border-slate-700 bg-[#111B2D] p-6">
            <h3 className="text-lg font-bold text-[#E6C76B]">Paid, personalized work</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Paid options cover consultant-led analysis, consultations and custom
              PDF reports when listed in a package. Prices below are enquiry guide
              prices; the team confirms the deliverables and final price before payment.
            </p>
          </article>
        </div>

        {/* Age Category Selection */}
        {!audience && (
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">

            {/* Gen Z Card */}
            <div className="rounded-3xl border border-[#C59B27]/30 bg-[#111B2D] p-8 text-center shadow-lg transition duration-300 hover:-translate-y-1 hover:border-[#C59B27] hover:shadow-xl md:p-10">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#25334A]">
                <Sparkles className="text-[#E6C76B]" size={30} />
              </div>

              <span className="text-xs font-bold tracking-[3px] text-[#E6C76B]">
                YOUNG & BOLD
              </span>

              <h3 className="mb-3 mt-3 text-2xl font-bold text-white md:text-3xl">
                Gen Z Numerology Club
              </h3>

              <p className="mb-5 text-slate-400">
                Age group: 18–29 years
              </p>

              <div className="mb-5 text-3xl font-bold text-[#E6C76B]">
                Affordable Pricing
              </div>

              <p className="mb-8 leading-relaxed text-slate-300">
                Review the listed packages for name, relationship, career and date-of-birth topics.
              </p>

              <button
                onClick={() => {
                  setAudience("genz");
                  setShowServices(true);
                }}
                className="w-full rounded-xl bg-[#C59B27] py-4 font-semibold text-slate-950 transition duration-300 hover:bg-[#E6C76B]"
              >
                Explore Gen Z Plans
                <ArrowRight className="inline ml-2" size={18} />
              </button>
            </div>

            {/* Adults Card */}
            <div className="rounded-3xl border border-[#C59B27]/30 bg-[#111B2D] p-8 text-center shadow-lg transition duration-300 hover:-translate-y-1 hover:border-[#C59B27] hover:shadow-xl md:p-10">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#25334A]">
                <Crown className="text-[#E6C76B]" size={30} />
              </div>

              <span className="text-xs font-bold tracking-[3px] text-[#E6C76B]">
                EXPERIENCE & GROWTH
              </span>

              <h3 className="mb-3 mt-3 text-2xl font-bold text-white md:text-3xl">
                Premium Numerology
              </h3>

              <p className="mb-5 text-slate-400">
                Age group: 30 years and above
              </p>

              <div className="mb-5 text-3xl font-bold text-[#E6C76B]">
                Premium Pricing
              </div>

              <p className="mb-8 leading-relaxed text-slate-300">
                Compare the listed packages for personal, career, business and relationship topics.
              </p>

              <button
                onClick={() => {
                  setAudience("adults");
                  setShowServices(true);
                }}
                className="w-full rounded-xl bg-[#C59B27] py-4 font-semibold text-slate-950 transition duration-300 hover:bg-[#E6C76B]"
              >
                Explore Premium Plans
                <ArrowRight className="inline ml-2" size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Selected Category */}
        {audience && (
          <div>
            <button
              onClick={() => setAudience(null)}
              className="mb-10 flex items-center gap-2 font-semibold text-[#E6C76B] transition hover:text-white"
            >
              <ArrowLeft size={18} />
              Back to age categories
            </button>

            <div className="text-center mb-10">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#111B2D] px-5 py-2 text-sm font-semibold text-[#E6C76B]">
                {isGenZ ? <Sparkles size={17} /> : <Crown size={17} />}
                {isGenZ ? "18–29 YEARS" : "30 YEARS AND ABOVE"}
              </div>

              <h3 className="text-3xl font-bold text-white md:text-4xl">
                {isGenZ ? "Gen Z Plans" : "Premium Adult Plans"}
              </h3>

              <p className="mt-3 text-slate-300">
                {isGenZ
                  ? "Compare the listed guide prices and ask us to confirm the reading or consultation details."
                  : "Review the guide prices for personal and professional numerology options; final details are confirmed before payment."}
              </p>
            </div>

            {/* Services / Combos Toggle */}
            <div className="flex justify-center gap-3 mb-10 flex-wrap">
              <button
                onClick={() => setShowServices(true)}
                className={`px-7 py-3 rounded-xl font-semibold transition ${
                  showServices
                    ? "bg-[#101827] text-white shadow-md"
                    : "border border-slate-700 bg-[#111B2D] text-slate-300"
                }`}
              >
                Individual Services
              </button>

              <button
                onClick={() => setShowServices(false)}
                className={`px-7 py-3 rounded-xl font-semibold transition ${
                  !showServices
                    ? "bg-[#101827] text-white shadow-md"
                    : "border border-slate-700 bg-[#111B2D] text-slate-300"
                }`}
              >
                Combo Offers
              </button>
            </div>

            {/* Individual Services */}
            {showServices && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {services.map((service) => (
                  <div
                    key={service.name}
                    className="flex flex-col rounded-2xl border border-slate-700 bg-[#111B2D] p-6 shadow-md transition duration-300 hover:border-[#C59B27] hover:shadow-xl"
                  >
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <h4 className="font-bold text-white">
                        {service.name}
                      </h4>
                      <Compass className="text-[#C9A44C] shrink-0" size={21} />
                    </div>

                    <div className="mb-6 text-2xl font-bold text-[#E6C76B]">
                      {formatPrice(service.price)}
                    </div>

                    <Link
                      to={selectPlanUrl(service.name, service.price)}
                      className="mt-auto block text-center bg-[#101827] hover:bg-[#C9A44C] text-white font-semibold py-3 rounded-xl transition"
                    >
                      {service.price === 0 ? "Ask About Free Reading" : "Enquire"}
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {/* Combo Offers */}
            {!showServices && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {plans.map((plan, index) => (
                  <div
                    key={plan.name}
                    className={`flex flex-col rounded-3xl border bg-[#111B2D] p-7 shadow-lg transition duration-300 hover:-translate-y-1 ${
                      index === 1
                        ? "border-[#C59B27] ring-1 ring-[#C59B27]"
                        : "border-slate-700"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-6">
                      <span className="rounded-full border border-[#C59B27]/30 bg-[#25334A] px-3 py-2 text-xs font-bold tracking-wider text-[#E6C76B]">
                        {plan.label}
                      </span>

                      {index === 1 ? (
                        <Star className="text-[#E6C76B]" size={22} />
                      ) : (
                        <Sparkles className="text-[#E6C76B]" size={22} />
                      )}
                    </div>

                    <h4 className="mb-3 text-xl font-bold text-white">
                      {plan.name}
                    </h4>

                    <div className="mb-5 text-3xl font-bold text-[#E6C76B]">
                      {formatPrice(plan.price)}
                    </div>

                    {plan.description && (
                      <p className="mb-5 text-sm text-slate-400">
                        {plan.description}
                      </p>
                    )}

                    <div className="space-y-4 mb-8">
                      {plan.features.map((feature) => (
                        <div
                          key={feature}
                          className="flex gap-2 text-sm text-slate-300"
                        >
                          <CheckCircle
                            size={17}
                            className="mt-0.5 shrink-0 text-[#E6C76B]"
                          />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    <Link
                      to={selectPlanUrl(plan.name, plan.price)}
                      className="mt-auto block rounded-xl bg-[#C59B27] py-3 text-center font-semibold text-slate-950 transition hover:bg-[#E6C76B]"
                    >
                      Enquire About This Plan
                      <ArrowRight className="inline ml-2" size={17} />
                    </Link>
                  </div>
                ))}
              </div>
            )}

            <div className="mx-auto mt-12 max-w-md">
              <PaymentQr
                paymentNote="These are guide prices. Contact our team to confirm the final amount and payment reference before paying."
              />
            </div>
          </div>
        )}

        {/* Contact Section */}
        <div className="mt-16 rounded-3xl border border-[#C59B27]/30 bg-[#111B2D] p-8 text-center shadow-md md:p-10">
          <Heart className="mx-auto mb-4 text-[#E6C76B]" size={30} />

          <h3 className="mb-3 text-2xl font-bold text-white">
            Need Help Choosing Your Plan?
          </h3>

          <p className="mx-auto mb-6 max-w-xl text-slate-300">
            Contact us with your question if you need help reviewing the available numerology options.
          </p>

          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-[#C59B27] px-8 py-3 font-semibold text-slate-950 transition hover:bg-[#E6C76B]"
          >
            Contact Us
            <ArrowRight size={18} />
          </Link>
        </div>

      </div>
    </section>
  );
};

export default GenZPricingSection;
