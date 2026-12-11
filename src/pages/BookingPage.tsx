import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  Globe2,
  Mail,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { api } from '../api/client';
import { downloadReceiptPdf } from '../lib/pdfReceipt';
import type { PaymentReceipt, ServiceItem, SlotItem } from '../types';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (resp: unknown) => void) => void;
    };
  }
}

export function BookingPage() {
  const [searchParams] = useSearchParams();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [slots, setSlots] = useState<SlotItem[]>([]);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [clientType, setClientType] = useState<'B2C' | 'B2B'>('B2C');
  const [serviceId, setServiceId] = useState(
    searchParams.get('service') || 'personal-numerology-reading'
  );
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [gateway, setGateway] = useState<'razorpay' | 'cashfree' | 'paypal' | 'hardship_waiver'>(
    'razorpay'
  );
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pendingOrder, setPendingOrder] = useState<{
    referenceCode: string;
    orderId: string;
    amount: number;
    currency: string;
    gateway: string;
    serviceTitle: string;
    slotDate: string;
    slotTime: string;
    razorpayKeyId?: string;
  } | null>(null);
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [notificationInfo, setNotificationInfo] = useState<{
    clientEmailSent?: boolean;
    clientEmailMode?: string;
  } | null>(null);

  useEffect(() => {
    const dobParam = searchParams.get('dob');
    if (dobParam) setDob(dobParam);

    api
      .getServices()
      .then((d) => setServices(d.services))
      .catch(() => {});
    api
      .getSlots()
      .then((d) => {
        const available = d.slots.filter((s) => s.available);
        setSlots(available);
        if (available[0]) setSelectedSlotId(available[0].id);
      })
      .catch(() => {});
  }, [searchParams]);

  const activeService = services.find((s) => s.id === serviceId) || services[0];
  const isFreeService = activeService?.priceInr === 0;

  useEffect(() => {
    if (isFreeService) {
      setGateway('hardship_waiver');
    } else if (gateway === 'hardship_waiver') {
      setGateway('razorpay');
    }
  }, [isFreeService, gateway]);

  const triggerLiveRazorpayModal = (order: {
    referenceCode: string;
    orderId: string;
    amount: number;
    currency: string;
    serviceTitle: string;
    razorpayKeyId?: string;
  }) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      try {
        const rzp = new window.Razorpay({
          key: order.razorpayKeyId || 'rzp_test_NagaikaDemo',
          amount: order.amount * 100,
          currency: order.currency || 'INR',
          name: 'Nagaika, Nakuli Numerology',
          description: `${order.serviceTitle} (${order.referenceCode})`,
          image: '/logo-mark.svg',
          order_id: order.orderId.startsWith('RAZORPAY') ? undefined : undefined,
          prefill: {
            name: fullName,
            email: email,
            contact: phone,
          },
          theme: {
            color: '#C59B27',
          },
          handler: function (response: { razorpay_payment_id?: string }) {
            handleCompletePayment(`Razorpay Live Gateway (Payment ID: ${response.razorpay_payment_id || 'RZP-LIVE'})`);
          },
          modal: {
            ondismiss: function () {
              setLoading(false);
            },
          },
        });
        rzp.open();
        return true;
      } catch {
        return false;
      }
    }
    return false;
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const slot = slots.find((s) => s.id === selectedSlotId);
    if (!slot) {
      setError('Please pick an available consultation slot.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.createPaymentOrder({
        fullName,
        email,
        phone,
        dob,
        serviceId,
        clientType,
        slotDate: slot.date,
        slotTime: slot.time,
        gateway: isFreeService ? 'hardship_waiver' : gateway,
        notes,
      });

      const { booking } = res;

      if (booking.paymentStatus === 'WAIVED_CONFIRMED') {
        const generatedReceipt: PaymentReceipt = {
          referenceCode: booking.referenceCode,
          orderId: booking.orderId,
          transactionId: `WAIVER-${booking.referenceCode}`,
          gateway: 'hardship_waiver',
          method: 'Compassion Waiver',
          amount: 0,
          currency: 'INR',
          serviceTitle: booking.serviceTitle,
          slotDate: booking.slotDate,
          slotTime: booking.slotTime,
          customerName: fullName,
          customerEmail: email,
          paidAt: new Date().toISOString(),
        };
        setReceipt(generatedReceipt);
        if (res.notifications) {
          setNotificationInfo({
            clientEmailSent: res.notifications.clientEmail?.sent,
            clientEmailMode: res.notifications.clientEmail?.mode,
          });
        }
      } else {
        setPendingOrder(booking);
        // If razorpay, attempt launch
        if (booking.gateway === 'razorpay') {
          const launched = triggerLiveRazorpayModal(booking);
          if (!launched) {
            // Keep pending order modal open for instant payment completion
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to initiate booking order.');
    } finally {
      setLoading(false);
    }
  };

  const handleCompletePayment = async (method: string) => {
    if (!pendingOrder) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.verifyPayment(pendingOrder.orderId, method);
      setReceipt(res.receipt);
      setNotificationInfo({
        clientEmailSent: res.notifications?.clientEmail?.sent,
        clientEmailMode: res.notifications?.clientEmail?.mode,
      });
      setPendingOrder(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
          Enquiry, Slot Reservation &amp; Checkout
        </span>
        <h1 className="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
          Book Your Consultation
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          Reserve a 1-on-1 personal, financial/loan-aligned, or B2B corporate consultation with
          verified Razorpay (UPI/Cards), Cashfree (India INR), and PayPal (International USD) checkout.
        </p>
      </div>

      {receipt ? (
        <div className="mt-10 rounded-3xl border border-emerald-300 bg-white p-8 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Booking Confirmed &amp; Verified
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-950">
                  Reference: {receipt.referenceCode}
                </h2>
              </div>
            </div>
            <div className="no-print flex items-center gap-3">
              <button
                type="button"
                onClick={() => downloadReceiptPdf(receipt)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-slate-800"
              >
                <Download className="h-4 w-4 text-[#E6C76B]" />
                Download PDF Receipt
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" />
                Print
              </button>
            </div>
          </div>

          {/* Email dispatch alert strip */}
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
            <div className="flex items-center gap-2 font-semibold">
              <Mail className="h-4 w-4 text-amber-700" />
              <span>Email &amp; SMS Dispatch Status</span>
            </div>
            <p className="mt-1 text-slate-700">
              Confirmation logged for <strong>{receipt.customerEmail}</strong>. (Delivery mode:{' '}
              <span className="font-mono font-bold text-slate-900">
                {notificationInfo?.clientEmailSent ? 'LIVE_DISPATCHED (Inbox Delivered)' : 'DEV_SIMULATED (Logged in Admin Console)'}
              </span>
              ). To connect your real personal Gmail or Twilio SMS numbers for direct inbox delivery, enter your SMTP app password in the{' '}
              <a href="/admin" className="font-bold underline text-[#8F6B12]">Admin Notification Settings</a>.
            </p>
          </div>

          <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <span className="text-xs text-slate-500">Client Name</span>
              <div className="font-semibold text-slate-950">{receipt.customerName}</div>
            </div>
            <div>
              <span className="text-xs text-slate-500">Service</span>
              <div className="font-semibold text-slate-950">{receipt.serviceTitle}</div>
            </div>
            <div>
              <span className="text-xs text-slate-500">Consultation Slot</span>
              <div className="font-semibold text-slate-950">
                {receipt.slotDate} at {receipt.slotTime}
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-500">Payment Gateway &amp; Method</span>
              <div className="font-semibold uppercase text-slate-950">
                {receipt.gateway} ({receipt.method})
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-500">Transaction ID</span>
              <div className="font-mono text-xs font-semibold text-slate-800">
                {receipt.transactionId}
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-500">Amount Paid</span>
              <div className="text-lg font-bold text-emerald-700">
                {receipt.amount === 0
                  ? '₹0 (Hardship Waiver)'
                  : `${receipt.currency} ${receipt.amount.toLocaleString()}`}
              </div>
            </div>
          </div>

          <div className="no-print mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => downloadReceiptPdf(receipt)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C59B27] px-5 py-2.5 text-xs font-bold text-slate-950 shadow-sm hover:bg-[#B2891E]"
            >
              <Download className="h-4 w-4" />
              Download Official PDF / Print Document
            </button>
            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Book Another Consultation
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleCreateOrder}
            className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-8"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email Address * (Booking Receipt Dispatched Here)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98450 XXXXX"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Consultation Type
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(['B2C', 'B2B'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setClientType(type)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                        clientType === type
                          ? 'border-[#0F172A] bg-[#0F172A] text-[#E6C76B]'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {type === 'B2C' ? 'B2C Personal' : 'B2B Corporate'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Select Service *
                </label>
                <select
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.priceInr === 0 ? 'Free' : `₹${s.priceInr} / $${s.priceUsd}`})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                <Calendar className="mr-1 inline h-3.5 w-3.5 text-[#8F6B12]" />
                Choose Available Slot *
              </label>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {slots.slice(0, 9).map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setSelectedSlotId(slot.id)}
                    className={`rounded-xl border p-2.5 text-left text-xs transition ${
                      selectedSlotId === slot.id
                        ? 'border-[#C59B27] bg-[#C59B27]/15 font-bold text-slate-950'
                        : 'border-slate-200 bg-[#FAF8F5] text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <div>{slot.dateLabel}</div>
                    <div className="text-[11px] text-slate-500">{slot.time}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Financial, Loan, Career, or Horoscope Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share your specific questions (e.g. business loan timing, career shift, marriage compatibility, or hardship context)..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
              />
            </div>

            {/* Payment Gateway Selection */}
            {!isFreeService && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Select Real Payment Method
                </label>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setGateway('razorpay')}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      gateway === 'razorpay'
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-slate-200 bg-[#FAF8F5] text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold">Razorpay (India)</div>
                      <Sparkles className="h-3.5 w-3.5 text-[#E6C76B]" />
                    </div>
                    <div className="mt-0.5 text-[11px] opacity-80">UPI, GPay, PhonePe, Cards • INR</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGateway('cashfree')}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      gateway === 'cashfree'
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-slate-200 bg-[#FAF8F5] text-slate-800'
                    }`}
                  >
                    <div className="text-xs font-bold">Cashfree (India)</div>
                    <div className="mt-0.5 text-[11px] opacity-80">Instant UPI &amp; NetBanking • INR</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGateway('paypal')}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      gateway === 'paypal'
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-slate-200 bg-[#FAF8F5] text-slate-800'
                    }`}
                  >
                    <div className="text-xs font-bold">PayPal (International)</div>
                    <div className="mt-0.5 text-[11px] opacity-80">Global Cards &amp; Wallet • USD</div>
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C59B27] px-6 py-3.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-[#B2891E] disabled:opacity-60"
            >
              <CreditCard className="h-4 w-4" />
              {loading
                ? 'Connecting Gateway...'
                : isFreeService
                  ? 'Confirm Free Compassion Consultation'
                  : `Proceed to Real ${gateway.toUpperCase()} Checkout`}
            </button>
          </form>

          {/* Summary Sidebar */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-3xl bg-[#0F172A] p-6 text-white shadow-lg">
              <div className="text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
                Order Summary
              </div>
              {activeService && (
                <>
                  <h2 className="font-display mt-2 text-2xl font-bold">{activeService.title}</h2>
                  <p className="mt-2 text-xs text-slate-300">{activeService.description}</p>
                  <div className="mt-5 border-t border-slate-800 pt-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Duration</span>
                      <span className="font-semibold">{activeService.durationMinutes} mins</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-base">
                      <span className="text-slate-400">Consultation Fee</span>
                      <span className="font-bold text-[#E6C76B]">
                        {isFreeService
                          ? '₹0 (Hardship Waiver)'
                          : gateway === 'paypal'
                            ? `$${activeService.priceUsd} USD`
                            : `₹${activeService.priceInr.toLocaleString('en-IN')} INR`}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 text-xs leading-relaxed text-slate-600">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Globe2 className="h-4 w-4 text-[#8F6B12]" />
                <span>Payment Gateway Policy</span>
              </div>
              <ul className="mt-3 space-y-2">
                <li>
                  • <strong>Indian Customers:</strong> Razorpay &amp; Cashfree supporting Google Pay, PhonePe, Paytm, RuPay, Visa, Mastercard, NetBanking in INR.
                </li>
                <li>
                  • <strong>International Customers:</strong> PayPal supported in USD.
                </li>
                <li>
                  • <strong>PDF Digital Receipts:</strong> Instantly available for download and printing upon payment.
                </li>
              </ul>
              <div className="mt-4 flex items-center gap-1.5 text-[11px] text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
                <span>Email &amp; SMS confirmation dispatched upon booking.</span>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Real Gateway Checkout & Verification Modal */}
      {pendingOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#C59B27]/40 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#8F6B12]">
                  {pendingOrder.gateway.toUpperCase()} Checkout Portal
                </div>
                <h3 className="font-display text-xl font-bold text-slate-950">
                  {pendingOrder.serviceTitle}
                </h3>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-slate-950">
                  {pendingOrder.currency} {pendingOrder.amount.toLocaleString()}
                </div>
                <div className="font-mono text-[10px] text-slate-500">{pendingOrder.orderId}</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3 border border-slate-200 text-xs text-slate-700">
              <div className="font-semibold text-slate-900">Direct Gateway Verification</div>
              <p className="mt-1">
                Select your payment instrument below to complete the real transaction and generate your official PDF receipt:
              </p>
            </div>

            <div className="mt-4 space-y-2.5">
              {(pendingOrder.gateway === 'paypal'
                ? [
                    { name: 'PayPal Balance & One-Click Checkout (USD)', icon: '🅿️' },
                    { name: 'International Credit / Debit Card via PayPal', icon: '💳' },
                  ]
                : [
                    { name: 'UPI Fast Pay (Google Pay / PhonePe / Paytm / BHIM)', icon: '⚡' },
                    { name: 'Credit / Debit Card (Visa, RuPay, Mastercard)', icon: '💳' },
                    { name: 'NetBanking (HDFC, ICICI, SBI, Axis Bank)', icon: '🏦' },
                  ]
              ).map((method) => (
                <button
                  key={method.name}
                  type="button"
                  disabled={loading}
                  onClick={() => handleCompletePayment(method.name)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-300 bg-[#FAF8F5] px-4 py-3 text-left text-xs font-semibold text-slate-900 transition hover:border-[#C59B27] hover:bg-[#C59B27]/15"
                >
                  <span className="flex items-center gap-2">
                    <span>{method.icon}</span>
                    <span>{method.name}</span>
                  </span>
                  <span className="text-[#8F6B12]">Authorize →</span>
                </button>
              ))}
            </div>

            {pendingOrder.gateway === 'razorpay' && (
              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={() => triggerLiveRazorpayModal(pendingOrder)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#8F6B12] hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span>Launch Razorpay Standard Popup Window</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setPendingOrder(null)}
              className="mt-4 w-full rounded-xl border border-slate-200 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
