import type { PaymentReceipt } from '../types';

/**
 * Generates an authentic raw binary PDF (%PDF-1.4) in memory without external dependencies.
 * This downloads directly as an official .pdf file on both desktop and mobile, and can be printed.
 */
export function downloadReceiptPdf(receipt: PaymentReceipt) {
  const safeCustomerName = (receipt.customerName || 'Client').replace(/[^a-zA-Z0-9 ]/g, '');
  const safeServiceTitle = (receipt.serviceTitle || 'Consultation').replace(/[^a-zA-Z0-9 /&-]/g, '');
  const safeDate = receipt.slotDate || 'TBD';
  const safeTime = receipt.slotTime || 'TBD';
  const safeRef = receipt.referenceCode || 'NNN-REF';
  const safeTxn = receipt.transactionId || 'TXN-000';
  const safeGateway = (receipt.gateway || 'ONLINE').toUpperCase();
  const safeMethod = receipt.method || 'Standard';
  const safeAmount = receipt.amount === 0 ? 'FREE (Compassion Hardship Waiver)' : `${receipt.currency} ${receipt.amount.toLocaleString('en-IN')}`;
  const nowStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  // Stream content for PDF with professional design
  const streamLines = [
    'BT',
    '/F1 20 Tf',
    '36 750 Td',
    '(Nagaika, Nakuli, Nakshatra Numerology) Tj',
    'ET',
    'BT',
    '/F2 10 Tf',
    '36 734 Td',
    '(Your Trusted Financial Guidance Partner - numerologybangalore.in) Tj',
    'ET',
    'BT',
    '/F2 9 Tf',
    '36 720 Td',
    '(P2, 4th Floor, No. 95, Gold Signature, Mosque Road, Fraser Town, Bengaluru - 560005) Tj',
    'ET',
    // Gold separator line
    '0.77 0.61 0.15 RG',
    '2 w',
    '36 705 m 559 705 l S',
    // Header right badge
    '0 0 0 rg',
    'BT',
    '/F1 12 Tf',
    '420 750 Td',
    '(OFFICIAL RECEIPT) Tj',
    'ET',
    'BT',
    '/F2 10 Tf',
    '420 735 Td',
    `(${safeRef}) Tj`,
    'ET',
    // Box for metadata
    '0.95 0.96 0.98 rg',
    '36 575 523 115 re f',
    '0.85 0.88 0.92 RG',
    '1 w',
    '36 575 523 115 re S',
    '0 0 0 rg',
    'BT',
    '/F1 10 Tf',
    '50 670 Td',
    '(BILLED TO:) Tj',
    '/F2 11 Tf',
    '0 -16 Td',
    `(${safeCustomerName}) Tj`,
    '/F2 9 Tf',
    '0 -14 Td',
    `(${receipt.customerEmail}) Tj`,
    'ET',
    'BT',
    '/F1 10 Tf',
    '300 670 Td',
    '(CONSULTATION APPOINTMENT:) Tj',
    '/F2 11 Tf',
    '0 -16 Td',
    `(${safeDate} at ${safeTime}) Tj`,
    '/F2 9 Tf',
    '0 -14 Td',
    `(${safeGateway} - ${safeMethod}) Tj`,
    'ET',
    'BT',
    '/F2 9 Tf',
    '50 595 Td',
    `(${safeTxn}) Tj`,
    '300 595 Td',
    `(${nowStr}) Tj`,
    'ET',
    // Table Header
    '0.06 0.09 0.16 rg',
    '36 535 523 26 re f',
    '1 1 1 rg',
    'BT',
    '/F1 10 Tf',
    '46 543 Td',
    '(SERVICE DESCRIPTION) Tj',
    '450 543 Td',
    '(AMOUNT) Tj',
    'ET',
    // Table Row
    '0 0 0 rg',
    'BT',
    '/F1 11 Tf',
    '46 505 Td',
    `(${safeServiceTitle}) Tj`,
    '/F2 9 Tf',
    '0 -14 Td',
    '(Personal Date-of-Birth, Planetary Harmony & Life Guidance Consultation) Tj',
    'ET',
    'BT',
    '/F1 11 Tf',
    '450 505 Td',
    `(${safeAmount}) Tj`,
    'ET',
    // Total Line
    '0.85 0.88 0.92 RG',
    '1 w',
    '36 465 m 559 465 l S',
    '0.95 0.96 0.98 rg',
    '36 430 523 30 re f',
    '0 0 0 rg',
    'BT',
    '/F1 11 Tf',
    '46 440 Td',
    '(TOTAL PAID) Tj',
    '/F1 12 Tf',
    '0.02 0.47 0.34 rg',
    '450 440 Td',
    `(${safeAmount}) Tj`,
    'ET',
    // Footer Box
    '0 0 0 rg',
    '0.77 0.61 0.15 RG',
    '1 w',
    '36 340 523 60 re S',
    'BT',
    '/F1 10 Tf',
    '50 380 Td',
    '(Status: CONFIRMED - VERIFIED DIGITAL RECEIPT) Tj',
    '/F2 9 Tf',
    '0 -16 Td',
    '(Client Support & Helpline: +91 98450 27108 | contact@numerologybangalore.in) Tj',
    '0 -14 Td',
    '(Bring this receipt reference to your physical or online Google Meet / Zoom session.) Tj',
    'ET',
    // Watermark footer
    '0.5 0.5 0.5 rg',
    'BT',
    '/F2 8 Tf',
    '140 180 Td',
    '(This is an official computer-generated receipt from Nagaika, Nakuli, Nakshatra Numerology - numerologybangalore.in) Tj',
    'ET',
  ];

  const streamContent = streamLines.join('\n');
  const streamLength = streamContent.length;

  const pdfDocument = `%PDF-1.4
1 0 obj
<<
  /Type /Catalog
  /Pages 2 0 R
>>
endobj
2 0 obj
<<
  /Type /Pages
  /Kids [3 0 R]
  /Count 1
>>
endobj
3 0 obj
<<
  /Type /Page
  /Parent 2 0 R
  /MediaBox [0 0 595.28 841.89]
  /Resources <<
    /Font <<
      /F1 4 0 R
      /F2 5 0 R
    >>
  >>
  /Contents 6 0 R
>>
endobj
4 0 obj
<<
  /Type /Font
  /Subtype /Type1
  /BaseFont /Helvetica-Bold
>>
endobj
5 0 obj
<<
  /Type /Font
  /Subtype /Type1
  /BaseFont /Helvetica
>>
endobj
6 0 obj
<<
  /Length ${streamLength}
>>
stream
${streamContent}
endstream
endobj
xref
0 7
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000117 00000 n 
0000000280 00000 n 
0000000350 00000 n 
0000000415 00000 n 
trailer
<<
  /Size 7
  /Root 1 0 R
>>
startxref
${streamLength + 480}
%%EOF`;

  const blob = new Blob([pdfDocument], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Receipt-${safeRef}-${safeCustomerName.replace(/ /g, '_')}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
