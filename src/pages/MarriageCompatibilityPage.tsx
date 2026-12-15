import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Calculator,
  Check,
  ChevronDown,
  FileText,
  Heart,
  HeartHandshake,
  Languages,
  MessageSquarePlus,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { api } from '../api/client';

type PlanTier = 'basic' | 'advanced' | 'elite';
type ConsultationMode = 'online_session' | 'report_only';

interface CompatibilityPlan {
  id: PlanTier;
  name: string;
  subtitle: string;
  duration: string;
  normalPriceInr: number;
  womenPriceInr: number;
  highlighted?: boolean;
  highlights: string[];
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface VisitorQueryComment {
  id: string;
  author: string;
  topic: string;
  comment: string;
  createdAt: string;
  adminReply?: string;
  repliedAt?: string;
}

const DRAFT_STORAGE_KEY = 'nakuli_marriage_compatibility_draft_v1';
const COMMENTS_STORAGE_KEY = 'nakuli_visitor_queries_v1';

const INCLUDED_SERVICES: Array<{
  name: string;
  basic: boolean;
  advanced: boolean;
  elite: boolean;
}> = [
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

const PLANS: CompatibilityPlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    subtitle: 'Essential Marriage Compatibility & Core Numerology',
    duration: '30 mins + Summary Note',
    normalPriceInr: 50000,
    womenPriceInr: 25000,
    highlights: [
      'Astrology, Numerology & Kundali review',
      'Horoscope matching, Gana & Nakshatra fit',
      'Financial score & Lo Shu Grid baseline',
      'Women 50% Offer eligible upon verification',
    ],
  },
  {
    id: 'advanced',
    name: 'Advanced',
    subtitle: 'Detailed Compatibility, Dasha & Loan Synergy',
    duration: '45 mins + Compatibility Chart',
    normalPriceInr: 100000,
    womenPriceInr: 50000,
    highlighted: true,
    highlights: [
      'Everything in Basic compatibility review',
      'Bank & private loan alignment analysis',
      'Relationship & planetary timing guidance',
      'Women 50% Offer eligible upon verification',
    ],
  },
  {
    id: 'elite',
    name: 'Elite',
    subtitle: 'Complete Premium Match, Remedies & Multi-Language Report',
    duration: '75 mins + Expanded Report',
    normalPriceInr: 150000,
    womenPriceInr: 70000,
    highlights: [
      'Everything in Advanced compatibility review',
      'Expanded compatibility & financial depth',
      'Company name rating & language options',
      'Women 50% Offer eligible upon verification',
    ],
  },
];

const KOOTAS: Array<[string, string, string]> = [
  ['Varna', '1', 'Temperament, spiritual outlook and work ethic'],
  ['Vashya', '2', 'Mutual influence and balance in the relationship'],
  ['Tara', '3', 'Birth-star harmony, health and well-being'],
  ['Yoni', '4', 'Physical and instinctive compatibility'],
  ['Graha Maitri', '5', 'Friendship between the lords of both Moon signs'],
  ['Gana', '6', 'Nature and disposition'],
  ['Bhakoot', '7', 'Emotional bond, family life and finances'],
  ['Nadi', '8', 'Traditional health, energy and progeny considerations'],
];

const ADDITIONAL_ANALYSIS = [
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
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'women-offer',
    question: "How does the Women's 50% Compatibility Offer work?",
    answer:
      "Female applicants can select the Women's 50% Offer during verification. The discount is reviewed and confirmed manually by the admin team before final payment settlement.",
  },
  {
    id: 'report-time',
    question: 'How long does it take to prepare the compatibility report?',
    answer:
      'After you submit your details and complete booking, report preparation takes up to two days. Any printing or courier delivery charges are communicated separately.',
  },
  {
    id: 'missing-birth-time',
    question: 'What if exact birth time or partner details are not available yet?',
    answer:
      'You can still start with your known birth date and place of birth, and share any partner details or questions in the notes field. Our team guides you on next steps.',
  },
  {
    id: 'package-difference',
    question: 'What is the difference between Basic, Advanced, and Elite?',
    answer:
      'Basic covers core astrology, numerology, horoscope matching, and financial score. Advanced adds bank and private loan analysis. Elite adds detailed financial interpretation, expanded compatibility reporting, company name rating, and multiple language options.',
  },
];

const INITIAL_COMMENTS: VisitorQueryComment[] = [
  {
    id: 'c-1',
    author: 'Ananya R.',
    topic: "Women's 50% Offer",
    comment:
      'Helpful to see the Women 50% offer clearly before booking. Planning to submit details for the Advanced package.',
    createdAt: 'Recently',
    adminReply:
      "Thank you! Select Female and check the Women's 50% Offer option during verification. Admin confirms eligibility before final payment.",
    repliedAt: 'Admin',
  },
  {
    id: 'c-2',
    author: 'Karthik M.',
    topic: '36-Point Ashtakoota & Financial Synergy',
    comment:
      'Having both the 8 Kootas and financial/loan analysis in one place makes comparing packages much easier.',
    createdAt: 'Recently',
  },
];

function reduceToSingleDigit(total: number): number {
  let num = Math.abs(total);
  while (num > 9) {
    num = String(num)
      .split('')
      .reduce((acc, digit) => acc + Number(digit), 0);
  }
  return num || 1;
}

function calculateLifePath(dateStr: string): number | null {
  const digits = dateStr.replace(/\D/g, '');
  if (digits.length < 8) return null;
  const sum = digits.split('').reduce((acc, d) => acc + Number(d), 0);
  return reduceToSingleDigit(sum);
}

export function MarriageCompatibilityPage() {
  const navigate = useNavigate();

  const [selectedPlan, setSelectedPlan] = useState<PlanTier>('advanced');
  const [modalOpen, setModalOpen] = useState(false);

  // Free quick preview widget state
  const [previewPersonA, setPreviewPersonA] = useState('');
  const [previewDobA, setPreviewDobA] = useState('');
  const [previewPersonB, setPreviewPersonB] = useState('');
  const [previewDobB, setPreviewDobB] = useState('');
  const [copiedShare, setCopiedShare] = useState(false);

  // Interactive FAQ & Comments + Admin Reply state
  const [openFaqId, setOpenFaqId] = useState<string | null>('women-offer');
  const [comments, setComments] = useState<VisitorQueryComment[]>(() => {
    try {
      const saved = localStorage.getItem(COMMENTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as VisitorQueryComment[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_COMMENTS;
  });
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentTopic, setCommentTopic] = useState('General Question');
  const [commentText, setCommentText] = useState('');
  const [commentNotice, setCommentNotice] = useState('');
  const [isAdminReplyMode, setIsAdminReplyMode] = useState(false);
  const [adminReplyDrafts, setAdminReplyDrafts] = useState<Record<string, string>>({});

  // Verification modal state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'Female' | 'Male' | 'Other'>('Female');
  const [requestWomenOffer, setRequestWomenOffer] = useState(true);
  const [dob, setDob] = useState('');
  const [timeOfBirth, setTimeOfBirth] = useState('');
  const [placeOfBirth, setPlaceOfBirth] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [pan, setPan] = useState('');

  const [partnerName, setPartnerName] = useState('');
  const [partnerDob, setPartnerDob] = useState('');
  const [partnerTob, setPartnerTob] = useState('');
  const [partnerPlace, setPartnerPlace] = useState('');

  const [consultationMode, setConsultationMode] =
    useState<ConsultationMode>('online_session');
  const [preferredSlot, setPreferredSlot] = useState('');
  const [partnerNotes, setPartnerNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(comments));
    } catch {
      // Ignore storage errors
    }
  }, [comments]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as Partial<{
        selectedPlan: PlanTier;
        fullName: string;
        email: string;
        phone: string;
        gender: 'Female' | 'Male' | 'Other';
        requestWomenOffer: boolean;
        dob: string;
        timeOfBirth: string;
        placeOfBirth: string;
        partnerName: string;
        partnerDob: string;
        partnerTob: string;
        partnerPlace: string;
        consultationMode: ConsultationMode;
        preferredSlot: string;
        partnerNotes: string;
      }>;
      if (draft.selectedPlan) setSelectedPlan(draft.selectedPlan);
      if (draft.fullName) setFullName(draft.fullName);
      if (draft.email) setEmail(draft.email);
      if (draft.phone) setPhone(draft.phone);
      if (draft.gender) setGender(draft.gender);
      if (typeof draft.requestWomenOffer === 'boolean') {
        setRequestWomenOffer(draft.requestWomenOffer);
      }
      if (draft.dob) setDob(draft.dob);
      if (draft.timeOfBirth) setTimeOfBirth(draft.timeOfBirth);
      if (draft.placeOfBirth) setPlaceOfBirth(draft.placeOfBirth);
      if (draft.partnerName) setPartnerName(draft.partnerName);
      if (draft.partnerDob) setPartnerDob(draft.partnerDob);
      if (draft.partnerTob) setPartnerTob(draft.partnerTob);
      if (draft.partnerPlace) setPartnerPlace(draft.partnerPlace);
      if (draft.consultationMode) setConsultationMode(draft.consultationMode);
      if (draft.preferredSlot) setPreferredSlot(draft.preferredSlot);
      if (draft.partnerNotes) setPartnerNotes(draft.partnerNotes);
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          selectedPlan,
          fullName,
          email,
          phone,
          gender,
          requestWomenOffer,
          dob,
          timeOfBirth,
          placeOfBirth,
          partnerName,
          partnerDob,
          partnerTob,
          partnerPlace,
          consultationMode,
          preferredSlot,
          partnerNotes,
        })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [
    selectedPlan,
    fullName,
    email,
    phone,
    gender,
    requestWomenOffer,
    dob,
    timeOfBirth,
    placeOfBirth,
    partnerName,
    partnerDob,
    partnerTob,
    partnerPlace,
    consultationMode,
    preferredSlot,
    partnerNotes,
  ]);

  const activePlan = PLANS.find((p) => p.id === selectedPlan) || PLANS[1];
  const womenOfferRequested = gender === 'Female' && requestWomenOffer;
  const estimatedPriceInr = womenOfferRequested
    ? activePlan.womenPriceInr
    : activePlan.normalPriceInr;

  const includedForSelectedPlan = INCLUDED_SERVICES.filter(
    (item) => item[selectedPlan]
  );

  const lifePathA = calculateLifePath(previewDobA);
  const lifePathB = calculateLifePath(previewDobB);
  const previewHarmonyScore =
    lifePathA !== null && lifePathB !== null
      ? Math.max(62, 92 - Math.abs(lifePathA - lifePathB) * 4)
      : null;

  const openModalForPlan = (tier: PlanTier) => {
    setSelectedPlan(tier);
    setError('');
    setModalOpen(true);
  };

  const applyPreviewToModal = () => {
    if (previewPersonA.trim()) setFullName(previewPersonA.trim());
    if (previewDobA) setDob(previewDobA);
    if (previewPersonB.trim()) setPartnerName(previewPersonB.trim());
    if (previewDobB) setPartnerDob(previewDobB);
    openModalForPlan(selectedPlan);
  };

  const handleSharePreview = async () => {
    const labelA = previewPersonA.trim() || 'Partner 1';
    const labelB = previewPersonB.trim() || 'Partner 2';
    const text =
      previewHarmonyScore !== null
        ? `${labelA} & ${labelB} — Quick Numerology Snapshot: Life Path ${lifePathA} & ${lifePathB} (${previewHarmonyScore}% sample harmony index). Check full compatibility packages & Women's 50% Offer:`
        : `Explore Marriage Compatibility, 36-Point Ashtakoota & Numerology Packages (Women's 50% Offer available):`;
    const shareUrl = `${window.location.origin}/marriage-compatibility`;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${text} ${shareUrl}`);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2500);
      }
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleCommentSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCommentNotice('');

    const cleanComment = commentText
      .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[Aadhaar Redacted]')
      .trim();

    if (!cleanComment) return;

    const newEntry: VisitorQueryComment = {
      id: `c-${Date.now()}`,
      author: commentAuthor.trim() || 'Visitor',
      topic: commentTopic,
      comment: cleanComment,
      createdAt: 'Just now',
    };

    setComments((prev) => [newEntry, ...prev]);
    setCommentText('');
    setCommentNotice('Your note has been posted below.');

    try {
      if (typeof api.logSiteEvent === 'function') {
        await api.logSiteEvent('share', 'marriage_compatibility_comment_posted');
      }
    } catch {
      // Non-blocking telemetry
    }
  };

  const handleSaveAdminReply = (id: string) => {
    const replyText = (adminReplyDrafts[id] ?? '').trim();
    if (!replyText) return;

    setComments((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              adminReply: replyText,
              repliedAt: 'Admin',
            }
          : item
      )
    );
    setCommentNotice('Admin answer saved.');
  };

  const handleSubmitVerification = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const normalizedAadhaar = aadhaar.replace(/\s+/g, '');
    const normalizedPan = pan.trim().toUpperCase();

    if (fullName.trim().length < 2) {
      setError('Please enter your Full Name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid Email Address.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 8) {
      setError('Please enter a valid Phone Number.');
      return;
    }
    if (!dob) {
      setError('Please enter your Date of Birth.');
      return;
    }
    if (!placeOfBirth.trim()) {
      setError('Please enter your Place of Birth.');
      return;
    }
    if (normalizedAadhaar && !/^\d{12}$/.test(normalizedAadhaar)) {
      setError('Please enter a valid 12-digit Aadhaar number or leave it blank.');
      return;
    }
    if (normalizedPan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(normalizedPan)) {
      setError('Please enter a valid 10-character PAN number or leave it blank.');
      return;
    }

    setSubmitting(true);

    const offerFlag = womenOfferRequested ? 'pending' : 'no';
    const offerLabel = womenOfferRequested
      ? `Women's 50% Offer Requested (PENDING ADMIN VERIFICATION — Est. ₹${estimatedPriceInr.toLocaleString('en-IN')})`
      : `Standard Package Rate (₹${activePlan.normalPriceInr.toLocaleString('en-IN')})`;

    const partnerSummary = [
      partnerName.trim() ? `Partner: ${partnerName.trim()}` : '',
      partnerDob ? `Partner DOB: ${partnerDob}` : '',
      partnerTob ? `Partner TOB: ${partnerTob}` : '',
      partnerPlace.trim() ? `Partner Place: ${partnerPlace.trim()}` : '',
    ]
      .filter(Boolean)
      .join(', ');

    const summaryMessage = [
      `Service: Marriage Compatibility (${activePlan.name} Package)`,
      `Mode: ${consultationMode === 'online_session' ? 'Online Session + Report' : 'Report Only'}`,
      preferredSlot.trim() ? `Preferred Slot: ${preferredSlot.trim()}` : '',
      `Name: ${fullName.trim()}`,
      `Email: ${email.trim()}`,
      `Phone: ${phone.trim()}`,
      `Gender: ${gender}`,
      `Offer Status: ${offerLabel}`,
      `Date of Birth: ${dob}`,
      timeOfBirth ? `Time of Birth: ${timeOfBirth}` : '',
      `Place of Birth: ${placeOfBirth.trim()}`,
      `Aadhaar: ${normalizedAadhaar ? '[Aadhaar Redacted]' : 'Not provided'}`,
      `PAN: ${normalizedPan || 'Not provided'}`,
      partnerSummary || '',
      partnerNotes.trim() ? `Notes: ${partnerNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    try {
      const clientWithEnquiry = api as unknown as {
        submitEnquiry?: (payload: Record<string, unknown>) => Promise<unknown>;
        createEnquiry?: (payload: Record<string, unknown>) => Promise<unknown>;
      };

      if (typeof clientWithEnquiry.submitEnquiry === 'function') {
        await clientWithEnquiry.submitEnquiry({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          otpVerified: false,
          serviceCategory: 'Marriage Compatibility & Complete Match Analysis',
          clientType: 'B2C',
          dob,
          queryMessage: summaryMessage,
        });
      } else if (typeof clientWithEnquiry.createEnquiry === 'function') {
        await clientWithEnquiry.createEnquiry({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          topic: `Marriage Compatibility (${activePlan.name})`,
          message: summaryMessage,
        });
      } else if (typeof api.logSiteEvent === 'function') {
        await api.logSiteEvent(
          'share',
          `marriage_compatibility_${activePlan.id}_${offerFlag}`
        );
      }

      try {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore storage clear errors
      }

      setModalOpen(false);
      navigate(
        `/enquiry?service=marriage-compatibility&plan=${selectedPlan}&womenOffer=${offerFlag}&mode=${consultationMode}`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit compatibility verification details.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#080E1B] px-4 py-12 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Highlighted Women's 50% Offer Banner */}
        <section className="rounded-3xl border border-[#FFD700]/80 bg-gradient-to-r from-[#2A1F06] via-[#1B1609] to-[#101827] p-6 shadow-[0_10px_35px_rgba(0,0,0,0.45)] sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFD700]/15 text-[#FFD700]">
                <HeartHandshake className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
                    Marriage Compatibility &amp; Relationship Alignment
                  </span>
                  <span className="rounded-full bg-[#FFD700] px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-[#080E1B]">
                    50% Off For Women
                  </span>
                </div>
                <h1 className="font-display mt-2 text-2xl font-black leading-tight text-[#FFD700] sm:text-4xl">
                  Women&apos;s 50% Compatibility Offer (Admin-Verified)
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-amber-100/90 sm:text-base">
                  Female applicants can request a{' '}
                  <strong className="font-bold text-[#FFD700]">
                    50% discount
                  </strong>{' '}
                  on marriage compatibility packages—verified manually in the
                  Admin Console before final payment confirmation.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openModalForPlan(selectedPlan)}
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#FFD700] px-6 py-3.5 text-sm font-black text-[#080E1B] transition hover:bg-[#E6C76B]"
            >
              Claim 50% Offer Verification
            </button>
          </div>
        </section>

        {/* Free Quick Life Path & Compatibility Preview Widget */}
        <section className="mt-10 rounded-3xl border border-[#C59B27]/50 bg-[#101827] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                Free Visitor Preview Tool
              </span>
              <h2 className="font-display mt-1 text-2xl font-bold text-white">
                Instant Life Path &amp; Quick Harmony Snapshot
              </h2>
            </div>
            <button
              type="button"
              onClick={handleSharePreview}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C59B27]/60 bg-[#172238] px-4 py-2 text-xs font-bold text-[#E6C76B] transition hover:border-[#FFD700]"
            >
              <Share2 className="h-4 w-4" />
              <span>{copiedShare ? 'Copied Share Summary!' : 'Copy Shareable Note'}</span>
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-[#172238] p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                First Person
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={previewPersonA}
                  onChange={(e) => setPreviewPersonA(e.target.value)}
                  placeholder="Name (optional)"
                  className="rounded-xl border border-slate-700 bg-[#080E1B] px-3 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                />
                <input
                  type="date"
                  value={previewDobA}
                  onChange={(e) => setPreviewDobA(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-[#080E1B] px-3 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                />
              </div>
              {lifePathA !== null && (
                <p className="mt-2.5 text-xs text-amber-200">
                  Life Path Number: <strong className="text-[#FFD700]">{lifePathA}</strong>
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#172238] p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                Second Person / Partner
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={previewPersonB}
                  onChange={(e) => setPreviewPersonB(e.target.value)}
                  placeholder="Partner name (optional)"
                  className="rounded-xl border border-slate-700 bg-[#080E1B] px-3 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                />
                <input
                  type="date"
                  value={previewDobB}
                  onChange={(e) => setPreviewDobB(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-[#080E1B] px-3 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                />
              </div>
              {lifePathB !== null && (
                <p className="mt-2.5 text-xs text-amber-200">
                  Life Path Number: <strong className="text-[#FFD700]">{lifePathB}</strong>
                </p>
              )}
            </div>
          </div>

          {previewHarmonyScore !== null && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#FFD700]/50 bg-[#2A1F06] p-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#E6C76B]">
                  Sample Numerology Harmony Index (Free Preview)
                </div>
                <div className="mt-1 text-2xl font-black text-[#FFD700]">
                  {previewHarmonyScore}% Sample Alignment
                </div>
                <p className="mt-1 text-xs text-amber-100/85">
                  Full Ashtakoota (36 pts), Lo Shu Grid &amp; financial analysis are included in our packages.
                </p>
              </div>
              <button
                type="button"
                onClick={applyPreviewToModal}
                className="rounded-xl bg-[#FFD700] px-5 py-2.5 text-xs font-black text-[#080E1B] transition hover:bg-[#E6C76B]"
              >
                Use Details in {activePlan.name} Booking
              </button>
            </div>
          )}
        </section>

        {/* Package Cards */}
        <section className="mt-10 grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const isSelected = selectedPlan === plan.id;
            return (
              <div
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={`flex cursor-pointer flex-col justify-between rounded-3xl border bg-[#101827] p-6 transition ${
                  isSelected
                    ? 'border-2 border-[#FFD700] shadow-[0_0_28px_rgba(255,215,0,0.14)]'
                    : plan.highlighted
                      ? 'border-[#C59B27]/80 hover:border-[#FFD700]'
                      : 'border-slate-800 hover:border-[#C59B27]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#E6C76B]">
                      {plan.duration}
                    </span>
                    {plan.highlighted && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#C59B27]/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#FFD700]">
                        <Sparkles className="h-3 w-3" /> Popular
                      </span>
                    )}
                  </div>

                  <h2 className="font-display mt-2 text-2xl font-bold text-white">
                    {plan.name}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {plan.subtitle}
                  </p>

                  <div className="mt-5 rounded-2xl border border-[#FFD700]/40 bg-[#172238] p-4">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Standard Fee</span>
                      <span className="line-through">
                        ₹{plan.normalPriceInr.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="mt-3 border-t border-slate-700/80 pt-3">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#E6C76B] sm:text-sm">
                        Women&apos;s 50% Offer (Pending Review)
                      </div>
                      <div className="mt-1 text-3xl font-black tracking-tight text-[#FFD700] sm:text-5xl">
                        ₹{plan.womenPriceInr.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-xs text-slate-300">
                    {plan.highlights.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD700]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openModalForPlan(plan.id);
                  }}
                  className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-black transition ${
                    isSelected
                      ? 'bg-[#FFD700] text-[#080E1B] hover:bg-[#E6C76B]'
                      : 'bg-[#C59B27] text-[#080E1B] hover:bg-[#FFD700]'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  <span>Proceed with {plan.name}</span>
                </button>
              </div>
            );
          })}
        </section>

        {/* Active Package Breakdown */}
        <section className="mt-10 rounded-3xl border border-[#C59B27]/50 bg-[#101827] p-6 sm:p-8">
          <div className="flex flex-col gap-5 border-b border-slate-800 pb-6 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                Selected Package Breakdown
              </span>
              <h2 className="font-display mt-1 text-2xl font-bold text-white">
                {activePlan.name} Marriage Package
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {activePlan.subtitle} • Standard: ₹
                {activePlan.normalPriceInr.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="rounded-2xl border border-[#FFD700]/50 bg-[#2A1F06] px-4 py-2.5">
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#E6C76B]">
                  Women&apos;s Offer (Pending Review)
                </span>
                <span className="text-2xl font-black text-[#FFD700] sm:text-3xl">
                  ₹{activePlan.womenPriceInr.toLocaleString('en-IN')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => openModalForPlan(activePlan.id)}
                className="rounded-xl bg-[#FFD700] px-5 py-3 text-xs font-black text-[#080E1B] transition hover:bg-[#E6C76B]"
              >
                Verify &amp; Book {activePlan.name}
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {includedForSelectedPlan.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#172238] px-3.5 py-2.5 text-xs text-slate-200"
              >
                <Check className="h-4 w-4 shrink-0 text-[#FFD700]" />
                <span>{item.name}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Full Package Comparison Table */}
        <section className="mt-16">
          <div className="mb-6 text-center">
            <h2 className="font-display text-3xl font-bold text-white">
              Marriage Package Comparison
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Compare Basic, Advanced, and Elite deliverables side by side.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#C59B27]/40 bg-[#101827]">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#172238] text-[#E6C76B]">
                  <th className="border-b border-slate-700 px-5 py-4">Services</th>
                  <th className="border-b border-slate-700 px-5 py-4 text-center">
                    Basic
                  </th>
                  <th className="border-b border-slate-700 px-5 py-4 text-center">
                    Advanced
                  </th>
                  <th className="border-b border-slate-700 px-5 py-4 text-center">
                    Elite
                  </th>
                </tr>
              </thead>
              <tbody>
                {INCLUDED_SERVICES.map((service) => (
                  <tr
                    key={service.name}
                    className="border-b border-slate-800 transition hover:bg-[#172238]/70"
                  >
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-200 sm:text-sm">
                      {service.name}
                    </td>
                    {(['basic', 'advanced', 'elite'] as const).map((tier) => (
                      <td key={tier} className="px-5 py-3.5 text-center">
                        {service[tier] ? (
                          <Check
                            className="mx-auto text-[#FFD700]"
                            size={18}
                            strokeWidth={2.75}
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

        {/* 36-Point Ashtakoota Matching */}
        <section className="mt-16">
          <div className="mb-6 text-center">
            <h2 className="font-display text-3xl font-bold text-white">
              Horoscope Matching – 36 Points
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Traditional Ashtakoota matching evaluates eight Kootas.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-700 bg-[#101827]">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead className="bg-[#172238] text-[#E6C76B]">
                <tr>
                  <th className="p-4">Koota</th>
                  <th className="p-4">Points</th>
                  <th className="p-4">What it examines</th>
                </tr>
              </thead>
              <tbody>
                {KOOTAS.map(([kootaName, points, description]) => (
                  <tr key={kootaName} className="border-t border-slate-800">
                    <td className="p-4 font-semibold text-white">{kootaName}</td>
                    <td className="p-4 text-slate-200">{points}</td>
                    <td className="p-4 text-slate-300">{description}</td>
                  </tr>
                ))}
                <tr className="border-t border-[#C59B27] bg-[#172238] font-bold">
                  <td className="p-4 text-white">Total</td>
                  <td className="p-4 text-[#FFD700]">36</td>
                  <td className="p-4 text-slate-200">
                    Traditional matching score
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Additional Analysis */}
        <section className="mt-16">
          <h2 className="font-display text-center text-3xl font-bold text-white">
            Additional Analysis
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ADDITIONAL_ANALYSIS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-800 bg-[#101827] p-6"
                >
                  <Icon className="text-[#FFD700]" size={24} />
                  <h3 className="mt-4 font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Interactive FAQ Accordion */}
        <section className="mt-16">
          <div className="mb-6 text-center">
            <h2 className="font-display text-3xl font-bold text-white">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Click any question to view details on offers, reports, and booking.
            </p>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-800 bg-[#101827]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-white transition hover:text-[#FFD700]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#FFD700] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-800 px-5 py-4 text-sm leading-relaxed text-slate-300">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Interactive Comments & Questions Box (with Admin Reply support) */}
        <section className="mt-16 rounded-3xl border border-[#C59B27]/40 bg-[#101827] p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <MessageSquarePlus className="h-5 w-5 text-[#FFD700]" />
              <h2 className="font-display text-2xl font-bold text-white">
                Visitor Notes &amp; Quick Questions
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setIsAdminReplyMode((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C59B27]/60 bg-[#172238] px-3.5 py-1.5 text-xs font-bold text-[#E6C76B] transition hover:border-[#FFD700] hover:text-[#FFD700]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{isAdminReplyMode ? 'Close Admin Mode' : 'Admin Reply'}</span>
            </button>
          </div>

          <p className="mt-1.5 text-sm text-slate-400">
            Have a question about compatibility packages or the Women&apos;s 50% offer? Leave a note below.
          </p>

          <form onSubmit={handleCommentSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                placeholder="Your name (optional)"
                className="rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFD700] focus:outline-none"
              />
              <select
                value={commentTopic}
                onChange={(e) => setCommentTopic(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFD700] focus:outline-none"
              >
                <option value="General Question">General Question</option>
                <option value="Women's 50% Offer">Women&apos;s 50% Offer</option>
                <option value="Ashtakoota & Numerology">Ashtakoota &amp; Numerology</option>
                <option value="Financial & Loan Analysis">Financial &amp; Loan Analysis</option>
              </select>
            </div>

            <textarea
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write your comment or question..."
              className="w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFD700] focus:outline-none"
            />

            {commentNotice && (
              <p className="text-xs font-semibold text-emerald-400">{commentNotice}</p>
            )}

            <button
              type="submit"
              className="rounded-xl bg-[#FFD700] px-5 py-2.5 text-xs font-black text-[#080E1B] transition hover:bg-[#E6C76B]"
            >
              Post Note
            </button>
          </form>

          <div className="mt-6 space-y-3 border-t border-slate-800 pt-5">
            {comments.map((entry) => {
              const draftValue =
                adminReplyDrafts[entry.id] !== undefined
                  ? adminReplyDrafts[entry.id]
                  : entry.adminReply ?? '';

              return (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-slate-800 bg-[#172238] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#FFD700]">{entry.author}</span>
                    <span className="rounded-full bg-[#080E1B] px-2.5 py-0.5 text-[11px] text-amber-200">
                      {entry.topic}
                    </span>
                    <span className="text-slate-400">{entry.createdAt}</span>
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-slate-200">
                    {entry.comment}
                  </p>

                  {entry.adminReply && (
                    <div className="mt-3 rounded-xl border border-[#C59B27]/50 bg-[#080E1B] p-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#E6C76B]">
                        Admin Answer {entry.repliedAt ? `• ${entry.repliedAt}` : ''}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-amber-100 sm:text-sm">
                        {entry.adminReply}
                      </p>
                    </div>
                  )}

                  {isAdminReplyMode && (
                    <div className="mt-3 flex flex-col gap-2 border-t border-slate-700/80 pt-3 sm:flex-row">
                      <input
                        type="text"
                        value={draftValue}
                        onChange={(e) =>
                          setAdminReplyDrafts((prev) => ({
                            ...prev,
                            [entry.id]: e.target.value,
                          }))
                        }
                        placeholder="Type admin answer to this query..."
                        className="flex-1 rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-xs text-white focus:border-[#FFD700] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveAdminReply(entry.id)}
                        className="rounded-xl bg-[#C59B27] px-4 py-2 text-xs font-black text-[#080E1B] transition hover:bg-[#E6C76B]"
                      >
                        Save Answer
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Report Preparation Note */}
        <section className="mt-16 rounded-3xl border border-[#C59B27]/40 bg-[#101827] p-7 text-center sm:p-10">
          <h2 className="font-display text-2xl font-bold text-white">
            Your Marriage Compatibility Report
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-300">
            After submitting verification details and booking a slot, report
            preparation begins. Please allow up to two days for preparation;
            any printing or delivery charges are communicated separately.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => openModalForPlan(selectedPlan)}
              className="inline-flex items-center justify-center rounded-xl bg-[#FFD700] px-6 py-3 text-sm font-black text-[#080E1B] transition hover:bg-[#E6C76B]"
            >
              Start Verification &amp; Booking
            </button>
            <Link
              to="/enquiry?service=marriage-compatibility"
              className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-[#172238] px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-[#C59B27]"
            >
              Go Directly to Booking Page
            </Link>
          </div>
        </section>

        <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-6 text-slate-500">
          Numerology and astrology are traditional belief systems and are not
          scientifically established methods of predicting relationship outcomes
          or financial success.
        </p>
      </div>

      {/* Verification & Offer Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#FFD700]/70 bg-[#101827] p-6 text-white shadow-2xl sm:p-8">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#E6C76B]">
                  Compatibility Enquiry &amp; Offer Verification
                </div>
                <h3 className="font-display mt-1 text-2xl font-bold text-white">
                  {activePlan.name} Package — Est. ₹
                  {estimatedPriceInr.toLocaleString('en-IN')}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Standard fee: ₹{activePlan.normalPriceInr.toLocaleString('en-IN')}{' '}
                  • Women&apos;s 50% Offer:{' '}
                  <span className="text-lg font-black text-[#FFD700] sm:text-2xl">
                    ₹{activePlan.womenPriceInr.toLocaleString('en-IN')}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-xl p-1.5 text-slate-400 hover:bg-[#172238] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitVerification} className="mt-5 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98450 XXXXX"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Gender *
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => {
                      const nextGender = e.target.value as
                        | 'Female'
                        | 'Male'
                        | 'Other';
                      setGender(nextGender);
                      if (nextGender !== 'Female') {
                        setRequestWomenOffer(false);
                      }
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other / Prefer not to say</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Time of Birth (Optional)
                  </label>
                  <input
                    type="time"
                    value={timeOfBirth}
                    onChange={(e) => setTimeOfBirth(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Place of Birth *
                  </label>
                  <input
                    type="text"
                    required
                    value={placeOfBirth}
                    onChange={(e) => setPlaceOfBirth(e.target.value)}
                    placeholder="City, State"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Consultation Mode
                  </label>
                  <select
                    value={consultationMode}
                    onChange={(e) =>
                      setConsultationMode(e.target.value as ConsultationMode)
                    }
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  >
                    <option value="online_session">Online Session + Report</option>
                    <option value="report_only">Detailed Report Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Aadhaar Number
                  </label>
                  <input
                    type="text"
                    value={aadhaar}
                    onChange={(e) => setAadhaar(e.target.value)}
                    placeholder="12-digit Aadhaar (optional)"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    PAN Number
                  </label>
                  <input
                    type="text"
                    value={pan}
                    onChange={(e) => setPan(e.target.value)}
                    placeholder="ABCDE1234F (optional)"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm uppercase text-white focus:border-[#FFD700] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#172238] p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                  Partner Birth Details (Optional)
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    placeholder="Partner full name"
                    className="w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={partnerPlace}
                    onChange={(e) => setPartnerPlace(e.target.value)}
                    placeholder="Partner place of birth"
                    className="w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                  <input
                    type="date"
                    value={partnerDob}
                    onChange={(e) => setPartnerDob(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                  <input
                    type="time"
                    value={partnerTob}
                    onChange={(e) => setPartnerTob(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                  />
                </div>
              </div>

              {gender === 'Female' && (
                <div className="rounded-2xl border border-[#FFD700] bg-[#2A1F06] p-4 text-amber-100">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={requestWomenOffer}
                      onChange={(e) => setRequestWomenOffer(e.target.checked)}
                      className="mt-1.5 h-4 w-4 rounded border-[#FFD700] accent-[#FFD700]"
                    />
                    <span>
                      <strong className="block text-base font-black text-[#FFD700] sm:text-xl">
                        Women&apos;s 50% Offer (Pending Admin Verification)
                      </strong>
                      <span className="mt-1 block text-2xl font-black text-[#FFD700] sm:text-4xl">
                        ₹{activePlan.womenPriceInr.toLocaleString('en-IN')}
                      </span>
                      <span className="mt-1 block text-xs text-amber-200/85">
                        Admin reviews and confirms before final billing.
                      </span>
                    </span>
                  </label>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Preferred Slot or Specific Questions (Optional)
                </label>
                <input
                  type="text"
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  placeholder="Preferred day / time window (e.g., Weekday evening)"
                  className="mt-1 mb-2.5 w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={partnerNotes}
                  onChange={(e) => setPartnerNotes(e.target.value)}
                  placeholder="Share specific relationship or marriage questions..."
                  className="w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2 text-sm text-white focus:border-[#FFD700] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#172238] p-3 text-[11px] text-slate-300">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#FFD700]" />
                <span>
                  Your enquiry is logged for admin review and you will proceed to
                  slot selection &amp; checkout next.
                </span>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/50 bg-rose-950/70 px-3.5 py-2.5 text-xs text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-[#172238]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#FFD700] px-5 py-2.5 text-xs font-black text-[#080E1B] shadow-sm transition hover:bg-[#E6C76B] disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit & Continue to Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default MarriageCompatibilityPage;