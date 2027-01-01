import { useEffect, useState, type FormEvent } from 'react';
import { CalendarDays, CheckCircle2, Clock3, Video, AlertCircle, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api, type ZoomSessionItem } from '../api/client';
import { useLanguage } from '../i18n/LanguageContext';

export function ZoomSessionsPage() {
  const { t } = useLanguage();
  const [sessions, setSessions] = useState<ZoomSessionItem[]>([]);
  const [selected, setSelected] = useState<ZoomSessionItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<{ title: string; startsAt: string; durationMinutes: number; meetingUrl: string } | null>(null);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', question: '' });
  const [apiUnavailable, setApiUnavailable] = useState(false);

  const loadSessions = async () => {
    setLoading(true);
    try {
      const result = await api.getZoomSessions();
      setSessions(result.sessions);
      setApiUnavailable(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Zoom sessions.');
      setApiUnavailable(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadSessions(); }, []);

  const submitBooking = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setError('');
    try {
      const result = await api.bookZoomSession(selected.id, form);
      setBooking(result.booking);
      setSelected(null);
      await loadSessions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to book this session.');
      await loadSessions();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#080D18] px-4 py-12 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#111B2D] px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
            <Video size={15} /> Online appointments
          </span>
          <h1 className="mt-5 font-display text-3xl font-bold text-[#F3E5AB] sm:text-5xl">{t('Online Numerology Consultation')}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#B9C2D0]">
            {t('Check the listed Zoom appointments and choose a session that suits you. If none are available, send an enquiry to ask about an appointment.')}
          </p>
        </div>

        {booking ? (
          <section className="mx-auto mt-10 max-w-2xl rounded-3xl border border-emerald-400/40 bg-[#111B2D] p-7 text-center">
            <CheckCircle2 className="mx-auto text-emerald-400" size={40} />
            <h2 className="mt-4 text-2xl font-bold text-[#F3E5AB]">Your Zoom session is booked</h2>
            <p className="mt-3 text-sm text-slate-300">{booking.title} · {new Date(booking.startsAt).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })} · {booking.durationMinutes} minutes</p>
            <a href={booking.meetingUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex rounded-xl bg-[#E6C76B] px-6 py-3 font-bold text-slate-950 hover:bg-[#C59B27]">Join Zoom Meeting</a>
            <p className="mt-3 text-xs text-slate-400">We also sent the meeting details to your email and phone when those notification services are configured.</p>
            <button type="button" onClick={() => setBooking(null)} className="mt-5 block w-full text-sm text-[#E6C76B] underline">Book another session</button>
          </section>
        ) : (
          <>
            {error && <p role="alert" className="mx-auto mt-6 max-w-2xl rounded-xl border border-rose-400/40 bg-rose-950/40 p-3 text-sm text-rose-200">{error}</p>}

            {apiUnavailable && (
              <section className="mx-auto mt-10 max-w-2xl rounded-2xl border border-amber-500/40 bg-amber-950/30 p-7 text-center">
                <WifiOff className="mx-auto text-amber-400" size={40} />
                <h2 className="mt-4 text-xl font-bold text-amber-300">Zoom Sessions Unavailable (Local Development)</h2>
                <p className="mt-3 text-sm text-slate-300">The Zoom sessions API requires a backend server. This feature works when deployed with a configured database.</p>
                <p className="mt-2 text-xs text-slate-400">For local testing, sessions will appear once the backend is running.</p>
                <Link to="/enquiry" className="mt-5 inline-flex rounded-xl border border-[#C59B27] px-5 py-2.5 text-sm font-semibold text-[#E6C76B]">Request an appointment via enquiry</Link>
              </section>
            )}

            <section className="mt-10 grid gap-4 md:grid-cols-2">
              {loading ? <p className="text-center text-slate-400 md:col-span-2">Loading available sessions…</p> : sessions.length === 0 && !apiUnavailable ? (
                <div className="rounded-2xl border border-white/10 bg-[#111B2D] p-7 text-center md:col-span-2">
                  <CalendarDays className="mx-auto text-[#E6C76B]" size={32} />
                  <h2 className="mt-3 text-xl font-bold">No open Zoom sessions yet</h2>
                  <p className="mt-2 text-sm text-slate-400">Please check back later or request an appointment.</p>
                  <Link to="/enquiry" className="mt-5 inline-flex rounded-xl border border-[#C59B27] px-5 py-2.5 text-sm font-semibold text-[#E6C76B]">Request an appointment</Link>
                </div>
              ) : sessions.map((session) => (
                <article key={session.id} className="rounded-2xl border border-[#C59B27]/30 bg-[#111B2D] p-6">
                  <h2 className="text-xl font-bold text-[#F3E5AB]">{session.title}</h2>
                  {session.description && <p className="mt-2 text-sm leading-6 text-slate-300">{session.description}</p>}
                  <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} className="text-[#E6C76B]" />{new Date(session.starts_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                    <span className="inline-flex items-center gap-1.5"><Clock3 size={14} className="text-[#E6C76B]" />{session.duration_minutes} minutes</span>
                  </div>
                  <p className="mt-3 text-xs text-emerald-300">{session.spots_remaining} {session.spots_remaining === 1 ? 'spot' : 'spots'} remaining</p>
                  <button type="button" onClick={() => { setSelected(session); setError(''); }} className="mt-5 rounded-xl bg-[#E6C76B] px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-[#C59B27]">Choose this session</button>
                </article>
              ))}
            </section>

            {selected && (
              <form onSubmit={submitBooking} className="mx-auto mt-8 max-w-2xl space-y-4 rounded-3xl border border-[#C59B27]/40 bg-[#111B2D] p-6 sm:p-8">
                <h2 className="text-xl font-bold text-[#F3E5AB]">Reserve: {selected.title}</h2>
                <p className="text-xs text-slate-400">{new Date(selected.starts_at).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}</p>
                <label className="block text-sm">Full name<input required autoComplete="name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-600 bg-[#080D18] px-3.5 py-3" /></label>
                <label className="block text-sm">Email<input required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-600 bg-[#080D18] px-3.5 py-3" /></label>
                <label className="block text-sm">Phone<input required type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-600 bg-[#080D18] px-3.5 py-3" /></label>
                <label className="block text-sm">Question for the consultant (optional)<textarea rows={3} maxLength={1500} value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className="mt-1.5 w-full rounded-xl border border-slate-600 bg-[#080D18] px-3.5 py-3" /></label>
                <div className="flex flex-wrap gap-3">
                  <button type="submit" disabled={submitting} className="rounded-xl bg-[#E6C76B] px-6 py-3 font-bold text-slate-950 disabled:opacity-60">{submitting ? 'Booking…' : 'Confirm Zoom Booking'}</button>
                  <button type="button" onClick={() => setSelected(null)} className="rounded-xl border border-slate-600 px-5 py-3 text-sm text-slate-200">Cancel</button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </main>
  );
}
