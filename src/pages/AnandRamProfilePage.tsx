import { useEffect, useState } from 'react';
import { Award, BriefcaseBusiness, CalendarDays, Mail, MapPin, MessageCircle, Phone, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

type NumerologistProfile = Awaited<ReturnType<typeof api.getNumerologists>>['numerologists'][number];

const credentials = [
  {
    title: 'Certificate in Astrology',
    detail: 'Category II, title shown on certificate: Jyothishya Pravesha',
    year: '2012–13',
    image: '/media/anand-ram-palisetty-certificate-2012-13.png',
  },
  {
    title: 'Diploma in Astrology',
    detail: 'First class, title shown on certificate: J. Visharadya',
    year: '2013–14',
    image: '/media/anand-ram-palisetty-diploma-2013-14.png',
  },
];

const services = [
  'Personal numerology and birth-date readings',
  'Personal horoscope consultation and Kundli matching',
  'Marriage compatibility guidance',
  'Naming consultation and important-date guidance',
  'Housewarming and Griha Pravesh timing guidance',
  'Job, career, and corporate consultation',
];

const promotionalArtwork = [
  '/media/anand-profile-poster-01.jpeg',
  '/media/anand-profile-poster-02.jpeg',
  '/media/anand-profile-poster-03.jpeg',
];

export function AnandRamProfilePage() {
  const [teamProfiles, setTeamProfiles] = useState<NumerologistProfile[]>([]);
  useEffect(() => {
    api.getNumerologists()
      .then(({ numerologists }) => setTeamProfiles(numerologists.filter((item) => item.name.trim().toLowerCase() !== 'anand ram palisetty')))
      .catch((error: unknown) => console.error('Unable to load numerologist profiles:', error));
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-16">
      <section className="overflow-hidden rounded-3xl border border-[#C59B27]/40 bg-gradient-to-br from-[#17233A] via-[#111B2D] to-[#0B1020]">
        <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
          <div className="min-h-[380px] bg-slate-900">
            <img
              src="/media/anand-ram-palisetty-portrait.png"
              alt="Portrait of Anand Ram Palisetty"
              className="h-full min-h-[380px] w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-105"
            />
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#E6C76B]">
              <Sparkles size={16} /> Meet the Numerologist
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-5xl">Anand Ram Palisetty</h1>
            <p className="mt-3 text-lg text-[#E6C76B]">Numerologist and Astrology Consultant</p>
            <p className="mt-5 max-w-2xl leading-7 text-slate-300">
              Anand offers consultations informed by traditional numerology and astrology. His work covers personal questions, family milestones, relationships, career choices, and selected business needs. The supplied profile states 13 years of experience.
            </p>
            <div className="mt-7 flex flex-wrap gap-3 text-sm text-slate-200">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-600 px-4 py-2"><BriefcaseBusiness size={16} /> 13 years of experience</span>
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-600 px-4 py-2"><MapPin size={16} /> Fraser Town, Bengaluru</span>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/enquiry" className="rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-3 font-bold text-slate-950 transition hover:brightness-110">Request a consultation</Link>
              <a href="https://wa.me/919845610894" className="inline-flex items-center gap-2 rounded-xl border border-[#C59B27]/60 px-5 py-3 font-semibold text-[#F3E5AB] hover:bg-[#C59B27]/10"><MessageCircle size={17} /> WhatsApp</a>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-3xl border border-slate-700 bg-[#111B2D] p-6 sm:p-8">
          <h2 className="font-display text-3xl font-bold text-white">Consultation services</h2>
          <p className="mt-3 leading-7 text-slate-300">Consultations are tailored to the question and the information a client chooses to share.</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {services.map((service) => <li key={service} className="rounded-xl border border-slate-700 bg-[#0B1220] p-4 text-sm leading-6 text-slate-200">{service}</li>)}
          </ul>
          <div className="mt-6 rounded-2xl border border-[#C59B27]/30 bg-[#0B1220] p-5">
            <h3 className="font-semibold text-[#F3E5AB]">A reflective, traditional approach</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">The profile describes astrology as a way to discuss broader cycles and numerology as a focus on individual numbers. Readings are traditional interpretations for reflection, not scientifically established predictions or guaranteed outcomes.</p>
          </div>
        </section>

        <aside className="rounded-3xl border border-slate-700 bg-[#111B2D] p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-white">Contact and location</h2>
          <address className="mt-5 space-y-5 not-italic text-sm leading-6 text-slate-300">
            <p className="flex gap-3"><Phone className="mt-1 shrink-0 text-[#E6C76B]" size={18} /><a href="tel:+919845610894" className="hover:text-white">+91 98456 10894</a></p>
            <p className="flex gap-3"><Mail className="mt-1 shrink-0 text-[#E6C76B]" size={18} /><a href="mailto:anand@arninvest.in" className="break-all hover:text-white">anand@arninvest.in</a></p>
            <p className="flex gap-3"><MapPin className="mt-1 shrink-0 text-[#E6C76B]" size={18} />2, P2, 4th Floor, No. 95, Gold Signature, Mosque Road, Fraser Town, Bengaluru, Karnataka 560005</p>
            <p className="flex gap-3"><CalendarDays className="mt-1 shrink-0 text-[#E6C76B]" size={18} />Face-to-face and WhatsApp consultation; contact to arrange a time.</p>
          </address>
          <p className="mt-6 border-t border-slate-700 pt-5 text-xs leading-5 text-slate-400">The supplied profile describes a no-fee consultation initiative for people experiencing serious hardship, subject to availability. Contact Anand to ask about it.</p>
        </aside>
      </div>

      <section className="mt-8 rounded-3xl border border-slate-700 bg-white p-6 text-slate-900 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#8F6B12]"><Award size={16} /> Qualifications</p>
            <h2 className="mt-2 font-display text-3xl font-bold">Certificate details</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Credential names and completion years below are transcribed from the supplied certificates. They are listed as astrology qualifications.</p>
          </div>
          <a href="/media/anand-ram-palisetty-certificates.pdf" target="_blank" rel="noreferrer" className="rounded-xl border border-[#9B7615] px-4 py-2.5 text-sm font-semibold text-[#72540A] hover:bg-amber-50">Open certificate copies (PDF)</a>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {credentials.map((credential) => (
            <article key={credential.year} className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              <img src={credential.image} alt={`${credential.title}, issued ${credential.year}`} loading="lazy" className="aspect-[4/3] w-full object-contain bg-white p-2" />
              <div className="p-5">
                <h3 className="font-semibold">{credential.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{credential.detail}</p>
                <p className="mt-2 text-sm font-medium text-[#72540A]">Institute of Integrated Positive Astrology · {credential.year}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="mt-8 rounded-3xl border border-slate-700 bg-[#111B2D] p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">Supplied promotional artwork</p>
        <h2 className="mt-2 font-display text-3xl font-bold text-white">Anand Ram profile posters</h2>
        <p className="mt-3 max-w-4xl text-sm leading-6 text-slate-300">
          These are the three poster images provided for the profile. The poster wording includes a “Diploma in Numerology” and different email addresses; the certificate copies and profile details above show astrology qualifications and the email anand@arninvest.in. Please verify and correct the poster artwork before publishing it as factual information.
        </p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {promotionalArtwork.map((image, index) => (
          <a key={image} href={image} target="_blank" rel="noreferrer" className="group overflow-hidden rounded-2xl border border-slate-700 bg-[#0B1220]">
            <img src={image} alt={`Supplied Anand Ram promotional poster ${index + 1}`} loading="lazy" className="aspect-square w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
            <span className="block p-3 text-sm text-slate-300">Open poster {index + 1}</span>
          </a>
        ))}
      </div>
      </section>
      {teamProfiles.length > 0 && (
        <section className="mt-8 rounded-3xl border border-slate-700 bg-[#111B2D] p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">Our team</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-white">Meet our numerologists</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {teamProfiles.map((profile) => (
              <article key={profile.id} className="overflow-hidden rounded-2xl border border-slate-700 bg-[#0B1220]">
                {profile.photoUrl && <img src={profile.photoUrl} alt={profile.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />}
                <div className="p-5">
                  <h3 className="font-semibold text-[#F3E5AB]">{profile.name}</h3>
                  {profile.title && <p className="mt-1 text-sm text-[#E6C76B]">{profile.title}</p>}
                  {profile.specialties && <p className="mt-2 text-xs text-slate-400">{profile.specialties}</p>}
                  {profile.bio && <p className="mt-3 text-sm leading-6 text-slate-300">{profile.bio}</p>}
                  <Link to="/enquiry" className="mt-4 inline-flex text-sm font-semibold text-[#E6C76B]">Request a consultation →</Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      <p className="mx-auto mt-6 max-w-4xl text-center text-xs leading-5 text-slate-500">Numerology and astrology are traditional belief systems. Consultations are for education and personal reflection and do not replace qualified medical, legal, financial, or mental-health advice.</p>
    </main>
  );
}
