import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../api/client';
import type { ServiceItem } from '../types';

export function ContactPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [clientType, setClientType] = useState<'B2C' | 'B2B'>('B2C');
  const [serviceCategory, setServiceCategory] = useState('Personal Numerology Reading');
  const [queryMessage, setQueryMessage] = useState('');

  // Optional OTP Verification State
  const [otpRequested, setOtpRequested] = useState(false);
  const [demoOtpHint, setDemoOtpHint] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpStatus, setOtpStatus] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState<{
    id: number;
    adminEmailRecipient: string;
    adminEmailMode: string;
    clientEmailRecipient: string;
    clientEmailMode: string;
  } | null>(null);

  useEffect(() => {
    api
      .getServices()
      .then((d) => setServices(d.services))
      .catch(() => {});
  }, []);

  const handleSendOtp = async () => {
    setError('');
    setOtpStatus('');
    try {
      const res = await api.sendOtp(phone);
      setOtpRequested(true);
      setDemoOtpHint(res.demoOtp);
      setOtpStatus(`Verification code generated. (Delivery: ${res.deliveryMode})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.');
    }
  };

  const handleVerifyOtp = async () => {
    setError('');
    try {
      const res = await api.verifyOtp(phone, otpInput);
      if (res.verified) {
        setOtpVerified(true);
        setOtpStatus('Phone number verified via OTP.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.submitEnquiry({
        fullName,
        email,
        phone,
        otpVerified,
        serviceCategory,
        clientType,
        queryMessage,
      });
      setSubmittedInfo({
        id: res.enquiry.id,
        adminEmailRecipient: res.notifications?.adminEmail?.recipient || 'Admin',
        adminEmailMode: res.notifications?.adminEmail?.mode || 'DISPATCHED',
        clientEmailRecipient: res.notifications?.clientEmail?.recipient || email,
        clientEmailMode: res.notifications?.clientEmail?.mode || 'DEV_SIMULATED',
      });
      setFullName('');
      setEmail('');
      setPhone('');
      setQueryMessage('');
      setOtpRequested(false);
      setOtpVerified(false);
      setOtpInput('');
      setDemoOtpHint('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
          Reach Nagaika, Nakuli, Nakshatra Numerology
        </span>
        <h1 className="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
          Contact Us &amp; Bengaluru Studio
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          Submit your enquiry with phone OTP verification, connect instantly via WhatsApp,
          or visit our Fraser Town consultancy office.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Contact Form */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-slate-950">Enquiry Form</h2>
          <p className="mt-1 text-xs text-slate-500">
            Submissions trigger instant Email &amp; SMS alerts to our administrative consultants and dispatch a client confirmation copy.
          </p>

          {submittedInfo && (
            <div className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-900">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                <span>Enquiry #{submittedInfo.id} Received Successfully!</span>
              </div>
              <p className="mt-1.5 leading-relaxed">
                Admin Alert: Dispatched to <strong>{submittedInfo.adminEmailRecipient}</strong> ({submittedInfo.adminEmailMode}).<br />
                Client Copy: Logged for <strong>{submittedInfo.clientEmailRecipient}</strong> ({submittedInfo.clientEmailMode}).
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                To connect real Gmail SMTP and Twilio SMS credentials for direct inbox delivery, visit the{' '}
                <a href="/admin" className="font-semibold underline text-[#8F6B12]">Admin Console</a>.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email Address * (Confirmation Sent Here)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                />
              </div>
            </div>

            {/* Phone + Optional OTP Verification */}
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Phone Number * (Optional OTP Verification)
              </label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setOtpVerified(false);
                  }}
                  placeholder="+91 98450 XXXXX"
                  className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={phone.replace(/\D/g, '').length < 8}
                  className="rounded-xl border border-[#C59B27] bg-[#FAF8F5] px-4 py-2.5 text-xs font-bold text-[#8F6B12] transition hover:bg-[#C59B27] hover:text-slate-950 disabled:opacity-50"
                >
                  {otpVerified ? 'OTP Verified ✓' : 'Send OTP'}
                </button>
              </div>

              {otpRequested && !otpVerified && (
                <div className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
                    <span>{otpStatus}</span>
                    {demoOtpHint && (
                      <span className="rounded-md bg-white px-2 py-0.5 font-mono font-bold text-slate-900 ring-1 ring-amber-300">
                        Demo OTP: {demoOtpHint}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      placeholder="Enter 6-digit OTP"
                      className="w-40 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      className="rounded-lg bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Verify OTP
                    </button>
                  </div>
                </div>
              )}

              {otpVerified && (
                <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Phone verified via OTP</span>
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Client Category
                </label>
                <select
                  value={clientType}
                  onChange={(e) => setClientType(e.target.value as 'B2C' | 'B2B')}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                >
                  <option value="B2C">B2C (Personal / Family)</option>
                  <option value="B2B">B2B (Corporate / Business)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Service Category Selection *
                </label>
                <select
                  required
                  value={serviceCategory}
                  onChange={(e) => setServiceCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                  <option value="Loan & Financial Numerology Enquiry">
                    Loan &amp; Financial Numerology Enquiry
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Query Message *</label>
              <textarea
                required
                rows={4}
                value={queryMessage}
                onChange={(e) => setQueryMessage(e.target.value)}
                placeholder="Describe your numerology question, DOB details, or corporate/loan requirement..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#C59B27] hover:text-slate-950 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting & Dispatching Alerts...' : 'Submit Enquiry'}
            </button>
          </form>
        </div>

        {/* Office Info + Geo-Mapping */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl bg-[#0F172A] p-7 text-white shadow-lg">
            <h2 className="font-display text-2xl font-bold">Direct Contact Details</h2>
            <div className="mt-5 space-y-4 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E6C76B]" />
                <div>
                  <div className="font-semibold text-white">Bengaluru Office</div>
                  <div>
                    P2, 4th Floor, No. 95, Gold Signature, Mosque Road, Fraser Town, Bengaluru - 560005
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-[#E6C76B]" />
                <a href="tel:+919845610894" className="hover:text-[#E6C76B]">
                  +91 98450 27108
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-[#E6C76B]" />
                <a href="mailto:contact@numerologybangalore.in" className="hover:text-[#E6C76B]">
                  contact@numerologybangalore.in
                </a>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E6C76B]" />
                <div>
                  <div>Mon – Sat: 9:30 AM – 7:30 PM IST</div>
                  <div className="text-xs text-slate-400">Sun: By Prior Appointment</div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://wa.me/919845610894?text=Hello%20Nagaika%2C%20Nakuli%20Numerology%2C%20I%20would%20like%20to%20book%20a%20consultation."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#166534]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Consultation</span>
              </a>
              <a
                href="https://maps.google.com/?q=P2,+4th+Floor,+No.+95,+Gold+Signature,+Mosque+Road,+Fraser+Town,+Bengaluru+560005"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C59B27] px-4 py-2.5 text-xs font-bold text-[#E6C76B] hover:bg-[#C59B27]/15"
              >
                <span>Get Directions</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Geo-Mapping & Location Integration */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <MapPin className="h-4 w-4 text-[#8F6B12]" />
                Fraser Town, Bengaluru • Pin Marker
              </span>
              <span className="text-[11px] text-slate-500">12.9716° N, 77.6412° E</span>
            </div>
            <div className="relative h-64 w-full bg-slate-100">
              <iframe
                title="Nagaika Nakuli Numerology Office Location Map"
                src="https://maps.google.com/maps?q=P2%2C%204th%20Floor%2C%20No.%2095%2C%20Gold%20Signature%2C%20Mosque%20Road%2C%20Fraser%20Town%2C%20Bengaluru%20560005&t=&z=14&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                className="h-full w-full border-0 grayscale-[20%] contrast-[1.05]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
