import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Calendar, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { api } from '../api/client';
import type { SlotItem } from '../types';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
}

type Stage = 'DIAGNOSIS' | 'SOLUTION' | 'SERVICE_AREA' | 'SLOTS' | 'COMPLETED';

const DIAGNOSIS_OPTIONS = [
  'Career Stagnation',
  'Legal Delays',
  'Exam Stress',
  'Vehicle Bad Luck',
  'Phone Number',
];

const SOLUTION_OPTIONS = [
  'Personal Reading Report',
  'Instant Chat Consultation',
  'Document & Number Correction',
];

const SERVICE_AREA_OPTIONS = [
  'Job/Career',
  'Vehicle Number',
  'Court Case',
  'Exam Guidance',
];

export function BootChatWidget() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<Stage>('DIAGNOSIS');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'bot',
      text: 'Welcome to BOOT Chat — Nagaika, Nakuli, Nakshatra Numerology Assistant. Let us diagnose your concern.',
    },
    {
      id: 'init-2',
      sender: 'bot',
      text: 'What challenges are you currently facing?',
    },
  ]);

  const [challenge, setChallenge] = useState('');
  const [solution, setSolution] = useState('');
  const [serviceArea, setServiceArea] = useState('');
  const [gender, setGender] = useState('');
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [customInput, setCustomInput] = useState('');

  useEffect(() => {
    if (open && slots.length === 0) {
      api
        .getSlots()
        .then((data) => setSlots(data.slots.filter((s) => s.available).slice(0, 4)))
        .catch(() => {});
    }
  }, [open, slots.length]);

  const appendMessages = (...newMsgs: ChatMessage[]) => {
    setMessages((prev) => [...prev, ...newMsgs]);
  };

  const resetChat = () => {
    setStage('DIAGNOSIS');
    setChallenge('');
    setSolution('');
    setServiceArea('');
    setGender('');
    setMessages([
      {
        id: `reset-1-${Date.now()}`,
        sender: 'bot',
        text: 'Conversation reset. Let us start fresh.',
      },
      {
        id: `reset-2-${Date.now()}`,
        sender: 'bot',
        text: 'What challenges are you currently facing?',
      },
    ]);
  };

  const handleDiagnosisSelect = (option: string) => {
    setChallenge(option);
    appendMessages(
      { id: `u1-${Date.now()}`, sender: 'user', text: option },
      {
        id: `b1-${Date.now()}`,
        sender: 'bot',
        text: 'We understand these hurdles can be stressful. Our numerological analysis helps identify underlying numerical mismatches in your profile.',
      },
      {
        id: `b2-${Date.now()}`,
        sender: 'bot',
        text: 'How would you like us to assist you?',
      }
    );
    setStage('SOLUTION');
  };

  const handleSolutionSelect = (option: string) => {
    setSolution(option);
    appendMessages(
      { id: `u2-${Date.now()}`, sender: 'user', text: option },
      {
        id: `b3-${Date.now()}`,
        sender: 'bot',
        text: 'Great choice! Our solutions are tailored specifically to your birth date and name vibes to unblock growth.',
      },
      {
        id: `b4-${Date.now()}`,
        sender: 'bot',
        text: 'Which specific service area are you interested in?',
      }
    );
    setStage('SERVICE_AREA');
  };

  const handleServiceAreaSelect = (option: string) => {
    setServiceArea(option);
    appendMessages(
      { id: `u3-${Date.now()}`, sender: 'user', text: option },
      {
        id: `b5-${Date.now()}`,
        sender: 'bot',
        text: 'Connecting you with available time slots for our specialized consultants...',
      }
    );
    setStage('SLOTS');
  };

  const handleSlotSelect = async (slot: SlotItem) => {
    const slotLabel = `${slot.dateLabel} • ${slot.time}`;
    appendMessages(
      { id: `u4-${Date.now()}`, sender: 'user', text: `Reserve ${slotLabel}` },
      {
        id: `b6-${Date.now()}`,
        sender: 'bot',
        text: `Slot ${slotLabel} selected for ${serviceArea || challenge}. Click "Proceed to Booking" below to confirm your details.`,
      }
    );
    setStage('COMPLETED');

    try {
      await api.logChatSession({
        gender,
        challenge,
        solution,
        serviceArea,
        selectedSlot: `${slot.date} ${slot.time}`,
      });
    } catch {
      // Non-blocking telemetry
    }
  };

  const handleFreeText = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed) return;
    setCustomInput('');

    if (stage === 'DIAGNOSIS') {
      handleDiagnosisSelect(trimmed);
    } else if (stage === 'SOLUTION') {
      handleSolutionSelect(trimmed);
    } else if (stage === 'SERVICE_AREA') {
      handleServiceAreaSelect(trimmed);
    } else {
      appendMessages(
        { id: `uf-${Date.now()}`, sender: 'user', text: trimmed },
        {
          id: `bf-${Date.now()}`,
          sender: 'bot',
          text: 'Thank you. Your question has been sent to our team. You can also book a dedicated consultation slot.',
        }
      );
      void api.logChatSession({ gender, challenge, solution, serviceArea, question: trimmed }).catch(() => {
        appendMessages({
          id: `be-${Date.now()}`,
          sender: 'bot',
          text: 'We could not send that question just now. Please use the Contact Us form so our team can follow up.',
        });
      });
    }
  };

  const mapServiceId = () => {
    if (serviceArea === 'Job/Career' || challenge === 'Career Stagnation') return 'career-guidance';
    if (serviceArea === 'Exam Guidance' || challenge === 'Exam Stress') return 'job-guidance';
    if (serviceArea === 'Vehicle Number' || serviceArea === 'Court Case') {
      return 'important-date-consultation';
    }
    return 'personal-numerology-reading';
  };

  return (
    <div className="no-print fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open BOOT Chat Assistant"
          className="group flex items-center gap-2.5 rounded-full border border-[#C59B27]/60 bg-[#0F172A] px-5 py-3.5 text-sm font-semibold text-white shadow-2xl transition hover:scale-[1.02] hover:bg-slate-900"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C59B27] text-slate-950">
            <Bot className="h-4 w-4" />
          </span>
          <span>BOOT Chat</span>
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
        </button>
      ) : (
        <div
          role="dialog"
          aria-label="BOOT Chat Automated Numerology Assistant"
          className="flex h-[520px] w-[355px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#C59B27]/40 bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-[#0F172A] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C59B27] text-slate-950">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold leading-none">BOOT Chat</div>
                <div className="mt-1 text-[11px] text-[#E6C76B]">
                  Automated Numerology Routing
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetChat}
                title="Restart Conversation"
                aria-label="Restart Conversation"
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close BOOT Chat"
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF8F5] p-4">
            <label className="block rounded-xl border border-slate-200 bg-white p-3 text-[11px] font-semibold text-slate-600">
              Gender (optional, self-reported)
              <select
                value={gender}
                onChange={(event) => setGender(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800"
              >
                <option value="">Prefer not to say</option>
                <option value="Woman">Woman</option>
                <option value="Man">Man</option>
                <option value="Another identity">Another identity</option>
              </select>
              <span className="mt-1 block font-normal">We cannot verify gender from an account, and this answer never limits who may ask a question.</span>
            </label>

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                    msg.sender === 'user'
                      ? 'rounded-br-sm bg-[#0F172A] text-white'
                      : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Stage Options */}
            {stage === 'DIAGNOSIS' && (
              <div className="pt-1">
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Category 1: Problem Diagnosis
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DIAGNOSIS_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleDiagnosisSelect(opt)}
                      className="rounded-full border border-[#C59B27]/50 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition hover:bg-[#C59B27] hover:text-slate-950"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {stage === 'SOLUTION' && (
              <div className="pt-1">
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Category 2: Solution Recommendation
                </div>
                <div className="flex flex-col gap-1.5">
                  {SOLUTION_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSolutionSelect(opt)}
                      className="rounded-xl border border-[#C59B27]/50 bg-white px-3 py-2 text-left text-xs font-medium text-slate-800 transition hover:bg-[#C59B27] hover:text-slate-950"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {stage === 'SERVICE_AREA' && (
              <div className="pt-1">
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Category 3: Service-Related Queries
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {SERVICE_AREA_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleServiceAreaSelect(opt)}
                      className="rounded-xl border border-[#C59B27]/50 bg-white px-3 py-2 text-xs font-medium text-slate-800 transition hover:bg-[#C59B27] hover:text-slate-950"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {stage === 'SLOTS' && (
              <div className="space-y-1.5 pt-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Available Consultant Slots
                </div>
                {slots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleSlotSelect(slot)}
                    className="flex w-full items-center justify-between rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 transition hover:border-emerald-500 hover:bg-emerald-50"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                      {slot.dateLabel} — {slot.time}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700">Select</span>
                  </button>
                ))}
              </div>
            )}

            {stage === 'COMPLETED' && (
              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate(`/enquiry?service=${mapServiceId()}&source=boot-chat`);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C59B27] px-4 py-2.5 text-xs font-bold text-slate-950 shadow-sm hover:bg-[#B2891E]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Proceed to Booking &amp; Payment
                </button>
                <button
                  type="button"
                  onClick={resetChat}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Ask Another Question
                </button>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleFreeText} className="flex items-center gap-2 border-t border-slate-200 bg-white p-3">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Type your query or choose above..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#C59B27] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="rounded-xl bg-[#0F172A] p-2 text-white transition hover:bg-slate-800"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
