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
import { KUNDALI_CALCULATOR, NUMEROLOGY_CALCULATORS } from '../data/numerologyCalculators';
import { LanguageSwitcher, useLanguage } from '../i18n/LanguageContext';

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
  { to: '/kundali-matching', label: '36-Guna Kundali Match' },
  { to: '/horoscope', label: 'Numerology Forecast' },
  { to: '/marriage-compatibility', label: 'Marriage Compatibility' },
  { to: '/blog', label: 'Life Path 1–9' },
  { to: '/explore', label: 'Explore Numerology' },
  { to: '/today', label: 'Daily Numerology' },
  { to: '/zoom-sessions', label: 'Book a Zoom Session' },
];

const SEO_BY_PATH: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Numerology Consultation in Bengaluru | Garuda Nakuli & Nakshatra',
    description: 'Try free numerology calculators and a birth-date report, or enquire about personal, career, education, marriage and business numerology consultations in Bengaluru.',
  },
  '/about': { title: 'About Nakshatra Numerology | Bengaluru', description: 'Find out about Garuda Nakuli & Nakshatra Numerology, its online tools, learning resources and consultation options in Bengaluru.' },
  '/anand-ram-palisetty': { title: 'Numerologist in Bengaluru | Anand Ram Palisetty', description: 'Meet Anand Ram Palisetty and review the numerology and astrology consultation topics, credentials and contact details listed in his profile.' },
  '/free-numerology-report': { title: 'Free Numerology Calculator & Birth Date Report', description: 'Use a free birth date numerology calculator to see your Life Path number, Birthday Number and Lo Shu grid, including the method used.' },
  '/numerology-guides': { title: 'Numerology Guides: Life Path, Birth Number & Lo Shu', description: 'Read practical introductions to Life Path number calculation, Birth Numbers, the Lo Shu grid and differences between numerology systems.' },
  '/services': { title: 'Numerology Consultation Services in Bengaluru', description: 'Enquire about personal readings, career and education numerology, marriage compatibility, baby names, business names and corporate consultations in Bengaluru.' },
  '/marriage-compatibility': { title: 'Marriage Compatibility Packages in Bengaluru', description: 'Compare two Life Path numbers free and review marriage compatibility packages from ₹1,499. Women may request a 50% offer, subject to team review before payment.' },
  '/why-choose-us': { title: 'How Our Numerology Consultations Work | Bengaluru', description: 'Review our approach to traditional numerology, online tools, learning resources and personal or business consultation enquiries.' },
  '/blog': { title: 'Life Path Numbers 1–9: Numerology Articles', description: 'Explore traditional Life Path number themes and browse the available number guides.' },
  '/media': { title: 'Numerology Videos and Gallery | Garuda Nakuli', description: 'View the videos and gallery items currently published on the Garuda Nakuli & Nakshatra Numerology site.' },
  '/enquiry': { title: 'Enquire About Numerology Consultation | Bengaluru', description: 'Ask about personal, family, career, education, marriage or business numerology services and available consultation options.' },
  '/contact': { title: 'Contact a Numerologist in Bengaluru | Garuda', description: 'Contact Garuda Nakuli & Nakshatra Numerology about consultations, student learning or support in Bengaluru.' },
  '/calculators': { title: 'Free Numerology Calculators & Kundali Matching', description: 'Try five free numerology tools for angel numbers, names, Life Path matching, Lo Shu grids and vehicle numbers, plus a separate 36-Guna Kundali matching calculator.' },
  '/kundali-matching': { title: 'Free Kundali Matching Calculator | 36-Guna Ashtakoota', description: 'Calculate a traditional 36-point Ashtakoota Guna Milan score from both birth dates, local times and UTC offsets using the Lahiri ayanamsa.' },
  '/horoscope': { title: 'Numerology Horoscope & Number Themes', description: 'Explore daily, weekly, monthly and yearly numerology themes, or calculate selected numbers from a date of birth.' },
  '/explore': { title: 'Name Numerology and Daily Number Tool', description: 'Explore a name number with Chaldean or Pythagorean values and view the site’s date-based numerology themes.' },
  '/today': { title: 'Daily Numerology Reflection', description: 'View a date-based number theme and a general numerology reflection for today.' },
  '/zoom-sessions': { title: 'Online Numerology Consultation | Book a Zoom Session', description: 'Check current Zoom session availability or request an appointment for an online numerology consultation.' },
  '/student-login': { title: 'Student Learning Portal Sign In', description: 'Sign in or register to access the numerology student learning portal.' },
  '/student-dashboard': { title: 'Student Learning Portal', description: 'Access enrolled numerology courses, lesson progress, announcements, and certificates.' },
  '/customer-wallet': { title: 'Customer Wallet | Garuda Nakuli Numerology', description: 'Sign in or create an optional customer account to recharge wallet credit and pay for numerology consultations.' },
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
  const { language, t } = useLanguage();

  useEffect(() => {
    const meta = SEO_BY_PATH[location.pathname] || SEO_BY_PATH['/'];
    const privatePage = ['/admin', '/student-login', '/student-dashboard', '/customer-wallet'].includes(location.pathname);
    const canonicalUrl = `https://nakshatranumerology.in${location.pathname}`;
    document.title = t(meta.title);
    setMeta('meta[name="description"]', 'name', 'description', t(meta.description));
    setMeta('meta[name="robots"]', 'name', 'robots', privatePage ? 'noindex, nofollow' : 'index, follow');
    setMeta('meta[property="og:title"]', 'property', 'og:title', t(meta.title));
    setMeta('meta[property="og:description"]', 'property', 'og:description', t(meta.description));
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', t(meta.title));
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', t(meta.description));

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let structuredData = document.getElementById('site-organization-schema') as HTMLScriptElement | null;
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
        name: 'Garuda Nakuli & Nakshatra Numerology',
        url: 'https://nakshatranumerology.in/',
        logo: 'https://nakshatranumerology.in/media/nakshatra-numerology-logo.png',
      });
    } else {
      structuredData?.remove();
    }
  }, [location.pathname, language, t]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (location.hash) {
        const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        target?.scrollIntoView({ block: 'start' });
        return;
      }

      window.scrollTo({ top: 0 });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);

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
              nakshatranumerology.in
            </span>
            <span className="hidden text-slate-600 sm:inline">|</span>
            <span className="hidden text-slate-300 sm:inline">
              {t('Numerology tools, learning and consultations in Bengaluru')}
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
              <span>{t('Admin Console')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="no-print sticky top-0 z-30 border-b border-[#C59B27]/20 bg-[#0B0F19]/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="group flex shrink-0 items-center gap-3">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center sm:h-14 sm:w-14">
              <div className="absolute -inset-1 rounded-full bg-[#C59B27]/30 blur-xs transition group-hover:bg-[#C59B27]/60"></div>
              <img
                src="/media/nakshatra-numerology-logo.png"
                alt={t('Garuda Nakuli & Nakshatra Numerology Logo')}
                className="relative h-full w-full rounded-full border border-[#E6C76B]/70 bg-[#101827] object-contain shadow-[0_0_14px_rgba(230,199,107,0.3)]"
              />
            </div>
            <div>
              <div className="font-display text-base font-bold leading-tight tracking-tight text-white transition group-hover:text-[#F3E5AB] sm:text-lg">
                {t('Garuda Nakuli & Nakshatra')}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E6C76B]">
                {t('Numerology Consultancy')}
              </div>
            </div>
          </Link>

          {/* Clean Desktop Navigation */}
          <nav
            className="hidden items-center gap-1 xl:flex"
            aria-label={t('Primary Navigation')}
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
                {t(item.label)}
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
                {t('Free Tools')} <ChevronDown className="h-3.5 w-3.5 text-[#E6C76B]" />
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
                        {t(tool.label)}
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
                {t(item.label)}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <LanguageSwitcher />
            <SocialLinks variant="header" />
            <Link
              to="/enquiry"
              className="shrink-0 rounded-xl border border-[#C59B27] bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-md transition hover:scale-105 hover:brightness-110"
            >
              {t('Book Consultation')}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={t('Toggle Menu')}
            className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="max-h-[80vh] overflow-y-auto border-t border-[#C59B27]/20 bg-[#0B0F19] px-4 py-4 xl:hidden">
            <nav className="flex flex-col gap-1.5">
              <LanguageSwitcher compact />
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
                  {t(item.label)}
                </NavLink>
              ))}

              <div className="mt-2 border-t border-slate-800 pt-2">
                <p className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                  {t('Free Tools & Calculators')}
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
                    {t(tool.label)}
                  </NavLink>
                ))}
              </div>

              <Link
                to="/enquiry"
                onClick={() => setMobileOpen(false)}
                className="mt-3 rounded-xl bg-[#C59B27] px-4 py-2.5 text-center text-sm font-bold text-slate-950"
              >
                {t('Book Consultation & Enquiry')}
              </Link>
              <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-3">
                <span className="text-xs font-medium text-slate-400">
                  {t('Official Channels:')}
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
        <span className="hidden sm:inline">{t('WhatsApp Us')}</span>
      </a>

      {/* Footer (Strictly at Bottom) */}
      <footer className="no-print border-t border-slate-800 bg-[#0F172A] text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3">
              <img
                src="/media/nakshatra-numerology-logo.png"
                alt="Garuda Nakuli & Nakshatra Numerology"
                className="h-12 w-12 shrink-0 rounded-full border border-[#E6C76B]/70 bg-[#101827] object-contain shadow-[0_0_14px_rgba(230,199,107,0.3)]"
              />
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  {t('Garuda Nakuli & Nakshatra Numerology')}
                </h2>
                <p className="text-[11px] uppercase tracking-widest text-[#E6C76B]">
                  nakshatranumerology.in
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              {t('Your Trusted Financial & Life Guidance Partner. Date of Birth Analysis, Personal Numerology Consultation, Career, Educational, and Corporate advisory.')}
            </p>
            <div className="mt-5">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t('Connect With Us')}
              </p>
              <SocialLinks variant="footer" />
            </div>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">
              {t('Core Verticals')}
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/services" className="hover:text-[#E6C76B]">
                  {t('Personal Numerology & DOB Analysis')}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#E6C76B]">
                  {t('Corporate & Financial Consultation')}
                </Link>
              </li>
              <li>
                <Link to="/marriage-compatibility" className="hover:text-[#E6C76B]">
                  {t('Marriage & Kundli Matching')}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#E6C76B]">
                  {t('Career, Job & Naming Guidance')}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#E6C76B]">
                  {t('Free Consultation for People in Need')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">
              {t('Explore Platform')}
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/about" className="hover:text-[#E6C76B]">
                  {t('About the Consultancy')}
                </Link>
              </li>
              <li>
                <Link to="/why-choose-us" className="hover:text-[#E6C76B]">
                  {t('Why Choose Us')}
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#E6C76B]">
                  {t('Life Path Number Guides')}
                </Link>
              </li>
              <li>
                <Link to="/media" className="hover:text-[#E6C76B]">
                  {t('Videos & Gallery')}
                </Link>
              </li>
              <li>
                <Link to="/enquiry" className="hover:text-[#E6C76B]">
                  {t('Send an Enquiry')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">
              {t('Bengaluru Office')}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              P2, 4th Floor, No. 95, Gold Signature, Mosque Road, Fraser Town, Bengaluru - 560005
            </p>
            <p className="mt-2 text-sm text-slate-300">
              {t('Email:')} info@nakshatranumerology.in
            </p>
            <p className="mt-1 text-sm text-slate-300">
              {t('Phone:')}{' '}
              <a href="tel:+919845610894" className="hover:text-[#E6C76B]">
                +91 98456 10894
              </a>
            </p>
            <p className="mt-3 text-xs text-slate-500">
              {t('UPI QR payments with manual confirmation')}
            </p>
          </div>
        </div>

        {/* Drik Panchang Style Bottom Link Directory */}
        <div className="border-t border-[#C59B27]/30 bg-[#080E1B] px-5 py-12 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-3 text-center text-3xl font-bold text-[#E6C76B]">
              {t('Explore Nakshatra Numerology')}
            </h2>
            <p className="mb-10 text-center text-sm text-slate-400">
              {t('Browse numerology calculators, learning resources and consultation options.')}
            </p>

            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  ✨ {t('Numerology')}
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
                  🔢 {t('Calculators')}
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  {NUMEROLOGY_CALCULATORS.map((calculator) => (
                    <li key={calculator.id}>
                      <Link to={calculator.href} className="hover:text-[#E6C76B]">
                        {t(calculator.title)}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link to={KUNDALI_CALCULATOR.href} className="hover:text-[#E6C76B]">
                      {t(KUNDALI_CALCULATOR.title)}
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  🌙 {t('Marriage & Horoscope')}
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/free-numerology-report" className="hover:text-[#E6C76B]">Free Birth-Date Numerology Report</Link></li>
                  <li><Link to="/horoscope" className="hover:text-[#E6C76B]">Numerology Forecast</Link></li>
                  <li><Link to="/marriage-compatibility" className="hover:text-[#E6C76B]">Marriage Compatibility</Link></li>
                  <li><Link to="/services" className="hover:text-[#E6C76B]">Marriage Consultation Services</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  📚 {t('Learning')}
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
                  🌟 {t('Our Services')}
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/services" className="hover:text-[#E6C76B]">Personal Consultation</Link></li>
                  <li><Link to="/marriage-compatibility" className="hover:text-[#E6C76B]">Marriage Analysis</Link></li>
                  <li><Link to="/services" className="hover:text-[#E6C76B]">Career &amp; Business Consultation</Link></li>
                  <li><Link to="/enquiry" className="hover:text-[#E6C76B]">Book Consultation</Link></li>
                  <li><Link to="/customer-wallet" className="hover:text-[#E6C76B]">Customer Wallet</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  🏢 {t('Company')}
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

        <div className="border-t border-slate-800 px-4 py-5 text-center text-xs text-slate-500">
          <p className="mx-auto mb-3 max-w-4xl leading-5">{t('Numerology content is offered for education and personal reflection. It does not guarantee outcomes or replace qualified medical, legal, financial, or mental-health advice.')}</p>

          <p className="mx-auto max-w-5xl leading-5">{t('Explore birth number, Life Path, name numerology and Lo Shu tools, or ask about marriage matching and consultations in Bengaluru.')}</p>
          <p className="mb-1">© {new Date().getFullYear()} Garuda Nakuli & Nakshatra Numerology. Brand and website content is reserved for authorized use.</p>
        </div>
      </footer>
    </div>
  );
}
