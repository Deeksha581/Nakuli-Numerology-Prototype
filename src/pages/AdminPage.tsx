import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertTriangle,
  Bell,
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
import type { GalleryMediaItem } from '../types';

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
  const [reportFilter, setReportFilter] = useState<
    'ALL' | 'HOROSCOPE' | 'NUMEROLOGY' | 'KUNDALI' | 'NAKSHATRA'
  >('ALL');
  const [userSearch, setUserSearch] = useState('');
  const [leadFilter, setLeadFilter] = useState<'ALL' | 'NEW' | 'CONTACTED' | 'RESOLVED'>('ALL');
  const [leadSearch, setLeadSearch] = useState('');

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
  const [adminPhone, setAdminPhone] = useState('');
  const [smtpHost, setSmtpHost] = useState('smtp.gmail.com');
  const [smtpPort, setSmtpPort] = useState('587');
  const [smtpUser, setSmtpUser] = useState('');
  const [smtpPass, setSmtpPass] = useState('');
  const [smtpFrom, setSmtpFrom] = useState('');
  const [twilioSid, setTwilioSid] = useState('');
  const [twilioToken, setTwilioToken] = useState('');
  const [twilioPhone, setTwilioPhone] = useState('');
  const [razorpayKeyId, setRazorpayKeyId] = useState('');
  const [razorpaySecret, setRazorpaySecret] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');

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

      await loadGallery(keyToUse);
      await loadAdminZoomSessions(keyToUse);

      if (res.settings) {
        setAdminEmail(res.settings.ADMIN_ALERT_EMAIL || '');
        setAdminPhone(res.settings.ADMIN_ALERT_PHONE || '');
        setSmtpHost(res.settings.SMTP_HOST || 'smtp.gmail.com');
        setSmtpPort(res.settings.SMTP_PORT || '587');
        setSmtpUser(res.settings.SMTP_USER || '');
        setSmtpPass(res.settings.SMTP_PASS || '');
        setSmtpFrom(res.settings.SMTP_FROM || '');
        setTwilioSid(res.settings.TWILIO_ACCOUNT_SID || '');
        setTwilioToken(res.settings.TWILIO_AUTH_TOKEN || '');
        setTwilioPhone(res.settings.TWILIO_PHONE_NUMBER || '');
        setRazorpayKeyId(res.settings.RAZORPAY_KEY_ID || 'rzp_test_NagaikaDemo');
        setRazorpaySecret(res.settings.RAZORPAY_KEY_SECRET || '');
        setWhatsappNumber(res.settings.WHATSAPP_NUMBER || '919845610894');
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
        ADMIN_ALERT_PHONE: adminPhone,
        SMTP_HOST: smtpHost,
        SMTP_PORT: smtpPort,
        SMTP_USER: smtpUser,
        SMTP_PASS: smtpPass,
        SMTP_FROM: smtpFrom,
        TWILIO_ACCOUNT_SID: twilioSid,
        TWILIO_AUTH_TOKEN: twilioToken,
        TWILIO_PHONE_NUMBER: twilioPhone,
        RAZORPAY_KEY_ID: razorpayKeyId,
        RAZORPAY_KEY_SECRET: razorpaySecret,
        WHATSAPP_NUMBER: whatsappNumber,
      });
      setSuccessMsg('Gateway credentials updated successfully in system database.');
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
            {/* VISITOR & LEAD CONVERSION OVERVIEW */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#C59B27]/50 bg-white p-5 text-slate-900 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>People Visited (Unique Visitors)</span>
                  <Users className="h-4 w-4 text-[#8F6B12]" />
                </div>
                <div className="font-display mt-2 text-3xl font-bold text-slate-950">
                  {renderCell(data.stats.uniqueVisitors)}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">Distinct visitor sessions tracked</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Total Page Views</span>
                  <Sparkles className="h-4 w-4 text-[#8F6B12]" />
                </div>
                <div className="font-display mt-2 text-3xl font-bold text-slate-950">
                  {renderCell(data.stats.pageViews)}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">All page visits across routes</p>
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
            </div>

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

            {/* Email, SMS & Payment Gateway Configuration Form */}
            <div className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F172A] text-[#E6C76B]">
                    <Settings className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-950">
                      Live Gateways Setup (Email, SMS, Razorpay, WhatsApp)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Configure your real Gmail, Twilio, Razorpay API keys, and WhatsApp number.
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
                    1. Admin Notification Recipients
                  </h3>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Admin Alert Email
                      </label>
                      <input
                        type="email"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="your-email@gmail.com"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Admin Alert Phone
                      </label>
                      <input
                        type="tel"
                        value={adminPhone}
                        onChange={(e) => setAdminPhone(e.target.value)}
                        placeholder="+9198450XXXXX"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                    2. SMTP Email Gateway (Gmail, Google Workspace, or custom SMTP)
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
                        placeholder="Nagaika Numerology <no-reply@example.com>"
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
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                    3. Twilio SMS, Razorpay &amp; WhatsApp
                  </h3>
                  <div className="mt-3 grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Twilio Account SID
                      </label>
                      <input
                        type="text"
                        value={twilioSid}
                        onChange={(e) => setTwilioSid(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Twilio Auth Token
                      </label>
                      <input
                        type="password"
                        value={twilioToken}
                        onChange={(e) => setTwilioToken(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Twilio Phone Number
                      </label>
                      <input
                        type="text"
                        value={twilioPhone}
                        onChange={(e) => setTwilioPhone(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Razorpay Key ID
                      </label>
                      <input
                        type="text"
                        value={razorpayKeyId}
                        onChange={(e) => setRazorpayKeyId(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Razorpay Key Secret
                      </label>
                      <input
                        type="password"
                        value={razorpaySecret}
                        onChange={(e) => setRazorpaySecret(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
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

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0F172A] px-6 py-3 text-xs font-bold text-[#E6C76B] hover:bg-slate-800"
                  >
                    Save Gateway Settings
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
