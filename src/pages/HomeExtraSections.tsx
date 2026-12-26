
import {
  CalendarDays,
  Video,
  Phone,
  MessageCircle,
  Youtube,
  Instagram,
  Linkedin,
  ArrowRight,
  Clock,
  BookOpen,
  CheckCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "../api/client";
import type { GalleryMediaItem, VideoMediaItem } from "../types";

interface PublishedGalleryCard {
  id: string;
  title: string;
  category: GalleryMediaItem["category"];
  caption: string;
  imageUrl: string;
}

const PHONE = "919845610894";
const WHATSAPP_LINK = `https://wa.me/${PHONE}?text=${encodeURIComponent(
  "Hello, I would like to know more about your numerology consultation."
)}`;

// Replace these with your official profile links.
const YOUTUBE_LINK = "https://www.youtube.com/@NakshatraNumerology";
const INSTAGRAM_LINK = "https://www.instagram.com/garudanakuli.numerology/";
const LINKEDIN_LINK = "https://www.linkedin.com/company/garuda-nakuli-nakshatra-numerology/home/?viewAsMember=true";

export function HomeExtraSections() {
  const [activeLifePath, setActiveLifePath] = useState(1);
  const [galleryItems, setGalleryItems] = useState<PublishedGalleryCard[]>([]);
  const [galleryLoadFailed, setGalleryLoadFailed] = useState(false);

  useEffect(() => {
    let active = true;

    api.getMedia()
      .then(({ gallery, videos }) => {
        if (!active) return;
        const publishedImages = (gallery || [])
          .filter((item) => item.category !== "Testimonials")
          .map((item) => ({
            id: `image-${item.id}`,
            title: item.title,
            category: item.category,
            caption: item.caption,
            imageUrl: item.imageUrl,
          }));
        const publishedVideos = (videos || [])
          .filter((item: VideoMediaItem) => item.category !== "Testimonials")
          .map((item) => ({
            id: `video-${item.id}`,
            title: item.title,
            category: item.category,
            caption: item.description,
            imageUrl: item.thumbnailUrl,
          }));

        setGalleryItems([...publishedImages, ...publishedVideos].slice(0, 6));
      })
      .catch((error: unknown) => {
        console.error("Unable to load published gallery media:", error);
        if (active) setGalleryLoadFailed(true);
      });

    return () => {
      active = false;
    };
  }, []);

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
                Ask about a personal numerology consultation by video, phone or WhatsApp. Share
                your question through the enquiry form to discuss the available options.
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
                  href="/enquiry"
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
                Use the online booking page to review available Zoom appointments or request a
                different appointment through the enquiry form.
              </p>
              <div className="mb-6 flex items-center gap-3 text-sm text-slate-400">
                <Clock size={18} />
                By appointment
              </div>
              <a
                href="/zoom-sessions"
                className="flex items-center justify-center gap-2 rounded-lg border border-[#D5AD35] px-5 py-3 font-semibold text-[#E6C76B] hover:bg-[#D5AD35]/10"
              >
                Book a Zoom Session
                <ArrowRight size={17} />
              </a>
            </div>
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

{/* GALLERY SECTION */}
     <section className="border-y border-slate-800 bg-[#080D18] px-5 py-20">
       <div className="mx-auto max-w-6xl">
         <div className="mb-10 text-center">
           <p className="mb-3 text-xs font-bold uppercase tracking-[3px] text-[#E6C76B]">
             Learning &amp; Consultation Gallery
           </p>
           <h2 className="text-3xl font-bold text-white">Gallery</h2>
           <p className="mt-3 text-sm text-slate-400">
             Published event and consultation photos and videos.
           </p>
         </div>

         {galleryLoadFailed ? (
           <p role="status" className="rounded-xl border border-slate-700 bg-[#111B2D] px-6 py-10 text-center text-sm text-slate-400">
             Gallery media is temporarily unavailable. Please try again later.
           </p>
         ) : galleryItems.length > 0 ? (
           <>
             <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
               {galleryItems.map((item) => (
                 <Link
                   key={item.id}
                   to="/media"
                   className="group overflow-hidden rounded-2xl border border-slate-700 bg-[#111B2D] transition hover:border-[#C59B27]"
                 >
                   <img
                     src={item.imageUrl}
                     alt={item.title}
                     loading="lazy"
                     className="aspect-video w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                   />
                   <div className="p-5">
                     <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E6C76B]">
                       {item.category}
                     </span>
                     <h3 className="mt-2 text-lg font-bold text-white">{item.title}</h3>
                     {item.caption && (
                       <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">
                         {item.caption}
                       </p>
                     )}
                   </div>
                 </Link>
               ))}
             </div>
             <div className="mt-8 text-center">
               <Link
                 to="/media"
                 className="inline-flex items-center gap-2 rounded-xl border border-[#C59B27] px-5 py-3 text-sm font-semibold text-[#E6C76B] transition hover:bg-[#C59B27]/10"
               >
                 View All Photos &amp; Videos <ArrowRight size={17} />
               </Link>
             </div>
           </>
         ) : (
           <p className="rounded-xl border border-dashed border-slate-700 bg-[#111B2D] px-6 py-10 text-center text-sm text-slate-400">
             No event or consultation media has been published yet. Published items from the Media gallery will appear here.
           </p>
         )}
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
            href="/enquiry"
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
