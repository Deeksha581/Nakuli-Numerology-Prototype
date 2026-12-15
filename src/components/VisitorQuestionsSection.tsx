import { useEffect, useState, type SyntheticEvent } from 'react';
import { CheckCircle2, MessageSquarePlus, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';

export interface VisitorQuestionItem {
  id: string;
  author: string;
  topic: string;
  comment: string;
  createdAt: string;
  adminReply?: string;
  repliedAt?: string;
}

const STORAGE_KEY = 'nakuli_visitor_questions_v1';

const DEFAULT_QUESTIONS: VisitorQuestionItem[] = [
  {
    id: 'q-1',
    author: 'Ananya R.',
    topic: "Women's 50% Offer",
    comment:
      'Helpful to see the Women 50% offer clearly before booking. Planning to submit details for the Advanced package.',
    createdAt: 'Recently',
    adminReply:
      "Thank you! Select Female and check the Women's 50% Offer box during verification—our team confirms eligibility before final billing.",
    repliedAt: 'Admin',
  },
  {
    id: 'q-2',
    author: 'Karthik M.',
    topic: '36-Point Ashtakoota & Financial Synergy',
    comment:
      'Having both the 8 Kootas and financial/loan analysis in one place makes comparing packages much easier.',
    createdAt: 'Recently',
  },
];

interface VisitorQuestionsSectionProps {
  defaultTopic?: string;
  allowAdminReply?: boolean;
}

export function VisitorQuestionsSection({
  defaultTopic = 'General Question',
  allowAdminReply = true,
}: VisitorQuestionsSectionProps) {
  const [items, setItems] = useState<VisitorQuestionItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as VisitorQuestionItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_QUESTIONS;
  });

  const [author, setAuthor] = useState('');
  const [topic, setTopic] = useState(defaultTopic);
  const [comment, setComment] = useState('');
  const [notice, setNotice] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'answered' | 'open'>('all');

  // Admin reply state per question ID
  const [adminMode, setAdminMode] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const handlePostQuestion = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNotice('');

    const sanitizedComment = comment
      .replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[Aadhaar Redacted]')
      .trim();

    if (!sanitizedComment) return;

    const newItem: VisitorQuestionItem = {
      id: `q-${Date.now()}`,
      author: author.trim() || 'Visitor',
      topic,
      comment: sanitizedComment,
      createdAt: 'Just now',
    };

    setItems((prev) => [newItem, ...prev]);
    setComment('');
    setNotice('Your note has been posted below.');

    try {
      const clientWithOptional = api as unknown as {
        createEnquiry?: (payload: {
          fullName: string;
          email: string;
          phone: string;
          topic: string;
          message: string;
        }) => Promise<unknown>;
      };

      if (typeof clientWithOptional.createEnquiry === 'function') {
        await clientWithOptional.createEnquiry({
          fullName: newItem.author,
          email: 'visitor-note@nakuli.local',
          phone: 'N/A',
          topic: `Visitor Q&A — ${newItem.topic}`,
          message: sanitizedComment,
        });
      } else if (typeof api.logSiteEvent === 'function') {
        await api.logSiteEvent('share', 'visitor_question_posted');
      }
    } catch {
      // Non-blocking fallback
    }
  };

  const handleSaveAdminReply = (id: string) => {
    const draft = (replyDrafts[id] ?? '').trim();
    if (!draft) return;

    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              adminReply: draft,
              repliedAt: 'Answered by Admin',
            }
          : item
      )
    );
    setNotice('Admin reply saved.');
  };

  const filteredItems = items.filter((item) => {
    if (filterMode === 'answered') return Boolean(item.adminReply);
    if (filterMode === 'open') return !item.adminReply;
    return true;
  });

  return (
    <section className="rounded-3xl border border-[#C59B27]/40 bg-[#101827] p-6 text-white sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <MessageSquarePlus className="h-5 w-5 text-[#FFD700]" />
          <h2 className="font-display text-2xl font-bold text-white">
            Visitor Notes &amp; Quick Questions
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'answered', 'open'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilterMode(mode)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition ${
                filterMode === mode
                  ? 'bg-[#FFD700] text-[#080E1B]'
                  : 'border border-slate-700 bg-[#172238] text-slate-300 hover:border-[#C59B27]'
              }`}
            >
              {mode}
            </button>
          ))}

          {allowAdminReply && (
            <button
              type="button"
              onClick={() => setAdminMode((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C59B27]/60 bg-[#172238] px-3 py-1 text-xs font-semibold text-[#E6C76B] hover:border-[#FFD700]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{adminMode ? 'Exit Admin Reply' : 'Admin Reply'}</span>
            </button>
          )}
        </div>
      </div>

      <p className="mt-1.5 text-sm text-slate-400">
        Have a question about numerology, compatibility packages, or the Women&apos;s 50% offer? Leave a note below.
      </p>

      <form onSubmit={handlePostQuestion} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your name (optional)"
            className="rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFD700] focus:outline-none"
          />
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFD700] focus:outline-none"
          >
            <option value="General Question">General Question</option>
            <option value="Numerology & Lo Shu Grid">Numerology &amp; Lo Shu Grid</option>
            <option value="Women's 50% Offer">Women&apos;s 50% Offer</option>
            <option value="Ashtakoota & Compatibility">Ashtakoota &amp; Compatibility</option>
            <option value="Financial & Loan Analysis">Financial &amp; Loan Analysis</option>
          </select>
        </div>

        <textarea
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Write your comment or question..."
          className="w-full rounded-xl border border-slate-700 bg-[#080E1B] px-3.5 py-2.5 text-sm text-white focus:border-[#FFD700] focus:outline-none"
        />

        {notice && (
          <p className="text-xs font-semibold text-emerald-400">{notice}</p>
        )}

        <button
          type="submit"
          className="rounded-xl bg-[#FFD700] px-5 py-2.5 text-xs font-black text-[#080E1B] transition hover:bg-[#E6C76B]"
        >
          Post Note
        </button>
      </form>

      <div className="mt-6 space-y-3 border-t border-slate-800 pt-5">
        {filteredItems.map((entry) => {
          const currentDraft =
            replyDrafts[entry.id] !== undefined
              ? replyDrafts[entry.id]
              : entry.adminReply ?? '';

          return (
            <div
              key={entry.id}
              className="rounded-2xl border border-slate-800 bg-[#172238] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#FFD700]">{entry.author}</span>
                <span className="rounded-full bg-[#080E1B] px-2.5 py-0.5 text-[11px] text-amber-200">
                  {entry.topic}
                </span>
                <span className="text-slate-400">{entry.createdAt}</span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {entry.comment}
              </p>

              {entry.adminReply && (
                <div className="mt-3 rounded-xl border border-[#C59B27]/40 bg-[#080E1B]/90 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E6C76B]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#FFD700]" />
                    <span>{entry.repliedAt || 'Admin Response'}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-amber-100 sm:text-sm">
                    {entry.adminReply}
                  </p>
                </div>
              )}

              {adminMode && (
                <div className="mt-3 flex flex-col gap-2 border-t border-slate-700/80 pt-3 sm:flex-row">
                  <input
                    type="text"
                    value={currentDraft}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({
                        ...prev,
                        [entry.id]: e.target.value,
                      }))
                    }
                    placeholder="Write admin answer..."
                    className="flex-1 rounded-xl border border-slate-700 bg-[#080E1B] px-3 py-2 text-xs text-white focus:border-[#FFD700] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveAdminReply(entry.id)}
                    className="rounded-xl bg-[#C59B27] px-4 py-2 text-xs font-bold text-[#080E1B] hover:bg-[#E6C76B]"
                  >
                    Save Reply
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default VisitorQuestionsSection;