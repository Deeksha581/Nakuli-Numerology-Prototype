import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  Globe2,
  Mail,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../api/client';
import { PaymentQr } from '../components/PaymentQr';
import { useLanguage } from '../i18n/LanguageContext';
import { downloadReceiptPdf } from '../lib/pdfReceipt';
import type { PaymentReceipt, ServiceItem, SlotItem } from '../types';
import {
  isMarriageCompatibilityPlanId,
  MARRIAGE_COMPATIBILITY_PRICING,
} from '../../shared/pricing.js';

export function BookingPage() {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [slots, setSlots] = useState<SlotItem[]>([]);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [customerToken] = useState(() => localStorage.getItem('customerToken') || '');
  const [customerAccount] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('customerData') || '{}') as {
        full_name?: string;
        email?: string;
        phone?: string;
      };
    } catch {
      return {};
    }
  });
  const walletRequestId = useRef(crypto.randomUUID());
  const [dob, setDob] = useState('');
  const [clientType, setClientType] = useState<'B2C' | 'B2B'>('B2C');
  const [serviceId, setServiceId] = useState(
    searchParams.get('service') || 'personal-numerology-reading'
  );
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [gateway, setGateway] = useState<'manual' | 'wallet' | 'hardship_waiver'>('manual');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [receiptPendingPayment, setReceiptPendingPayment] = useState(false);
  const [notificationInfo, setNotificationInfo] = useState<{
    clientEmailSent?: boolean;
    clientEmailMode?: string;
  } | null>(null);

  const selectedPlan = searchParams.get('plan');
  const womenOfferStatus = searchParams.get('womenOffer');

  useEffect(() => {
    const dobParam = searchParams.get('dob');
    if (dobParam) setDob(dobParam);
    if (customerToken) {
      setFullName(customerAccount.full_name || '');
      setEmail(customerAccount.email || '');
      setPhone(customerAccount.phone || '');
    }

    api
      .getServices()
      .then((d) => {
        const list = d.services || [];
        setServices(list);
        const paramService = searchParams.get('service');
        if (paramService && list.some((s) => s.id === paramService)) {
          setServiceId(paramService);
        } else if (list[0]?.id) {
          setServiceId(list[0].id);
        }
      })
      .catch(() => {});

    api
      .getSlots()
      .then((d) => {
        const available = (d.slots || []).filter((s) => s.available);
        setSlots(available);
        if (available[0]) setSelectedSlotId(available[0].id);
      })
      .catch(() => {});
  }, [searchParams]);

  useEffect(() => {
    const serviceParam = searchParams.get('service');
    const isMarriage =
      serviceParam === 'marriage-compatibility' ||
      serviceParam === 'marriage-horoscope-compatibility';
    if (!isMarriage) return;

    const planLabel = selectedPlan
      ? `${selectedPlan.toUpperCase()} Package`
      : 'Marriage Compatibility';
    const offerNote =
      womenOfferStatus === 'pending'
        ? "Women's offer request pending team review; standard checkout price applies until confirmed"
        : 'Standard Package Rate';

    setNotes((prev) =>
      prev.trim() ? prev : `Marriage Compatibility — ${planLabel} | ${offerNote}`
    );
  }, [searchParams, selectedPlan, womenOfferStatus]);

  const activeService = services.find((s) => s.id === serviceId) || services[0];
  const resolvedServiceId = activeService?.id || serviceId;
  const isMarriageService =
    activeService?.id === 'marriage-horoscope-compatibility';
  const selectedPackageId =
    isMarriageService && isMarriageCompatibilityPlanId(selectedPlan)
      ? selectedPlan
      : null;
  const selectedPackage = selectedPackageId
    ? MARRIAGE_COMPATIBILITY_PRICING[selectedPackageId]
    : null;
  const bookingAmountInr =
    selectedPackage?.standardPriceInr ?? activeService?.priceInr ?? 0;
  const bookingDurationMinutes =
    selectedPackage?.durationMinutes ?? activeService?.durationMinutes ?? 0;
  const bookingServiceTitle = selectedPackage
    ? `${activeService?.title} — ${selectedPackage.name} Package`
    : activeService?.title;
  const isFreeService = bookingAmountInr === 0;

  useEffect(() => {
    if (isFreeService) {
      setGateway('hardship_waiver');
    } else {
      setGateway((prev) => (prev === 'hardship_waiver' ? 'manual' : prev));
    }
  }, [isFreeService]);

  const handleCreateOrder = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const slot = slots.find((s) => s.id === selectedSlotId);
    if (!slot) {
      setError('Please pick an available consultation slot.');
      return;
    }

    setLoading(true);
    try {
      if (gateway === 'wallet') {
        if (!customerToken) {
          throw new Error('Sign in to your customer wallet before choosing wallet payment.');
        }
        const walletResult = await api.createCustomerWalletBooking(customerToken, {
          dob,
          serviceId: resolvedServiceId,
          packageId: selectedPackageId || undefined,
          clientType,
          slotDate: slot.date,
          slotTime: slot.time,
          notes,
          requestId: walletRequestId.current,
        });
        walletRequestId.current = crypto.randomUUID();
        const booking = walletResult.booking;
        setReceiptPendingPayment(false);
        setReceipt({
          referenceCode: booking.referenceCode,
          orderId: booking.orderId,
          transactionId: booking.orderId,
          gateway: 'wallet',
          method: 'Customer Wallet',
          amount: booking.amount,
          currency: booking.currency,
          serviceTitle: booking.serviceTitle,
          slotDate: booking.slotDate,
          slotTime: booking.slotTime,
          customerName: customerAccount.full_name || fullName,
          customerEmail: customerAccount.email || email,
          paidAt: new Date().toISOString(),
        });
        setNotificationInfo({
          clientEmailSent: walletResult.notifications?.clientEmail?.sent,
          clientEmailMode: walletResult.notifications?.clientEmail?.mode,
        });
        return;
      }

      const res = await api.createManualBooking({
        fullName,
        email,
        phone,
        dob,
        serviceId: resolvedServiceId,
        packageId: selectedPackageId || undefined,
        clientType,
        slotDate: slot.date,
        slotTime: slot.time,
        notes,
      });

      const { booking } = res;
      const isWaived = booking.paymentStatus === 'WAIVED_CONFIRMED';
      setReceiptPendingPayment(!isWaived);
      setReceipt({
        referenceCode: booking.referenceCode,
        orderId: booking.orderId || '',
        transactionId: isWaived ? `WAIVER-${booking.referenceCode}` : 'Payment not received',
        gateway: isWaived ? 'hardship_waiver' : 'manual',
        method: isWaived ? 'Compassion Waiver' : 'Payment arranged with the team',
        amount: booking.amount,
        currency: booking.currency,
        serviceTitle: booking.serviceTitle,
        slotDate: booking.slotDate,
        slotTime: booking.slotTime,
        customerName: fullName,
        customerEmail: email,
        paidAt: new Date().toISOString(),
      });
      if (res.notifications) {
        setNotificationInfo({
          clientEmailSent: res.notifications.clientEmail?.sent,
          clientEmailMode: res.notifications.clientEmail?.mode,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to initiate booking order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
          {t('Booking & Payment Request')}
        </span>
        <h1 className="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
          {t('Book Your Consultation')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          {t('Request a personal, financial/loan-aligned, or corporate consultation. Our team will contact you to arrange payment.')}
        </p>
      </div>

      {receipt ? (
        <div className={`mt-10 rounded-3xl border bg-white p-8 text-slate-900 shadow-lg ${receiptPendingPayment ? 'border-amber-300' : 'border-emerald-300'}`}>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
            <div className="flex items-center gap-3">
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${receiptPendingPayment ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <div className={`text-xs font-bold uppercase tracking-wider ${receiptPendingPayment ? 'text-amber-700' : 'text-emerald-700'}`}>
                  {receiptPendingPayment ? 'Request received · payment pending' : 'Booking confirmed'}
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-950">
                  Reference: {receipt.referenceCode}
                </h2>
              </div>
            </div>
            <div className="no-print flex items-center gap-3">
              {!receiptPendingPayment && <button
                type="button"
                onClick={() => downloadReceiptPdf(receipt)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-slate-800"
              >
                <Download className="h-4 w-4 text-[#E6C76B]" />
                Download PDF Receipt
              </button>}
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

          {receiptPendingPayment && <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
            Your request is saved, but payment has not yet been verified and the appointment is not confirmed.
          </div>}
          {receiptPendingPayment && <div className="mt-4 max-w-md">
            <PaymentQr amountInr={receipt.amount} reference={receipt.referenceCode} />
          </div>}

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-800">
            <div className="flex items-center gap-2 font-semibold">
              <Mail className="h-4 w-4 text-[#8F6B12]" />
              <span>Email notification status</span>
            </div>
            <p className="mt-1 text-slate-700">
              Email to <strong>{receipt.customerEmail}</strong>:{' '}
              <span className="font-mono font-bold text-slate-900">
                {notificationInfo?.clientEmailSent
                  ? 'delivered by the configured email provider'
                  : notificationInfo?.clientEmailMode || 'delivery not confirmed'}
              </span>
              . Contact us if you do not receive it.
            </p>
          </div>

          <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <span className="text-xs text-slate-500">{t('Client Name')}</span>
              <div className="font-semibold text-slate-950">{receipt.customerName}</div>
            </div>
            <div>
              <span className="text-xs text-slate-500">{t('Service')}</span>
              <div className="font-semibold text-slate-950">{receipt.serviceTitle}</div>
            </div>
            <div>
              <span className="text-xs text-slate-500">{t('Consultation Slot')}</span>
              <div className="font-semibold text-slate-950">
                {receipt.slotDate} at {receipt.slotTime}
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-500">{t('Payment Gateway & Method')}</span>
              <div className="font-semibold uppercase text-slate-950">
                {receipt.gateway} ({receipt.method})
              </div>
            </div>
            {!receiptPendingPayment && <div>
              <span className="text-xs text-slate-500">{t('Transaction ID')}</span>
              <div className="font-mono text-xs font-semibold text-slate-800">
                {receipt.transactionId}
              </div>
            </div>}
            <div>
              <span className="text-xs text-slate-500">{receiptPendingPayment ? 'Fee (not paid)' : t('Amount Paid')}</span>
              <div className={`text-lg font-bold ${receiptPendingPayment ? 'text-amber-700' : 'text-emerald-700'}`}>
                {receipt.amount === 0
                  ? '₹0 (Hardship Waiver)'
                  : `${receipt.currency} ${receipt.amount.toLocaleString()}${receiptPendingPayment ? ' · pending' : ''}`}
              </div>
            </div>
          </div>

          <div className="no-print mt-6 flex flex-wrap gap-3">
            {!receiptPendingPayment && <button
              type="button"
              onClick={() => downloadReceiptPdf(receipt)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C59B27] px-5 py-2.5 text-xs font-bold text-slate-950 shadow-sm hover:bg-[#B2891E]"
            >
              <Download className="h-4 w-4" />
              {t('Download Official PDF / Print Document')}
            </button>}
            <button
              type="button"
              onClick={() => { setReceipt(null); setReceiptPendingPayment(false); }}
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {t('Book Another Consultation')}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleCreateOrder}
            className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xs sm:p-8 lg:col-span-8"
          >
            {womenOfferStatus === 'pending' && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
                <div className="font-bold">
                  {t('Women’s Offer Request — Awaiting Review')}
                  {selectedPlan ? ` (${selectedPlan.toUpperCase()} Plan)` : ''}
                </div>
                <p className="mt-1 leading-relaxed text-amber-900">
                  {t('This payment request does not apply the offer; the standard price is shown. Please wait for the team to confirm your request before paying.')} {' '}
                  <Link to="/contact" className="font-semibold underline">
                    {t('Contact the team')}
                  </Link>
                </p>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">{t('Full Name')} *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t('Your full name')}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t('Email Address * (Booking Receipt Dispatched Here)')}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('name@example.com')}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">{t('Phone Number')} *</label>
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
                <label className="block text-xs font-semibold text-slate-700">                {t('Date of Birth')}</label>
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
                  {t('Consultation Type')}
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
                      {type === 'B2C' ? t('B2C Personal') : t('B2B Corporate')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t('Select Service')} *
                </label>
                <select
                  value={resolvedServiceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {t(s.title)} (
                      {s.id === activeService?.id && selectedPackage
                        ? `₹${bookingAmountInr}`
                        : s.priceInr === 0
                          ? t('Free')
                          : `₹${s.priceInr} / $${s.priceUsd}`}
                      )
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                <Calendar className="mr-1 inline h-3.5 w-3.5 text-[#8F6B12]" />
                {t('Choose Available Slot')} *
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
                {t('Financial, Loan, Career, or Horoscope Notes')}
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('Share your specific questions (e.g. business loan timing, career shift, marriage compatibility, or hardship context)...')}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#C59B27] focus:outline-none"
              />
            </div>

            {!isFreeService && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">Payment</label>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#C59B27] bg-[#FAF8F5] p-3.5 text-slate-800">
                    <div className="text-xs font-bold">Arrange payment with our team</div>
                    <div className="mt-0.5 text-[11px] opacity-80">Submit your request first, then scan the QR in Payment Information and include the booking reference in your UPI note.</div>
                  </div>
                  {customerToken ? (
                    <button
                      type="button"
                      onClick={() => setGateway('wallet')}
                      className={`rounded-2xl border p-3.5 text-left transition ${
                        gateway === 'wallet'
                          ? 'border-[#0F172A] bg-[#0F172A] text-white'
                          : 'border-slate-200 bg-[#FAF8F5] text-slate-800'
                      }`}
                    >
                      <div className="text-xs font-bold">{t('Customer Wallet')}</div>
                      <div className="mt-0.5 text-[11px] opacity-80">
                        {t('Use your account balance for this consultation')}
                      </div>
                    </button>
                  ) : (
                    <Link
                      to="/customer-wallet"
                      className="rounded-2xl border border-slate-200 bg-[#FAF8F5] p-3.5 text-left text-slate-800 transition hover:border-[#C59B27]"
                    >
                      <div className="text-xs font-bold">{t('Have a customer wallet?')}</div>
                      <div className="mt-0.5 text-[11px] opacity-80">
                        {t('Sign in or create an optional customer account')}
                      </div>
                    </Link>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{t(error)}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || womenOfferStatus === 'pending'}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C59B27] px-6 py-3.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-[#B2891E] disabled:opacity-60"
            >
              <CreditCard className="h-4 w-4" />
              {loading
                ? t('Submitting request...')
                : womenOfferStatus === 'pending'
                  ? t('Waiting for Offer Review')
                  : isFreeService
                  ? t('Confirm Free Compassion Consultation')
                  : gateway === 'wallet'
                    ? `Pay ₹${bookingAmountInr} from Customer Wallet`
                    : 'Send consultation request'}
            </button>
          </form>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-3xl bg-[#0F172A] p-6 text-white shadow-lg">
              <div className="text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
                Order Summary
              </div>
              {activeService && (
                <>
                  <h2 className="font-display mt-2 text-2xl font-bold">
                    {bookingServiceTitle}
                  </h2>
                  <p className="mt-2 text-xs text-slate-300">{activeService.description}</p>
                  <div className="mt-5 border-t border-slate-800 pt-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Duration</span>
                      <span className="font-semibold">{bookingDurationMinutes} mins</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-base">
                      <span className="text-slate-400">Consultation Fee</span>
                      <span className="font-bold text-[#E6C76B]">
                        {isFreeService
                          ? '₹0 (Hardship Waiver)'
                          : `₹${bookingAmountInr.toLocaleString('en-IN')} INR`}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 text-xs leading-relaxed text-slate-600">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Globe2 className="h-4 w-4 text-[#8F6B12]" />
                <span>Payment information</span>
              </div>
              <ul className="mt-3 space-y-2">
                <li>
                  <strong>Paid consultations:</strong> Submit a request and our team will contact you to arrange payment. Your appointment is not confirmed until payment is reviewed.
                </li>
                <li>
                  <strong>QR payment:</strong> Submit your request first, then scan the QR below and include the reference shown on your confirmation in the UPI note. Payment is confirmed manually.
                </li>
                <li>
                  <strong>Wallet:</strong> Existing customer wallet balances can still be used. New wallet recharges are temporarily unavailable.
                </li>
              </ul>
              <div className="mt-4 flex items-center gap-1.5 text-[11px] text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
                <span>Email updates are sent when delivery is configured.</span>
              </div>
              {!isFreeService && gateway === 'manual' && (
                <div className="mt-4">
                  <PaymentQr amountInr={bookingAmountInr} />
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}