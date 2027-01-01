import { useState, useEffect } from 'react';
import { Youtube, Lock, Unlock, CheckCircle, ArrowRight, Download, ExternalLink } from 'lucide-react';
import { api, type CalculatorUnlockRequest } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';

interface YouTubeSubscriptionGateProps {
  /** Unique identifier for this gate (used for tracking unlock status) */
  gateId: string;
  /** Title of the content being gated */
  contentTitle: string;
  /** Description of what the user will get after unlocking */
  contentDescription: string;
  /** Callback when user successfully unlocks (e.g., trigger PDF download) */
  onUnlock: () => void;
  /** YouTube channel URL to subscribe to */
  youtubeUrl?: string;
  /** Price in INR for the download unlock */
  price?: number;
  /** Custom button text for the unlock action */
  unlockButtonText?: string;
  /** Whether the gate is already unlocked (e.g., from previous payment) */
  initiallyUnlocked?: boolean;
}

export function YouTubeSubscriptionGate({
  gateId,
  contentTitle,
  contentDescription,
  onUnlock,
  youtubeUrl = 'https://www.youtube.com/@nakshatranumerology',
  price = 20,
  unlockButtonText,
  initiallyUnlocked = false,
}: YouTubeSubscriptionGateProps) {
  const { t } = useLanguage();
  const [step, setStep] = useState<'subscribe' | 'pay' | 'pending' | 'unlocked'>(
    initiallyUnlocked ? 'unlocked' : 'subscribe'
  );
  const [paymentInitiated, setPaymentInitiated] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [paymentRequest, setPaymentRequest] = useState<CalculatorUnlockRequest | null>(null);
  const [paymentError, setPaymentError] = useState('');
  const [statusCheckError, setStatusCheckError] = useState('');
  const unlockStorageKey = `nakuli-calculator-unlock-v2-${gateId}`;
  const requestStorageKey = `nakuli-calculator-payment-request-${gateId}`;

  useEffect(() => {
    try {
      localStorage.removeItem(`nakuli-unlock-${gateId}`);
      if (initiallyUnlocked || localStorage.getItem(unlockStorageKey) === 'true') {
        setStep('unlocked');
        return;
      }

      const savedRequest = localStorage.getItem(requestStorageKey);
      if (!savedRequest) return;
      const parsed = JSON.parse(savedRequest) as { id?: unknown; token?: unknown };
      if (
        typeof parsed.id === 'number' &&
        Number.isSafeInteger(parsed.id) &&
        typeof parsed.token === 'string' &&
        /^[a-f0-9]{64}$/i.test(parsed.token)
      ) {
        setPaymentRequest({ id: parsed.id, token: parsed.token, status: 'PENDING' });
        setStep('pending');
      } else {
        localStorage.removeItem(requestStorageKey);
      }
    } catch (error) {
      console.error('Unable to restore the calculator payment request:', error);
      setPaymentError(t('Could not restore payment status. Submit your request again from this browser.'));
      setStep('pay');
    }
  }, [gateId, initiallyUnlocked, requestStorageKey, t, unlockStorageKey]);

  const handleSubscribeClick = () => {
    window.open(youtubeUrl, '_blank', 'noopener,noreferrer');
    setTimeout(() => {
      if (window.confirm(t('Did you subscribe to our YouTube channel? Click OK to continue to payment.'))) {
        setStep('pay');
      }
    }, 2000);
  };

  const handlePaymentClick = () => {
    setPaymentError('');
    setShowPaymentModal(true);
  };

  const handlePaymentConfirm = async () => {
    if (!transactionId.trim()) {
      alert(t('Please enter the Transaction ID (UTR) from your UPI payment.'));
      return;
    }
    setPaymentInitiated(true);
    setPaymentError('');
    try {
      const request = await api.createCalculatorUnlockRequest({
        gateId,
        amountInr: price,
        paymentReference: transactionId.trim(),
      });
      setPaymentRequest(request);
      setStep('pending');
      setShowPaymentModal(false);
      try {
        localStorage.setItem(requestStorageKey, JSON.stringify({ id: request.id, token: request.token }));
      } catch (error) {
        console.error('Unable to save the pending calculator payment request:', error);
        setPaymentError(t('Keep this page open while the payment is reviewed.'));
      }
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : t('Could not submit the payment request.'));
    } finally {
      setPaymentInitiated(false);
    }
  };

  useEffect(() => {
    if (step !== 'pending' || !paymentRequest) return;
    let active = true;
    const checkPaymentStatus = async () => {
      try {
        const { status } = await api.getCalculatorUnlockRequestStatus(paymentRequest.id, paymentRequest.token);
        if (!active) return;
        setStatusCheckError('');
        if (status === 'APPROVED') {
          try {
            localStorage.setItem(unlockStorageKey, 'true');
            localStorage.removeItem(requestStorageKey);
          } catch (error) {
            console.error('Unable to save calculator payment approval:', error);
          }
          setPaymentRequest(null);
          setStep('unlocked');
        } else if (status === 'REJECTED') {
          try {
            localStorage.removeItem(requestStorageKey);
          } catch (error) {
            console.error('Unable to clear the rejected calculator payment request:', error);
          }
          setPaymentRequest(null);
          setTransactionId('');
          setPaymentError(t('The payment request was declined. Contact the team if you believe this is an error.'));
          setStep('pay');
        }
      } catch (error) {
        if (active) {
          setStatusCheckError(error instanceof Error ? error.message : t('Could not check payment status. Retrying…'));
        }
      }
    };

    void checkPaymentStatus();
    const interval = window.setInterval(() => void checkPaymentStatus(), 10_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [paymentRequest, requestStorageKey, step, t, unlockStorageKey]);

  const handleUnlockClick = () => {
    onUnlock();
  };

  const formatPrice = (amount: number) => `₹${amount}`;

  if (step === 'unlocked') {
    return (
      <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/20">
            <CheckCircle className="h-6 w-6 text-green-400" />
          </div>
          <div>
            <h3 className="font-semibold text-green-300">{t('Unlocked!')}</h3>
            <p className="text-sm text-slate-400">{t('You have access to download')}</p>
          </div>
        </div>
        <button
          onClick={handleUnlockClick}
          className="w-full rounded-xl bg-green-500/20 border border-green-500/50 px-4 py-3 font-semibold text-green-300 transition hover:bg-green-500/30 flex items-center justify-center gap-2"
        >
          <Download className="h-5 w-5" />
          {unlockButtonText || t('Download Now')}
        </button>
      </div>
    );
  }

  if (step === 'pending') {
    return (
      <div className="rounded-2xl border border-[#C59B27]/30 bg-[#0F172A] p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C59B27]/20">
            <Lock className="h-5 w-5 text-[#E6C76B]" />
          </div>
          <div>
            <h3 className="font-semibold text-[#E6C76B]">{t('Payment submitted for review')}</h3>
            <p className="text-sm text-slate-400">{t('Request')} #{paymentRequest?.id}</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-300">
          {t('An admin will match your UPI reference against the AUM Capital account. Your download unlocks here after approval.')}
        </p>
        <p className="mt-3 text-xs leading-5 text-slate-400">
          {t('Keep this page open or return using the same browser. We check for approval every 10 seconds.')}
        </p>
        {statusCheckError && (
          <p role="alert" className="mt-3 text-xs text-amber-300">
            {t('Payment status check failed; retrying:')} {statusCheckError}
          </p>
        )}
        {paymentError && (
          <p role="alert" className="mt-3 text-xs text-amber-300">{paymentError}</p>
        )}
      </div>
    );
  }

  if (step === 'subscribe') {
    return (
      <div className="rounded-2xl border border-[#C59B27]/30 bg-[#0F172A] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C59B27]/20">
            <Youtube className="h-6 w-6 text-[#E6C76B]" />
          </div>
          <div>
            <h3 className="font-semibold text-[#E6C76B]">{t('Step 1: Subscribe to Unlock')}</h3>
            <p className="text-sm text-slate-400">{t('Free calculator results — subscribe for download access')}</p>
          </div>
        </div>

        <div className="mb-4 p-4 rounded-xl bg-[#111B2D] border border-slate-700">
          <h4 className="font-medium text-white mb-2">{contentTitle}</h4>
          <p className="text-sm text-slate-300">{contentDescription}</p>
        </div>

        <button
          onClick={handleSubscribeClick}
          className="w-full rounded-xl bg-gradient-to-r from-red-600 to-red-700 px-4 py-3 font-bold text-white shadow-lg transition hover:brightness-110 flex items-center justify-center gap-2"
        >
          <Youtube className="h-5 w-5" />
          <span>{t('Subscribe on YouTube')}</span>
          <ExternalLink className="h-4 w-4" />
        </button>

        <p className="mt-3 text-center text-xs text-slate-500">
          {t('After subscribing, click "I\'ve Subscribed" to continue to payment step.')}
        </p>

        <button
          onClick={() => {
            if (window.confirm(t('Did you subscribe to our YouTube channel? Click OK to continue.'))) {
              setStep('pay');
            }
          }}
          className="mt-2 w-full rounded-xl border border-slate-600 bg-transparent px-4 py-2.5 font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          {t("I've Subscribed — Continue to Payment")}
        </button>
      </div>
    );
  }

  // Step 2: Payment
  return (
    <div className="rounded-2xl border border-[#C59B27]/30 bg-[#0F172A] p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C59B27]/20">
          <Lock className="h-6 w-6 text-[#E6C76B]" />
        </div>
        <div>
          <h3 className="font-semibold text-[#E6C76B]">{t('Step 2: Unlock Download')}</h3>
          <p className="text-sm text-slate-400">{t('One-time payment for lifetime access to this download')}</p>
        </div>
      </div>

      <div className="mb-4 p-4 rounded-xl bg-[#111B2D] border border-slate-700">
        <h4 className="font-medium text-white mb-2">{contentTitle}</h4>
        <p className="text-sm text-slate-300">{contentDescription}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm text-slate-400">{t('Price:')}</span>
          <span className="text-xl font-bold text-[#E6C76B]">{formatPrice(price)}</span>
        </div>
      </div>

      <div className="mb-4 p-4 rounded-xl bg-slate-900/50 border border-slate-700">
        <h4 className="font-medium text-white mb-3 flex items-center gap-2">
          <Youtube className="h-4 w-4 text-[#E6C76B]" />
          {t('UPI Payment Details')}
        </h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">{t('UPI ID:')}</span>
            <span className="font-mono text-slate-200 break-all">aumcapital.bi@okicici</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">{t('Payee:')}</span>
            <span className="font-medium text-slate-200">AUM Capital</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">{t('Amount:')}</span>
            <span className="font-bold text-[#E6C76B]">{formatPrice(price)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">{t('Reference:')}</span>
            <span className="font-mono text-slate-200">{gateId.toUpperCase()}</span>
          </div>
        </div>
        <a
          href="/payment-qr.jpeg"
          target="_blank"
          rel="noreferrer"
          className="mt-4 block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C76B]"
        >
          <img
            src="/payment-qr.jpeg"
            alt="Scan the AUM Capital UPI QR code to pay aumcapital.bi@okicici"
            className="mx-auto aspect-square w-full max-w-[220px] rounded-xl border border-slate-700 bg-white object-cover"
          />
        </a>
        <p className="mt-3 text-xs text-slate-500">
          {t('Pay via any UPI app (GPay, PhonePe, Paytm, BHIM). Include the reference in notes.')}
        </p>
      </div>

      {paymentError && (
        <p role="alert" className="mb-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
          {paymentError}
        </p>
      )}
      <button
        onClick={handlePaymentClick}
        className="w-full rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-4 py-3 font-bold text-slate-950 shadow-md transition hover:brightness-110 flex items-center justify-center gap-2"
        disabled={paymentInitiated}
      >
        {paymentInitiated ? (
          <>
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
            <span>{t('Submitting payment request...')}</span>
          </>
        ) : (
          <>
            <Unlock className="h-5 w-5" />
            <span>{t('I\'ve Paid — Submit for Review')}</span>
          </>
        )}
      </button>

      {/* Payment review request modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-[#0F172A] border border-[#C59B27]/30 p-6 animate-slide-up">
            <h3 className="mb-4 text-lg font-bold text-white">{t('Submit Payment for Review')}</h3>
            <p className="mb-4 text-sm text-slate-400">
              {t('Enter the UPI transaction reference from your payment confirmation. An admin will verify it before access is granted.')}
            </p>
            <input
              type="text"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value.toUpperCase())}
              placeholder="T123456789012"
              className="w-full mb-4 rounded-xl bg-[#111B2D] border border-slate-700 px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#E6C76B]"
              autoComplete="off"
              maxLength={20}
            />
            {paymentError && (
              <p role="alert" className="mb-4 text-sm text-rose-300">{paymentError}</p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 rounded-xl border border-slate-600 bg-transparent px-4 py-2.5 font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                {t('Cancel')}
              </button>
              <button
                onClick={handlePaymentConfirm}
                className="flex-1 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-4 py-2.5 font-bold text-slate-950 transition hover:brightness-110"
                disabled={paymentInitiated || !transactionId.trim()}
              >
                {paymentInitiated ? t('Submitting...') : t('Submit for Review')}
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="mt-4 text-center text-xs text-slate-500">
        {t('Your download unlocks only after an admin confirms the payment.')}
      </p>

      <button
        onClick={() => setStep('subscribe')}
        className="mt-2 w-full rounded-xl border border-slate-600 bg-transparent px-4 py-2 font-medium text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
      >
        <ArrowRight className="h-4 w-4 mr-1" />
        {t('Back to Subscribe Step')}
      </button>
    </div>
  );
}

export function DownloadGate({
  gateId,
  title,
  description,
  onDownload,
  youtubeUrl = 'https://www.youtube.com/@nakshatranumerology',
  price = 20,
}: {
  gateId: string;
  title: string;
  description: string;
  onDownload: () => void;
  youtubeUrl?: string;
  price?: number;
}) {
  return (
    <YouTubeSubscriptionGate
      gateId={gateId}
      contentTitle={title}
      contentDescription={description}
      onUnlock={onDownload}
      youtubeUrl={youtubeUrl}
      price={price}
    />
  );
}