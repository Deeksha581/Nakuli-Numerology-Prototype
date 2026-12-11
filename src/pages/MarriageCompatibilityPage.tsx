
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Heart,
  ShieldCheck,
  FileText,
  Languages,
  Building2,
  Calculator,
  X,
} from 'lucide-react';

type PackageName = 'basic' | 'advanced' | 'elite';
const GOOGLE_FORM_URL = "https://forms.google.com/";
const DIGILOCKER_URL = "https://www.digilocker.gov.in/";

const services = [
  { name: 'Astrology Report', basic: true, advanced: true, elite: true },
  { name: 'Numerology Report', basic: true, advanced: true, elite: true },
  { name: 'Kundali Analysis', basic: true, advanced: true, elite: true },
  { name: 'Horoscope Matching', basic: true, advanced: true, elite: true },
  { name: 'Gana Analysis', basic: true, advanced: true, elite: true },
  { name: 'Nakshatra Analysis', basic: true, advanced: true, elite: true },
  { name: 'Financial Report', basic: true, advanced: true, elite: true },
  { name: 'Financial Score', basic: true, advanced: true, elite: true },
  { name: 'Lo Shu Grid Analysis', basic: true, advanced: true, elite: true },
  { name: 'Loan Analysis', basic: false, advanced: true, elite: true },
  { name: 'Private Loan Analysis', basic: false, advanced: true, elite: true },
  { name: 'Bank Loan Analysis', basic: false, advanced: true, elite: true },
  { name: 'Detailed Financial Interpretation', basic: false, advanced: false, elite: true },
  { name: 'Expanded Compatibility Report', basic: false, advanced: false, elite: true },
  { name: 'Company Name Rating Analysis', basic: false, advanced: false, elite: true },
  { name: 'Multiple Language Report Options', basic: false, advanced: false, elite: true },
];

const packageDetails: Record<
  PackageName,
  { title: string; subtitle: string; normalPrice: number | null; womenPrice: number | null }
> = {
  basic: {
    title: 'Basic Marriage Package',
    subtitle: 'Essential Marriage Compatibility',
    normalPrice: 50000,
    womenPrice: 25000,
  },
  advanced: {
    title: 'Advanced Marriage Package',
    subtitle: 'Detailed Compatibility & Financial Analysis',
    normalPrice: 100000,
    womenPrice: 50000,
  },
  elite: {
    title: 'Elite Marriage Package',
    subtitle: 'Complete Premium Marriage Analysis',
    normalPrice: 150000,
    womenPrice: 70000,
  },
};

const kootas = [
  ['Varna', '1', 'Temperament, spiritual outlook and work ethic'],
  ['Vashya', '2', 'Mutual influence and balance in the relationship'],
  ['Tara', '3', 'Birth-star harmony, health and well-being'],
  ['Yoni', '4', 'Physical and instinctive compatibility'],
  ['Graha Maitri', '5', 'Friendship between the lords of both Moon signs'],
  ['Gana', '6', 'Nature and disposition'],
  ['Bhakoot', '7', 'Emotional bond, family life and finances'],
  ['Nadi', '8', 'Traditional health, energy and progeny considerations'],
];

export function MarriageCompatibilityPage() {
  const [selectedPackage, setSelectedPackage] = useState<PackageName | null>(null);

  const selectedDetails = selectedPackage
    ? packageDetails[selectedPackage]
    : null;

  const selectedServices = selectedPackage
    ? services.filter((service) => service[selectedPackage])
    : [];

  return (
    <main className="min-h-screen bg-[#080E1B] px-4 py-12 text-white sm:px-6">
      <div className="mx-auto max-w-7xl">

        {/* Page heading */}
        <section className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#E6C76B]">
            Marriage Special Offer
          </span>

          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">
            Marriage Compatibility & Complete Match Analysis
          </h1>

          <p className="mt-5 text-sm leading-7 text-slate-300 sm:text-base">
            Explore traditional horoscope matching, numerology,
            financial analysis and personalised compatibility reports
            for both partners.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#C59B27]/50 bg-[#172238] px-5 py-3 text-sm font-semibold text-[#E6C76B]">
            <Heart size={18} />
            Special 50% discount offer for women
          </div>
        </section>

        {/* Package comparison table */}
        <section className="mt-16">
          <div className="mb-8 text-center">
            <h2 className="mt-3 font-display text-3xl font-bold text-white">
              Marriage Package Comparison
            </h2>
            <p className="mt-3 text-sm text-slate-400">
              Compare Basic, Advanced and Elite services before choosing.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#C59B27]/50 bg-[#101827]">
            <table className="w-full min-w-[650px] border-collapse text-left">
              <thead>
                <tr className="bg-[#172238] text-[#E6C76B]">
                  <th className="border-b border-slate-700 px-5 py-5 text-sm">
                    Services
                  </th>
                  <th className="border-b border-slate-700 px-5 py-5 text-center text-sm">
                    Basic
                  </th>
                  <th className="border-b border-slate-700 px-5 py-5 text-center text-sm">
                    Advanced
                  </th>
                  <th className="border-b border-slate-700 px-5 py-5 text-center text-sm">
                    Elite
                  </th>
                </tr>
              </thead>

              <tbody>
                {services.map((service) => (
                  <tr
                    key={service.name}
                    className="border-b border-slate-800 transition hover:bg-[#172238]"
                  >
                    <td className="px-5 py-4 text-sm font-medium text-slate-200">
                      {service.name}
                    </td>

                    {(['basic', 'advanced', 'elite'] as const).map((plan) => (
                      <td key={plan} className="px-5 py-4 text-center">
                        {service[plan] ? (
                          <Check
                            className="mx-auto text-[#E6C76B]"
                            size={20}
                            strokeWidth={3}
                          />
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Package selection */}
        <section className="mt-8">
          <div className="grid gap-4 md:grid-cols-3">
            {(['basic', 'advanced', 'elite'] as const).map((plan) => (
              <div
                key={plan}
                className={`rounded-xl border bg-[#101827] p-5 text-center ${
                  selectedPackage === plan
                    ? 'border-[#E6C76B]'
                    : 'border-[#C59B27]/40'
                }`}
              >
                <h3 className="text-lg font-bold capitalize text-[#E6C76B]">
                  {plan} Package
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-400">
                  {packageDetails[plan].subtitle}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedPackage(plan)}
                  className="mt-4 rounded-lg bg-[#C59B27] px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-[#E6C76B]"
                >
                  View {plan.charAt(0).toUpperCase() + plan.slice(1)}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Selected package details */}
        {selectedPackage && selectedDetails && (
          <section className="mt-10 rounded-2xl border border-[#C59B27] bg-[#172238] p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                  Your selected package
                </span>
                <h2 className="mt-2 text-2xl font-bold text-white">
                  {selectedDetails.title}
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  {selectedDetails.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPackage(null)}
                className="rounded-lg border border-slate-600 p-2 text-slate-300 hover:text-white"
                aria-label="Close package details"
              >
                <X size={18} />
              </button>
            </div>

            {/* Package prices */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-[#101827] p-5">
                <p className="text-sm text-slate-400">Normal Package Price</p>
                <p className="mt-2 text-3xl font-bold text-white">
                  {selectedDetails.normalPrice !== null
                    ? `₹${selectedDetails.normalPrice.toLocaleString('en-IN')}`
                    : 'Contact for pricing'}
                </p>
              </div>


<div className="rounded-2xl border-2 border-[#FFD700] bg-gradient-to-br from-[#3A2B08] to-[#172238] p-6 text-center shadow-[0_0_25px_rgba(255,215,0,0.3)] sm:p-8">
  <p className="text-lg font-extrabold uppercase tracking-wider text-[#FFD700] sm:text-xl">
    Special Women's Offer
  </p>

  <p className="mt-3 text-6xl font-black leading-tight text-[#FFD700] sm:text-8xl">
    {selectedDetails.womenPrice !== null
      ? `₹${selectedDetails.womenPrice.toLocaleString('en-IN')}`
      : 'Contact for pricing'}
  </p>

  <span className="mt-3 inline-block rounded-full bg-[#FFD700] px-5 py-2 text-sm font-extrabold text-[#080E1B]">
    50% SPECIAL DISCOUNT
  </span>
</div>

            </div>

            {/* Included services */}
            <h3 className="mt-8 text-lg font-bold text-[#E6C76B]">
              Services Included
            </h3>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {selectedServices.map((service) => (
                <div
                  key={service.name}
                  className="flex items-center gap-2 text-sm text-slate-200"
                >
                  <Check size={17} className="shrink-0 text-[#E6C76B]" />
                  {service.name}
                </div>
              ))}
            </div>

            <p className="mt-6 text-xs leading-6 text-slate-400">
              The women's offer is subject to eligibility and confirmation.
              The final payable amount will be confirmed before payment.
            </p>

            <Link
              to={`/enquiry?service=marriage-compatibility&plan=${selectedPackage}`}
              className="mt-6 inline-flex rounded-xl bg-[#C59B27] px-7 py-3 text-sm font-bold text-slate-950 transition hover:bg-[#E6C76B]"
            >
              Proceed to Booking
            </Link>
          </section>
        )}

        {/* Women's discount information */}
        <section className="mt-8 rounded-xl border border-[#C59B27]/40 bg-[#172238] p-6 text-center">
          <Heart className="mx-auto text-[#E6C76B]" size={25} />
          <h3 className="mt-2 text-lg font-bold text-[#E6C76B]">
            Special 50% Discount for Women
          </h3>
          <p className="mt-2 text-sm text-slate-300">
            Eligible women can receive a 50% discount on applicable packages.
            Final discount terms will be confirmed before payment.
          </p>
        </section>

        {/* Horoscope matching */}
        <section className="mt-20">
          <div className="mb-8 text-center">
            <h2 className="font-display text-3xl font-bold">
              Horoscope Matching – 36 Points
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Traditional Ashtakoota matching consists of eight Kootas.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-700">
            <table className="w-full min-w-[550px] text-left text-sm">
              <thead className="bg-[#172238] text-[#E6C76B]">
                <tr>
                  <th className="p-4">Koota</th>
                  <th className="p-4">Points</th>
                  <th className="p-4">What it examines</th>
                </tr>
              </thead>

              <tbody>
                {kootas.map(([name, points, description]) => (
                  <tr key={name} className="border-t border-slate-700">
                    <td className="p-4 font-semibold">{name}</td>
                    <td className="p-4">{points}</td>
                    <td className="p-4 text-slate-300">{description}</td>
                  </tr>
                ))}

                <tr className="border-t border-[#C59B27] bg-[#172238] font-bold">
                  <td className="p-4">Total</td>
                  <td className="p-4 text-[#E6C76B]">36</td>
                  <td className="p-4">Traditional matching score</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Additional analysis */}
        <section className="mt-20">
          <h2 className="text-center font-display text-3xl font-bold">
            Additional Analysis
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Calculator,
                title: 'Numerology & Lo Shu Grid',
                description: 'Name number, birth number and Lo Shu Grid interpretation.',
              },
              {
                icon: FileText,
                title: 'Financial Report',
                description: 'Numerology-based financial profile and financial score.',
              },
              {
                icon: Building2,
                title: 'Loan Analysis',
                description: 'Optional bank and private loan-related numerology analysis.',
              },
              {
                icon: Languages,
                title: 'Language Options',
                description: 'Additional report language options in the Elite package.',
              },
              {
                icon: ShieldCheck,
                title: 'Personalised Report',
                description: 'A report prepared using the information submitted for both partners.',
              },
              {
                icon: Heart,
                title: 'Relationship Analysis',
                description: 'Traditional compatibility interpretations and relationship guidance.',
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-700 bg-[#101827] p-6"
                >
                  <Icon className="text-[#E6C76B]" size={25} />
                  <h3 className="mt-4 font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Booking information */}
        <section className="mt-16 rounded-3xl border border-[#C59B27]/40 bg-[#101827] p-7 text-center sm:p-10">
          <h2 className="font-display text-2xl font-bold">
            Your Marriage Compatibility Report
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-300">
            After booking and submitting the required birth details,
            the report preparation process will begin. Allow up to
            two days for report preparation. Printing and delivery
            charges, if applicable, will be communicated separately.
          </p>

          <Link
            to="/enquiry?service=marriage-compatibility"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#C59B27] px-7 py-3 font-bold text-slate-950 hover:bg-[#E6C76B]"
          >
            Book Marriage Compatibility
          </Link>
        </section>

        <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-6 text-slate-500">
          Numerology and astrology are traditional belief systems and
          are not scientifically established methods of predicting
          relationship outcomes or financial success.
        </p>
      </div>
    </main>
  );
}

export default MarriageCompatibilityPage;
