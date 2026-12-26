import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Award, Bell, BookOpen, CalendarDays, CheckCircle2, CirclePlay, Clock3, Download, LogOut, MessageCircle, Sparkles, ShoppingBag, Wallet } from 'lucide-react';
import { api } from '../api/client';
import { PaymentQr } from '../components/PaymentQr';

type CourseCatalogItem = { title: string; priceInr: number; level: string; priceIsDraft: boolean };
type StudentAnnouncement = { id: number; title: string; body: string; createdAt: string };
type StudentCertificate = { status: string; certificateCode: string | null; adminNote: string | null; requestedAt: string; reviewedAt: string | null };

function requireStudentSession(response: Response): Response {
  if (response.status !== 401) return response;
  localStorage.removeItem('studentToken');
  localStorage.removeItem('studentData');
  if (window.location.pathname !== '/student-login') {
    window.location.replace('/student-login');
  }
  throw new Error('Your student session expired. Please log in again.');
}

export type LessonModule = { id: string; title: string; lesson: string; activity: string; search: string };
export const tracks: Record<string, { category: string; modules: LessonModule[] }> = {
  'Numerology Basics': { category: 'Foundations', modules: [
    { id: 'numerology-foundations', title: 'Numerology foundations', lesson: 'Learn how numbers are reduced, what master numbers are, and how to keep a clear calculation worksheet.', activity: 'Reduce three sample dates and show every calculation step.', search: 'numerology number reduction beginner lesson' },
    { id: 'birth-number-life-path', title: 'Birth number & life path', lesson: 'Compare the day-of-birth number with the full-date life path and note where their themes differ.', activity: 'Create a one-page birth number and life path reading for a sample date.', search: 'birth number life path numerology lesson' },
    { id: 'personal-year-cycles', title: 'Personal year cycles', lesson: 'Calculate a personal year and map the number to a practical yearly reflection plan.', activity: 'Prepare a 12-month reflection calendar for one sample personal year.', search: 'personal year numerology cycle lesson' },
    { id: 'reading-practice', title: 'Reading practice', lesson: 'Combine the core numbers into a balanced reading, separating observation from advice.', activity: 'Write a short practice reading and explain the calculations behind it.', search: 'numerology reading practice case study' },
  ] },
  'Advanced Numerology': { category: 'Professional Practice', modules: [
    { id: 'compound-numbers', title: 'Compound numbers', lesson: 'Study compound number notation and compare the compound value with its reduced root.', activity: 'Build a reference sheet of compound numbers and interpretations for class review.', search: 'advanced numerology compound numbers lesson' },
    { id: 'name-analysis-methods', title: 'Name analysis methods', lesson: 'Practice consistent name spelling, letter mapping, and transparent calculation notes.', activity: 'Compare two sample name spellings and document each calculation.', search: 'advanced name numerology analysis lesson' },
    { id: 'timing-cycles', title: 'Timing & cycles', lesson: 'Bring personal year themes together with date-based cycles to make a structured timeline.', activity: 'Create a sample 3-year cycle map with reflection questions.', search: 'numerology timing cycles advanced lesson' },
    { id: 'client-case-studies', title: 'Client case studies', lesson: 'Use a repeatable intake, calculation, and summary process while protecting client privacy.', activity: 'Write a sample case report using fictional details only.', search: 'numerology client case study advanced' },
  ] },
  'Chaldean Numerology': { category: 'Name Numerology', modules: [
    { id: 'chaldean-chart', title: 'Chaldean number chart', lesson: 'Learn the Chaldean letter-to-number chart and how to apply it consistently to a name.', activity: 'Create a letter chart and calculate two fictional names.', search: 'Chaldean numerology chart lesson' },
    { id: 'name-vibration', title: 'Name vibration calculation', lesson: 'Calculate first, middle, and family name values separately before reviewing the total.', activity: 'Make a name worksheet that shows each name segment and its total.', search: 'Chaldean name vibration calculation tutorial' },
    { id: 'compound-number-meanings', title: 'Compound number meanings', lesson: 'Read compound values alongside their root values and explain interpretations carefully.', activity: 'Prepare a comparison table for four fictional compound totals.', search: 'Chaldean compound numbers meaning lesson' },
    { id: 'name-correction', title: 'Name correction workshop', lesson: 'Explore spelling variations as a learning exercise and record the arithmetic behind each option.', activity: 'Compare fictional spellings; explain that numerology is interpretive, not guaranteed outcomes.', search: 'Chaldean numerology name correction workshop' },
  ] },
  'Vedic Numerology': { category: 'Traditional Systems', modules: [
    { id: 'planetary-numbers', title: 'Planetary number relationships', lesson: 'Study number and planetary associations used in the course and build a reference map.', activity: 'Create a number-to-planet study chart from your class notes.', search: 'Vedic numerology planetary numbers lesson' },
    { id: 'birth-date-reading', title: 'Birth date interpretation', lesson: 'Read birth-date components step by step and compare the individual number with the full date.', activity: 'Prepare a worked example using a fictional birth date.', search: 'Vedic numerology birth date analysis lesson' },
    { id: 'number-remedies', title: 'Number remedies', lesson: 'Review traditional suggestions as cultural practices and avoid promising specific results.', activity: 'Write a responsible guidance note that clearly separates tradition from certainty.', search: 'Vedic numerology number remedies lesson' },
    { id: 'integrated-readings', title: 'Integrated readings', lesson: 'Combine the course number framework with a clear, respectful, and evidence-aware consultation structure.', activity: 'Draft a fictional reading with calculations, limitations, and reflection prompts.', search: 'Vedic numerology integrated reading tutorial' },
  ] },
  'Lo Shu Grid': { category: 'Numerology Systems', modules: [
    { id: 'build-lo-shu-grid', title: 'Build the Lo Shu grid', lesson: 'Place birth-date digits into the traditional grid layout and keep repeated digits visible.', activity: 'Draw and complete a grid for a fictional birth date.', search: 'Lo Shu grid numerology build tutorial' },
    { id: 'missing-repeated-numbers', title: 'Missing and repeated numbers', lesson: 'Identify absent and repeated digits, then record possible interpretations as study prompts.', activity: 'Compare two fictional grids and list observations without making predictions.', search: 'Lo Shu grid missing repeated numbers lesson' },
    { id: 'grid-arrows-patterns', title: 'Arrows and patterns', lesson: 'Explore rows, columns, and diagonals in the grid and note how the method describes patterns.', activity: 'Mark visible lines on a sample grid and explain each calculation.', search: 'Lo Shu grid arrows patterns tutorial' },
    { id: 'grid-reading-practice', title: 'Practical chart reading', lesson: 'Present a grid reading in a structured way: calculations, observations, reflection, and questions.', activity: 'Prepare a short practice reading using fictional data.', search: 'Lo Shu grid reading practice lesson' },
  ] },
};

const YOUTUBE = 'https://www.youtube.com/@NakshatraNumerology';
const TELEGRAM = 'https://t.me/GarudaNakuliNumerologyGroup';

export function StudentDashboardPage() {
  const preview = new URLSearchParams(window.location.search).get('preview') === '1';
  const token = localStorage.getItem('studentToken');
  const student = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('studentData') || '{}') as { id?: number; full_name?: string; email?: string; phone?: string; course_interest?: string }; }
    catch { return {}; }
  }, []);
  const requestedPreviewCourse = new URLSearchParams(window.location.search).get('course') || '';
  const initialCourse = preview && tracks[requestedPreviewCourse]
    ? requestedPreviewCourse
    : student.course_interest || 'Numerology Basics';
  const [courseName, setCourseName] = useState(initialCourse);
  const [enrolledCourses, setEnrolledCourses] = useState<string[]>(preview ? [student.course_interest || 'Numerology Basics'] : []);
  const [enrollmentsLoaded, setEnrollmentsLoaded] = useState(preview);
  const [courseCatalog, setCourseCatalog] = useState<CourseCatalogItem[]>([
    { title: 'Numerology Basics', priceInr: 999, level: 'Beginner', priceIsDraft: true },
    { title: 'Advanced Numerology', priceInr: 2999, level: 'Advanced', priceIsDraft: true },
    { title: 'Chaldean Numerology', priceInr: 2499, level: 'Specialist', priceIsDraft: true },
    { title: 'Vedic Numerology', priceInr: 2499, level: 'Specialist', priceIsDraft: true },
    { title: 'Lo Shu Grid', priceInr: 1499, level: 'Specialist', priceIsDraft: true },
  ]);
  const [purchaseError, setPurchaseError] = useState('');
  const [purchaseMessage, setPurchaseMessage] = useState('');
  const [purchasingCourse, setPurchasingCourse] = useState('');
  const [coursePaymentRequests, setCoursePaymentRequests] = useState<
    Array<{ id: number; courseName: string; amountInr: number; status: string; adminNote: string | null }>
  >([]);
  const [switchingCourse, setSwitchingCourse] = useState(false);
  const [done, setDone] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(`studentProgress:${student.course_interest || 'Numerology Basics'}`) || '[]') as string[]; }
    catch { return []; }
  });
  const [progressMessage, setProgressMessage] = useState('');
  const [announcements, setAnnouncements] = useState<StudentAnnouncement[]>([]);
  const [studentCertificate, setStudentCertificate] = useState<StudentCertificate | null>(null);
  const [certificateMessage, setCertificateMessage] = useState('');
  const [certificateLoading, setCertificateLoading] = useState(false);
  const [contentOverrides, setContentOverrides] = useState<Record<string, Partial<LessonModule>>>({});
  const [walletBalancePaise, setWalletBalancePaise] = useState(0);
  const [walletTransactions, setWalletTransactions] = useState<Array<{ id: number; type: string; amountPaise: number; status: string; description: string; createdAt: string }>>([]);
  const [walletMessage, setWalletMessage] = useState('');
  const activeCourse = tracks[courseName] || tracks['Numerology Basics'];
  const hasCourseAccess = preview || enrolledCourses.includes(courseName);
  const course = {
    ...activeCourse,
    modules: activeCourse.modules.map((module) => ({
      ...module,
      ...contentOverrides[`${courseName}:${module.id}`],
    })),
  };
  const selectPreviewCourse = (nextCourse: string) => {
    if (!tracks[nextCourse]) return;
    setCourseName(nextCourse);
    const url = new URL(window.location.href);
    url.searchParams.set('course', nextCourse);
    window.history.replaceState({}, '', url);
  };
  useEffect(() => {
    fetch('/api/students/content')
      .then((response) => response.ok ? response.json() : null)
      .then((result) => { if (result?.overrides) setContentOverrides(result.overrides); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (preview || !token) return;
    fetch('/api/students/wallet', { headers: { Authorization: `Bearer ${token}` } })
      .then(requireStudentSession)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Could not load wallet balance.')))
      .then((data) => {
        setWalletBalancePaise(data.balancePaise || 0);
        setWalletTransactions(data.transactions || []);
      })
      .catch((error: Error) => setWalletMessage(error.message));
  }, [preview, token]);

  useEffect(() => {
    if (preview || !token) return;
    fetch('/api/students/enrollments', { headers: { Authorization: `Bearer ${token}` } })
      .then(requireStudentSession)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Could not load your course enrollments.')))
      .then((data) => {
        const courses = (data.enrollments || []).map((item: { courseName: string }) => item.courseName);
        setEnrolledCourses(courses);
        setEnrollmentsLoaded(true);
      })
      .catch((error: Error) => { setPurchaseError(error.message); setEnrollmentsLoaded(true); });
    fetch('/api/students/courses')
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Could not load course prices.')))
      .then((data) => { if (data.courses?.length) setCourseCatalog(data.courses); })
      .catch(() => { /* Keep the visible draft catalog while the API reconnects. */ });
    api.getStudentCoursePaymentRequests(token)
      .then((result) => setCoursePaymentRequests(result.requests))
      .catch((error) => setPurchaseError(error instanceof Error ? error.message : 'Could not load course payment requests.'));
  }, [preview, token]);

  useEffect(() => {
    if (preview || !token) return;
    fetch('/api/students/announcements', { headers: { Authorization: `Bearer ${token}` } })
      .then(requireStudentSession)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Could not load announcements.')))
      .then((result) => setAnnouncements(result.announcements || []))
      .catch(() => {});
  }, [preview, token]);

  const refreshCertificate = async () => {
    if (preview || !token) return;
    try {
      const response = await fetch(`/api/students/certificate?course=${encodeURIComponent(courseName)}`, { headers: { Authorization: `Bearer ${token}` } });
      requireStudentSession(response);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not load certificate status.');
      setStudentCertificate(result.certificate || null);
    } catch (error) {
      setCertificateMessage(error instanceof Error ? error.message : 'Could not load certificate status.');
    }
  };

  useEffect(() => {
    setStudentCertificate(null);
    if (!preview && token) void refreshCertificate();
  }, [courseName, preview, token]);

  useEffect(() => {
    if (preview || !token || !enrollmentsLoaded) return;
    if (!enrolledCourses.includes(courseName)) {
      setDone([]);
      setProgressMessage('Course progress will be saved after you enroll in this course.');
      return;
    }
    fetch(`/api/students/progress?course=${encodeURIComponent(courseName)}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(requireStudentSession)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Could not load saved progress.')))
      .then((data) => { setDone(data.completedModules || []); setProgressMessage(''); })
      .catch((error: Error) => setProgressMessage(error.message));
  }, [courseName, enrolledCourses, enrollmentsLoaded, preview, token]);

  useEffect(() => {
    if (preview) {
      try { setDone(JSON.parse(localStorage.getItem(`studentProgress:${courseName}`) || '[]') as string[]); }
      catch { setDone([]); }
    }
  }, [courseName, preview]);

  if (!token && !preview) return <Navigate to="/student-login" replace />;

  const toggle = (module: LessonModule) => setDone((current) => {
    if (!preview && !enrolledCourses.includes(courseName)) {
      setProgressMessage('Course progress will be saved after you enroll in this course.');
      return current;
    }
    const wasDone = current.includes(module.id);
    const next = wasDone ? current.filter((item) => item !== module.id) : [...current, module.id];
    localStorage.setItem(`studentProgress:${courseName}`, JSON.stringify(next));
    if (!preview && token) {
      fetch('/api/students/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ courseName, moduleKey: module.id, completed: !wasDone }),
      }).then(requireStudentSession).then((response) => {
        if (!response.ok) throw new Error('Progress could not be saved to your account.');
        setProgressMessage('Progress saved to your student account.');
      }).catch((error: Error) => setProgressMessage(error.message));
    }
    return next;
  });
  const selectEnrolledCourse = async (nextCourse: string) => {
    if (preview) {
      selectPreviewCourse(nextCourse);
      return;
    }
    if (!token || nextCourse === courseName) return;
    setSwitchingCourse(true);
    setPurchaseError('');
    try {
      const response = await fetch('/api/students/active-course', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ course: nextCourse }),
      });
      requireStudentSession(response);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not switch courses.');
      setCourseName(result.course);
      const storedStudent = JSON.parse(localStorage.getItem('studentData') || '{}');
      localStorage.setItem('studentData', JSON.stringify({ ...storedStudent, course_interest: result.course }));
    } catch (error) {
      setPurchaseError(error instanceof Error ? error.message : 'Could not switch courses.');
    } finally {
      setSwitchingCourse(false);
    }
  };

  const purchaseCourseWithWallet = async (item: CourseCatalogItem) => {
    if (!token || preview) return;
    setPurchaseError('');
    setPurchaseMessage('');
    setPurchasingCourse(item.title);
    try {
      const result = await api.purchaseStudentCourseWithWallet(token, item.title);
      setEnrolledCourses((current) => [...new Set([...current, item.title])]);
      setCourseName(item.title);
      setWalletBalancePaise(result.balancePaise);
      setPurchaseMessage(`${item.title} purchased from your wallet.`);
      localStorage.setItem('studentData', JSON.stringify({ ...student, course_interest: item.title }));
      const wallet = await fetch('/api/students/wallet', { headers: { Authorization: `Bearer ${token}` } }).then(requireStudentSession);
      if (wallet.ok) {
        const walletData = await wallet.json();
        setWalletTransactions(walletData.transactions || []);
      }
    } catch (error) {
      setPurchaseError(error instanceof Error ? error.message : 'Wallet course purchase failed.');
    } finally {
      setPurchasingCourse('');
    }
  };

  const purchaseCourse = async (item: CourseCatalogItem) => {
    if (!token || preview) return;
    setPurchaseError('');
    setPurchaseMessage('');
    setPurchasingCourse(item.title);
    try {
      const request = await api.createStudentCoursePaymentRequest(token, item.title);
      setCoursePaymentRequests((current) => {
        const existing = current.filter((entry) => entry.courseName !== item.title);
        return [{ id: request.id, courseName: item.title, amountInr: item.priceInr, status: request.status, adminNote: null }, ...existing];
      });
      setPurchaseMessage(request.alreadyRequested
        ? `Your request for ${item.title} is already pending. Scan the QR code below to pay.`
        : `Payment request sent for ${item.title}. Scan the QR code below; access remains pending until Admin confirms payment.`);
    } catch (error) {
      setPurchaseError(error instanceof Error ? error.message : 'Unable to request this course.');
    } finally {
      setPurchasingCourse('');
    }
  };

  const submitCertificateRequest = async () => {
    if (preview || !token || progress < 100) return;
    setCertificateLoading(true);
    setCertificateMessage('');
    try {
      const response = await fetch('/api/students/certificate-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ courseName }),
      });
      requireStudentSession(response);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not request certificate review.');
      await refreshCertificate();
      setCertificateMessage(result.alreadyRequested ? 'Your certificate request is already recorded.' : 'Your certificate request was sent for instructor review.');
    } catch (error) {
      setCertificateMessage(error instanceof Error ? error.message : 'Could not request certificate review.');
    } finally {
      setCertificateLoading(false);
    }
  };
  const progress = Math.round((done.length / course.modules.length) * 100);
  const logout = () => { localStorage.removeItem('studentToken'); localStorage.removeItem('studentData'); window.location.assign('/student-login'); };

  return <>
  <style>{`@media print { body * { visibility: hidden !important; } #certificate-print, #certificate-print * { visibility: visible !important; } #certificate-print { position: fixed !important; inset: 0 !important; width: 100% !important; min-height: 100vh !important; padding: 48px !important; background: #fff !important; color: #111 !important; border: 8px double #b38b20 !important; } #certificate-print h3, #certificate-print p, #certificate-print span { color: #111 !important; } }`}</style>
  <main className="min-h-screen bg-[#080D18] px-4 py-8 text-white sm:px-8">
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C59B27]/30 bg-[#111B2D] p-5">
        <div><p className="text-xs uppercase tracking-[.24em] text-[#E6C76B]">{preview ? 'Demo Preview · Student Learning Portal' : 'Student Learning Portal'}</p><h1 className="mt-2 font-serif text-2xl font-bold">Welcome, {preview ? 'Demo Student' : student.full_name || 'Student'}</h1></div>
        <div className="flex flex-wrap items-center gap-3">
          {preview && <label className="text-sm text-slate-300">Preview course
            <select aria-label="Preview course" value={courseName} onChange={(event) => selectPreviewCourse(event.target.value)} className="ml-2 rounded-lg border border-[#C59B27]/40 bg-[#080D18] px-3 py-2 text-sm text-white">
              {Object.keys(tracks).map((title) => <option key={title} value={title}>{title}</option>)}
            </select>
          </label>}
          {!preview && enrolledCourses.length > 1 && <label className="text-sm text-slate-300">My courses
            <select aria-label="Switch course" value={courseName} disabled={switchingCourse} onChange={(event) => void selectEnrolledCourse(event.target.value)} className="ml-2 rounded-lg border border-[#C59B27]/40 bg-[#080D18] px-3 py-2 text-sm text-white">
              {enrolledCourses.map((title) => <option key={title} value={title}>{title}</option>)}
            </select>
          </label>}
          {preview ? <Link to="/student-login" className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300 hover:border-[#E6C76B]">Student sign in</Link> : <button onClick={logout} className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300 hover:border-[#E6C76B]"><LogOut size={16}/> Sign out</button>}
        </div>
      </header>

      <section className="mt-6 grid gap-4 rounded-3xl border border-[#C59B27]/30 bg-[#111B2D] p-6 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-[#C59B27]/15 p-3 text-[#E6C76B]"><Wallet size={22} /></div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#E6C76B]">Student wallet</p>
            <p className="mt-1 font-serif text-3xl font-bold">₹{(walletBalancePaise / 100).toLocaleString('en-IN')}</p>
            <p className="mt-1 text-xs text-slate-400">Existing wallet balance remains available. New recharges are temporarily unavailable.</p>
          </div>
        </div>
        {preview && <p className="text-xs text-slate-400">Sign in to view your wallet balance.</p>}
        {walletMessage && <p role="status" className="sm:col-span-2 text-xs text-[#E6C76B]">{walletMessage}</p>}
        {walletTransactions.length > 0 && <p className="sm:col-span-2 text-xs text-slate-500">{walletTransactions.length} recent wallet transaction{walletTransactions.length === 1 ? '' : 's'} recorded.</p>}
      </section>

      <section className="mt-6 rounded-3xl border border-[#C59B27]/30 bg-[#111B2D] p-6 sm:p-8">
        <div className="flex items-center gap-2 text-[#E6C76B]"><Bell size={18}/><h2 className="font-serif text-xl font-bold text-white">Student announcements</h2></div>
        {!announcements.length ? <p className="mt-3 text-sm text-slate-400">There are no announcements yet. New class updates and learning news will appear here.</p> : <div className="mt-4 grid gap-3 md:grid-cols-2">{announcements.slice(0, 6).map((announcement) => <article key={announcement.id} className="rounded-2xl border border-white/10 bg-[#080D18]/60 p-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold text-[#F3E5AB]">{announcement.title}</h3><time className="text-[11px] text-slate-500">{new Date(announcement.createdAt).toLocaleDateString()}</time></div><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">{announcement.body}</p></article>)}</div>}
      </section>

      <section className="mt-6 rounded-3xl border border-[#C59B27]/30 bg-[#111B2D] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-xs uppercase tracking-[.2em] text-[#E6C76B]">Keep learning</p><h2 className="mt-2 font-serif text-2xl font-bold text-[#F3E5AB]">Your enrolled courses</h2><p className="mt-2 text-sm text-slate-400">Switch between courses you own, or purchase another course to unlock its modules.</p></div>
          <div className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300"><BookOpen size={16} className="text-[#E6C76B]"/>{enrolledCourses.length} course{enrolledCourses.length === 1 ? '' : 's'} enrolled</div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">{enrolledCourses.map((title) => <button key={title} type="button" onClick={() => void selectEnrolledCourse(title)} disabled={switchingCourse} className={`rounded-xl border px-4 py-3 text-left text-sm transition ${courseName === title ? 'border-[#E6C76B] bg-[#C59B27]/15 text-[#F3E5AB]' : 'border-white/10 bg-[#080D18]/60 text-slate-300 hover:border-[#C59B27]/60'}`}><span className="block font-semibold">{title}</span><span className="mt-1 block text-xs text-slate-400">{courseName === title ? 'Currently learning' : 'Switch to this course'}</span></button>)}</div>
        {!preview && enrollmentsLoaded && enrolledCourses.length === 0 && <p className="mt-4 rounded-xl border border-[#C59B27]/30 bg-[#080D18]/60 p-4 text-sm text-slate-300">Your account is ready. Course enrollment and payment can be completed later; you can explore the lesson outlines below in the meantime.</p>}
        <div className="mt-7 border-t border-white/10 pt-6"><div className="flex items-center gap-2"><ShoppingBag size={17} className="text-[#E6C76B]"/><h3 className="font-semibold text-white">Explore more courses</h3></div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{courseCatalog.filter((item) => !enrolledCourses.includes(item.title)).map((item) => {
            const request = coursePaymentRequests.find((entry) => entry.courseName === item.title);
            return <article key={item.title} className="rounded-2xl border border-white/10 bg-[#080D18]/60 p-5"><div className="flex items-start justify-between gap-3"><div><h4 className="font-semibold text-[#F3E5AB]">{item.title}</h4><p className="mt-1 text-xs text-slate-400">{item.level} · 4 learning modules</p></div><span className="rounded-lg bg-[#C59B27]/15 px-2.5 py-1 text-sm font-bold text-[#E6C76B]">₹{item.priceInr}</span></div><p className="mt-3 text-xs text-slate-400">One-time course fee. Your existing course access and progress stay saved.</p>{item.priceIsDraft && <p className="mt-2 text-xs text-amber-300">Draft guide price — wait for the team to confirm the final amount before paying.</p>}{preview ? <Link to="/student-login" className="mt-4 block w-full rounded-xl bg-[#E6C76B] px-4 py-3 text-center text-sm font-bold text-[#080D18] hover:bg-[#C59B27]">Sign in to purchase</Link> : <div className="mt-4 grid gap-2"><button type="button" disabled={purchasingCourse !== '' || request?.status === 'PENDING'} onClick={() => void purchaseCourse(item)} className="w-full rounded-xl bg-[#E6C76B] px-4 py-3 text-sm font-bold text-[#080D18] hover:bg-[#C59B27] disabled:cursor-wait disabled:opacity-60">{purchasingCourse === item.title ? 'Submitting request…' : request?.status === 'PENDING' ? 'Payment request pending' : 'Request course & payment details'}</button><button type="button" disabled={purchasingCourse !== '' || walletBalancePaise < item.priceInr * 100} onClick={() => void purchaseCourseWithWallet(item)} className="w-full rounded-xl border border-[#C59B27]/50 px-4 py-3 text-sm font-semibold text-[#F3E5AB] disabled:cursor-not-allowed disabled:opacity-40">{walletBalancePaise >= item.priceInr * 100 ? `Use wallet · ₹${walletBalancePaise / 100} available` : 'Wallet balance too low'}</button></div>}{request?.status === 'PENDING' && <p className="mt-3 text-xs text-amber-200">Your request is awaiting Admin review. Do not pay the draft guide price; the team will confirm the exact amount and reference first.</p>}{request?.status === 'REJECTED' && <p className="mt-3 text-xs text-rose-200">{request.adminNote || 'Your previous request was not approved. You can submit another request.'}</p>}</article>;
          })}</div>
          {coursePaymentRequests.filter((request) => request.status === 'PENDING' && !courseCatalog.find((item) => item.title === request.courseName)?.priceIsDraft).map((request) => (
            <div key={request.id} className="mt-5 max-w-md">
              <PaymentQr amountInr={request.amountInr} reference={`COURSE-${request.id}`} />
            </div>
          ))}
          {courseCatalog.every((item) => enrolledCourses.includes(item.title)) && <p className="mt-4 text-sm text-emerald-300">You’re enrolled in every course currently available.</p>}
          {purchaseError && <p role="alert" className="mt-4 rounded-xl border border-rose-400/30 bg-rose-950/30 p-3 text-sm text-rose-200">{purchaseError}</p>}
          {purchaseMessage && <p role="status" className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-950/20 p-3 text-sm text-emerald-200">{purchaseMessage}</p>}
        </div>
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-3xl border border-[#C59B27]/30 bg-gradient-to-br from-[#17243A] to-[#111B2D] p-7 sm:p-9">
          <div className="flex items-center gap-2 text-sm text-[#E6C76B]"><Sparkles size={17}/> {course.category}</div>
          <h2 className="mt-4 font-serif text-3xl font-bold text-[#F3E5AB]">{courseName}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">Work through your course lessons and practice activities at your own pace. {hasCourseAccess ? 'Your progress is saved to your student account.' : 'Preview the lesson outlines now; progress tracking unlocks after enrollment.'}</p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className="h-2 min-w-48 flex-1 overflow-hidden rounded-full bg-black/40"><div className="h-full rounded-full bg-[#E6C76B] transition-all" style={{ width: `${progress}%` }}/></div>
            <span className="text-sm font-semibold text-[#F3E5AB]">{progress}% complete</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-white/10 bg-[#111B2D] p-5"><BookOpen className="text-[#E6C76B]"/><p className="mt-4 text-2xl font-bold">{course.modules.length}</p><p className="text-xs text-slate-400">Learning modules</p></div>
          <div className="rounded-2xl border border-white/10 bg-[#111B2D] p-5"><CheckCircle2 className="text-[#E6C76B]"/><p className="mt-4 text-2xl font-bold">{done.length}</p><p className="text-xs text-slate-400">Completed lessons</p></div>
          <Link to="/zoom-sessions" className="col-span-2 flex items-center justify-between rounded-2xl border border-[#C59B27]/30 bg-[#111B2D] p-5 hover:border-[#E6C76B]"><span><CalendarDays className="text-[#E6C76B]"/><span className="mt-2 block font-semibold">Live Zoom learning</span><span className="text-xs text-slate-400">See upcoming classes and available sessions</span></span><span className="text-[#E6C76B]">Explore →</span></Link>
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_.8fr]">
        <div className="rounded-3xl border border-white/10 bg-[#111B2D] p-6 sm:p-8">
          <div className="flex items-center justify-between"><div><p className="text-xs uppercase tracking-widest text-[#E6C76B]">Your curriculum</p><h2 className="mt-2 font-serif text-2xl font-bold">Course modules</h2></div><BookOpen className="text-[#E6C76B]"/></div>
          <div className="mt-5 space-y-3">{course.modules.map((module, index) => <details key={module.id} className="group rounded-2xl border border-white/10 bg-[#080D18]/60 p-4 transition open:border-[#C59B27]/50"><summary className="flex cursor-pointer list-none items-center gap-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C59B27]/15 text-[#E6C76B]">{done.includes(module.id) ? <CheckCircle2 size={19}/> : String(index + 1).padStart(2, '0')}</span><span className="min-w-0 flex-1"><span className="block font-semibold">{module.title}</span><span className="mt-1 flex items-center gap-1 text-xs text-slate-400"><Clock3 size={12}/> Lesson, video channel & practice task</span></span><span className="text-xs text-[#E6C76B]">{done.includes(module.id) ? 'Completed' : 'Open lesson'}</span></summary><div className="mt-4 border-t border-white/10 pt-4 text-sm leading-6 text-slate-300"><p>{module.lesson}</p><p className="mt-3"><strong className="text-[#F3E5AB]">Practice:</strong> {module.activity}</p><div className="mt-4 flex flex-wrap gap-3"><a className="rounded-lg border border-[#C59B27]/50 px-3 py-2 text-xs text-[#F3E5AB]" href={YOUTUBE} target="_blank" rel="noreferrer">Open school YouTube channel ↗</a><button disabled={!hasCourseAccess} onClick={() => toggle(module)} className="rounded-lg bg-[#C59B27] px-3 py-2 text-xs font-bold text-[#080D18] disabled:cursor-not-allowed disabled:opacity-50">{hasCourseAccess ? (done.includes(module.id) ? 'Mark incomplete' : 'Mark lesson complete') : 'Enroll to track progress'}</button></div></div></details>)}</div>
          {progressMessage && <p role="status" className="mt-4 text-xs text-[#E6C76B]">{progressMessage}</p>}
        </div>

        <aside className="space-y-5">
          <div className="rounded-3xl border border-white/10 bg-[#111B2D] p-6"><div className="flex items-center gap-2 text-[#E6C76B]"><CirclePlay size={18}/><h2 className="font-bold text-white">Study room</h2></div><p className="mt-3 text-sm leading-6 text-slate-300">Open the school video library and official YouTube channel for course lessons.</p><a href={YOUTUBE} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#C59B27] px-4 py-3 text-sm font-bold text-[#080D18]"><CirclePlay size={16}/> Open school channel</a><p className="mt-3 text-xs text-slate-500">Specific video assignments can be added as the course playlist is finalised.</p></div>
          <div className="rounded-3xl border border-white/10 bg-[#111B2D] p-6"><div className="flex items-center gap-2 text-[#E6C76B]"><MessageCircle size={18}/><h2 className="font-bold text-white">Learning circle</h2></div><p className="mt-3 text-sm leading-6 text-slate-300">Join the student Telegram group to ask questions, exchange practice readings and hear about new sessions.</p><a href={TELEGRAM} target="_blank" rel="noreferrer" className="mt-4 inline-flex rounded-xl border border-[#C59B27]/60 px-4 py-3 text-sm font-semibold text-[#F3E5AB] hover:bg-[#C59B27]/10">Join Telegram group →</a></div>
          <div className="rounded-3xl border border-[#C59B27]/30 bg-[#111B2D] p-6">
            <div className="flex items-center gap-2 text-[#E6C76B]"><Award size={18}/><h2 className="font-bold text-white">Course certificate</h2></div>
            {studentCertificate?.status === 'APPROVED' ? (
              <div id="certificate-print" className="mt-4 rounded-2xl border border-[#E6C76B]/60 bg-[#0B1220] p-5 text-center">
                <p className="text-xs uppercase tracking-[.22em] text-[#E6C76B]">Certificate of Completion</p>
                <h3 className="mt-3 font-serif text-2xl font-bold text-[#F3E5AB]">{student.full_name || 'Student'}</h3>
                <p className="mt-2 text-sm text-slate-300">has completed the course</p>
                <p className="mt-2 font-serif text-xl font-bold text-white">{courseName}</p>
                <p className="mt-4 text-xs text-slate-400">Certificate ID: {studentCertificate.certificateCode}</p>
                {studentCertificate.reviewedAt && <p className="mt-1 text-xs text-slate-400">Issued {new Date(studentCertificate.reviewedAt).toLocaleDateString()}</p>}
                <button type="button" onClick={() => window.print()} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#C59B27] px-4 py-2.5 text-xs font-bold text-[#080D18] print:hidden"><Download size={14}/> Print / save certificate</button>
              </div>
            ) : (
              <>
                <p className="mt-3 text-sm leading-6 text-slate-300">Complete all four modules, then request instructor review. An approved certificate includes a unique certificate ID.</p>
                {studentCertificate?.status === 'PENDING' ? <p className="mt-4 rounded-xl border border-amber-300/20 bg-amber-300/10 p-3 text-sm text-amber-200">Your certificate request is awaiting instructor review.</p> : studentCertificate?.status === 'REJECTED' ? <p className="mt-4 rounded-xl border border-rose-300/20 bg-rose-300/10 p-3 text-sm text-rose-200">Your previous request was declined. You may request review again. {studentCertificate.adminNote || ''}</p> : <p className="mt-3 text-xs text-slate-400">{progress >= 100 ? 'Your course is complete and ready for review.' : `Complete the remaining lessons to unlock a request (${done.length}/${course.modules.length}).`}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  {!preview && studentCertificate?.status !== 'PENDING' && <button type="button" onClick={() => void submitCertificateRequest()} disabled={progress < 100 || certificateLoading} className="rounded-xl bg-[#C59B27] px-4 py-2.5 text-xs font-bold text-[#080D18] disabled:cursor-not-allowed disabled:opacity-50">{certificateLoading ? 'Sending request…' : studentCertificate?.status === 'REJECTED' ? 'Request review again' : 'Request certificate review'}</button>}
                  {!preview && <button type="button" onClick={() => void refreshCertificate()} className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-slate-200">Check status</button>}
                  {preview && <span className="text-xs text-slate-400">Sign in to request a real course certificate.</span>}
                </div>
              </>
            )}
            {certificateMessage && <p role="status" className="mt-3 text-xs text-[#E6C76B]">{certificateMessage}</p>}
          </div>
        </aside>
      </section>
      <p className="mt-7 text-center text-xs text-slate-500">Need help with your course? <a className="text-[#E6C76B]" href={TELEGRAM} target="_blank" rel="noreferrer">Ask in the learning circle</a>.</p>
    </div>
  </main>
  </>;
}
