
import { useState, type FormEvent } from 'react';
import { api } from '../api/client';
import {
  Sparkles,
  CalendarDays,
  MapPin,
  Star,
  BookOpen,
  Download,
  FileText,
  Heart,
  Users,
  ChevronRight,
  Phone,
  HelpCircle,
  Hash,
  Sun,
  ShieldCheck,
} from 'lucide-react';

type BirthDetails = {
  fullName: string;
  gender: string;
  dob: string;
  hour: string;
  minute: string;
  period: string;
  birthplace: string;
  fatherName: string;
  motherName: string;
  familyDetails: string;
};

type NumerologyResult = {
  birthNumber: number;
  destinyNumber: number;
  personalYear: number;
  birthMonth: number;
  grid: Record<number, number>;
};

const meanings: Record<number, string> = {
  1: 'Traditionally associated with leadership, independence, initiative and originality.',
  2: 'Traditionally associated with cooperation, sensitivity, balance and partnership.',
  3: 'Traditionally associated with creativity, communication and expression.',
  4: 'Traditionally associated with discipline, organisation and practical thinking.',
  5: 'Traditionally associated with adaptability, curiosity and freedom.',
  6: 'Traditionally associated with responsibility, harmony, care and family.',
  7: 'Traditionally associated with reflection, learning and analysis.',
  8: 'Traditionally associated with ambition, management and achievement.',
  9: 'Traditionally associated with compassion, generosity and idealism.',
};

const numberTopics = [
  'Birth Number (Mulank)',
  'Destiny Number (Bhagyank)',
  'Life Path Number',
  'Name Numerology',
  'Chaldean Numerology',
  'Pythagorean Numerology',
  'Lo Shu Grid',
  'Personal Year Number',
];

const reportServices = [
  {
    icon: CalendarDays,
    title: 'Birth Number Report',
    description: 'Explore the traditional meaning of your date of birth.',
  },
  {
    icon: Hash,
    title: 'Destiny Number Report',
    description: 'Understand the number derived from your complete date of birth.',
  },
  {
    icon: Star,
    title: 'Name Numerology',
    description: 'Explore name numbers using traditional letter-number systems.',
  },
  {
    icon: Heart,
    title: 'Compatibility Report',
    description: 'Compare two birth numbers through traditional numerology.',
  },
  {
    icon: Sun,
    title: 'Personal Year Report',
    description: 'Explore the traditional numerology theme for the current year.',
  },
  {
    icon: Users,
    title: 'Family Numerology',
    description: 'Explore the symbolic number patterns associated with family details.',
  },
];

const educationalContent = [
  {
    title: 'What is Numerology?',
    text: 'Numerology is a traditional system that associates numbers with symbolic meanings. It uses dates of birth and letter-number systems to calculate numbers such as Birth Number, Destiny Number and Name Number. These interpretations are commonly used for personal reflection.',
  },
  {
    title: 'Birth Number (Mulank)',
    text: 'The Birth Number is calculated from the day of birth. For example, a person born on the 24th has a Birth Number of 2 + 4 = 6. Traditional numerology associates each number with different symbolic themes.',
  },
  {
    title: 'Destiny Number (Bhagyank)',
    text: 'The Destiny Number is calculated by adding the digits of the complete date of birth and reducing the total to a single digit. Some numerology traditions use additional rules for master numbers.',
  },
  {
    title: 'Name Numerology',
    text: 'Name numerology assigns numerical values to letters in a name. Pythagorean and Chaldean systems use different letter-value methods and traditional interpretations.',
  },
  {
    title: 'Lo Shu Grid',
    text: 'The Lo Shu Grid is a traditional 3 × 3 arrangement of numbers. The digits in a date of birth are placed in the grid to observe repeated, present and missing numbers.',
  },
  {
    title: 'Personal Year Number',
    text: 'The Personal Year Number is calculated using the day and month of birth together with the selected calendar year. It is traditionally used to explore symbolic yearly themes.',
  },
];

const faqs = [
  {
    question: 'What details do I need to generate my report?',
    answer: 'Enter your full name, gender, date of birth, birth time and birthplace. Family details are optional.',
  },
  {
    question: 'Can I download my report as a PDF?',
    answer: 'Yes. Generate your report and click Download PDF. You can save or print it from the browser print window.',
  },
  {
    question: 'Is the Free Kundali report free?',
    answer: 'The basic numerology report generated on this page is free.',
  },
  {
    question: 'What is the difference between Mulank and Bhagyank?',
    answer: 'Mulank is calculated from the day of birth, while Bhagyank is calculated using the complete date of birth.',
  },
  {
    question: 'Does this page calculate planetary positions?',
    answer: 'This version generates numerology results only. It does not calculate a Vedic birth chart, planetary positions or astrological houses.',
  },
];

function digitSum(value: string): number {
  return value.replace(/\D/g, '').split('').reduce(
    (total, digit) => total + Number(digit),
    0,
  );
}

function reduceNumber(value: number): number {
  let current = Math.abs(value);

  while (current > 9) {
    current = String(current)
      .split('')
      .reduce((total, digit) => total + Number(digit), 0);
  }

  return current;
}

function calculateNumerology(dob: string): NumerologyResult {
  const [, month, day] = dob.split('-').map(Number);

  const birthNumber = reduceNumber(day);
  const destinyNumber = reduceNumber(digitSum(dob));
  const personalYear = reduceNumber(
    day + month + digitSum(String(new Date().getFullYear())),
  );

  const grid: Record<number, number> = {};

  for (let i = 1; i <= 9; i++) {
    grid[i] = 0;
  }

  for (const digit of dob.replace(/\D/g, '')) {
    const number = Number(digit);
    if (number >= 1 && number <= 9) {
      grid[number] += 1;
    }
  }

  return {
    birthNumber,
    destinyNumber,
    personalYear,
    birthMonth: reduceNumber(month),
    grid,
  };
}

function formatDate(value: string): string {
  if (!value) return 'Not provided';
  const [year, month, day] = value.split('-');
  return `${day}-${month}-${year}`;
}

function escapeHTML(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const replacements: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return replacements[character];
  });
}

function generatePDF(details: BirthDetails, result: NumerologyResult) {
  const safe = (value: string) => escapeHTML(value || 'Not provided');

  const gridRows = [
    [4, 9, 2],
    [3, 5, 7],
    [8, 1, 6],
  ];

  const gridHTML = gridRows.map((row) => `
    <tr>
      ${row.map((number) => `
        <td>
          <strong>${number}</strong>
          <span>${result.grid[number] ? String(number).repeat(result.grid[number]) : '—'}</span>
        </td>
      `).join('')}
    </tr>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <title>Nagika - Personal Numerology Report</title>
      <style>
        * { box-sizing: border-box; }
        body {
          margin: 0;
          padding: 30px;
          font-family: Arial, sans-serif;
          color: #172033;
          line-height: 1.6;
          background: white;
        }
        .header {
          text-align: center;
          padding: 30px 20px;
          background: #080D18;
          color: #F3E5AB;
          border-bottom: 5px solid #C59B27;
        }
        .header h1 { margin: 0; font-size: 25px; }
        .header p { margin: 7px 0 0; color: #E6C76B; }
        h2 {
          color: #806522;
          border-bottom: 1px solid #C59B27;
          padding-bottom: 7px;
          margin-top: 25px;
        }
        .details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .detail {
          padding: 12px;
          background: #F5F3ED;
          border-left: 3px solid #C59B27;
          overflow-wrap: anywhere;
        }
        .detail b {
          display: block;
          color: #806522;
          font-size: 12px;
        }
        .numbers {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }
        .number {
          text-align: center;
          background: #FAF8F1;
          border: 1px solid #C59B27;
          padding: 15px 8px;
        }
        .number strong {
          display: block;
          font-size: 32px;
          color: #806522;
        }
        table { width: 100%; border-collapse: collapse; }
        td {
          border: 1px solid #C59B27;
          padding: 15px;
          text-align: center;
          background: #FAF8F1;
        }
        td strong, td span { display: block; }
        td span { color: #806522; font-size: 18px; }
        .note {
          margin-top: 25px;
          padding: 15px;
          background: #F5F3ED;
          font-size: 12px;
        }
        .footer {
          margin-top: 35px;
          padding-top: 15px;
          border-top: 2px solid #C59B27;
          color: #806522;
          text-align: center;
          font-size: 12px;
        }
        @media print {
          body { padding: 15px; }
          .detail, .number, td { break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <header class="header">
        <h1>NAGIKA, NAKULI NUMEROLOGY</h1>
        <p>Personal Birth Numerology Report</p>
        <small>Traditional Number Analysis</small>
      </header>

      <h2>Personal Birth Details</h2>
      <div class="details">
        <div class="detail"><b>Full Name</b>${safe(details.fullName)}</div>
        <div class="detail"><b>Gender</b>${safe(details.gender)}</div>
        <div class="detail"><b>Date of Birth</b>${formatDate(details.dob)}</div>
        <div class="detail"><b>Birth Time</b>${safe(details.hour)}:${safe(details.minute)} ${safe(details.period)}</div>
        <div class="detail"><b>Birthplace</b>${safe(details.birthplace)}</div>
        <div class="detail"><b>Father's Name</b>${safe(details.fatherName)}</div>
        <div class="detail"><b>Mother's Name</b>${safe(details.motherName)}</div>
        <div class="detail"><b>Other Family Details</b>${safe(details.familyDetails)}</div>
      </div>

      <h2>Generated Numerology Results</h2>
      <div class="numbers">
        <div class="number"><strong>${result.birthNumber}</strong>Birth Number</div>
        <div class="number"><strong>${result.destinyNumber}</strong>Destiny Number</div>
        <div class="number"><strong>${result.personalYear}</strong>Personal Year</div>
      </div>

      <h2>Number Explanations</h2>
      <p><b>Birth Number ${result.birthNumber}:</b> ${meanings[result.birthNumber]}</p>
      <p><b>Destiny Number ${result.destinyNumber}:</b> ${meanings[result.destinyNumber]}</p>
      <p><b>Personal Year ${result.personalYear}:</b> ${meanings[result.personalYear]}</p>
      <p><b>Birth Month Number ${result.birthMonth}:</b> ${meanings[result.birthMonth]}</p>

      <h2>Lo Shu Grid</h2>
      <table>${gridHTML}</table>
      <p>The grid displays the frequency of digits 1–9 in your date of birth. Zero is not placed in this grid.</p>

      <div class="note">
        <b>Important:</b> This document is a traditional numerology report for personal reflection.
        It is not a Vedic Kundali or planetary chart. Birth time and birthplace are included as
        personal details but are not used for planetary calculations.
      </div>

      <footer class="footer">
        <b>Nagika, Nakuli Numerology</b><br />
        Thank you for using our service.<br />
        Generated on ${new Date().toLocaleDateString('en-IN')}
      </footer>

      <script>
        window.onload = function() {
          setTimeout(function() { window.print(); }, 500);
        };
      </script>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');

  if (!printWindow) {
    alert('Please allow pop-ups to download your report.');
    return;
  }

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

export function FreeKundaliPage() {
  const [details, setDetails] = useState<BirthDetails>({
    fullName: '',
    gender: '',
    dob: '',
    hour: '',
    minute: '',
    period: 'AM',
    birthplace: '',
    fatherName: '',
    motherName: '',
    familyDetails: '',
  });

  const [result, setResult] = useState<NumerologyResult | null>(null);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [shareWithAdmin, setShareWithAdmin] = useState(false);
  const [reportStatus, setReportStatus] = useState('');

  const update = (field: keyof BirthDetails, value: string) => {
    setDetails((previous) => ({ ...previous, [field]: value }));
  };

  const inputClass =
    'mt-2 w-full rounded-xl border border-[#806522]/50 bg-[#080D18] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-[#E6C76B] focus:ring-2 focus:ring-[#C59B27]/20';

  const labelClass = 'text-sm font-semibold text-[#F3E5AB]';

  const generate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setResult(null);

    if (!details.dob) {
      setError('Please enter your date of birth.');
      return;
    }

    const dateParts = details.dob.split('-').map(Number);
    const [birthYear, birthMonth, birthDay] = dateParts;
    const date = new Date(birthYear, birthMonth - 1, birthDay);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (
      dateParts.length !== 3 ||
      Number.isNaN(date.getTime()) ||
      date.getFullYear() !== birthYear ||
      date.getMonth() !== birthMonth - 1 ||
      date.getDate() !== birthDay ||
      date > today
    ) {
      setError('Please enter a valid date of birth.');
      return;
    }

    const hour = Number(details.hour);
    const minute = Number(details.minute);

    if (
      details.hour.trim() === '' ||
      details.minute.trim() === '' ||
      !Number.isInteger(hour) ||
      !Number.isInteger(minute) ||
      hour < 1 ||
      hour > 12 ||
      minute < 0 ||
      minute > 59
    ) {
      setError('Please enter a valid birth time.');
      return;
    }

    const report = calculateNumerology(details.dob);
    setResult(report);
    setReportStatus('');
    if (shareWithAdmin) {
      try {
        await api.saveUserReport({
          reportType: 'numerology', fullName: details.fullName, dateOfBirth: details.dob,
          gender: details.gender, report: { type: 'birth numerology report', values: report }, shareWithAdmin: true,
        });
        setReportStatus('Your report was shared with the admin team.');
      } catch {
        setReportStatus('The report is ready, but report sharing failed. Please retry.');
      }
    }
  };

  return (
    <main className="min-h-screen bg-[#080D18] text-white">
      {/* Hero */}
      <section className="border-b border-[#C59B27]/30 bg-gradient-to-r from-[#080D18] via-[#111B2D] to-[#080D18] px-4 py-10 text-center sm:py-14">
        <div className="mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#111B2D] px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
            <Sparkles size={15} /> Nagika, Nakuli Numerology
          </span>
          <h1 className="mt-5 font-display text-3xl font-bold text-[#F3E5AB] sm:text-5xl">
            Free Kundali
          </h1>
          <p className="mt-4 text-sm leading-7 text-[#B9C2D0] sm:text-base">
            Enter your birth details to generate your personal numerology
            report. Explore your Birth Number, Destiny Number, Personal Year
            and Lo Shu Grid.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-4 text-xs text-[#E6C76B]">
            <span className="flex items-center gap-2"><ShieldCheck size={15} /> Free basic report</span>
            <span className="flex items-center gap-2"><FileText size={15} /> PDF report</span>
            <span className="flex items-center gap-2"><Download size={15} /> Printable</span>
          </div>
        </div>
      </section>

      {/* Form and sidebars */}
      <section className="mx-auto max-w-screen-xl px-4 py-9 sm:px-6 lg:px-8">
        <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)_220px]">

          {/* Left sidebar */}
          <aside className="order-2 space-y-5 lg:order-1">
            <div className="rounded-2xl border border-[#C59B27]/30 bg-[#111B2D] p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#F3E5AB]">
                <BookOpen size={17} className="text-[#E6C76B]" />
                More on This Topic
              </h2>
              <div className="mt-4 space-y-3">
                {numberTopics.map((topic) => (
                  <a key={topic} href="#kundali-guide" className="flex items-center justify-between border-b border-white/10 pb-2 text-xs text-[#B9C2D0] hover:text-[#E6C76B]">
                    {topic}<ChevronRight size={13} />
                  </a>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#C59B27]/30 bg-[#111B2D] p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#F3E5AB]">
                <CalendarDays size={17} className="text-[#E6C76B]" />
                Today
              </h2>
              <p className="mt-3 text-xs text-[#B9C2D0]">
                {new Date().toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
              <p className="mt-3 text-xs leading-6 text-[#B9C2D0]">
                Explore your personal numerology numbers and traditional
                interpretations.
              </p>
            </div>
          </aside>

          {/* Main form */}
          <div className="order-1 min-w-0 lg:order-2">
            <div className="mb-5 text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
                Personal Birth Information
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#F3E5AB]">
                Enter Your Birth Details
              </h2>
              <p className="mt-2 text-sm text-[#B9C2D0]">
                Please enter the details carefully.
              </p>
            </div>

            <div className="rounded-3xl border border-[#C59B27]/40 bg-[#111B2D] p-5 shadow-2xl sm:p-7">
              <form onSubmit={generate} className="space-y-5">
                <div>
                  <label className={labelClass}>Full Name *</label>
                  <input
                    required
                    value={details.fullName}
                    onChange={(e) => update('fullName', e.target.value)}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Gender *</label>
                    <select
                      required
                      value={details.gender}
                      onChange={(e) => update('gender', e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select gender</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                      <option>Prefer not to say</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Date of Birth *</label>
                    <input
                      required
                      type="date"
                      max={new Date().toISOString().slice(0, 10)}
                      value={details.dob}
                      onChange={(e) => update('dob', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Birth Time *</label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <input
                      required
                      type="number"
                      min="1"
                      max="12"
                      placeholder="Hour"
                      value={details.hour}
                      onChange={(e) => update('hour', e.target.value)}
                      className={inputClass}
                    />
                    <input
                      required
                      type="number"
                      min="0"
                      max="59"
                      placeholder="Minute"
                      value={details.minute}
                      onChange={(e) => update('minute', e.target.value)}
                      className={inputClass}
                    />
                    <select
                      value={details.period}
                      onChange={(e) => update('period', e.target.value)}
                      className={inputClass}
                    >
                      <option>AM</option>
                      <option>PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Birthplace *</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-5 text-[#E6C76B]" size={17} />
                    <input
                      required
                      value={details.birthplace}
                      onChange={(e) => update('birthplace', e.target.value)}
                      placeholder="City, State, Country"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                <details className="rounded-xl border border-dashed border-[#C59B27]/50 p-4">
                  <summary className="cursor-pointer text-sm font-semibold text-[#E6C76B]">
                    <Users size={16} className="mr-2 inline" />
                    Optional Family Details
                  </summary>
                  <div className="mt-4 space-y-4">
                    <div>
                      <label className={labelClass}>Father's Name</label>
                      <input
                        value={details.fatherName}
                        onChange={(e) => update('fatherName', e.target.value)}
                        placeholder="Father's name"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Mother's Name</label>
                      <input
                        value={details.motherName}
                        onChange={(e) => update('motherName', e.target.value)}
                        placeholder="Mother's name"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Other Family Details</label>
                      <textarea
                        rows={3}
                        value={details.familyDetails}
                        onChange={(e) => update('familyDetails', e.target.value)}
                        placeholder="Any additional family details"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </details>

                {error && (
                  <p className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
                    {error}
                  </p>
                )}

                <label className="flex items-start gap-2 text-xs leading-5 text-[#B9C2D0]">
                  <input type="checkbox" checked={shareWithAdmin} onChange={(event) => setShareWithAdmin(event.target.checked)} className="mt-1" />
                  Optionally share the entered birth details and generated numerology results with the admin team. This does not generate a Vedic kundali.
                </label>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-4 text-sm font-extrabold text-[#080D18] transition hover:-translate-y-0.5"
                >
                  <Sparkles size={18} />
                  Generate
                </button>
              </form>

              {result && (
                <div className="mt-7 rounded-2xl border border-[#C59B27]/40 bg-[#080D18] p-5">
                  {reportStatus && <p className="mb-3 text-center text-xs text-[#E6C76B]">{reportStatus}</p>}
                  <div className="text-center">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
                      Report Generated
                    </span>
                    <h3 className="mt-2 text-xl font-bold text-[#F3E5AB]">
                      Welcome, {details.fullName}
                    </h3>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                    {[
                      ['Birth Number', result.birthNumber],
                      ['Destiny Number', result.destinyNumber],
                      ['Personal Year', result.personalYear],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-xl border border-[#C59B27]/30 bg-[#111B2D] p-3">
                        <strong className="block text-2xl text-[#E6C76B]">{value}</strong>
                        <span className="mt-1 block text-[10px] text-[#B9C2D0]">{label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 space-y-3 text-sm leading-6 text-[#B9C2D0]">
                    <p><b className="text-[#F3E5AB]">Birth Number:</b> {meanings[result.birthNumber]}</p>
                    <p><b className="text-[#F3E5AB]">Destiny Number:</b> {meanings[result.destinyNumber]}</p>
                    <p><b className="text-[#F3E5AB]">Personal Year:</b> {meanings[result.personalYear]}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => generatePDF(details, result)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-5 py-3 font-bold text-[#080D18]"
                  >
                    <Download size={18} />
                    Download PDF Report
                  </button>
                  <p className="mt-2 text-center text-xs text-[#B9C2D0]">
                    Choose Save as PDF or Print in the browser window.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right sidebar */}
          <aside className="order-3 space-y-5">
            <div className="rounded-2xl border border-[#C59B27]/40 bg-gradient-to-br from-[#17243A] to-[#111B2D] p-5">
              <Heart className="text-[#E6C76B]" size={25} />
              <h2 className="mt-3 text-sm font-bold text-[#F3E5AB]">
                Match Two Kundalis
              </h2>
              <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
                Explore traditional compatibility topics for two people.
              </p>
              <a href="#additional-reports" className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#E6C76B]">
                Explore Matching <ChevronRight size={14} />
              </a>
            </div>

            <div className="rounded-2xl border border-[#C59B27]/30 bg-[#111B2D] p-5">
              <h2 className="text-sm font-bold text-[#F3E5AB]">Popular</h2>
              <div className="mt-4 space-y-3">
                {[
                  'Birth Number',
                  'Destiny Number',
                  'Name Numerology',
                  'Lo Shu Grid',
                  'Personal Year',
                  'Marriage Compatibility',
                ].map((item) => (
                  <a key={item} href="#kundali-guide" className="flex items-center justify-between border-b border-white/10 pb-2 text-xs text-[#B9C2D0] hover:text-[#E6C76B]">
                    {item}<ChevronRight size={13} />
                  </a>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#C59B27]/30 bg-[#111B2D] p-5">
              <h2 className="text-sm font-bold text-[#F3E5AB]">Need Guidance?</h2>
              <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">
                Contact our team for personalised numerology consultations.
              </p>
              <a href="/contact" className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#E6C76B]">
                Contact Us <ChevronRight size={14} />
              </a>
            </div>
          </aside>
        </div>
      </section>

      {/* Additional reports */}
      <section id="additional-reports" className="mx-auto max-w-screen-xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#C59B27]/30 bg-[#111B2D] p-5 sm:p-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
              Explore Our Services
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#F3E5AB]">
              Additional Reports & Services
            </h2>
            <p className="mt-3 text-sm text-[#B9C2D0]">
              Explore other traditional numerology reports and consultation topics.
            </p>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reportServices.map((service) => {
              const Icon = service.icon;
              return (
                <article key={service.title} className="rounded-2xl border border-white/10 bg-[#080D18] p-5 transition hover:-translate-y-1 hover:border-[#C59B27]/60">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C59B27]/30 bg-[#C59B27]/10 text-[#E6C76B]">
                    <Icon size={22} />
                  </div>
                  <h3 className="mt-4 font-bold text-[#F3E5AB]">{service.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-[#B9C2D0]">{service.description}</p>
                  <a href="/contact" className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#E6C76B]">
                    Enquire Now <ChevronRight size={14} />
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Educational content */}
      <section id="kundali-guide" className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
            Numerology Knowledge Centre
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#F3E5AB] sm:text-3xl">
            Learn About Numerology
          </h2>
          <p className="mt-3 text-sm leading-7 text-[#B9C2D0]">
            Understand traditional number calculations and their symbolic meanings.
          </p>
        </div>

        <div className="mt-8 space-y-4">
          {educationalContent.map((article, index) => (
            <article key={article.title} className="rounded-2xl border border-[#C59B27]/25 bg-[#111B2D] p-5 sm:p-6">
              <h3 className="flex items-center gap-3 font-bold text-[#F3E5AB]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C59B27]/15 text-sm text-[#E6C76B]">
                  {index + 1}
                </span>
                {article.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#B9C2D0]">
                {article.text}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <HelpCircle className="mx-auto text-[#E6C76B]" size={30} />
          <h2 className="mt-3 text-2xl font-bold text-[#F3E5AB]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-7 space-y-3">
          {faqs.map((faq, index) => (
            <div key={faq.question} className="overflow-hidden rounded-xl border border-[#C59B27]/25 bg-[#111B2D]">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="flex w-full items-center justify-between gap-4 p-4 text-left text-sm font-semibold text-[#F3E5AB]"
              >
                {faq.question}
                <ChevronRight className={`shrink-0 text-[#E6C76B] transition ${openFaq === index ? 'rotate-90' : ''}`} size={18} />
              </button>
              {openFaq === index && (
                <p className="border-t border-white/10 px-4 py-4 text-sm leading-7 text-[#B9C2D0]">
                  {faq.answer}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Consultation banner */}
      <section className="mx-auto max-w-screen-xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#C59B27]/40 bg-gradient-to-r from-[#111B2D] via-[#17243A] to-[#111B2D] p-7 text-center sm:p-10">
          <Sparkles className="mx-auto text-[#E6C76B]" size={32} />
          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#E6C76B]">
            Personalised Numerology Guidance
          </p>
          <h2 className="mt-3 text-2xl font-bold text-[#F3E5AB] sm:text-3xl">
            Need a Detailed Numerology Consultation?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#B9C2D0]">
            Explore personalised discussions about name numerology, birth
            numbers, career, relationships and business-related questions.
          </p>
          <a href="/contact" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-6 py-3 text-sm font-bold text-[#080D18]">
            <Phone size={16} /> Book a Consultation
          </a>
        </div>
      </section>

      {/* Page footer content */}
      <footer className="border-t border-[#C59B27]/30 bg-[#080D18] px-4 py-7 text-center">
        <p className="text-lg font-bold text-[#F3E5AB]">
          Nagika, Nakuli Numerology
        </p>
        <p className="mt-2 text-xs text-[#B9C2D0]">
          Traditional numerology insights for personal reflection.
        </p>
        <p className="mt-3 text-[11px] text-slate-500">
          © {new Date().getFullYear()} Nagika, Nakuli Numerology. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
