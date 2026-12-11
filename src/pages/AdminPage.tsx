import { useState } from 'react';
import type { FormEvent } from 'react';
import type { GalleryMediaItem } from '../types';
import {
  Bell,
  Bot,
  CalendarCheck,
  CheckCircle2,
  Lock,
  Mail,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { api } from '../api/client';

export function AdminPage() {
  const [adminKey, setAdminKey] = useState('nakuli-admin-2026');
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [data, setData] = useState<Awaited<ReturnType<typeof api.getAdminDashboard>> | null>(null);

  // Gallery management state
  const [gallery, setGallery] = useState<GalleryMediaItem[]>([]);
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryCategory, setGalleryCategory] = useState<
    'Events' | 'Consultations' | 'Testimonials'
  >('Events');
  const [galleryCaption, setGalleryCaption] = useState('');
  const [galleryImage, setGalleryImage] = useState<File | null>(null);
  const [galleryLoading, setGalleryLoading] = useState(false);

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
  const [paypalClientId, setPaypalClientId] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');

  // Test email state
  const [testEmailTo, setTestEmailTo] = useState('');
  const [testEmailLoading, setTestEmailLoading] = useState(false);
  const [testEmailResult, setTestEmailResult] = useState<{ sent: boolean; mode: string; error?: string } | null>(null);


const loadDashboard = async (keyToUse = adminKey) => {
  setLoading(true);
  setError('');

  try {
    const res = await api.getAdminDashboard(keyToUse);
    setData(res);
    setUnlocked(true);

    await loadGallery();

    // Populate settings form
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
      setPaypalClientId(res.settings.PAYPAL_CLIENT_ID || 'sb');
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

const loadGallery = async () => {
  try {
    const result = await api.getAdminGallery(adminKey);
    setGallery(result.gallery);
  } catch (err) {
    setError(
      err instanceof Error ? err.message : 'Unable to load gallery.'
    );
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

    await loadGallery();
    setSuccessMsg('Gallery image uploaded successfully!');
  } catch (err) {
    setError(
      err instanceof Error ? err.message : 'Image upload failed.'
    );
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
        PAYPAL_CLIENT_ID: paypalClientId,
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
      setTestEmailResult({ sent: false, mode: 'ERROR', error: err instanceof Error ? err.message : 'Failed' });
    } finally {
      setTestEmailLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
            Live SQLite Operations Console
          </span>
          <h1 className="font-display mt-2 text-4xl font-bold text-white">
            Admin Dashboard &amp; Gateway Manager
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Inspect real-time enquiries, bookings, configure live Gmail SMTP, Twilio SMS, Razorpay/PayPal credentials, and test direct inbox delivery.
          </p>
        </div>

        {unlocked && (
          <button
            type="button"
            onClick={() => loadDashboard()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh DB
          </button>
        )}
      </div>

      {!unlocked ? (
        <div className="mt-10 max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
            <Lock className="h-4 w-4 text-[#8F6B12]" />
            <span>Enter Admin Access Key</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Passkey: <code>nakuli-admin-2026</code>
          </p>
          <input
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            className="mt-4 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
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
            {/* KPIs */}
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
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>{label}</span>
                    <Icon className="h-4 w-4 text-[#8F6B12]" />
                  </div>
                  <div className="font-display mt-2 text-3xl font-bold text-slate-950">{val}</div>
                </div>
              ))}
            </div>
            {/* Gallery Upload Section */}
<div className="rounded-3xl border border-slate-200 bg-white p-6">
  <h2 className="text-xl font-bold text-slate-950">
    Manage Gallery
  </h2>

  <form onSubmit={handleGalleryUpload} className="mt-5 space-y-4">
    <input
      type="text"
      value={galleryTitle}
      onChange={(e) => setGalleryTitle(e.target.value)}
      placeholder="Enter image title"
      className="w-full rounded-xl border p-3"
      required
    />

    <select
      value={galleryCategory}
      onChange={(e) =>
        setGalleryCategory(e.target.value as 'Events' | 'Consultations' | 'Testimonials')
      }
      className="w-full rounded-xl border p-3"
    >
      <option value="Events">Events</option>
      <option value="Consultations">Consultations</option>
      <option value="Testimonials">Testimonials</option>
    </select>

    <textarea
      value={galleryCaption}
      onChange={(e) => setGalleryCaption(e.target.value)}
      placeholder="Enter image caption"
      className="w-full rounded-xl border p-3"
    />

    <input
      type="file"
      accept="image/*"
      onChange={(e) => setGalleryImage(e.target.files?.[0] || null)}
      className="w-full"
      required
    />

    <button
      type="submit"
      disabled={galleryLoading}
      className="rounded-xl bg-[#C59B27] px-6 py-3 font-bold text-white"
    >
      {galleryLoading ? 'Uploading...' : 'Upload Image'}
    </button>
  </form>
</div>
            {/* Email, SMS & Payment Gateway Configuration Form */}
            <div className="rounded-3xl border border-[#C59B27]/40 bg-white p-6 shadow-sm sm:p-8">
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
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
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
                      <label className="block text-xs font-semibold text-slate-700">Admin Alert Email</label>
                      <input
                        type="email"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="your-email@gmail.com"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Admin Alert Phone</label>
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
                  <p className="mt-1 text-[11px] text-slate-500">
                    To send via Gmail, generate a 16-character App Password at{' '}
                    <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" className="underline font-semibold text-[#8F6B12]">
                      myaccount.google.com/apppasswords
                    </a>.
                  </p>
                  <div className="mt-3 grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">SMTP Host</label>
                      <input
                        type="text"
                        value={smtpHost}
                        onChange={(e) => setSmtpHost(e.target.value)}
                        placeholder="smtp.gmail.com"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">SMTP Port</label>
                      <input
                        type="text"
                        value={smtpPort}
                        onChange={(e) => setSmtpPort(e.target.value)}
                        placeholder="587"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Sender Display Name / From</label>
                      <input
                        type="text"
                        value={smtpFrom}
                        onChange={(e) => setSmtpFrom(e.target.value)}
                        placeholder="Nagaika Numerology <no-reply@...>"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">SMTP Username (Gmail Address)</label>
                      <input
                        type="email"
                        value={smtpUser}
                        onChange={(e) => setSmtpUser(e.target.value)}
                        placeholder="you@gmail.com"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700">SMTP Password / Google App Password</label>
                      <input
                        type="password"
                        value={smtpPass}
                        onChange={(e) => setSmtpPass(e.target.value)}
                        placeholder="Enter 16-character App Password"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                    3. SMS Gateway (Twilio API Integration)
                  </h3>
                  <div className="mt-3 grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Twilio Account SID</label>
                      <input
                        type="text"
                        value={twilioSid}
                        onChange={(e) => setTwilioSid(e.target.value)}
                        placeholder="ACxxxxxxxxxxxxxxxx"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Twilio Auth Token</label>
                      <input
                        type="password"
                        value={twilioToken}
                        onChange={(e) => setTwilioToken(e.target.value)}
                        placeholder="Auth Token"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Twilio Phone Number</label>
                      <input
                        type="text"
                        value={twilioPhone}
                        onChange={(e) => setTwilioPhone(e.target.value)}
                        placeholder="+1XXXXXXXXXX"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                    4. Real Payment Gateway Credentials (Razorpay &amp; PayPal)
                  </h3>
                  <div className="mt-3 grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Razorpay Key ID</label>
                      <input
                        type="text"
                        value={razorpayKeyId}
                        onChange={(e) => setRazorpayKeyId(e.target.value)}
                        placeholder="rzp_live_... or rzp_test_..."
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Razorpay Key Secret</label>
                      <input
                        type="password"
                        value={razorpaySecret}
                        onChange={(e) => setRazorpaySecret(e.target.value)}
                        placeholder="Key Secret"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">PayPal Client ID</label>
                      <input
                        type="text"
                        value={paypalClientId}
                        onChange={(e) => setPaypalClientId(e.target.value)}
                        placeholder="Live PayPal Client ID"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8F6B12]">
                    5. Verified WhatsApp Support Desk
                  </h3>
                  <div className="mt-3 max-w-sm">
                    <label className="block text-xs font-semibold text-slate-700">Official WhatsApp Phone Number (with Country Code)</label>
                    <input
                      type="text"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="919845610894"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0F172A] px-6 py-2.5 text-xs font-bold text-white shadow hover:bg-slate-800"
                  >
                    Save &amp; Activate Gateway Credentials
                  </button>

                  {/* Immediate Test Email Trigger */}
                  <div className="flex items-center gap-2">
                    <input
                      type="email"
                      value={testEmailTo}
                      onChange={(e) => setTestEmailTo(e.target.value)}
                      placeholder="Send test email to..."
                      className="w-56 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={testEmailLoading}
                      onClick={handleSendTestEmail}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#C59B27] px-4 py-2 text-xs font-bold text-slate-950 hover:bg-[#B2891E] disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {testEmailLoading ? 'Sending...' : 'Send Test Email'}
                    </button>
                  </div>
                </div>

                {testEmailResult && (
                  <div className={`rounded-xl p-3 text-xs border ${testEmailResult.sent ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-rose-50 border-rose-300 text-rose-900'}`}>
                    <strong>Status: {testEmailResult.mode}</strong> — {testEmailResult.sent ? 'Test email successfully dispatched to mailbox!' : testEmailResult.error}
                  </div>
                )}
              </form>
            </div>

            {/* Enquiries Table */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-2xl font-bold text-slate-950">Recent Enquiries</h2>
              {data.enquiries.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">
                  No enquiries submitted yet.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="py-2 pr-4">Client</th>
                        <th className="py-2 pr-4">Type</th>
                        <th className="py-2 pr-4">Service</th>
                        <th className="py-2 pr-4">OTP</th>
                        <th className="py-2 pr-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.enquiries.map((row) => (
                        <tr key={String(row.id)}>
                          <td className="py-2.5 pr-4">
                            <div className="font-semibold text-slate-950">
                              {String(row.full_name)}
                            </div>
                            <div className="text-slate-500">
                              {String(row.email)} • {String(row.phone)}
                            </div>
                          </td>
                          <td className="py-2.5 pr-4 font-medium">{String(row.client_type)}</td>
                          <td className="py-2.5 pr-4">{String(row.service_category)}</td>
                          <td className="py-2.5 pr-4">
                            {row.otp_verified ? 'Verified ✓' : 'Optional/Skipped'}
                          </td>
                          <td className="py-2.5 pr-4">
                            <select
                              value={String(row.status)}
                              onChange={(e) =>
                                handleStatusChange(Number(row.id), e.target.value)
                              }
                              className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                            >
                              <option value="NEW">NEW</option>
                              <option value="IN_REVIEW">IN_REVIEW</option>
                              <option value="SCHEDULED">SCHEDULED</option>
                              <option value="CLOSED">CLOSED</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Bookings & Notification Logs with Delivery Mode */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-2xl font-bold text-slate-950">
                  Bookings &amp; Payments
                </h2>
                {data.bookings.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">No bookings created yet.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {data.bookings.map((b) => (
                      <div
                        key={String(b.id)}
                        className="rounded-xl border border-slate-100 bg-[#FAF8F5] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between font-bold text-slate-950">
                          <span>
                            {String(b.reference_code)} — {String(b.service_title)}
                          </span>
                          <span className="text-emerald-700">{String(b.payment_status)}</span>
                        </div>
                        <div className="mt-1 text-slate-600">
                          {String(b.full_name)} ({String(b.email)}) • {String(b.slot_date)} {String(b.slot_time)} •{' '}
                          {String(b.currency)} {String(b.amount)} via{' '}
                          {String(b.payment_gateway).toUpperCase()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold text-slate-950">
                    Email &amp; SMS Dispatch Audit Log
                  </h2>
                </div>
                {data.notifications.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">No notifications dispatched yet.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {data.notifications.map((n) => (
                      <div
                        key={String(n.id)}
                        className="rounded-xl border border-slate-100 bg-[#FAF8F5] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between font-bold text-slate-950">
                          <span className="inline-flex items-center gap-1.5">
                            {n.channel === 'EMAIL' ? <Mail className="h-3.5 w-3.5 text-[#8F6B12]" /> : <Smartphone className="h-3.5 w-3.5 text-emerald-600" />}
                            [{String(n.channel)}] To: {String(n.recipient)}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            n.delivery_mode === 'LIVE_DISPATCHED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {String(n.delivery_mode || 'DEV_SIMULATED')}
                          </span>
                        </div>
                        <div className="mt-1 font-medium text-slate-800">{String(n.subject)}</div>
                        <div className="mt-0.5 text-slate-600 line-clamp-2">{String(n.body)}</div>
                        {Boolean(n.error_message) && (
                          <div className="mt-1 text-[11px] text-rose-600">Notice: {String(n.error_message)}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
