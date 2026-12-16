import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SocialLinks } from './SocialLinks';
import { BootChatWidget } from './BootChatWidget';
import { api } from '../api/client';

const PRIMARY_NAV = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/anand-ram-palisetty', label: 'Meet Our Numerologist' },
  { to: '/services', label: 'Services' },
  { to: '/why-choose-us', label: 'Why Choose Us' },
  { to: '/media', label: 'Media' },
  { to: '/student-login', label: 'Student Portal' },
  { to: '/contact', label: 'Contact Us' },
];

const TOOLS_DROPDOWN = [
  { to: '/free-numerology-report', label: 'Free Birth Date Report' },
  { to: '/numerology-guides', label: 'Numerology Learning Guides' },
  { to: '/calculators', label: 'Numerology Calculators' },
  { to: '/free-kundali', label: 'Free Kundali' },
  { to: '/horoscope', label: 'Free Horoscope' },
  { to: '/marriage-compatibility', label: 'Marriage Compatibility' },
  { to: '/blog', label: 'Life Path 1–9' },
  { to: '/explore', label: 'Explore Numerology' },
  { to: '/today', label: 'Daily Numerology' },
  { to: '/zoom-sessions', label: 'Book a Zoom Session' },
];

const SEO_BY_PATH: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Numerology Consultation in Bengaluru | Nagaika, Nakuli, Nakshatra',
    description: 'Explore numerology calculators, Life Path guides, and personal or business consultations from Nagaika, Nakuli, Nakshatra Numerology in Bengaluru.',
  },
  '/about': { title: 'About Our Numerology Consultancy | Bengaluru', description: 'Learn about Nagaika, Nakuli, Nakshatra Numerology, our consultation approach, and the people behind the service.' },
  '/anand-ram-palisetty': { title: 'Anand Ram Palisetty | Numerologist and Astrology Consultant', description: 'Meet Anand Ram Palisetty, numerologist and astrology consultant in Fraser Town, Bengaluru. View his consultation services, credentials, and contact details.' },
  '/free-numerology-report': { title: 'Free Numerology Report from Your Birth Date', description: 'Calculate a Life Path number, Birth Number, and Lo Shu date grid with a free browser-based numerology report that shows its method.' },
  '/numerology-guides': { title: 'Numerology Guides: Life Path, Birth Number and Lo Shu Grid', description: 'Learn how selected numerology birth-date calculations and the Lo Shu grid work, with examples and transparent explanations.' },
  '/services': { title: 'Numerology Consultation Services in Bengaluru', description: 'Explore personal numerology readings, name analysis, marriage compatibility guidance, business consultations, and learning options.' },
  '/marriage-compatibility': { title: 'Marriage Compatibility Numerology Guidance', description: 'Explore relationship and compatibility guidance using numerology and birth-date analysis. Interpretations are educational and not guarantees.' },
  '/why-choose-us': { title: 'Our Approach to Numerology Guidance', description: 'See how our numerology consultations explain calculations, limitations, and practical reflection.' },
  '/blog': { title: 'Numerology Guides: Life Path Numbers 1–9', description: 'Read introductory guides to Life Path numbers, number calculations, and numerology concepts.' },
  '/media': { title: 'Numerology Videos and Learning Gallery', description: 'Browse original numerology learning videos and illustrations published by Nagaika, Nakuli, Nakshatra Numerology.' },
  '/enquiry': { title: 'Book a Numerology Consultation | Bengaluru', description: 'Send a consultation enquiry and ask about personal, family, career, or business numerology services.' },
  '/contact': { title: 'Contact Nagaika Numerology | Bengaluru', description: 'Contact Nagaika, Nakuli, Nakshatra Numerology to ask about consultations, student courses, or support.' },
  '/calculators': { title: 'Free Numerology Calculators', description: 'Explore Life Path, Birth Number, name, mobile, vehicle, and Lo Shu numerology calculators.' },
  '/free-kundali': { title: 'Free Kundali and Birth Chart Information', description: 'Explore birth chart resources and learn about consultation options.' },
  '/horoscope': { title: 'Horoscope and Numerology Resources', description: 'Explore horoscope resources and numerology insights for reflection and learning.' },
  '/explore': { title: 'Explore Numerology Concepts and Tools', description: 'Discover numerology topics, number meanings, and free tools for learning.' },
  '/today': { title: 'Daily Numerology', description: 'View a daily numerology reflection and learn how number themes are calculated.' },
  '/zoom-sessions': { title: 'Book an Online Numerology Session', description: 'View available online numerology sessions and request a consultation.' },
  '/student-login': { title: 'Student Learning Portal Sign In', description: 'Sign in or register to access the numerology student learning portal.' },
  '/student-dashboard': { title: 'Student Learning Portal', description: 'Access enrolled numerology courses, lesson progress, announcements, and certificates.' },
  '/admin': { title: 'Admin Console', description: 'Private website administration console.' },
};

function setMeta(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const meta = SEO_BY_PATH[location.pathname] || SEO_BY_PATH['/'];
    const privatePage = ['/admin', '/student-login', '/student-dashboard'].includes(location.pathname);
    const canonicalUrl = `https://numerologybangalore.in${location.pathname}`;
    document.title = meta.title;
    setMeta('meta[name="description"]', 'name', 'description', meta.description);
    setMeta('meta[name="robots"]', 'name', 'robots', privatePage ? 'noindex, nofollow' : 'index, follow');
    setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let structuredData = document.getElementById('site-organization-schema');
    if (location.pathname === '/') {
      if (!structuredData) {
        structuredData = document.createElement('script');
        structuredData.id = 'site-organization-schema';
        structuredData.type = 'application/ld+json';
        document.head.appendChild(structuredData);
      }
      structuredData.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Nagaika, Nakuli, Nakshatra Numerology',
        url: 'https://numerologybangalore.in/',
        logo: 'https://numerologybangalore.in/logo-mark.svg',
      });
    } else {
      structuredData?.remove();
    }
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname === '/admin') return;
    let visitorKey = sessionStorage.getItem('siteVisitorKey');
    if (!visitorKey) {
      visitorKey = typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      sessionStorage.setItem('siteVisitorKey', visitorKey);
    }
    void api.logSiteEvent('page_view', location.pathname, visitorKey).catch(() => {});
  }, [location.pathname]);
  const [toolsOpen, setToolsOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#080D18] text-slate-100">
      {/* Top Credibility Strip */}
      <div className="no-print border-b border-[#C59B27]/25 bg-[#060911]/90 px-4 py-2 text-xs text-slate-300 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-semibold tracking-wide text-[#E6C76B]">
              numerologybangalore.in
            </span>
            <span className="hidden text-slate-600 sm:inline">|</span>
            <span className="hidden text-slate-300 sm:inline">
              Vedic &amp; Chaldean Numerology Consultancy (B2C &amp; B2B)
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="tel:+919845610894"
              className="inline-flex items-center gap-1.5 text-slate-200 transition hover:text-[#E6C76B]"
            >
              <Phone className="h-3.5 w-3.5 text-[#E6C76B]" />
              <span>+91 98456 10894</span>
            </a>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-slate-400 transition hover:text-[#E6C76B]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#C59B27]" />
              <span>Admin Console</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="no-print sticky top-0 z-30 border-b border-[#C59B27]/20 bg-[#0B0F19]/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="group flex shrink-0 items-center gap-3">
            <div className="relative">
              <div className="absolute -inset-1 rounded-full bg-[#C59B27]/30 blur-xs transition group-hover:bg-[#C59B27]/60"></div>
              <img
                src="/logo-mark.svg"
                alt="Nagaika, Nakuli, Nakshatra Numerology Logo"
                className="relative h-10 w-10 shrink-0 rounded-full shadow-md"
              />
            </div>
            <div>
              <div className="font-display text-base font-bold leading-tight tracking-tight text-white transition group-hover:text-[#F3E5AB] sm:text-lg">
                Nagaika, Nakuli, Nakshatra
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E6C76B]">
                Numerology Consultancy
              </div>
            </div>
          </Link>

          {/* Clean Desktop Navigation */}
          <nav
            className="hidden items-center gap-1 xl:flex"
            aria-label="Primary Navigation"
          >
            {PRIMARY_NAV.slice(0, 4).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                    isActive
                      ? 'border border-[#C59B27] bg-[#C59B27]/15 text-[#F3E5AB]'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {/* Tools & Calculators Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setToolsOpen(true)}
              onMouseLeave={() => setToolsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setToolsOpen((p) => !p)}
                className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-300 transition hover:bg-slate-800/60 hover:text-white"
              >
                Free Tools <ChevronDown className="h-3.5 w-3.5 text-[#E6C76B]" />
              </button>

              {toolsOpen && (
                <div className="absolute left-0 top-full w-60 pt-1">
                  <div className="rounded-2xl border border-[#C59B27]/30 bg-[#0F172A] p-2 shadow-2xl">
                    {TOOLS_DROPDOWN.map((tool) => (
                      <NavLink
                        key={tool.to}
                        to={tool.to}
                        onClick={() => setToolsOpen(false)}
                        className={({ isActive }) =>
                          `block rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                            isActive
                              ? 'bg-[#C59B27]/20 text-[#E6C76B]'
                              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                          }`
                        }
                      >
                        {tool.label}
                      </NavLink>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {PRIMARY_NAV.slice(4).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                    isActive
                      ? 'border border-[#C59B27] bg-[#C59B27]/15 text-[#F3E5AB]'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <SocialLinks variant="header" />
            <Link
              to="/enquiry"
              className="shrink-0 rounded-xl border border-[#C59B27] bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-md transition hover:scale-105 hover:brightness-110"
            >
              Book Consultation
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="max-h-[80vh] overflow-y-auto border-t border-[#C59B27]/20 bg-[#0B0F19] px-4 py-4 xl:hidden">
            <nav className="flex flex-col gap-1.5">
              {PRIMARY_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-[#C59B27]/20 text-[#E6C76B]'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <div className="mt-2 border-t border-slate-800 pt-2">
                <p className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                  Free Tools &amp; Calculators
                </p>
                {TOOLS_DROPDOWN.map((tool) => (
                  <NavLink
                    key={tool.to}
                    to={tool.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-2 text-sm font-medium ${
                        isActive
                          ? 'bg-[#C59B27]/20 text-[#E6C76B]'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`
                    }
                  >
                    {tool.label}
                  </NavLink>
                ))}
              </div>

              <Link
                to="/enquiry"
                onClick={() => setMobileOpen(false)}
                className="mt-3 rounded-xl bg-[#C59B27] px-4 py-2.5 text-center text-sm font-bold text-slate-950"
              >
                Book Consultation &amp; Enquiry
              </Link>
              <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-3">
                <span className="text-xs font-medium text-slate-400">
                  Official Channels:
                </span>
                <SocialLinks variant="header" />
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Floating Social Sidebar */}
      <SocialLinks variant="sidebar" />

      {/* Main Page Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Chatbot & Floating WhatsApp */}
      <BootChatWidget />

      <a
        href="https://wa.me/919845610894?text=Hello%2C%20I%20would%20like%20to%20book%20a%20numerology%20consultation."
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full bg-green-600 px-5 py-3 font-semibold text-white shadow-lg transition hover:scale-105 hover:bg-green-700"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>

      {/* Footer (Strictly at Bottom) */}
      <footer className="no-print border-t border-slate-800 bg-[#0F172A] text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3">
              <img
                src="/logo-mark.svg"
                alt="Nagaika, Nakuli, Nakshatra Numerology"
                className="h-11 w-11"
              />
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Nagaika, Nakuli, Nakshatra Numerology
                </h2>
                <p className="text-[11px] uppercase tracking-widest text-[#E6C76B]">
                  numerologybangalore.in
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Your Trusted Financial &amp; Life Guidance Partner. Date of Birth Analysis,
              Personal Numerology Consultation, Career, Educational, and Corporate advisory.
            </p>
            <div className="mt-5">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Connect With Us
              </p>
              <SocialLinks variant="footer" />
            </div>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Core Verticals
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/services" className="hover:text-[#E6C76B]">
                  Personal Numerology &amp; DOB Analysis
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#E6C76B]">
                  Corporate &amp; Financial Consultation
                </Link>
              </li>
              <li>
                <Link to="/marriage-compatibility" className="hover:text-[#E6C76B]">
                  Marriage &amp; Kundli Matching
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#E6C76B]">
                  Career, Job &amp; Naming Guidance
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#E6C76B]">
                  Free Consultation for People in Need
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Explore Platform
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/about" className="hover:text-[#E6C76B]">
                  About Us &amp; Domain Strategy
                </Link>
              </li>
              <li>
                <Link to="/why-choose-us" className="hover:text-[#E6C76B]">
                  Why Choose Us
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#E6C76B]">
                  Life Path Numbers 1 – 9 Blog
                </Link>
              </li>
              <li>
                <Link to="/media" className="hover:text-[#E6C76B]">
                  Video Streaming &amp; Gallery
                </Link>
              </li>
              <li>
                <Link to="/enquiry" className="hover:text-[#E6C76B]">
                  Book Slot &amp; Payment Checkout
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Bengaluru Office
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              P2, 4th Floor, No. 95, Gold Signature, Mosque Road, Fraser Town, Bengaluru - 560005
            </p>
            <p className="mt-2 text-sm text-slate-300">
              Email: contact@numerologybangalore.in
            </p>
            <p className="mt-1 text-sm text-slate-300">
              Phone:{' '}
              <a href="tel:+919845610894" className="hover:text-[#E6C76B]">
                +91 98456 10894
              </a>
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Secure online payments with Razorpay
            </p>
          </div>
        </div>

        {/* Drik Panchang Style Bottom Link Directory */}
        <div className="border-t border-[#C59B27]/30 bg-[#080E1B] px-5 py-12 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-3 text-center text-3xl font-bold text-[#E6C76B]">
              Explore Nagaika Numerology
            </h2>
            <p className="mb-10 text-center text-sm text-slate-400">
              Explore our numerology tools, astrology resources and services.
            </p>

            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  ✨ Numerology
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/today" className="hover:text-[#E6C76B]">Daily Numerology</Link></li>
                  <li><Link to="/explore" className="hover:text-[#E6C76B]">Name Numerology</Link></li>
                  <li><Link to="/horoscope" className="hover:text-[#E6C76B]">Numerology Horoscope</Link></li>
                  <li><Link to="/blog" className="hover:text-[#E6C76B]">Life Path Numbers</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  🔢 Calculators
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/calculators" className="hover:text-[#E6C76B]">Life Path Calculator</Link></li>
                  <li><Link to="/calculators" className="hover:text-[#E6C76B]">Birth Number Calculator</Link></li>
                  <li><Link to="/calculators" className="hover:text-[#E6C76B]">Name Number Calculator</Link></li>
                  <li><Link to="/calculators" className="hover:text-[#E6C76B]">Lo Shu Grid Calculator</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  🌙 Astrology
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/free-kundali" className="hover:text-[#E6C76B]">Free Kundali</Link></li>
                  <li><Link to="/horoscope" className="hover:text-[#E6C76B]">Free Horoscope</Link></li>
                  <li><Link to="/marriage-compatibility" className="hover:text-[#E6C76B]">Marriage Compatibility</Link></li>
                  <li><Link to="/services" className="hover:text-[#E6C76B]">Astrology Services</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  📚 Learning
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/blog" className="hover:text-[#E6C76B]">Numerology Articles</Link></li>
                  <li><Link to="/media" className="hover:text-[#E6C76B]">Videos &amp; Media</Link></li>
                  <li><Link to="/student-login" className="hover:text-[#E6C76B]">Student Portal</Link></li>
                  <li><Link to="/explore" className="hover:text-[#E6C76B]">Explore Numerology</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  🌟 Our Services
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/services" className="hover:text-[#E6C76B]">Personal Consultation</Link></li>
                  <li><Link to="/marriage-compatibility" className="hover:text-[#E6C76B]">Marriage Analysis</Link></li>
                  <li><Link to="/services" className="hover:text-[#E6C76B]">Financial Numerology</Link></li>
                  <li><Link to="/enquiry" className="hover:text-[#E6C76B]">Book Consultation</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  🏢 Company
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/about" className="hover:text-[#E6C76B]">About Us</Link></li>
                  <li><Link to="/why-choose-us" className="hover:text-[#E6C76B]">Why Choose Us</Link></li>
                  <li><Link to="/contact" className="hover:text-[#E6C76B]">Contact Us</Link></li>
                  <li><Link to="/enquiry" className="hover:text-[#E6C76B]">Enquiry</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-slate-800 px-4 py-5 text-center text-xs text-slate-500">
          <p className="mx-auto mb-3 max-w-4xl leading-5">Numerology content is offered for education and personal reflection. It does not guarantee outcomes or replace qualified medical, legal, financial, or mental-health advice.</p>
          © {new Date().getFullYear()} Nagaika, Nakuli, Nakshatra Numerology (numerologybangalore.in). All
          rights reserved.
        </div>
      </footer>
    </div>
  );
}
