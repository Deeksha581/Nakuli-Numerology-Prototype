
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Phone,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

type AuthMode = 'login' | 'register';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: unknown) => void) => void;
    };
  }
}

function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function StudentAuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>('register');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [course, setCourse] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [coursePrices, setCoursePrices] = useState<Record<string, { priceInr: number; priceIsDraft: boolean }>>({
    'Numerology Basics': { priceInr: 999, priceIsDraft: true },
    'Advanced Numerology': { priceInr: 2999, priceIsDraft: true },
    'Chaldean Numerology': { priceInr: 2499, priceIsDraft: true },
    'Vedic Numerology': { priceInr: 2499, priceIsDraft: true },
    'Lo Shu Grid': { priceInr: 1499, priceIsDraft: true },
  });

  useEffect(() => {
    fetch('/api/students/courses')
      .then((response) => {
        if (!response.ok) throw new Error('Course list is temporarily unavailable.');
        return response.json();
      })
      .then((data) => {
        const prices = Object.fromEntries((data.courses || []).map((item: { title: string; priceInr: number; priceIsDraft: boolean }) => [item.title, { priceInr: item.priceInr, priceIsDraft: item.priceIsDraft }]));
        if (Object.keys(prices).length) setCoursePrices(prices);
      })
      .catch(() => { /* Keep the local catalog so course selection still works while the API reconnects. */ });
  }, []);

  const inputClass =
    'w-full rounded-xl border border-[#806522]/50 bg-[#080D18] py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-[#E6C76B] focus:ring-1 focus:ring-[#E6C76B]/30';

  function changeMode(newMode: AuthMode) {
    setMode(newMode);
    setError('');
    setMessage('');
  }


  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim() || !phone.trim() || !course) {
        setError('Please complete all required fields.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError('Please enter a valid email address.');
        return;
      }

      if (!/^\d{10}$/.test(phone)) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
      }

      if (password.length < 8) {
        setError('Password must contain at least 8 characters.');
        return;
      }

      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (mode === 'register') {
        const orderResponse = await fetch('/api/students/course-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fullName: fullName.trim(), email: email.trim().toLowerCase(), phone, course }),
        });
        const order = await orderResponse.json();
        if (!orderResponse.ok) throw new Error(order.error || 'Could not start course payment.');
        if (!(await loadRazorpay()) || !window.Razorpay) throw new Error('Razorpay checkout could not be loaded. Please try again.');

        await new Promise<void>((resolve, reject) => {
          const checkout = new window.Razorpay!({
            key: order.razorpayKeyId,
            amount: order.amount * 100,
            currency: order.currency,
            name: 'Nagaika, Nakuli Numerology',
            description: `${order.course} course${order.priceIsDraft ? ' · draft demo price' : ''}`,
            order_id: order.orderId,
            prefill: { name: fullName.trim(), email: email.trim().toLowerCase(), contact: phone },
            theme: { color: '#C59B27' },
            handler: async (payment: { razorpay_order_id?: string; razorpay_payment_id?: string; razorpay_signature?: string }) => {
              try {
                const verificationResponse = await fetch('/api/students/course-payment/verify', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    fullName: fullName.trim(), email: email.trim().toLowerCase(), phone, course,
                    password, confirmPassword,
                    orderId: payment.razorpay_order_id || order.orderId,
                    paymentId: payment.razorpay_payment_id,
                    signature: payment.razorpay_signature,
                  }),
                });
                const result = await verificationResponse.json();
                if (!verificationResponse.ok) throw new Error(result.error || 'Payment verification failed.');
                localStorage.setItem('studentToken', result.token);
                localStorage.setItem('studentData', JSON.stringify(result.student));
                navigate('/student-dashboard');
                resolve();
              } catch (verificationError) {
                reject(verificationError);
              }
            },
            modal: { ondismiss: () => resolve() },
          });
          checkout.open();
        });
        return;
      }
      const endpoint =
        '/api/students/login';

      const requestBody = { email: email.trim().toLowerCase(), password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed. Please try again.');
      }

      localStorage.setItem('studentToken', data.token);
      localStorage.setItem(
        'studentData',
        JSON.stringify(data.student)
      );
      navigate('/student-dashboard');

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to connect to the server.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080D18] px-4 py-12 text-white sm:px-6">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-[#C59B27]/30 bg-[#111B2D] shadow-2xl lg:grid-cols-2">

        {/* LEFT BRANDING PANEL */}
        <section className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#17243A] via-[#111B2D] to-[#080D18] p-8 sm:p-12">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-[#C59B27]/20" />
          <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full border border-[#C59B27]/20" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C59B27]/60 bg-[#080D18]">
                <Sparkles className="text-[#E6C76B]" size={23} />
              </div>

              <div>
                <h1 className="font-serif text-xl font-bold text-[#F3E5AB]">
                  Nagika, Nakuli
                </h1>
                <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#E6C76B]">
                  Numerology Consultancy
                </p>
              </div>
            </div>

            <div className="mt-20">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/30 bg-[#080D18]/50 px-4 py-2 text-xs text-[#E6C76B]">
                <GraduationCap size={16} />
                Student Learning Portal
              </span>

              <h2 className="mt-7 max-w-md font-serif text-4xl font-bold leading-tight text-[#F3E5AB] sm:text-5xl">
                Learn. Grow.
                <span className="block text-[#E6C76B]">
                  Discover Your Potential.
                </span>
              </h2>

              <p className="mt-6 max-w-md text-sm leading-7 text-[#B9C2D0]">
                Welcome to the Nagika Student Learning Portal.
                Access your courses, learning resources, online
                classes and personal learning journey in one place.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-16 space-y-4">
            {[
              'Access your learning modules',
              'Track your academic progress',
              'Join online classes and study groups',
              'View assessments and performance reports',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-[#B9C2D0]">
                <ShieldCheck size={17} className="shrink-0 text-[#E6C76B]" />
                {item}
              </div>
            ))}
          </div>

          <p className="relative z-10 mt-12 text-xs text-slate-500">
            © {new Date().getFullYear()} Nagika, Nakuli Numerology.
          </p>
        </section>

        {/* RIGHT FORM PANEL */}
        <section className="p-6 sm:p-10 lg:p-12">

          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C59B27]/40 bg-[#17243A]">
              <GraduationCap className="text-[#E6C76B]" size={28} />
            </div>

            <h2 className="mt-5 text-2xl font-bold text-[#F3E5AB]">
              Student Portal
            </h2>

            <p className="mt-2 text-sm text-[#B9C2D0]">
              Create your account or sign in to continue.
            </p>
          </div>

          {/* LOGIN / REGISTER TABS */}
          <div className="mt-8 grid grid-cols-2 rounded-xl border border-[#806522]/40 bg-[#080D18] p-1">
            <button
              type="button"
              onClick={() => changeMode('register')}
              className={`rounded-lg py-3 text-sm font-bold transition ${
                mode === 'register'
                  ? 'bg-gradient-to-r from-[#C59B27] to-[#E6C76B] text-[#080D18]'
                  : 'text-[#B9C2D0] hover:text-white'
              }`}
            >
              Register
            </button>

            <button
              type="button"
              onClick={() => changeMode('login')}
              className={`rounded-lg py-3 text-sm font-bold transition ${
                mode === 'login'
                  ? 'bg-gradient-to-r from-[#C59B27] to-[#E6C76B] text-[#080D18]'
                  : 'text-[#B9C2D0] hover:text-white'
              }`}
            >
              Login
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">

            {mode === 'register' && (
              <>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#F3E5AB]">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 text-[#E6C76B]" size={17} />
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#F3E5AB]">
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-3.5 text-[#E6C76B]" size={17} />
                    <input
                      required
                      type="tel"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 10-digit mobile number"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#F3E5AB]">
                    Select Course *
                  </label>
                  <div className="relative">
                    <BookOpen className="absolute left-4 top-3.5 text-[#E6C76B]" size={17} />
                    <select
                      required
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      className={`${inputClass} appearance-none`}
                    >
                      <option value="">Select a course</option>
                      {Object.entries(coursePrices).map(([title, pricing]) => (
                        <option value={title} key={title}>{title} · ₹{pricing.priceInr}</option>
                      ))}
                    </select>
                  </div>
                  {course && coursePrices[course] && (
                    <p className="mt-2 text-xs text-[#E6C76B]">
                      Course fee: ₹{coursePrices[course].priceInr}. {coursePrices[course].priceIsDraft ? 'Draft demo price; checkout requires Razorpay test keys.' : 'Pay securely before account creation.'}
                    </p>
                  )}
                </div>
              </>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#F3E5AB]">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 text-[#E6C76B]" size={17} />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#F3E5AB]">
                Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 text-[#E6C76B]" size={17} />
                <input
                  required
                  minLength={8}
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3.5 text-slate-400 hover:text-[#E6C76B]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {mode === 'register' && (
                <p className="mt-2 text-xs text-slate-500">
                  Use at least 8 characters.
                </p>
              )}
            </div>

            {mode === 'register' && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#F3E5AB]">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 text-[#E6C76B]" size={17} />
                  <input
                    required
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-3.5 text-slate-400 hover:text-[#E6C76B]"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => setMessage('Password recovery will be connected in the authentication setup.')}
                  className="text-xs font-semibold text-[#E6C76B] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            {error && (
              <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            {message && (
              <div role="status" className="rounded-xl border border-[#C59B27]/40 bg-[#C59B27]/10 p-3 text-sm leading-6 text-[#F3E5AB]">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-4 text-sm font-extrabold text-[#080D18] shadow-lg shadow-[#C59B27]/10 transition hover:-translate-y-0.5"
            >
              {isSubmitting ? 'Please wait…' : mode === 'register' ? `Pay ₹${coursePrices[course]?.priceInr ?? '—'} & Create Account` : 'Login to Student Portal'}
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="mt-7 text-center text-xs leading-6 text-slate-500">
            By continuing, you agree to follow the student portal's
            terms and learning guidelines.
          </p>

          <div className="mt-7 border-t border-white/10 pt-6 text-center">
            <p className="text-xs text-[#B9C2D0]">
              {mode === 'register'
                ? 'Already have a student account?'
                : "Don't have a student account?"}
            </p>

            <button
              type="button"
              onClick={() => changeMode(mode === 'register' ? 'login' : 'register')}
              className="mt-2 text-sm font-bold text-[#E6C76B] hover:underline"
            >
              {mode === 'register' ? 'Login here' : 'Register as a new student'}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
