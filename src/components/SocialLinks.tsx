import { useState } from 'react';
import {
  ExternalLink,
  Facebook,
  Instagram,
  Linkedin,
  MessageCircle,
  Send,
  X,
  Youtube,
} from 'lucide-react';

export const OFFICIAL_SOCIAL_CHANNELS = [
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/Nagaika-nakuli-numerology/',
    subtitle: 'Corporate consultancy, leadership DOB harmony & whitepapers',
    handle: 'Nagaika, Nakuli, Nakshatra Numerology Bengaluru',
    Icon: Linkedin,
    stats: 'Official profile',
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@NagaikaNakuliNumerology',
    subtitle: 'Recorded case studies, Life Path 1-9 series & webinars',
    handle: '@NagaikaNakuliNumerology',
    Icon: Youtube,
    stats: 'Official channel',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/Nagaika_nakuli_numerology/',
    subtitle: 'Daily numerology tips, Mulank insights & live stories',
    handle: '@Nagaika_nakuli_numerology',
    Icon: Instagram,
    stats: 'Official profile',
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/NagaikaNakuliNumerology',
    subtitle: 'Community updates, events & numerology discussions',
    handle: 'Nagaika Nakuli Numerology',
    Icon: Facebook,
    stats: 'Official page',
  },
  {
    name: 'Telegram Group',
    href: 'https://t.me/NagaikaNakuliNumerologyGroup',
    subtitle: 'Daily number alerts, study notes & member announcements',
    handle: '@NagaikaNakuliNumerologyGroup',
    Icon: Send,
    stats: 'Official group',
  },
] as const;

interface SocialLinksProps {
  variant?: 'header' | 'footer' | 'sidebar';
}

export function SocialLinks({ variant = 'header' }: SocialLinksProps) {
  const [activePreview, setActivePreview] = useState<
    (typeof OFFICIAL_SOCIAL_CHANNELS)[number] | null
  >(null);

  if (variant === 'sidebar') {
    return (
      <>
        <aside
          aria-label="Official Social Media Channels"
          className="no-print fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-2 rounded-2xl border border-[#C59B27]/40 bg-[#0F172A]/95 p-2 shadow-2xl backdrop-blur-md lg:flex"
        >
          {OFFICIAL_SOCIAL_CHANNELS.map((ch) => {
            const { name, href, subtitle, Icon } = ch;
            return (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                title={`${name} — ${subtitle}`}
                aria-label={name}
                className="group relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 transition-all hover:bg-[#C59B27] hover:text-slate-950"
              >
                <Icon className="h-4 w-4" />
                <span className="pointer-events-none absolute left-12 whitespace-nowrap rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                  {name}
                </span>
              </a>
            );
          })}
        </aside>

        {activePreview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <activePreview.Icon className="h-6 w-6 text-[#8F6B12]" />
                  <span className="font-display text-lg font-bold text-slate-950">
                    {activePreview.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                <div className="font-semibold text-slate-950">{activePreview.handle}</div>
                <div className="text-[11px] text-[#8F6B12]">{activePreview.stats}</div>
                <p className="mt-2 text-slate-600">{activePreview.subtitle}</p>
              </div>
              <a
                href={activePreview.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                <span>Visit Official {activePreview.name}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}
      </>
    );
  }

  if (variant === 'footer') {
    return (
      <div className="flex flex-wrap items-center gap-2.5">
        {OFFICIAL_SOCIAL_CHANNELS.map(({ name, href, subtitle, stats, Icon }) => (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            title={`${subtitle} (${stats})`}
            className="group inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#C59B27] hover:bg-slate-800 hover:text-[#E6C76B]"
          >
            <Icon className="h-3.5 w-3.5 text-[#E6C76B]" />
            <span>{name}</span>
            <ExternalLink className="h-3 w-3 opacity-50 group-hover:opacity-100" />
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      {OFFICIAL_SOCIAL_CHANNELS.map(({ name, href, subtitle, Icon }) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          title={`${name}: ${subtitle}`}
          aria-label={name}
          className="rounded-lg p-2 text-slate-300 transition hover:bg-[#C59B27]/15 hover:text-[#E6C76B]"
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}

export function WhatsAppDeskWidget() {
  const [open, setOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('Personal Numerology & DOB Consultation');
  const [clientName, setClientName] = useState('');
  const [customMsg, setCustomMsg] = useState('');

  const buildWhatsAppUrl = () => {
    const text = `Hello Nagaika, Nakuli, Nakshatra Numerology Bengaluru!%0AMy name: ${encodeURIComponent(
      clientName || 'Visitor'
    )}%0ATopic: ${encodeURIComponent(selectedTopic)}%0AQuestion: ${encodeURIComponent(
      customMsg || 'I would like to inquire about consultation availability and date alignment.'
    )}%0AWebsite: numerologybangalore.in`;
    return `https://wa.me/919845610894?text=${text}`;
  };

  return (
    <div className="no-print fixed bottom-5 left-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open WhatsApp Desk"
          className="group flex items-center gap-2.5 rounded-full bg-[#15803D] px-4 py-3 text-sm font-semibold text-white shadow-2xl transition hover:scale-105 hover:bg-[#166534]"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="hidden sm:inline">WhatsApp Desk</span>
        </button>
      ) : (
        <div className="w-80 overflow-hidden rounded-3xl border border-emerald-400/50 bg-white text-slate-900 shadow-2xl">
          <div className="flex items-center justify-between bg-[#15803D] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#15803D]">
                <MessageCircle className="h-5 w-5 fill-current" />
              </div>
              <div>
                <div className="text-xs font-bold leading-none">Nagaika WhatsApp Desk</div>
                <div className="mt-1 text-[10px] text-emerald-100">+91 98456 10894 • Online</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-emerald-100 hover:bg-[#166534] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3 bg-[#FAF8F5] p-4">
            <p className="text-[11px] text-slate-600">
              Start a verified WhatsApp chat directly with our numerology consultancy in Bengaluru:
            </p>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Your Name</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Rohith Rao"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                Select Guidance Topic
              </label>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
              >
                <option value="Personal Numerology & DOB Consultation">
                  Personal Numerology &amp; DOB Reading
                </option>
                <option value="Corporate / Business Naming & DOB Synergy">
                  Corporate / Business Naming (B2B)
                </option>
                <option value="Marriage & Kundli Compatibility">
                  Marriage &amp; Kundli Matching
                </option>
                <option value="Free Consultation (Hardship Support)">
                  Free Consultation (Compassion Support)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700">Brief Note / DOB</label>
              <input
                type="text"
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                placeholder="e.g. DOB: 14-Aug-1992, looking for career advice"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#166534]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Launch WhatsApp Chat</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}