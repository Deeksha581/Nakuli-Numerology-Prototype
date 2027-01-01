import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  Bot,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  Compass,
  Hash,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import { api } from '../api/client';
import type { GalleryMediaItem, SlotItem } from '../types';
import { tracks, type LessonModule } from './StudentDashboardPage';
import { MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE } from '../../shared/pricing.js';

function renderCell(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function parseReportJson(raw: unknown): Record<string, unknown> {
  if (!raw) return {};
  if (typeof raw === 'object') return raw as Record<string, unknown>;
  try {
    const parsed = JSON.parse(String(raw));
    return typeof parsed === 'object' && parsed !== null
      ? (parsed as Record<string, unknown>)
      : { value: parsed };
  } catch {
    return { rawText: String(raw) };
  }
}

export function AdminPage() {
  const [adminKey, setAdminKey] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [data, setData] = useState<Awaited<ReturnType<typeof api.getAdminDashboard>> | null>(
    null
  );
  const [students, setStudents] = useState<Awaited<ReturnType<typeof api.getAdminStudents>>['students']>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [courseContentOverrides, setCourseContentOverrides] = useState<Record<string, Partial<LessonModule>>>({});
  const [contentCourse, setContentCourse] = useState(Object.keys(tracks)[0]);
  const [contentModuleKey, setContentModuleKey] = useState(tracks[Object.keys(tracks)[0]].modules[0].id);
  const [contentTitle, setContentTitle] = useState('');
  const [contentLesson, setContentLesson] = useState('');
  const [contentActivity, setContentActivity] = useState('');
  const [contentSearch, setContentSearch] = useState('');
  const [contentSaving, setContentSaving] = useState(false);
  const [announcements, setAnnouncements] = useState<Awaited<ReturnType<typeof api.getAdminAnnouncements>>['announcements']>([]);
  const [numerologists, setNumerologists] = useState<Awaited<ReturnType<typeof api.getAdminNumerologists>>['numerologists']>([]);
  const [numerologistForm, setNumerologistForm] = useState({ name: '', title: '', bio: '', photoUrl: '', email: '', phone: '', specialties: '', displayOrder: 0 });
  const [numerologistSaving, setNumerologistSaving] = useState(false);
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementBody, setAnnouncementBody] = useState('');
  const [announcementSaving, setAnnouncementSaving] = useState(false);
  const [certificateRequests, setCertificateRequests] = useState<Awaited<ReturnType<typeof api.getAdminCertificates>>['requests']>([]);
  const [certificateReviewing, setCertificateReviewing] = useState<number | null>(null);
  const [reportFilter, setReportFilter] = useState<
    'ALL' | 'HOROSCOPE' | 'NUMEROLOGY' | 'KUNDALI' | 'NAKSHATRA'
  >('ALL');
  const [userSearch, setUserSearch] = useState('');
  const [leadFilter, setLeadFilter] = useState<'ALL' | 'NEW' | 'CONTACTED' | 'RESOLVED'>('ALL');
  const [leadSearch, setLeadSearch] = useState('');
  const [adminBookingSlots, setAdminBookingSlots] = useState<SlotItem[]>([]);
  const [bookingSlotSelections, setBookingSlotSelections] = useState<Record<number, string>>({});
  const [bookingActionId, setBookingActionId] = useState<number | null>(null);
  const [coursePaymentRequestId, setCoursePaymentRequestId] = useState<number | null>(null);
  const [mediaMembershipRequestId, setMediaMembershipRequestId] = useState<number | null>(null);
  const [calculatorUnlockRequestId, setCalculatorUnlockRequestId] = useState<number | null>(null);

  // Gallery management state
  const [gallery, setGallery] = useState<GalleryMediaItem[]>([]);
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryCategory, setGalleryCategory] = useState<
    'Events' | 'Consultations' | 'Testimonials'
  >('Events');
  const [galleryCaption, setGalleryCaption] = useState('');
  const [galleryImage, setGalleryImage] = useState<File | null>(null);
  const [galleryLoading, setGalleryLoading] = useState(false);

  // Zoom session state
  const [zoomSessions, setZoomSessions] = useState<
    Awaited<ReturnType<typeof api.getAdminZoomSessions>>['sessions']
  >([]);
  const [zoomTitle, setZoomTitle] = useState('Personal Numerology Consultation');
  const [zoomDescription, setZoomDescription] = useState('');
  const [zoomStartsAt, setZoomStartsAt] = useState('');
  const [zoomDuration, setZoomDuration] = useState('30');
  const [zoomCapacity, setZoomCapacity] = useState('1');
  const [zoomMeetingUrl, setZoomMeetingUrl] = useState('');
  const [zoomSaving, setZoomSaving] = useState(false);

  // Settings form state
  const [adminEmail, setAdminEmail] = useState('');
  const [smtpHost, setSmtpHost] = useState('smtp.gmail.com');
  const [smtpPort, setSmtpPort] = useState('587');
  const [smtpUser, setSmtpUser] = useState('');
  const [smtpPass, setSmtpPass] = useState('');
  const [smtpFrom, setSmtpFrom] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [compatibilityOfferExpiryDate, setCompatibilityOfferExpiryDate] = useState(
    MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE
  );

  // Test email state
  const [testEmailTo, setTestEmailTo] = useState('');
  const [testEmailLoading, setTestEmailLoading] = useState(false);
  const [testEmailResult, setTestEmailResult] = useState<{
    sent: boolean;
    mode: string;
    error?: string;
  } | null>(null);

  const loadGallery = async (keyToUse = adminKey) => {
    try {
      const result = await api.getAdminGallery(keyToUse);
      setGallery(result.gallery || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load gallery.');
    }
  };

  const loadAdminZoomSessions = async (keyToUse = adminKey) => {
    try {
      const result = await api.getAdminZoomSessions(keyToUse);
      setZoomSessions(result.sessions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Zoom sessions.');
    }
  };

  const loadDashboard = async (keyToUse = adminKey) => {
    setLoading(true);
    setError('');

    try {
      const res = await api.getAdminDashboard(keyToUse);
      setData(res);
      setUnlocked(true);

      const [studentResult, contentResult, announcementResult, certificateResult, numerologistResult, slotsResult] = await Promise.all([
        api.getAdminStudents(keyToUse),
        api.getAdminStudentContent(keyToUse),
        api.getAdminAnnouncements(keyToUse),
        api.getAdminCertificates(keyToUse),
        api.getAdminNumerologists(keyToUse),
        api.getSlots(),
        loadGallery(keyToUse),
        loadAdminZoomSessions(keyToUse),
      ]);
      setStudents(studentResult.students || []);
      setCourseContentOverrides(Object.fromEntries(contentResult.overrides.map((item) => [`${item.courseName}:${item.moduleKey}`, item.content])));
      setAnnouncements(announcementResult.announcements || []);
      setCertificateRequests(certificateResult.requests || []);
      setNumerologists(numerologistResult.numerologists || []);
      setAdminBookingSlots(slotsResult.slots || []);

      if (res.settings) {
        setAdminEmail(res.settings.ADMIN_ALERT_EMAIL || '');
        setSmtpHost(res.settings.SMTP_HOST || 'smtp.gmail.com');
        setSmtpPort(res.settings.SMTP_PORT || '587');
        setSmtpUser(res.settings.SMTP_USER || '');
        setSmtpPass(res.settings.SMTP_PASS || '');
        setSmtpFrom(res.settings.SMTP_FROM || '');
        setWhatsappNumber(res.settings.WHATSAPP_NUMBER || '919845610894');
        setCompatibilityOfferExpiryDate(
          res.settings.MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE ||
          MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to authenticate.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    await api.updateEnquiryStatus(adminKey, id, status);
    await loadDashboard(adminKey);
  };

  const handleAdminBookingAction = async (
    id: number,
    payload: { action: 'cancel' | 'mark_paid' } | { action: 'reschedule'; slotDate: string; slotTime: string },
  ) => {
    setBookingActionId(id);
    setError('');
    setSuccessMsg('');
    try {
      const result = await api.updateAdminBooking(adminKey, id, payload);
      setBookingSlotSelections((current) => {
        const updated = { ...current };
        delete updated[id];
        return updated;
      });
      const delivered = result.notifications?.some((notification) => notification.sent) ?? false;
      const actionMessage = payload.action === 'cancel'
        ? 'Appointment cancelled.'
        : payload.action === 'mark_paid'
          ? 'Payment confirmed and appointment confirmed.'
          : 'Appointment rescheduled.';
      setSuccessMsg(
        `${actionMessage} ${
          delivered
            ? 'At least one customer notification was delivered.'
            : 'Customer email notification was not delivered; check email settings and the notification log.'
        }`,
      );
      await loadDashboard(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update this appointment.');
    } finally {
      setBookingActionId(null);
    }
  };

  const handleCoursePaymentReview = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    setCoursePaymentRequestId(id);
    setError('');
    setSuccessMsg('');
    try {
      await api.reviewAdminCoursePaymentRequest(adminKey, id, status);
      setSuccessMsg(status === 'APPROVED' ? 'Payment confirmed and course access granted.' : 'Course payment request declined.');
      await loadDashboard(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not review this course payment request.');
    } finally {
      setCoursePaymentRequestId(null);
    }
  };

  const handleMediaMembershipReview = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    setMediaMembershipRequestId(id);
    setError('');
    setSuccessMsg('');
    try {
      const result = await api.reviewAdminMediaMembershipRequest(adminKey, id, status);
      setSuccessMsg(status === 'APPROVED'
        ? result.accessCode
          ? `Payment approved, but delivery email failed. Share this access code with the member: ${result.accessCode}`
          : `Payment approved. Access code email ${result.emailDelivered ? 'delivered' : 'not confirmed'}.`
        : 'Membership payment request declined.');
      await loadDashboard(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not review this membership payment.');
    } finally {
      setMediaMembershipRequestId(null);
    }
  };

  const handleCalculatorUnlockReview = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    setCalculatorUnlockRequestId(id);
    setError('');
    setSuccessMsg('');
    try {
      await api.reviewAdminCalculatorUnlockRequest(adminKey, id, status);
      setSuccessMsg(status === 'APPROVED'
        ? 'Payment confirmed. The calculator download will unlock for the user.'
        : 'Calculator payment request declined.');
      await loadDashboard(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not review this calculator payment request.');
    } finally {
      setCalculatorUnlockRequestId(null);
    }
  };

  const handleCreateNumerologist = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNumerologistSaving(true);
    setError('');
    setSuccessMsg('');
    try {
      await api.createAdminNumerologist(adminKey, numerologistForm);
      setNumerologistForm({ name: '', title: '', bio: '', photoUrl: '', email: '', phone: '', specialties: '', displayOrder: 0 });
      setNumerologists((await api.getAdminNumerologists(adminKey)).numerologists);
      setSuccessMsg('Numerologist profile added.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add numerologist profile.');
    } finally {
      setNumerologistSaving(false);
    }
  };

  const handleNumerologistActiveChange = async (id: number, active: boolean) => {
    setError('');
    try {
      await api.setAdminNumerologistActive(adminKey, id, active);
      setNumerologists((current) => current.map((profile) => profile.id === id ? { ...profile, active: active ? 1 : 0 } : profile));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update numerologist profile.');
    }
  };

  const handleCreateZoomSession = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!zoomStartsAt) {
      setError('Choose a Zoom session date and time.');
      return;
    }
    setZoomSaving(true);
    setError('');
    setSuccessMsg('');
    try {
      await api.createAdminZoomSession(adminKey, {
        title: zoomTitle,
        description: zoomDescription,
        startsAt: new Date(zoomStartsAt).toISOString(),
        durationMinutes: Number(zoomDuration),
        capacity: Number(zoomCapacity),
        meetingUrl: zoomMeetingUrl,
      });
      setZoomTitle('Personal Numerology Consultation');
      setZoomDescription('');
      setZoomStartsAt('');
      setZoomMeetingUrl('');
      setSuccessMsg('Zoom booking session published.');
      await loadAdminZoomSessions(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the Zoom session.');
    } finally {
      setZoomSaving(false);
    }
  };

  const handleGalleryUpload = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!galleryImage || !galleryTitle.trim()) {
      setError('Please select an image and enter a title.');
      return;
    }

    setGalleryLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      await api.uploadAdminGalleryImage(adminKey, {
        image: galleryImage,
        title: galleryTitle,
        category: galleryCategory,
        caption: galleryCaption,
      });

      setGalleryTitle('');
      setGalleryCaption('');
      setGalleryImage(null);

      await loadGallery(adminKey);
      setSuccessMsg('Gallery image uploaded successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setGalleryLoading(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      await api.saveAdminSettings(adminKey, {
        ADMIN_ALERT_EMAIL: adminEmail,
        SMTP_HOST: smtpHost,
        SMTP_PORT: smtpPort,
        SMTP_USER: smtpUser,
        SMTP_PASS: smtpPass,
        SMTP_FROM: smtpFrom,
        WHATSAPP_NUMBER: whatsappNumber,
        MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE: compatibilityOfferExpiryDate,
      });
      setSuccessMsg('Admin settings updated successfully.');
      await loadDashboard(adminKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings.');
    }
  };

  const handleSendTestEmail = async () => {
    if (!testEmailTo) {
      setError('Please enter a recipient email address for the test.');
      return;
    }
    setTestEmailLoading(true);
    setTestEmailResult(null);
    try {
      const res = await api.testAdminEmail(adminKey, testEmailTo);
      setTestEmailResult(res);
    } catch (err) {
      setTestEmailResult({
        sent: false,
        mode: 'ERROR',
        error: err instanceof Error ? err.message : 'Failed',
      });
    } finally {
      setTestEmailLoading(false);
    }
  };

  const newEnquiries = useMemo(
    () => (data?.enquiries || []).filter((e) => String(e.status || '').toUpperCase() === 'NEW'),
    [data]
  );

  const userQuestions = useMemo(
    () => (data?.chatSessions || []).filter((session) => Boolean(session.question)),
    [data]
  );

  const filteredLeads = useMemo(() => {
    const list = data?.enquiries || [];
    return list.filter((lead) => {
      const statusStr = String(lead.status || 'NEW').toUpperCase();
      const matchesStatus = leadFilter === 'ALL' || statusStr === leadFilter;
      const q = leadSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        String(lead.full_name || '').toLowerCase().includes(q) ||
        String(lead.email || '').toLowerCase().includes(q) ||
        String(lead.phone || '').toLowerCase().includes(q) ||
        String(lead.service_category || '').toLowerCase().includes(q) ||
        String(lead.query_message || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [data, leadFilter, leadSearch]);

  const conversionRate = useMemo(() => {
    const visitors = Number(data?.stats?.uniqueVisitors || 0);
    const leads = Number(data?.stats?.totalEnquiries || 0) + Number(data?.stats?.totalBookings || 0);
    if (visitors <= 0) return '0.0%';
    return `${((leads / visitors) * 100).toFixed(1)}%`;
  }, [data]);
  const analytics = data?.analytics || { mode: 'local' as const, dailyTraffic: [], topPages: [] };

  const filteredReports = useMemo(() => {
    const list = data?.reports || [];
    return list.filter((report) => {
      const typeStr = String(report.report_type || '').toUpperCase();
      const matchesType = reportFilter === 'ALL' || typeStr.includes(reportFilter);
      const query = userSearch.trim().toLowerCase();
      const matchesQuery =
        !query ||
        String(report.full_name || '').toLowerCase().includes(query) ||
        String(report.email || '').toLowerCase().includes(query) ||
        String(report.report_type || '').toLowerCase().includes(query);
      return matchesType && matchesQuery;
    });
  }, [data, reportFilter, userSearch]);

  const filteredStudents = useMemo(() => {
    const query = studentSearch.trim().toLowerCase();
    if (!query) return students;
    return students.filter((student) =>
      [student.fullName, student.email, student.phone || '', ...student.enrollments.map((course) => course.courseName)]
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [students, studentSearch]);

  const lessonNames: Record<string, string> = {
    'numerology-foundations': 'Numerology foundations',
    'birth-number-life-path': 'Birth number & life path',
    'personal-year-cycles': 'Personal year cycles',
    'reading-practice': 'Reading practice',
    'compound-numbers': 'Compound numbers',
    'name-analysis-methods': 'Name analysis methods',
    'timing-cycles': 'Timing & cycles',
    'client-case-studies': 'Client case studies',
    'chaldean-chart': 'Chaldean number chart',
    'name-vibration': 'Name vibration calculation',
    'compound-number-meanings': 'Compound number meanings',
    'name-correction': 'Name correction workshop',
    'planetary-numbers': 'Planetary number relationships',
    'birth-date-reading': 'Birth date interpretation',
    'number-remedies': 'Number remedies',
    'integrated-readings': 'Integrated readings',
    'build-lo-shu-grid': 'Build the Lo Shu grid',
    'missing-repeated-numbers': 'Missing and repeated numbers',
    'grid-arrows-patterns': 'Arrows and patterns',
    'grid-reading-practice': 'Practical chart reading',
  };

  const selectedModule = tracks[contentCourse]?.modules.find((module) => module.id === contentModuleKey) || tracks[contentCourse]?.modules[0];
  useEffect(() => {
    if (!selectedModule) return;
    const content = { ...selectedModule, ...courseContentOverrides[`${contentCourse}:${selectedModule.id}`] };
    setContentTitle(content.title);
    setContentLesson(content.lesson);
    setContentActivity(content.activity);
    setContentSearch(content.search);
  }, [contentCourse, contentModuleKey, courseContentOverrides]);

  const saveCourseContent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedModule) return;
    setContentSaving(true);
    setError('');
    setSuccessMsg('');
    try {
      const result = await api.saveAdminStudentContent(adminKey, contentCourse, selectedModule.id, {
        title: contentTitle,
        lesson: contentLesson,
        activity: contentActivity,
        search: contentSearch,
      });
      setCourseContentOverrides((current) => ({ ...current, [`${contentCourse}:${selectedModule.id}`]: result.content }));
      setSuccessMsg('Course lesson content saved. Students will see the update when they refresh their portal.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save lesson content.');
    } finally {
      setContentSaving(false);
    }
  };

  const publishAnnouncement = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAnnouncementSaving(true);
    setError('');
    setSuccessMsg('');
    try {
      const result = await api.createAdminAnnouncement(adminKey, announcementTitle, announcementBody);
      setAnnouncements((current) => [result.announcement, ...current]);
      setAnnouncementTitle('');
      setAnnouncementBody('');
      setSuccessMsg('Announcement published to the student portal.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish announcement.');
    } finally {
      setAnnouncementSaving(false);
    }
  };

  const reviewCertificate = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    setCertificateReviewing(id);
    setError('');
    setSuccessMsg('');
    try {
      const result = await api.reviewAdminCertificate(adminKey, id, status);
      setCertificateRequests((current) => current.map((item) => item.id === id
        ? { ...item, status: result.status, certificateCode: result.certificateCode, reviewedAt: new Date().toISOString() }
        : item));
      setSuccessMsg(status === 'APPROVED' ? 'Certificate approved and issued.' : 'Certificate request declined.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not review certificate request.');
    } finally {
      setCertificateReviewing(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
            Visitor &amp; Lead Generation Console
          </span>
          <h1 className="font-display mt-2 text-4xl font-bold text-white">
            Admin Dashboard, Visitors &amp; Leads
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            See how many people visited your site, track leads &amp; bookings, review shared
            reports, and manage live gateways.
          </p>
        </div>

        {unlocked && (
          <button
            type="button"
            onClick={() => loadDashboard()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#C59B27] px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-[#E6C76B]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Data
          </button>
        )}
      </div>

      {!unlocked ? (
        <div className="mt-10 max-w-md rounded-3xl border border-slate-200 bg-white p-7 text-slate-900 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
            <Lock className="h-4 w-4 text-[#8F6B12]" />
            <span>Enter Admin Access Key</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Enter the admin passkey configured for this server.
          </p>
          <input
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            className="mt-4 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
          />
          {error && <div className="mt-2 text-xs text-rose-600">{error}</div>}
          <button
            type="button"
            disabled={loading}
            onClick={() => loadDashboard()}
            className="mt-4 w-full rounded-xl bg-[#C59B27] py-2.5 text-xs font-bold text-slate-950"
          >
            {loading ? 'Loading...' : 'Unlock Admin Console'}
          </button>
        </div>
      ) : (
        data && (
          <div className="mt-10 space-y-10">
            {analytics.mode !== 'live' && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-amber-950">
                <p className="text-sm font-bold">Local preview: no public visitor traffic is being counted</p>
                <p className="mt-1 text-xs">This site is not hosted yet. Local visits, reloads, and previews are excluded. Public visitor numbers will start after the site is deployed to a public domain.</p>
              </div>
            )}
            {/* VISITOR & LEAD CONVERSION OVERVIEW */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              <div className="rounded-2xl border border-[#C59B27]/50 bg-white p-5 text-slate-900 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Public Site Visitors</span>
                  <Users className="h-4 w-4 text-[#8F6B12]" />
                </div>
                <div className="font-display mt-2 text-3xl font-bold text-slate-950">
                  {renderCell(data.stats.uniqueVisitors)}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">Unique live visitor sessions only</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Public Page Views</span>
                  <Sparkles className="h-4 w-4 text-[#8F6B12]" />
                </div>
                <div className="font-display mt-2 text-3xl font-bold text-slate-950">
                  {renderCell(data.stats.pageViews)}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">Local testing and admin visits excluded</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Generated Leads &amp; Bookings</span>
                  <UserCheck className="h-4 w-4 text-[#8F6B12]" />
                </div>
                <div className="font-display mt-2 text-3xl font-bold text-slate-950">
                  {Number(data.stats.totalEnquiries || 0) + Number(data.stats.totalBookings || 0)}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {renderCell(data.stats.totalEnquiries)} enquiries +{' '}
                  {renderCell(data.stats.totalBookings)} bookings
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Visitor-to-Lead Rate</span>
                  <Compass className="h-4 w-4 text-[#8F6B12]" />
                </div>
                <div className="font-display mt-2 text-3xl font-bold text-[#8F6B12]">
                  {conversionRate}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Likes: {renderCell(data.stats.contentLikes)} • Shares:{' '}
                  {renderCell(data.stats.contentShares)}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Registered Students</span>
                  <Users className="h-4 w-4 text-[#8F6B12]" />
                </div>
                <div className="font-display mt-2 text-3xl font-bold text-slate-950">{renderCell(data.stats.totalStudents)}</div>
                <p className="mt-1 text-[11px] text-slate-500">Student portal accounts</p>
              </div>
            </div>

            <section className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]"><Users className="h-4 w-4" /> Team Management</div>
                <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">Numerologist profiles</h2>
                <p className="mt-1 text-xs text-slate-500">Add team members for the public numerologist directory. Deactivate profiles when they are no longer available.</p>
              </div>
              <form onSubmit={handleCreateNumerologist} className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <label className="text-xs font-semibold text-slate-700">Full name
                  <input required minLength={2} maxLength={120} value={numerologistForm.name} onChange={(event) => setNumerologistForm({ ...numerologistForm, name: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                </label>
                <label className="text-xs font-semibold text-slate-700">Title / role
                  <input maxLength={120} value={numerologistForm.title} onChange={(event) => setNumerologistForm({ ...numerologistForm, title: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="Numerologist" />
                </label>
                <label className="text-xs font-semibold text-slate-700">Photo URL
                  <input maxLength={500} type="url" value={numerologistForm.photoUrl} onChange={(event) => setNumerologistForm({ ...numerologistForm, photoUrl: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="https://…" />
                </label>
                <label className="text-xs font-semibold text-slate-700">Email
                  <input maxLength={254} type="email" value={numerologistForm.email} onChange={(event) => setNumerologistForm({ ...numerologistForm, email: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                </label>
                <label className="text-xs font-semibold text-slate-700">Phone
                  <input maxLength={40} value={numerologistForm.phone} onChange={(event) => setNumerologistForm({ ...numerologistForm, phone: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                </label>
                <label className="text-xs font-semibold text-slate-700">Display order
                  <input min={0} max={9999} type="number" value={numerologistForm.displayOrder} onChange={(event) => setNumerologistForm({ ...numerologistForm, displayOrder: Number(event.target.value) })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                </label>
                <label className="text-xs font-semibold text-slate-700 sm:col-span-2 lg:col-span-3">Specialties
                  <input maxLength={500} value={numerologistForm.specialties} onChange={(event) => setNumerologistForm({ ...numerologistForm, specialties: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="Name numerology, career guidance…" />
                </label>
                <label className="text-xs font-semibold text-slate-700 sm:col-span-2 lg:col-span-3">Short bio
                  <textarea maxLength={2000} rows={3} value={numerologistForm.bio} onChange={(event) => setNumerologistForm({ ...numerologistForm, bio: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                </label>
                <button type="submit" disabled={numerologistSaving} className="rounded-xl bg-[#C59B27] px-5 py-3 text-sm font-bold text-slate-950 disabled:opacity-60 sm:col-span-2 lg:col-span-3">{numerologistSaving ? 'Saving…' : 'Add numerologist profile'}</button>
              </form>
              <div className="mt-5 space-y-3">
                {numerologists.length === 0 ? <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No admin-managed profiles yet. The existing profile remains available; add future team members here.</p> : numerologists.map((profile) => (
                  <article key={profile.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div><h3 className="font-semibold text-slate-950">{profile.name}</h3><p className="mt-1 text-xs text-slate-600">{profile.title || 'Numerologist'}{profile.specialties ? ` · ${profile.specialties}` : ''}</p></div>
                    <button type="button" onClick={() => void handleNumerologistActiveChange(profile.id, !profile.active)} className={`rounded-lg px-3 py-2 text-xs font-bold ${profile.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>{profile.active ? 'Active · Deactivate' : 'Inactive · Activate'}</button>
                  </article>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                  <Sparkles className="h-4 w-4" /> Website Analytics
                </div>
                <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">Traffic overview</h2>
                <p className="mt-1 text-xs text-slate-500">{analytics.mode === 'live' ? 'Daily public page views and unique visitors for the last 7 days, plus the most viewed routes.' : 'Public traffic only. Local development and preview visits are not included.'}</p>
              </div>
              <div className="mt-5 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Daily visits</h3>
                  {analytics.dailyTraffic.length === 0 ? (
                    <p className="mt-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">{analytics.mode === 'live' ? 'No public page views have been recorded yet.' : 'Public visitor analytics will begin after the site is hosted. Your local testing activity is excluded.'}</p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {analytics.dailyTraffic.map((day) => {
                        const maxViews = Math.max(1, ...analytics.dailyTraffic.map((item) => item.pageViews));
                        return (
                          <div key={day.day} className="grid grid-cols-[72px_1fr_100px] items-center gap-3 text-xs">
                            <span className="text-slate-500">{new Date(`${day.day}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                            <div className="h-3 overflow-hidden rounded-full bg-slate-100" title={`${day.pageViews} page views`}>
                              <div className="h-full rounded-full bg-[#C59B27]" style={{ width: `${Math.max(day.pageViews ? 4 : 0, (day.pageViews / maxViews) * 100)}%` }} />
                            </div>
                            <span className="text-right text-slate-600">{day.pageViews} views · {day.visitors} people</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Most viewed pages</h3>
                  {analytics.topPages.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-500">{analytics.mode === 'live' ? 'Popular pages will appear after public visitors browse the site.' : 'Public page rankings will appear after hosting.'}</p>
                  ) : (
                    <ol className="mt-3 space-y-2">
                      {analytics.topPages.map((page) => (
                        <li key={page.path} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                          <span className="truncate font-medium text-slate-700">{page.path || '/'}</span>
                          <span className="shrink-0 font-bold text-[#8F6B12]">{page.views} views</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                    <Users className="h-4 w-4" /> Student Learning
                  </div>
                  <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">Student accounts &amp; course progress</h2>
                  <p className="mt-1 text-xs text-slate-500">{students.length} registered student{students.length === 1 ? '' : 's'} • progress is shown for each enrolled course</p>
                </div>
                <input
                  type="search"
                  value={studentSearch}
                  onChange={(event) => setStudentSearch(event.target.value)}
                  placeholder="Search students or courses..."
                  aria-label="Search students or courses"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:w-72"
                />
              </div>
              {filteredStudents.length === 0 ? (
                <p className="mt-5 text-sm text-slate-500">{students.length ? 'No students match your search.' : 'No student accounts registered yet.'}</p>
              ) : (
                <div className="mt-5 space-y-4">
                  {filteredStudents.map((student) => (
                    <article key={student.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-slate-950">{student.fullName}</h3>
                          <p className="mt-1 text-xs text-slate-600">{student.email} · {student.phone || 'No phone provided'}</p>
                          <p className="mt-1 text-[11px] text-slate-500">Registered {student.createdAt ? new Date(student.createdAt).toLocaleDateString() : '—'}</p>
                        </div>
                        <span className="rounded-full bg-slate-200 px-3 py-1 text-[11px] font-semibold text-slate-700">{student.enrollments.length} course{student.enrollments.length === 1 ? '' : 's'}</span>
                      </div>
                      {student.enrollments.length === 0 ? (
                        <p className="mt-4 rounded-xl bg-white p-3 text-xs text-slate-500">No course enrollment recorded. Course of interest: {student.courseInterest || '—'}</p>
                      ) : (
                        <div className="mt-4 grid gap-3 lg:grid-cols-2">
                          {student.enrollments.map((course) => (
                            <div key={course.courseName} className="rounded-xl border border-slate-200 bg-white p-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className="text-sm font-bold text-slate-900">{course.courseName}</h4>
                                <span className="text-xs font-bold text-[#8F6B12]">{course.completedModules.length}/{course.totalModules} lessons · {course.progressPercent}%</span>
                              </div>
                              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={course.progressPercent} aria-valuemin={0} aria-valuemax={100} aria-label={`${course.courseName} progress`}>
                                <div className="h-full rounded-full bg-[#C59B27]" style={{ width: `${course.progressPercent}%` }} />
                              </div>
                              <p className="mt-2 text-[11px] text-slate-500">Enrolled {course.enrolledAt ? new Date(course.enrolledAt).toLocaleDateString() : '—'} · {course.amountInr > 0 ? `₹${course.amountInr.toLocaleString('en-IN')} recorded` : 'Legacy/demo enrollment'}</p>
                              <p className="mt-2 text-xs leading-5 text-slate-600">
                                {course.completedModules.length
                                  ? `Completed: ${course.completedModules.map((module) => lessonNames[module.key] || module.key).join(', ')}`
                                  : 'No lessons completed yet.'}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                  <Bell className="h-4 w-4" /> Student Announcements
                </div>
                <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">Post an update for students</h2>
                <p className="mt-1 text-xs text-slate-500">Share class dates, new study materials, Zoom reminders, or course news.</p>
              </div>
              <form className="mt-5 grid gap-4 lg:grid-cols-[.8fr_1.2fr_auto] lg:items-end" onSubmit={publishAnnouncement}>
                <label className="block text-xs font-semibold text-slate-700">Announcement title
                  <input required minLength={3} maxLength={120} value={announcementTitle} onChange={(event) => setAnnouncementTitle(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="e.g. Saturday class reminder" />
                </label>
                <label className="block text-xs font-semibold text-slate-700">Message
                  <textarea required minLength={3} maxLength={3000} rows={2} value={announcementBody} onChange={(event) => setAnnouncementBody(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="Write the update students should see..." />
                </label>
                <button type="submit" disabled={announcementSaving} className="rounded-xl bg-[#C59B27] px-5 py-3 text-sm font-bold text-slate-950 hover:bg-[#E6C76B] disabled:opacity-60">{announcementSaving ? 'Publishing…' : 'Publish update'}</button>
              </form>
              {announcements.length > 0 && <div className="mt-5 space-y-2">{announcements.slice(0, 5).map((announcement) => <article key={announcement.id} className="rounded-xl bg-slate-50 p-3"><div className="flex flex-wrap justify-between gap-2"><h3 className="text-sm font-bold text-slate-900">{announcement.title}</h3><time className="text-[11px] text-slate-500">{new Date(announcement.createdAt).toLocaleString()}</time></div><p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-600">{announcement.body}</p></article>)}</div>}
            </section>

            <section className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                  <Award className="h-4 w-4" /> Certificate Review
                </div>
                <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">Student certificate requests</h2>
                <p className="mt-1 text-xs text-slate-500">Approve completed course work to issue a certificate number, or decline a request for follow-up.</p>
              </div>
              {certificateRequests.length === 0 ? <p className="mt-5 text-sm text-slate-500">No certificate requests yet.</p> : <div className="mt-5 space-y-3">{certificateRequests.map((request) => <article key={request.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4"><div><h3 className="text-sm font-bold text-slate-950">{request.studentName} · {request.courseName}</h3><p className="mt-1 text-xs text-slate-600">{request.email} · Requested {new Date(request.requestedAt).toLocaleDateString()}</p>{request.certificateCode && <p className="mt-1 text-xs font-semibold text-emerald-700">Certificate ID: {request.certificateCode}</p>}</div><div className="flex items-center gap-2"><span className={`rounded-full px-3 py-1 text-[11px] font-bold ${request.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : request.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>{request.status}</span>{request.status === 'PENDING' && <><button type="button" disabled={certificateReviewing !== null} onClick={() => void reviewCertificate(request.id, 'APPROVED')} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{certificateReviewing === request.id ? 'Saving…' : 'Approve & issue'}</button><button type="button" disabled={certificateReviewing !== null} onClick={() => void reviewCertificate(request.id, 'REJECTED')} className="rounded-lg border border-rose-300 px-3 py-2 text-xs font-bold text-rose-700 disabled:opacity-50">Decline</button></>}</div></article>)}</div>}
            </section>

            <section className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                  <BookOpen className="h-4 w-4" /> Learning Content Manager
                </div>
                <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">Edit student course lessons</h2>
                <p className="mt-1 text-xs text-slate-500">Choose a course and module to update its lesson, practice activity, title, or YouTube search topic.</p>
              </div>
              <form className="mt-5 space-y-4" onSubmit={saveCourseContent}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-slate-700">Course
                    <select value={contentCourse} onChange={(event) => { const next = event.target.value; setContentCourse(next); setContentModuleKey(tracks[next].modules[0].id); }} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm">
                      {Object.keys(tracks).map((name) => <option key={name} value={name}>{name}</option>)}
                    </select>
                  </label>
                  <label className="block text-xs font-semibold text-slate-700">Module
                    <select value={selectedModule?.id || ''} onChange={(event) => setContentModuleKey(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm">
                      {tracks[contentCourse].modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}
                    </select>
                  </label>
                </div>
                <label className="block text-xs font-semibold text-slate-700">Lesson title
                  <input required maxLength={240} value={contentTitle} onChange={(event) => setContentTitle(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                </label>
                <label className="block text-xs font-semibold text-slate-700">Study material / lesson notes
                  <textarea required rows={4} maxLength={3000} value={contentLesson} onChange={(event) => setContentLesson(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                </label>
                <label className="block text-xs font-semibold text-slate-700">Practice activity
                  <textarea required rows={2} maxLength={3000} value={contentActivity} onChange={(event) => setContentActivity(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                </label>
                <label className="block text-xs font-semibold text-slate-700">YouTube search topic
                  <input required maxLength={240} value={contentSearch} onChange={(event) => setContentSearch(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                </label>
                <button type="submit" disabled={contentSaving} className="rounded-xl bg-[#C59B27] px-5 py-3 text-sm font-bold text-slate-950 hover:bg-[#E6C76B] disabled:opacity-60">
                  {contentSaving ? 'Saving lesson…' : 'Save lesson for students'}
                </button>
              </form>
            </section>

            {/* LIVE ALERT BANNER FOR USER PROBLEMS / NEW ENQUIRIES */}
            {(newEnquiries.length > 0 || userQuestions.length > 0) && (
              <div className="rounded-3xl border border-amber-400/50 bg-amber-50 p-5 text-slate-900 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-white">
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold uppercase tracking-wider text-amber-950">
                        User Problem &amp; Query Alerts
                      </h2>
                      <p className="text-xs text-amber-800">
                        {newEnquiries.length} new enquiry/problem alert(s) and{' '}
                        {userQuestions.length} user chat question(s) recorded.
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-amber-200 px-3 py-1 text-xs font-bold text-amber-950">
                    Action Needed: {newEnquiries.length} New
                  </span>
                </div>

                {newEnquiries.length > 0 && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {newEnquiries.slice(0, 6).map((item) => (
                      <div
                        key={renderCell(item.id)}
                        className="rounded-xl border border-amber-200 bg-white p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-950">
                            {renderCell(item.full_name)} • {renderCell(item.service_category)}
                          </span>
                          <select
                            value={renderCell(item.status || 'NEW')}
                            onChange={(e) => handleStatusChange(Number(item.id), e.target.value)}
                            className="rounded-lg border border-slate-300 px-2 py-1 text-[11px]"
                          >
                            <option value="NEW">NEW</option>
                            <option value="CONTACTED">CONTACTED</option>
                            <option value="RESOLVED">RESOLVED</option>
                          </select>
                        </div>
                        <p className="mt-1 line-clamp-2 text-slate-600">
                          {renderCell(item.query_message)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* LEAD GENERATION PIPELINE TABLE */}
            <div className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                    <UserCheck className="h-4 w-4" />
                    <span>Lead Generation Pipeline</span>
                  </div>
                  <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">
                    Incoming Enquiries &amp; Consultation Leads
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Search name, phone, email, topic..."
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  {(['ALL', 'NEW', 'CONTACTED', 'RESOLVED'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setLeadFilter(st)}
                      className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                        leadFilter === st
                          ? 'bg-[#0F172A] text-[#E6C76B]'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredLeads.length === 0 ? (
                <p className="mt-5 text-xs text-slate-500">
                  No leads match your current search or filter.
                </p>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                        <th className="py-3 pr-4">Lead</th>
                        <th className="py-3 pr-4">Contact</th>
                        <th className="py-3 pr-4">Service / Topic</th>
                        <th className="py-3 pr-4">Query</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredLeads.map((lead) => (
                        <tr key={renderCell(lead.id)} className="align-top">
                          <td className="py-3 pr-4 font-bold text-slate-950">
                            {renderCell(lead.full_name)}
                            <div className="text-[11px] font-normal text-slate-500">
                              {renderCell(lead.client_type || 'B2C')}
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-slate-700">
                            <div className="inline-flex items-center gap-1">
                              <Phone className="h-3 w-3 text-[#8F6B12]" />
                              {renderCell(lead.phone)}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              {renderCell(lead.email)}
                            </div>
                          </td>
                          <td className="py-3 pr-4 font-semibold text-[#8F6B12]">
                            {renderCell(lead.service_category)}
                          </td>
                          <td className="max-w-xs py-3 pr-4 text-slate-600">
                            {renderCell(lead.query_message)}
                          </td>
                          <td className="py-3 pr-4">
                            <select
                              value={renderCell(lead.status || 'NEW')}
                              onChange={(e) => handleStatusChange(Number(lead.id), e.target.value)}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800"
                            >
                              <option value="NEW">NEW</option>
                              <option value="CONTACTED">CONTACTED</option>
                              <option value="RESOLVED">RESOLVED</option>
                            </select>
                          </td>
                          <td className="whitespace-nowrap py-3 text-[11px] text-slate-500">
                            {renderCell(lead.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                  <BookOpen className="h-4 w-4" /> Manual course payments
                </div>
                <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">Course access requests</h2>
                <p className="mt-1 text-xs text-slate-500">Verify the QR payment in your UPI account before confirming. Approval grants course access and emails the student.</p>
              </div>
              {!data.coursePaymentRequests.length ? (
                <p className="mt-5 text-sm text-slate-500">No course payment requests yet.</p>
              ) : (
                <div className="mt-5 space-y-3">
                  {data.coursePaymentRequests.map((request) => (
                    <article key={request.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-950">{request.studentName} · {request.courseName}</h3>
                        <p className="mt-1 text-xs text-slate-600">{request.studentEmail} · ₹{request.amountInr.toLocaleString('en-IN')} · {new Date(request.requestedAt).toLocaleString()}</p>
                        <p className="mt-1 text-xs text-slate-500">Request #{request.id} · confirm only after payment is received.</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${request.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : request.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>{request.status}</span>
                        {request.status === 'PENDING' && <>
                          <button type="button" disabled={coursePaymentRequestId !== null} onClick={() => void handleCoursePaymentReview(request.id, 'APPROVED')} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
                            {coursePaymentRequestId === request.id ? 'Saving…' : 'Confirm payment & grant access'}
                          </button>
                          <button type="button" disabled={coursePaymentRequestId !== null} onClick={() => void handleCoursePaymentReview(request.id, 'REJECTED')} className="rounded-lg border border-rose-300 px-3 py-2 text-xs font-bold text-rose-700 disabled:opacity-50">Reject</button>
                        </>}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                  <ShieldCheck className="h-4 w-4" /> Calculator download payments
                </div>
                <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">Calculator unlock requests</h2>
                <p className="mt-1 text-xs text-slate-500">Check the UPI reference in the AUM Capital account. Approve only after the ₹20 payment is confirmed; approval unlocks the user’s download.</p>
              </div>
              {!data.calculatorUnlockRequests.length ? (
                <p className="mt-5 text-sm text-slate-500">No calculator payment requests yet.</p>
              ) : (
                <div className="mt-5 space-y-3">
                  {data.calculatorUnlockRequests.map((request) => (
                    <article key={request.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-950">{request.gateId}</h3>
                        <p className="mt-1 text-xs text-slate-600">UPI reference: {request.paymentReference} · ₹{request.amountInr.toLocaleString('en-IN')} · {new Date(request.requestedAt).toLocaleString()}</p>
                        <p className="mt-1 text-xs text-slate-500">Request #{request.id}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${request.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : request.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>{request.status}</span>
                        {request.status === 'PENDING' && <>
                          <button type="button" disabled={calculatorUnlockRequestId !== null} onClick={() => void handleCalculatorUnlockReview(request.id, 'APPROVED')} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
                            {calculatorUnlockRequestId === request.id ? 'Saving…' : 'Confirm payment & unlock'}
                          </button>
                          <button type="button" disabled={calculatorUnlockRequestId !== null} onClick={() => void handleCalculatorUnlockReview(request.id, 'REJECTED')} className="rounded-lg border border-rose-300 px-3 py-2 text-xs font-bold text-rose-700 disabled:opacity-50">Reject</button>
                        </>}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                  <ShieldCheck className="h-4 w-4" /> YouTube membership payments
                </div>
                <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">Membership access requests</h2>
                <p className="mt-1 text-xs text-slate-500">Match each UPI transaction reference in the AUM Capital account before approving. Approval emails an access code.</p>
              </div>
              {!data.mediaMembershipRequests.length ? (
                <p className="mt-5 text-sm text-slate-500">No YouTube membership payment requests yet.</p>
              ) : (
                <div className="mt-5 space-y-3">
                  {data.mediaMembershipRequests.map((request) => (
                    <article key={request.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-950">{request.email}</h3>
                        <p className="mt-1 text-xs text-slate-600">UPI reference: {request.paymentReference} · ₹20 · {new Date(request.requestedAt).toLocaleString()}</p>
                        <p className="mt-1 text-xs text-slate-500">Request #{request.id}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${request.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : request.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>{request.status}</span>
                        {request.status === 'PENDING' && <>
                          <button type="button" disabled={mediaMembershipRequestId !== null} onClick={() => void handleMediaMembershipReview(request.id, 'APPROVED')} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{mediaMembershipRequestId === request.id ? 'Saving…' : 'Confirm payment'}</button>
                          <button type="button" disabled={mediaMembershipRequestId !== null} onClick={() => void handleMediaMembershipReview(request.id, 'REJECTED')} className="rounded-lg border border-rose-300 px-3 py-2 text-xs font-bold text-rose-700 disabled:opacity-50">Reject</button>
                        </>}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                  <CalendarCheck className="h-4 w-4" /> Appointment management
                </div>
                <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">Consultation bookings</h2>
                <p className="mt-1 text-xs text-slate-500">Confirm manual QR payments only after verifying receipt. Reschedule confirmed appointments or cancel a booking.</p>
              </div>
              {data.bookings.length === 0 ? (
                <p className="mt-5 text-sm text-slate-500">No consultation bookings yet.</p>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                        <th className="py-3 pr-4">Customer</th>
                        <th className="py-3 pr-4">Consultation</th>
                        <th className="py-3 pr-4">Appointment</th>
                        <th className="py-3 pr-4">Payment / status</th>
                        <th className="py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.bookings.map((booking) => {
                        const id = Number(booking.id);
                        const currentKey = `${renderCell(booking.slot_date)}|${renderCell(booking.slot_time)}`;
                        const selectedKey = bookingSlotSelections[id] || currentKey;
                        const activeStatus = String(booking.appointment_status || 'PENDING_PAYMENT');
                        const isBusy = bookingActionId === id;
                        return (
                          <tr key={id} className="align-top">
                            <td className="py-3 pr-4 font-semibold text-slate-900">
                              {renderCell(booking.full_name)}
                              <div className="font-normal text-slate-500">{renderCell(booking.email)}</div>
                              <div className="font-normal text-slate-500">{renderCell(booking.phone)}</div>
                              <div className="mt-1 text-[10px] text-slate-400">{renderCell(booking.reference_code)}</div>
                            </td>
                            <td className="py-3 pr-4 text-slate-700">{renderCell(booking.service_title)}</td>
                            <td className="min-w-64 py-3 pr-4">
                              <p className="mb-2 text-slate-700">{renderCell(booking.slot_date)} · {renderCell(booking.slot_time)}</p>
                              {activeStatus === 'CONFIRMED' && (
                                <div className="flex gap-2">
                                  <select
                                    aria-label={`New appointment time for ${renderCell(booking.full_name)}`}
                                    value={selectedKey}
                                    onChange={(event) => setBookingSlotSelections((current) => ({ ...current, [id]: event.target.value }))}
                                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px]"
                                  >
                                    <option value={currentKey}>{renderCell(booking.slot_date)} · {renderCell(booking.slot_time)} (current)</option>
                                    {adminBookingSlots.filter((slot) => slot.available).map((slot) => (
                                      <option key={slot.id} value={`${slot.date}|${slot.time}`}>{slot.dateLabel} · {slot.time}</option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    disabled={isBusy || selectedKey === currentKey}
                                    onClick={() => {
                                      const [newDate, newTime] = selectedKey.split('|');
                                      void handleAdminBookingAction(id, { action: 'reschedule', slotDate: newDate, slotTime: newTime });
                                    }}
                                    className="rounded-lg bg-[#0F172A] px-3 py-1.5 font-bold text-white disabled:opacity-40"
                                  >
                                    Reschedule
                                  </button>
                                </div>
                              )}
                            </td>
                            <td className="py-3 pr-4">
                              <span className="font-semibold text-slate-800">{renderCell(booking.payment_status)}</span>
                              <div className={`mt-1 font-bold ${activeStatus === 'CANCELLED' ? 'text-rose-600' : activeStatus === 'CONFIRMED' ? 'text-emerald-700' : 'text-amber-700'}`}>{activeStatus.replace('_', ' ')}</div>
                            </td>
                            <td className="py-3">
                              {activeStatus === 'PENDING_PAYMENT' && booking.payment_gateway === 'manual' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    if (window.confirm('Confirm that this QR payment has been received? The appointment will be confirmed.')) {
                                      void handleAdminBookingAction(id, { action: 'mark_paid' });
                                    }
                                  }}
                                  className="mb-2 rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white disabled:opacity-50"
                                >
                                  {isBusy ? 'Saving…' : 'Confirm payment'}
                                </button>
                              )}
                              {activeStatus !== 'CANCELLED' ? (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    if (window.confirm('Cancel this appointment? Any captured payment must be refunded separately.')) {
                                      void handleAdminBookingAction(id, { action: 'cancel' });
                                    }
                                  }}
                                  className="rounded-lg border border-rose-200 px-3 py-1.5 font-bold text-rose-700 disabled:opacity-50"
                                >
                                  {isBusy ? 'Saving…' : 'Cancel'}
                                </button>
                              ) : <span className="text-slate-400">Cancelled</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* KPIs - Row 1: Operations & Alerts */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { label: 'Total Enquiries', val: data.stats.totalEnquiries, Icon: Mail },
                { label: 'Total Bookings', val: data.stats.totalBookings, Icon: CalendarCheck },
                { label: 'Paid Orders', val: data.stats.paidBookings, Icon: ShieldCheck },
                { label: 'Email/SMS Alerts', val: data.stats.notificationsSent, Icon: Bell },
                { label: 'BOOT Chat Leads', val: data.stats.chatInteractions, Icon: Bot },
              ].map(({ label, val, Icon }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xs"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>{label}</span>
                    <Icon className="h-4 w-4 text-[#8F6B12]" />
                  </div>
                  <div className="font-display mt-2 text-3xl font-bold text-slate-950">
                    {renderCell(val)}
                  </div>
                </div>
              ))}
            </div>

            {/* KPIs - Row 2: Viewers, Unique Visitors, Shares & Likes */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Page Views', val: data.stats.pageViews, Icon: Sparkles },
                { label: 'Unique Visitors', val: data.stats.uniqueVisitors, Icon: Compass },
                { label: 'Content Shares', val: data.stats.contentShares, Icon: Send },
                { label: 'Content Likes', val: data.stats.contentLikes, Icon: Star },
              ].map(({ label, val, Icon }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xs"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>{label}</span>
                    <Icon className="h-4 w-4 text-[#8F6B12]" />
                  </div>
                  <div className="font-display mt-2 text-3xl font-bold text-slate-950">
                    {renderCell(val)}
                  </div>
                </div>
              ))}
            </div>

            {/* ZOOM SESSION SCHEDULING */}
            <div className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                <Video className="h-5 w-5 text-[#8F6B12]" />
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-950">
                    Schedule Zoom Sessions
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Create the meeting in Zoom first, then add its join link and open booking
                    slots here.
                  </p>
                </div>
              </div>

              <form onSubmit={handleCreateZoomSession} className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-700">
                  Session title
                  <input
                    required
                    minLength={3}
                    maxLength={120}
                    value={zoomTitle}
                    onChange={(e) => setZoomTitle(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Start date and time
                  <input
                    required
                    type="datetime-local"
                    value={zoomStartsAt}
                    onChange={(e) => setZoomStartsAt(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700 sm:col-span-2">
                  HTTPS Zoom meeting link
                  <input
                    required
                    type="url"
                    placeholder="https://us02web.zoom.us/j/..."
                    value={zoomMeetingUrl}
                    onChange={(e) => setZoomMeetingUrl(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Duration (15–180 minutes)
                  <input
                    required
                    type="number"
                    min="15"
                    max="180"
                    value={zoomDuration}
                    onChange={(e) => setZoomDuration(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Booking capacity (1–100)
                  <input
                    required
                    type="number"
                    min="1"
                    max="100"
                    value={zoomCapacity}
                    onChange={(e) => setZoomCapacity(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700 sm:col-span-2">
                  Description (optional)
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={zoomDescription}
                    onChange={(e) => setZoomDescription(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5"
                  />
                </label>
                <button
                  type="submit"
                  disabled={zoomSaving}
                  className="w-fit rounded-xl bg-[#0F172A] px-5 py-2.5 text-xs font-bold text-white disabled:opacity-60"
                >
                  {zoomSaving ? 'Publishing…' : 'Publish Zoom Booking Slot'}
                </button>
              </form>

              <div className="mt-7 space-y-3">
                <h3 className="font-bold text-slate-900">Scheduled sessions and attendees</h3>
                {zoomSessions.length === 0 ? (
                  <p className="text-xs text-slate-500">No Zoom sessions scheduled yet.</p>
                ) : (
                  zoomSessions.map((session) => (
                    <div
                      key={session.id}
                      className="rounded-xl border border-slate-200 bg-[#FAF8F5] p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-sm text-slate-950">{session.title}</strong>
                        <span className="rounded-full bg-[#C59B27]/20 px-3 py-1 font-bold text-[#8F6B12]">
                          {session.booked_count}/{session.capacity} booked
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-4 text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <CalendarCheck className="h-3.5 w-3.5" />
                          {new Date(session.starts_at).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="h-3.5 w-3.5" />
                          {session.duration_minutes} min
                        </span>
                        <a
                          href={session.meeting_url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-[#8F6B12] underline"
                        >
                          Open Zoom link
                        </a>
                      </div>
                      {session.attendees?.length ? (
                        <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                          {session.attendees.map((attendee, index) => (
                            <div key={`${session.id}-${index}`} className="text-slate-700">
                              <strong>{String(attendee.full_name)}</strong> ·{' '}
                              {String(attendee.email)} · {String(attendee.phone)}
                              {Boolean(attendee.question) && (
                                <p className="mt-1 text-slate-500">
                                  Question: {String(attendee.question)}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-3 text-slate-500">No attendees yet.</p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* USER HOROSCOPE, NUMEROLOGY, KUNDALI & NAKSHATRA REPORTS */}
            <div className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                    <Hash className="h-4 w-4" />
                    <span>Shared User Reports</span>
                  </div>
                  <h2 className="font-display mt-1 text-2xl font-bold text-slate-950">
                    Horoscope, Numerology, Kundali &amp; Nakshatra Reports
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name or report type..."
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  {(['ALL', 'HOROSCOPE', 'NUMEROLOGY', 'KUNDALI', 'NAKSHATRA'] as const).map(
                    (tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setReportFilter(tab)}
                        className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                          reportFilter === tab
                            ? 'bg-[#0F172A] text-[#E6C76B]'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {tab}
                      </button>
                    )
                  )}
                </div>
              </div>

              {filteredReports.length === 0 ? (
                <p className="mt-5 text-xs text-slate-500">
                  No shared reports match the selected filter yet.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {filteredReports.map((report) => {
                    const details = parseReportJson(report.report_json);
                    return (
                      <div
                        key={renderCell(report.id)}
                        className="rounded-2xl border border-slate-200 bg-[#FAF8F5] p-4 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-sm font-bold text-slate-950">
                              {renderCell(report.full_name || 'Guest User')}
                            </span>
                            {Boolean(report.email) && (
                              <span className="ml-2 text-slate-500">
                                ({renderCell(report.email)})
                              </span>
                            )}
                          </div>
                          <span className="rounded-full bg-[#C59B27]/20 px-3 py-1 font-bold text-[#8F6B12]">
                            {renderCell(report.report_type || 'REPORT')}
                          </span>
                        </div>

                        <div className="mt-2 grid gap-2 text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
                          <div>
                            <strong>DOB:</strong> {renderCell(report.date_of_birth || 'Not provided')}
                          </div>
                          <div>
                            <strong>Gender:</strong> {renderCell(report.gender || 'Not provided')}
                          </div>
                          <div>
                            <strong>Shared:</strong> {renderCell(report.created_at)}
                          </div>
                        </div>

                        <details className="mt-3">
                          <summary className="cursor-pointer font-semibold text-[#8F6B12]">
                            View Shared Report Details
                          </summary>
                          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-3 text-[11px] text-slate-700">
                            {JSON.stringify(details, null, 2)}
                          </pre>
                        </details>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Gallery Upload Section */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900">
              <h2 className="text-xl font-bold text-slate-950">Manage Gallery</h2>

              <form onSubmit={handleGalleryUpload} className="mt-5 space-y-4">
                <input
                  type="text"
                  value={galleryTitle}
                  onChange={(e) => setGalleryTitle(e.target.value)}
                  placeholder="Enter image title"
                  className="w-full rounded-xl border border-slate-300 p-3 text-xs"
                  required
                />

                <select
                  value={galleryCategory}
                  onChange={(e) =>
                    setGalleryCategory(
                      e.target.value as 'Events' | 'Consultations' | 'Testimonials'
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 p-3 text-xs"
                >
                  <option value="Events">Events</option>
                  <option value="Consultations">Consultations</option>
                  <option value="Testimonials">Testimonials</option>
                </select>

                <textarea
                  value={galleryCaption}
                  onChange={(e) => setGalleryCaption(e.target.value)}
                  placeholder="Enter image caption"
                  className="w-full rounded-xl border border-slate-300 p-3 text-xs"
                />

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setGalleryImage(e.target.files?.[0] || null)}
                  className="w-full text-xs"
                  required
                />

                <button
                  type="submit"
                  disabled={galleryLoading}
                  className="rounded-xl bg-[#C59B27] px-6 py-3 text-xs font-bold text-slate-950"
                >
                  {galleryLoading ? 'Uploading...' : 'Upload Image'}
                </button>
              </form>

              {gallery.length > 0 && (
                <p className="mt-3 text-xs text-slate-500">
                  Total uploaded gallery items: {gallery.length}
                </p>
              )}
            </div>

            {/* Email delivery configuration */}
            <div className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-[#E6C76B]">
                    <Settings className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-950">
                      Email alerts
                    </h2>
                    <p className="text-xs text-slate-500">
                      Configure the admin inbox and SMTP credentials used for real email alerts.
                    </p>
                  </div>
                </div>
              </div>

              {successMsg && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
              )}

              <form onSubmit={handleSaveSettings} className="mt-6 space-y-6">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                    Admin Notification Recipient
                  </h3>
                  <div className="mt-3 max-w-xl">
                    <label className="block text-xs font-semibold text-slate-700">
                      Admin Alert Email
                    </label>
                    <input
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="your-email@gmail.com"
                      required
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                    SMTP Email Gateway (Gmail, Google Workspace, or custom SMTP)
                  </h3>
                  <div className="mt-3 grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        SMTP Host
                      </label>
                      <input
                        type="text"
                        value={smtpHost}
                        onChange={(e) => setSmtpHost(e.target.value)}
                        placeholder="smtp.gmail.com"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        SMTP Port
                      </label>
                      <input
                        type="text"
                        value={smtpPort}
                        onChange={(e) => setSmtpPort(e.target.value)}
                        placeholder="587"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        SMTP From
                      </label>
                      <input
                        type="text"
                        value={smtpFrom}
                        onChange={(e) => setSmtpFrom(e.target.value)}
                        placeholder="Nakshatra Numerology <no-reply@example.com>"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        SMTP User / Email
                      </label>
                      <input
                        type="text"
                        value={smtpUser}
                        onChange={(e) => setSmtpUser(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        SMTP App Password
                      </label>
                      <input
                        type="password"
                        value={smtpPass}
                        onChange={(e) => setSmtpPass(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                      <p className="mt-1 text-[11px] text-slate-500">
                        For Gmail, use an App Password with 2-Step Verification enabled, not your regular account password. Send a test email after saving.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                    Contact channels
                  </h3>
                  <div className="mt-3 grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        WhatsApp Number
                      </label>
                      <input
                        type="text"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                    Compatibility Offer
                  </h3>
                  <div className="mt-3 max-w-sm">
                    <label className="block text-xs font-semibold text-slate-700">
                      50% offer expiry date
                    </label>
                    <input
                      type="date"
                      value={compatibilityOfferExpiryDate}
                      onChange={(e) => setCompatibilityOfferExpiryDate(e.target.value)}
                      required
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                    />
                    <p className="mt-1 text-[11px] text-slate-500">
                      Requests are accepted through this date in India Standard Time.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0F172A] px-6 py-3 text-xs font-bold text-[#E6C76B] hover:bg-slate-800"
                  >
                    Save Email Settings
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="email"
                      value={testEmailTo}
                      onChange={(e) => setTestEmailTo(e.target.value)}
                      placeholder="Test recipient email..."
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={testEmailLoading}
                      onClick={handleSendTestEmail}
                      className="rounded-xl bg-[#C59B27] px-4 py-2 text-xs font-bold text-slate-950 hover:bg-[#E6C76B] disabled:opacity-60"
                    >
                      {testEmailLoading ? 'Sending...' : 'Send Test Email'}
                    </button>
                  </div>
                </div>

                {testEmailResult && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800">
                    <strong>Mode:</strong> {testEmailResult.mode} • <strong>Sent:</strong>{' '}
                    {testEmailResult.sent ? 'Yes' : 'No'}
                    {testEmailResult.error && (
                      <span className="ml-2 text-rose-600">({testEmailResult.error})</span>
                    )}
                  </div>
                )}
              </form>
            </div>
          </div>
        )
      )}
    </div>
  );
}
