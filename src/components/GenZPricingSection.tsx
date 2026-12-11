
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
  { name: "Mobile Number Analysis", price: 99 },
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
  { name: "Mobile Number Numerology", price: 399 },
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
    description: "For a quick introduction to numerology.",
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
    description: "For relationship and career insights.",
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
    description: "Discover your complete numerology profile.",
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
    description: "A personalised one-to-one consultation.",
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
    `/enquiry?plan=${encodeURIComponent(name)}&price=${price}&category=${audience}`;

  return (
    <section className="py-20 px-4 bg-[#F8F5ED]">
      <div className="max-w-7xl mx-auto">

        {/* Main Heading */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EEE6D2] text-[#96752E] px-5 py-2 text-sm font-semibold mb-5">
            <Sparkles size={17} />
            DISCOVER YOUR NUMBERS
          </div>

          <h2 className="text-3xl md:text-5xl font-bold text-[#101827] mb-5">
            Choose Your Numerology Journey
          </h2>

          <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Personalised numerology services and packages designed
            for every stage of your life.
          </p>

          <div className="w-24 h-1 bg-[#C9A44C] mx-auto mt-7 rounded-full" />
        </div>

        {/* Age Category Selection */}
        {!audience && (
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">

            {/* Gen Z Card */}
            <div className="bg-white rounded-3xl p-8 md:p-10 shadow-lg border border-[#E8DDBF] text-center hover:shadow-xl hover:-translate-y-1 transition duration-300">
              <div className="w-16 h-16 rounded-full bg-[#F3EBD8] flex items-center justify-center mx-auto mb-6">
                <Sparkles className="text-[#A9822E]" size={30} />
              </div>

              <span className="text-xs tracking-[3px] font-bold text-[#A9822E]">
                YOUNG & BOLD
              </span>

              <h3 className="text-2xl md:text-3xl font-bold text-[#101827] mt-3 mb-3">
                Gen Z Numerology Club
              </h3>

              <p className="text-gray-500 mb-5">
                Age group: 18–29 years
              </p>

              <div className="text-3xl font-bold text-[#A9822E] mb-5">
                Affordable Pricing
              </div>

              <p className="text-gray-600 leading-relaxed mb-8">
                Explore your personality, relationships, career and
                life path with budget-friendly numerology packages.
              </p>

              <button
                onClick={() => {
                  setAudience("genz");
                  setShowServices(true);
                }}
                className="w-full bg-[#101827] hover:bg-[#C9A44C] text-white font-semibold py-4 rounded-xl transition duration-300"
              >
                Explore Gen Z Plans
                <ArrowRight className="inline ml-2" size={18} />
              </button>
            </div>

            {/* Adults Card */}
            <div className="bg-white rounded-3xl p-8 md:p-10 shadow-lg border border-[#E8DDBF] text-center hover:shadow-xl hover:-translate-y-1 transition duration-300">
              <div className="w-16 h-16 rounded-full bg-[#F3EBD8] flex items-center justify-center mx-auto mb-6">
                <Crown className="text-[#A9822E]" size={30} />
              </div>

              <span className="text-xs tracking-[3px] font-bold text-[#A9822E]">
                EXPERIENCE & GROWTH
              </span>

              <h3 className="text-2xl md:text-3xl font-bold text-[#101827] mt-3 mb-3">
                Premium Numerology
              </h3>

              <p className="text-gray-500 mb-5">
                Age group: 30 years and above
              </p>

              <div className="text-3xl font-bold text-[#A9822E] mb-5">
                Premium Pricing
              </div>

              <p className="text-gray-600 leading-relaxed mb-8">
                Get detailed insights into personal life, career,
                business, relationships and future planning.
              </p>

              <button
                onClick={() => {
                  setAudience("adults");
                  setShowServices(true);
                }}
                className="w-full bg-[#C9A44C] hover:bg-[#A9822E] text-white font-semibold py-4 rounded-xl transition duration-300"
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
              className="flex items-center gap-2 text-[#96752E] font-semibold mb-10 hover:text-[#101827] transition"
            >
              <ArrowLeft size={18} />
              Back to age categories
            </button>

            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 bg-[#EEE6D2] text-[#96752E] rounded-full px-5 py-2 mb-5 text-sm font-semibold">
                {isGenZ ? <Sparkles size={17} /> : <Crown size={17} />}
                {isGenZ ? "18–29 YEARS" : "30 YEARS AND ABOVE"}
              </div>

              <h3 className="text-3xl md:text-4xl font-bold text-[#101827]">
                {isGenZ ? "Gen Z Plans" : "Premium Adult Plans"}
              </h3>

              <p className="text-gray-600 mt-3">
                {isGenZ
                  ? "Affordable numerology readings for your next chapter."
                  : "Detailed numerology services for your personal and professional journey."}
              </p>
            </div>

            {/* Services / Combos Toggle */}
            <div className="flex justify-center gap-3 mb-10 flex-wrap">
              <button
                onClick={() => setShowServices(true)}
                className={`px-7 py-3 rounded-xl font-semibold transition ${
                  showServices
                    ? "bg-[#101827] text-white shadow-md"
                    : "bg-white text-[#101827] border border-[#D8CBAA]"
                }`}
              >
                Individual Services
              </button>

              <button
                onClick={() => setShowServices(false)}
                className={`px-7 py-3 rounded-xl font-semibold transition ${
                  !showServices
                    ? "bg-[#101827] text-white shadow-md"
                    : "bg-white text-[#101827] border border-[#D8CBAA]"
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
                    className="bg-white rounded-2xl p-6 shadow-md border border-[#E8DDBF] flex flex-col hover:shadow-xl transition duration-300"
                  >
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <h4 className="font-bold text-[#101827]">
                        {service.name}
                      </h4>
                      <Compass className="text-[#C9A44C] shrink-0" size={21} />
                    </div>

                    <div className="text-2xl font-bold text-[#A9822E] mb-6">
                      {formatPrice(service.price)}
                    </div>

                    <Link
                      to={selectPlanUrl(service.name, service.price)}
                      className="mt-auto block text-center bg-[#101827] hover:bg-[#C9A44C] text-white font-semibold py-3 rounded-xl transition"
                    >
                      {service.price === 0 ? "Get Free Reading" : "Book Now"}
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
                    className={`bg-white rounded-3xl p-7 shadow-lg border flex flex-col hover:-translate-y-1 transition duration-300 ${
                      index === 1
                        ? "border-[#C9A44C] ring-1 ring-[#C9A44C]"
                        : "border-[#E8DDBF]"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-xs font-bold tracking-wider text-[#96752E] bg-[#F3EBD8] px-3 py-2 rounded-full">
                        {plan.label}
                      </span>

                      {index === 1 ? (
                        <Star className="text-[#C9A44C]" size={22} />
                      ) : (
                        <Sparkles className="text-[#C9A44C]" size={22} />
                      )}
                    </div>

                    <h4 className="text-xl font-bold text-[#101827] mb-3">
                      {plan.name}
                    </h4>

                    <div className="text-3xl font-bold text-[#A9822E] mb-5">
                      {formatPrice(plan.price)}
                    </div>

                    {plan.description && (
                      <p className="text-sm text-gray-500 mb-5">
                        {plan.description}
                      </p>
                    )}

                    <div className="space-y-4 mb-8">
                      {plan.features.map((feature) => (
                        <div
                          key={feature}
                          className="flex gap-2 text-sm text-gray-700"
                        >
                          <CheckCircle
                            size={17}
                            className="text-[#A9822E] shrink-0 mt-0.5"
                          />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    <Link
                      to={selectPlanUrl(plan.name, plan.price)}
                      className="mt-auto block text-center bg-[#101827] hover:bg-[#C9A44C] text-white font-semibold py-3 rounded-xl transition"
                    >
                      Select This Plan
                      <ArrowRight className="inline ml-2" size={17} />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Contact Section */}
        <div className="text-center mt-16 bg-white rounded-3xl p-8 md:p-10 shadow-md border border-[#E8DDBF]">
          <Heart className="text-[#C9A44C] mx-auto mb-4" size={30} />

          <h3 className="text-2xl font-bold text-[#101827] mb-3">
            Need Help Choosing Your Plan?
          </h3>

          <p className="text-gray-600 mb-6 max-w-xl mx-auto">
            Connect with us to find the right numerology service
            for your personal journey.
          </p>

          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-[#101827] hover:bg-[#C9A44C] text-white px-8 py-3 rounded-xl font-semibold transition"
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
