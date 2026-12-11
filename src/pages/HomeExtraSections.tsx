
import {
  CalendarDays,
  Video,
  Phone,
  MessageCircle,
  Send,
  Youtube,
  Instagram,
  Linkedin,
  Heart,
  BriefcaseBusiness,
  Building2,
  UserRound,
  Sparkles,
  Star,
  ArrowRight,
  Clock,
  BookOpen,
  Hash,
  Car,
  Smartphone,
  Gift,
  CheckCircle2,
} from "lucide-react";
import { useState } from "react";
const PHONE = "919845610894";
const WHATSAPP_LINK = `https://wa.me/${PHONE}?text=${encodeURIComponent(
  "Hello, I would like to know more about your numerology consultation."
)}`;

// Replace these with your official profile links.
const TELEGRAM_LINK = "https://t.me/";
const YOUTUBE_LINK = "https://youtube.com/";
const INSTAGRAM_LINK = "https://instagram.com/";
const LINKEDIN_LINK = "https://linkedin.com/";

const services = [
  {
    icon: Sparkles,
    title: "Personal Numerology Reading",
    description:
      "Understand your birth number, destiny number, life path and personal numerology profile.",
    price: "Contact for fee",
  },
  {
    icon: Heart,
    title: "Marriage Compatibility",
    description:
      "Explore compatibility between two people through traditional numerology guidance.",
    price: "Contact for fee",
  },
  {
    icon: UserRound,
    title: "Name Correction",
    description:
      "Numerology-based name analysis and spelling guidance.",
    price: "Contact for fee",
  },
  {
    icon: BriefcaseBusiness,
    title: "Career & Job Guidance",
    description:
      "Explore numerology perspectives for career, professional direction and important decisions.",
    price: "Contact for fee",
  },
  {
    icon: Building2,
    title: "Corporate Consultation",
    description:
      "Numerology-based guidance for business names and selected organisational decisions.",
    price: "Contact for fee",
  },
  {
    icon: Heart,
    title: "Free Consultation",
    description:
      "Compassion-led consultation for people facing serious difficulties, subject to availability.",
    price: "Free, subject to availability",
  },
  {
    icon: Gift,
    title: "Nakshatra Naming",
    description:
      "Explore traditional Nakshatra-based naming sounds and name selection.",
    price: "Contact for fee",
  },
  {
    icon: Hash,
    title: "Mobile & Vehicle Number",
    description:
      "Explore traditional numerology interpretations of mobile and vehicle numbers.",
    price: "Contact for fee",
  },
];

const tools = [
  {
    icon: Star,
    title: "Life Path Number",
    description: "Discover your life path number from your date of birth.",
    link: "/calculators",
  },
  {
    icon: UserRound,
    title: "Name Number",
    description: "Explore the numerical value associated with your name.",
    link: "/explore",
  },
  {
    icon: Smartphone,
    title: "Mobile Number",
    description: "Explore the numerology of your mobile number.",
    link: "/explore",
  },
  {
    icon: Car,
    title: "Vehicle Number",
    description: "Explore the numerical value of your vehicle registration.",
    link: "/explore",
  },
  {
    icon: CalendarDays,
    title: "Personal Day Number",
    description: "Discover your personal day number.",
    link: "/today",
  },
  {
    icon: Gift,
    title: "Lucky Number & Colour",
    description: "Explore traditional lucky number and colour associations.",
    link: "/explore",
  },
];

export function HomeExtraSections() {
  // PASTE YOUR GALLERY DATA HERE
  const [galleryCategory, setGalleryCategory] = useState("All");

  const galleryItems = [
    { image: "/gallery/event-1.jpg", title: "Numerology Event", category: "Events" },
    { image: "/gallery/event-2.jpg", title: "Traditional Ceremony", category: "Events" },
    { image: "/gallery/event-3.jpg", title: "Special Event", category: "Events" },
    { image: "/gallery/consultation-1.jpg", title: "Personal Consultation", category: "Consultations" },
    { image: "/gallery/certificate-1.jpg", title: "Certificate Ceremony", category: "Testimonials" },
    { image: "/gallery/certificate-2.jpg", title: "Learning Achievement", category: "Testimonials" },
    { image: "/gallery/testimonial-1.jpg", title: "Client Experience", category: "Testimonials" },
    { image: "/gallery/testimonial-2.jpg", title: "Client Feedback", category: "Testimonials" },
  ];

  const [activeLifePath, setActiveLifePath] = useState(1);

  const lifePathInfo: Record<number, {
    title: string;
    planet: string;
    description: string;
  }> = {
    1: { title: "The Leader / Innovator", planet: "Sun", description: "Independence, ambition, leadership and confidence." },
    2: { title: "The Diplomat", planet: "Moon", description: "Cooperation, sensitivity, intuition and harmony." },
    3: { title: "The Communicator", planet: "Jupiter", description: "Creativity, expression, optimism and enthusiasm." },
    4: { title: "The Builder", planet: "Rahu", description: "Discipline, stability, planning and responsibility." },
    5: { title: "The Explorer", planet: "Mercury", description: "Freedom, adventure, communication and adaptability." },
    6: { title: "The Nurturer", planet: "Venus", description: "Care, family, love and responsibility." },
    7: { title: "The Seeker", planet: "Ketu", description: "Knowledge, analysis, spirituality and introspection." },
    8: { title: "The Achiever", planet: "Saturn", description: "Ambition, management, business and achievement." },
    9: { title: "The Humanitarian", planet: "Mars", description: "Compassion, wisdom, generosity and service." },
  };

  return (
    <div className="bg-[#080D18] text-white">

      {/* ONLINE CONSULTATION */}
      <section className="px-5 py-20">
        <div className="mx-auto max-w-6xl rounded-3xl border border-[#806522]/50 bg-gradient-to-br from-[#182139] to-[#171329] p-8 md:p-12">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-bold uppercase tracking-[3px] text-[#E6C76B]">
                Personal Guidance
              </p>
              <h2 className="mb-5 text-3xl font-bold md:text-4xl">
                Consult Our Numerologist
              </h2>
              <p className="mb-6 leading-7 text-slate-300">
                Get personal numerology guidance through an online video
                consultation, phone call or WhatsApp conversation.
                Choose a convenient time to connect.
              </p>

              <div className="mb-7 space-y-3 text-slate-300">
                <p className="flex items-center gap-3">
                  <CheckCircle2 className="text-[#E6C76B]" size={19} />
                  Online consultation
                </p>
                <p className="flex items-center gap-3">
                  <CheckCircle2 className="text-[#E6C76B]" size={19} />
                  Zoom or Google Meet by appointment
                </p>
                <p className="flex items-center gap-3">
                  <CheckCircle2 className="text-[#E6C76B]" size={19} />
                  Phone and WhatsApp consultation
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href="/booking"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D5AD35] px-6 py-3 font-bold text-black hover:bg-[#E6C76B]"
                >
                  <CalendarDays size={18} />
                  Book Consultation
                </a>
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-green-500 px-6 py-3 font-bold text-green-400 hover:bg-green-500/10"
                >
                  <MessageCircle size={18} />
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-[#806522]/40 bg-[#0C1425] p-7">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-[#352B4B] text-[#E6C76B]">
                <Video size={30} />
              </div>
              <h3 className="mb-3 text-2xl font-bold">
                Online Zoom Meetings
              </h3>
              <p className="mb-6 leading-7 text-slate-300">
                Prefer a face-to-face conversation from home? Request an
                online meeting. Meeting details can be shared after
                your appointment is confirmed.
              </p>
              <div className="mb-6 flex items-center gap-3 text-sm text-slate-400">
                <Clock size={18} />
                By appointment
              </div>
              <a
                href="/booking"
                className="flex items-center justify-center gap-2 rounded-lg border border-[#D5AD35] px-5 py-3 font-semibold text-[#E6C76B] hover:bg-[#D5AD35]/10"
              >
                Request a Zoom Meeting
                <ArrowRight size={17} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="px-5 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-[3px] text-[#E6C76B]">
              Personal & Professional Guidance
            </p>
            <h2 className="text-3xl font-bold md:text-4xl">
              Our Numerology Services
            </h2>
            <p className="mt-3 text-slate-400">
              Explore our consultation and guidance services.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.title}
                  className="rounded-2xl border border-slate-700 bg-[#111B2D] p-6 transition hover:-translate-y-1 hover:border-[#D5AD35]"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#352B4B] text-[#E6C76B]">
                    <Icon size={24} />
                  </div>
                  <h3 className="mb-3 text-lg font-bold text-[#F3E5AB]">
                    {service.title}
                  </h3>
                  <p className="mb-5 min-h-[72px] text-sm leading-6 text-slate-400">
                    {service.description}
                  </p>
                  <p className="mb-5 font-semibold text-[#E6C76B]">
                    {service.price}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href="/booking"
                      className="rounded-lg bg-[#D5AD35] px-4 py-2 text-sm font-bold text-black hover:bg-[#E6C76B]"
                    >
                      Enquire Now
                    </a>
                    <a
                      href={WHATSAPP_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-[#E6C76B] hover:border-[#D5AD35]"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FREE NUMEROLOGY TOOLS */}
      <section className="border-y border-slate-800 bg-[#0D1526] px-5 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-[3px] text-[#E6C76B]">
              Discover Your Numbers
            </p>
            <h2 className="text-3xl font-bold">Free Numerology Tools</h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <div
                  key={tool.title}
                  className="rounded-xl border border-slate-700 bg-[#111B2D] p-6 text-center hover:border-[#D5AD35]"
                >
                  <Icon className="mx-auto mb-4 text-[#E6C76B]" size={32} />
                  <h3 className="mb-2 font-bold">{tool.title}</h3>
                  <p className="mb-5 text-sm text-slate-400">
                    {tool.description}
                  </p>
                  <a
                    href={tool.link}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#D5AD35] px-5 py-2 text-sm font-bold text-black"
                  >
                    Explore <ArrowRight size={15} />
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </section>

{/* LIFE PATH NUMBER EXPLORER */}
<section className="border-y border-white/10 bg-[#080D18] px-5 py-16">
  <div className="mx-auto max-w-5xl">

    <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E6C76B]">
      Educational Archetypes
    </p>

    <h2 className="mt-2 text-3xl font-bold text-white">
      Explore Life Path Numbers 1 – 9
    </h2>

    <div className="mt-8 flex flex-wrap gap-2">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
        <button
          key={number}
          type="button"
          onClick={() => setActiveLifePath(number)}
          className={`h-11 w-11 rounded-xl font-bold ${
            activeLifePath === number
              ? "bg-[#E6C76B] text-black"
              : "border border-slate-600 bg-slate-900 text-white"
          }`}
        >
          {number}
        </button>
      ))}
    </div>

    <div className="mt-6 grid items-center gap-8 rounded-3xl border border-slate-700 bg-[#10182B] p-6 md:grid-cols-2">

      <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-[#C59B27]/40 bg-gradient-to-br from-[#754018] to-[#171329] p-8">
        <div className="flex h-36 w-36 items-center justify-center rounded-full border-2 border-[#E6C76B]">
          <span className="text-7xl font-bold text-[#F3D77C]">
            {activeLifePath}
          </span>
        </div>
        <h3 className="mt-7 text-xl font-bold text-[#F3D77C]">
          {lifePathInfo[activeLifePath].title}
        </h3>
      </div>

      <div>
        <p className="text-sm text-[#E6C76B]">
          Number {activeLifePath} • {lifePathInfo[activeLifePath].planet}
        </p>

        <h3 className="mt-4 text-3xl font-bold text-white">
          {lifePathInfo[activeLifePath].title}
        </h3>

        <p className="mt-4 leading-7 text-slate-300">
          {lifePathInfo[activeLifePath].description}
        </p>

        <a
          href={`/blog#number-${activeLifePath}`}
          className="mt-7 inline-block rounded-xl bg-[#C59B27] px-5 py-3 font-bold text-black"
        >
          Read Full Number {activeLifePath} Profile →
        </a>
      </div>
    </div>
  </div>
</section>


      {/* CONTACT CONSULTANT */}
      <section className="px-5 py-16">
        <div className="mx-auto max-w-6xl rounded-3xl border border-[#806522]/50 bg-gradient-to-r from-[#19172D] to-[#111B2D] p-8 md:p-10">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-bold uppercase tracking-[3px] text-[#E6C76B]">
                We Are Here to Help
              </p>
              <h2 className="mb-4 text-3xl font-bold">
                Connect With Our Numerologist
              </h2>
              <p className="mb-6 leading-7 text-slate-300">
                Have questions about a consultation? Contact us directly
                through WhatsApp or phone.
              </p>
              <p className="mb-6 flex items-center gap-3 text-xl font-bold text-[#E6C76B]">
                <Phone size={21} />
                +91 98456 10894
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="tel:+919845610894"
                  className="rounded-lg bg-[#D5AD35] px-6 py-3 font-bold text-black"
                >
                  Call Now
                </a>
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-green-600 px-6 py-3 font-bold text-white hover:bg-green-700"
                >
                  WhatsApp Us
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-700 bg-[#0C1425] p-7">
              <h3 className="mb-5 text-xl font-bold text-[#F3E5AB]">
                Follow Our Community
              </h3>
              <div className="space-y-4">
                <a
                  href={TELEGRAM_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-xl border border-slate-700 p-4 hover:border-[#D5AD35]"
                >
                  <Send className="text-sky-400" size={25} />
                  <span>
                    <strong className="block">Join Telegram</strong>
                    <span className="text-sm text-slate-400">
                      Join our numerology community.
                    </span>
                  </span>
                  <ArrowRight className="ml-auto" size={18} />
                </a>

                <a
                  href={YOUTUBE_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-xl border border-slate-700 p-4 hover:border-[#D5AD35]"
                >
                  <Youtube className="text-red-400" size={25} />
                  <span>
                    <strong className="block">YouTube Channel</strong>
                    <span className="text-sm text-slate-400">
                      Watch numerology videos and updates.
                    </span>
                  </span>
                  <ArrowRight className="ml-auto" size={18} />
                </a>

                <a
                  href={INSTAGRAM_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-xl border border-slate-700 p-4 hover:border-[#D5AD35]"
                >
                  <Instagram className="text-pink-400" size={25} />
                  <span>
                    <strong className="block">Instagram</strong>
                    <span className="text-sm text-slate-400">
                      Follow our latest updates.
                    </span>
                  </span>
                  <ArrowRight className="ml-auto" size={18} />
                </a>

                <a
                  href={LINKEDIN_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-xl border border-slate-700 p-4 hover:border-[#D5AD35]"
                >
                  <Linkedin className="text-blue-400" size={25} />
                  <span>
                    <strong className="block">LinkedIn</strong>
                    <span className="text-sm text-slate-400">
                      Connect with our professional network.
                    </span>
                  </span>
                  <ArrowRight className="ml-auto" size={18} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

{/* PHOTO GALLERY SECTION */}
<section className="border-y border-slate-800 bg-[#080D18] px-5 py-20">
  <div className="mx-auto max-w-6xl">

    <div className="mb-10 text-center">
      <p className="mb-3 text-xs font-bold uppercase tracking-[3px] text-[#E6C76B]">
        Our Memories & Moments
      </p>
      <h2 className="text-3xl font-bold text-white">
        Gallery
      </h2>
      <p className="mt-3 text-sm text-slate-400">
        Explore our events, consultations and memorable experiences.
      </p>
    </div>

    {/* CATEGORY FILTERS */}
    <div className="mb-8 flex flex-wrap justify-center gap-3">
      {["All", "Events", "Consultations", "Testimonials"].map((category) => (
        <button
          key={category}
          onClick={() => setGalleryCategory(category)}
          className={`rounded-full border px-6 py-2 text-sm font-semibold transition ${
            galleryCategory === category
              ? "border-[#E6C76B] bg-[#E6C76B] text-black"
              : "border-[#E6C76B] text-[#E6C76B] hover:bg-[#E6C76B]/10"
          }`}
        >
          {category}
        </button>
      ))}
    </div>

    {/* GALLERY IMAGES */}
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {galleryItems
        .filter((item) =>
          galleryCategory === "All" ||
          item.category === galleryCategory
        )
        .map((item) => (
          <div
            key={item.image}
            className="group overflow-hidden rounded-xl border border-slate-700 bg-[#111B2D]"
          >
            <img
              src={item.image}
              alt={item.title}
              className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="p-3">
              <p className="text-sm font-semibold text-[#F3E5AB]">
                {item.title}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {item.category}
              </p>
            </div>
          </div>
        ))}
    </div>

  </div>
</section>

      {/* FINAL CALL TO ACTION */}
      <section className="px-5 pb-20">
        <div className="mx-auto max-w-6xl rounded-2xl border border-[#806522]/50 bg-[#171329] px-6 py-12 text-center">
          <BookOpen className="mx-auto mb-4 text-[#E6C76B]" size={35} />
          <h2 className="mb-4 text-3xl font-bold">
            Begin Your Numerology Journey
          </h2>
          <p className="mx-auto mb-7 max-w-2xl text-slate-400">
            Explore traditional numerology insights and connect with
            our consultancy for personal guidance.
          </p>
          <a
            href="/booking"
            className="inline-flex items-center gap-2 rounded-lg bg-[#D5AD35] px-7 py-3 font-bold text-black hover:bg-[#E6C76B]"
          >
            Book Your Consultation
            <ArrowRight size={18} />
          </a>
        </div>
      </section>
    </div>
  );
}
