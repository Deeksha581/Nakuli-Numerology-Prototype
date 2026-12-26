import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LogOut, Wallet } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

type WalletTransaction = {
  id: number;
  type: string;
  amountPaise: number;
  status: string;
  description: string;
  createdAt: string;
};

export function CustomerWalletPage() {
  const { t } = useLanguage();
  const [token, setToken] = useState(() => localStorage.getItem('customerToken') || '');
  const [customer, setCustomer] = useState<{ full_name?: string; email?: string; phone?: string }>(() => {
    try { return JSON.parse(localStorage.getItem('customerData') || '{}'); } catch { return {}; }
  });
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [balancePaise, setBalancePaise] = useState(0);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchWallet = async (sessionToken: string) => {
    const response = await fetch('/api/customers/wallet', {
      headers: { Authorization: `Bearer ${sessionToken}` },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not load your wallet.');
    setBalancePaise(data.balancePaise || 0);
    setTransactions(data.transactions || []);
  };

  useEffect(() => {
    if (token) void fetchWallet(token).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : 'Could not load your wallet.');
    });
  }, [token]);

  const authenticate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch(`/api/customers/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: name,
          email: email.trim().toLowerCase(),
          phone,
          password,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not sign in.');
      localStorage.setItem('customerToken', data.token);
      localStorage.setItem('customerData', JSON.stringify(data.customer));
      setCustomer(data.customer);
      setToken(data.token);
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally {
      setBusy(false);
    }
  };

  const signOut = () => {
    localStorage.removeItem('customerToken');
    localStorage.removeItem('customerData');
    setToken('');
    setCustomer({});
    setBalancePaise(0);
    setTransactions([]);
  };

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 text-white sm:px-6">
      <header className="text-center">
        <Wallet className="mx-auto text-[#E6C76B]" size={32} />
        <h1 className="mt-3 font-display text-4xl font-bold">{t('Customer Wallet')}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-300">
          {t('Use existing wallet credit for paid consultation bookings. New wallet recharges are temporarily unavailable.')}
        </p>
      </header>

      {!token ? (
        <section className="mx-auto mt-8 max-w-xl rounded-3xl border border-[#C59B27]/30 bg-[#111B2D] p-6 sm:p-8">
          <div className="mb-5 flex gap-2">
            {(['login', 'register'] as const).map((value) => (
              <button key={value} type="button" onClick={() => { setMode(value); setError(''); }} className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize ${mode === value ? 'bg-[#C59B27] text-slate-950' : 'border border-white/10 text-slate-300'}`}>{t(value === 'login' ? 'Sign in' : 'Register')}</button>
            ))}
          </div>
          <form onSubmit={authenticate} className="space-y-4">
            {mode === 'register' && <>
              <label className="block text-sm font-semibold text-white">{t('Full name')}<input required autoComplete="name" minLength={2} maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder={t('Enter your full name')} className="mt-2 w-full rounded-xl border border-slate-500 bg-[#080D18] px-4 py-3 text-base text-white placeholder:text-slate-400" /></label>
              <label className="block text-sm font-semibold text-white">{t('Mobile number')}<input required autoComplete="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, ''))} placeholder={t('Enter 10-digit mobile number')} className="mt-2 w-full rounded-xl border border-slate-500 bg-[#080D18] px-4 py-3 text-base text-white placeholder:text-slate-400" /></label>
            </>}
            <label className="block text-sm font-semibold text-white">{t('Email')}<input required autoComplete="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t('Enter your email address')} className="mt-2 w-full rounded-xl border border-slate-500 bg-[#080D18] px-4 py-3 text-base text-white placeholder:text-slate-400" /></label>
            <label className="block text-sm font-semibold text-white">{t('Password')}<input required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={8} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={t('Enter your password')} className="mt-2 w-full rounded-xl border border-slate-500 bg-[#080D18] px-4 py-3 text-base text-white placeholder:text-slate-400" /></label>
            {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
            <button disabled={busy} className="w-full rounded-xl bg-[#E6C76B] px-5 py-3 font-bold text-slate-950 disabled:opacity-60">{busy ? t('Please wait…') : mode === 'login' ? t('Sign in to customer wallet') : t('Create customer account')}</button>
          </form>
          <p className="mt-4 text-xs leading-5 text-slate-400">{t('Your customer account is separate from the student course portal. Never share your password or payment credentials.')}</p>
        </section>
      ) : (
        <section className="mt-8 rounded-3xl border border-[#C59B27]/30 bg-[#111B2D] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><p className="text-xs uppercase tracking-[0.2em] text-[#E6C76B]">{t('Hello,')} {customer.full_name || t('Customer')}</p><p className="mt-2 font-display text-4xl font-bold">₹{(balancePaise / 100).toLocaleString('en-IN')}</p><p className="mt-1 text-sm text-slate-400">{t('Available wallet balance')}</p></div>
            <button type="button" onClick={signOut} className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300"><LogOut size={15} /> {t('Sign out')}</button>
          </div>
          <p className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/10 p-3 text-xs text-amber-100">
            {t('Wallet recharges are temporarily unavailable. Existing balances can still be used for bookings.')}
          </p>
          {error && <p role="alert" className="mt-4 text-sm text-rose-300">{error}</p>}
          {message && <p role="status" className="mt-4 text-sm text-emerald-300">{message}</p>}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
            <div><h2 className="font-semibold">{t('Use wallet for a consultation')}</h2><p className="mt-1 text-xs text-slate-400">{t('Wallet checkout is available for paid personal consultations; free services and basic calculators remain free.')}</p></div>
            <Link to="/enquiry" className="inline-flex items-center gap-2 rounded-xl border border-[#C59B27]/60 px-4 py-2.5 text-sm font-semibold text-[#F3E5AB]">{t('Choose a service')} <ArrowRight size={15} /></Link>
          </div>
          {transactions.length > 0 && <div className="mt-6 border-t border-white/10 pt-5"><h2 className="text-sm font-semibold">{t('Recent activity')}</h2><ul className="mt-3 space-y-2">{transactions.map((item) => <li key={item.id} className="flex justify-between gap-3 text-xs text-slate-400"><span>{t(item.description || item.type)} · {t(item.status.toLowerCase())}</span><span className={item.type === 'DEBIT' ? 'text-rose-300' : 'text-emerald-300'}>{item.type === 'DEBIT' ? '−' : '+'}₹{(item.amountPaise / 100).toLocaleString('en-IN')}</span></li>)}</ul></div>}
          <p className="mt-6 text-[11px] leading-5 text-slate-500">{t('Wallet credit can be used only for Nakuli consultation services. Refunds, cancellations, and wallet terms must follow the published policy. Confirm applicable terms before recharging.')}</p>
        </section>
      )}
    </main>
  );
}
