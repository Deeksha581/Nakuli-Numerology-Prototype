import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createApp } from '../server/app.js';
import { getDb, resetDbForTests } from '../server/db.js';
import { updateSystemSettings } from '../server/lib/notifications.js';

process.env.DB_PATH = ':memory:';

test('API endpoints and booking workflow', async (t) => {
  const app = createApp();
  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;
  const findAvailableSlot = async (excluded = []) => {
    const { slots } = await fetch(`${baseUrl}/api/slots`).then((response) => response.json());
    return slots.find((slot) => slot.available && !excluded.includes(`${slot.date}|${slot.time}`));
  };

  t.after(async () => {
    server.close();
    await resetDbForTests();
  });

  await t.test('GET /api/health returns ok status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const data = await res.json();
    assert.equal(res.status, 200);
    assert.equal(data.status, 'ok');
    assert.equal(data.domain, 'nakshatranumerology.in');
  });

  await t.test('GET /api/analytics/summary returns traffic counts', async () => {
    const res = await fetch(`${baseUrl}/api/analytics/summary`);
    const data = await res.json();
    assert.equal(res.status, 200);
    assert.equal(typeof data.pageViews, 'number');
    assert.equal(typeof data.uniqueVisitors, 'number');
    assert.ok(['live', 'local'].includes(data.mode));
  });

  await t.test('GET /api/services returns 12 services', async () => {
    const res = await fetch(`${baseUrl}/api/services`);
    const data = await res.json();
    assert.equal(res.status, 200);
    assert.equal(data.services.length, 12);
  });

  await t.test('visitor queries are stored in the database and can be replied to', async () => {
    const id = `q-${crypto.randomUUID()}`;
    const created = await fetch(`${baseUrl}/api/visitor-queries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        author: 'Test Visitor',
        topic: 'Deployment',
        comment: 'How do I deploy?',
      }),
    });
    const createdData = await created.json();
    assert.equal(created.status, 201);
    assert.equal(createdData.query.id, id);

    const replied = await fetch(`${baseUrl}/api/visitor-queries/${id}/reply`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminReply: 'Check your deployment dashboard.' }),
    });
    const repliedData = await replied.json();
    assert.equal(replied.status, 200);
    assert.equal(repliedData.query.adminReply, 'Check your deployment dashboard.');

    const listed = await fetch(`${baseUrl}/api/visitor-queries`).then((response) => response.json());
    assert.equal(listed.queries.find((query) => query.id === id).adminReply, 'Check your deployment dashboard.');
  });

  await t.test('customer wallet is role-protected and wallet bookings are idempotent', async () => {
    const registerRes = await fetch(`${baseUrl}/api/customers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Wallet Customer',
        email: 'wallet.customer@example.com',
        phone: '9845610894',
        password: 'secure-password',
      }),
    });
    const registered = await registerRes.json();
    assert.equal(registerRes.status, 201);
    assert.equal(registered.customer.role, 'CUSTOMER');

    const unauthorized = await fetch(`${baseUrl}/api/customers/wallet`);
    assert.equal(unauthorized.status, 401);

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${registered.token}`,
    };
    const walletRes = await fetch(`${baseUrl}/api/customers/wallet`, { headers });
    const wallet = await walletRes.json();
    assert.equal(walletRes.status, 200);
    assert.equal(wallet.balancePaise, 0);

    const invalidRecharge = await fetch(`${baseUrl}/api/customers/wallet/recharge-order`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ amount: 100 }),
    });
    assert.equal(invalidRecharge.status, 410);

    const availableSlots = await fetch(`${baseUrl}/api/slots`).then((response) => response.json());
    const slot = availableSlots.slots.find((item) => item.available);
    assert.ok(slot);
    const requestId = crypto.randomUUID();
    const bookingPayload = {
      serviceId: 'personal-numerology-reading',
      slotDate: slot.date,
      slotTime: slot.time,
      requestId,
    };
    const insufficient = await fetch(`${baseUrl}/api/customers/wallet/book`, {
      method: 'POST',
      headers,
      body: JSON.stringify(bookingPayload),
    });
    assert.equal(insufficient.status, 402);

    (await getDb().prepare('UPDATE wallet_accounts SET balance_paise = 10000000 WHERE user_id = ?')
      .run(registered.customer.id));
    const first = await fetch(`${baseUrl}/api/customers/wallet/book`, {
      method: 'POST',
      headers,
      body: JSON.stringify(bookingPayload),
    });
    const firstData = await first.json();
    assert.equal(first.status, 201);
    assert.equal(firstData.booking.paymentStatus, 'PAID');

    const replay = await fetch(`${baseUrl}/api/customers/wallet/book`, {
      method: 'POST',
      headers,
      body: JSON.stringify(bookingPayload),
    });
    const replayData = await replay.json();
    assert.equal(replay.status, 200);
    assert.equal(replayData.booking.referenceCode, firstData.booking.referenceCode);
    assert.equal(replayData.balancePaise, firstData.balancePaise);
  });

  await t.test('admin can publish and deactivate numerologist profiles', async () => {
    const headers = { 'Content-Type': 'application/json', 'x-admin-key': 'nakuli5-admin-2026' };
    const createRes = await fetch(`${baseUrl}/api/admin/numerologists`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: 'Test Numerologist',
        title: 'Numerologist',
        bio: 'A sample team profile.',
        specialties: 'Name numerology',
        displayOrder: 1,
      }),
    });
    const created = await createRes.json();
    assert.equal(createRes.status, 201);

    const publicRes = await fetch(`${baseUrl}/api/numerologists`);
    const publicData = await publicRes.json();
    assert.equal(publicData.numerologists.length, 1);
    assert.equal(publicData.numerologists[0].name, 'Test Numerologist');

    const deactivateRes = await fetch(`${baseUrl}/api/admin/numerologists/${created.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ active: false }),
    });
    assert.equal(deactivateRes.status, 200);
    const inactivePublic = await fetch(`${baseUrl}/api/numerologists`).then((response) => response.json());
    assert.equal(inactivePublic.numerologists.length, 0);
  });

  await t.test('legacy OTP endpoints stay unavailable without Twilio delivery', async () => {
    for (const path of ['/api/otp/send', '/api/otp/verify']) {
      const response = await fetch(`${baseUrl}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: '+919845610895', code: '123456' }),
      });
      assert.equal(response.status, 410);
      const data = await response.json();
      assert.doesNotMatch(JSON.stringify(data), /demoOtp/i);
    }
  });

  await t.test('POST /api/enquiries creates enquiry and notifications', async () => {
    const res = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Interview Candidate',
        email: 'test@candidate.com',
        phone: '+919845610894',
        otpVerified: true,
        serviceCategory: 'Corporate Consultation',
        clientType: 'B2B',
        queryMessage: 'Need consultation regarding business launch date and company naming.'
      })
    });
    const data = await res.json();
    assert.equal(res.status, 201);
    assert.ok(data.enquiry.id);
    assert.equal(data.enquiry.status, 'NEW');
    assert.ok(data.notifications.adminEmail.recipient);
  });

  await t.test('compatibility offer requests expire and allow one request per email and phone', async () => {
    const adminHeaders = {
      'Content-Type': 'application/json',
      'x-admin-key': 'nakuli5-admin-2026',
    };
    const offerInfo = await fetch(`${baseUrl}/api/public/compatibility-offer`)
      .then((response) => response.json());
    assert.equal(offerInfo.expiresOn, '2027-01-31');

    const submitOfferRequest = (email, phone) => fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Compatibility Applicant',
        email,
        phone,
        serviceCategory: 'Marriage Compatibility & Complete Match Analysis',
        queryMessage: 'Please review my compatibility offer request.',
        compatibilityOfferRequested: true,
      }),
    });

    const firstRequest = await submitOfferRequest('offer@example.com', '+91 98456 10895');
    assert.equal(firstRequest.status, 201);
    assert.equal(
      (await submitOfferRequest('OFFER@example.com', '+91 98456 10896')).status,
      409
    );
    assert.equal(
      (await submitOfferRequest('another@example.com', '9845610895')).status,
      409
    );
    const concurrentRequests = await Promise.all([
      submitOfferRequest('race-one@example.com', '+91 98456 10898'),
      submitOfferRequest('race-two@example.com', '9845610898'),
    ]);
    assert.deepEqual(
      concurrentRequests.map((response) => response.status).sort(),
      [201, 409]
    );

    const unauthorizedSettings = await fetch(`${baseUrl}/api/admin/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE: '2027-01-31' }),
    });
    assert.equal(unauthorizedSettings.status, 401);

    const invalidExpiry = await fetch(`${baseUrl}/api/admin/settings`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE: '2027-02-31' }),
    });
    assert.equal(invalidExpiry.status, 400);

    try {
      const saveExpiredDate = await fetch(`${baseUrl}/api/admin/settings`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE: '2000-01-01' }),
      });
      assert.equal(saveExpiredDate.status, 200);
      const expiredRequest = await submitOfferRequest('expired@example.com', '+91 98456 10897');
      assert.equal(expiredRequest.status, 410);
    } finally {
      const restoreDefaultDate = await fetch(`${baseUrl}/api/admin/settings`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE: '2027-01-31' }),
      });
      assert.equal(restoreDefaultDate.status, 200);
    }
  });

  await t.test('admin email test is protected and rejects invalid recipients', async () => {
    const unauthorized = await fetch(`${baseUrl}/api/admin/test-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toEmail: 'admin@example.com' }),
    });
    assert.equal(unauthorized.status, 401);

    const invalid = await fetch(`${baseUrl}/api/admin/test-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': 'nakuli5-admin-2026' },
      body: JSON.stringify({ toEmail: 'not-an-email' }),
    });
    assert.equal(invalid.status, 400);

    const retiredSettings = await fetch(`${baseUrl}/api/admin/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': 'nakuli5-admin-2026' },
      body: JSON.stringify({ RAZORPAY_KEY_ID: 'obsolete', TWILIO_ACCOUNT_SID: 'obsolete' }),
    });
    assert.equal(retiredSettings.status, 400);
  });

  await t.test('manual QR consultation requests reserve slots until Admin confirms payment', async () => {
    const slot = await findAvailableSlot();
    assert.ok(slot);
    const response = await fetch(`${baseUrl}/api/bookings/manual`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Priya Iyer',
        email: 'priya@example.com',
        phone: '+919845610894',
        serviceId: 'personal-numerology-reading',
        clientType: 'B2C',
        slotDate: slot.date,
        slotTime: slot.time,
      }),
    });
    const data = await response.json();
    assert.equal(response.status, 201);
    assert.equal(data.booking.paymentStatus, 'AWAITING_PAYMENT');
    const pending = (await getDb().prepare('SELECT * FROM bookings WHERE id = ?').get(data.booking.id));
    assert.equal(pending.appointment_status, 'PENDING_PAYMENT');
    assert.equal(pending.payment_gateway, 'manual');

    const duplicate = await fetch(`${baseUrl}/api/bookings/manual`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Another Customer',
        email: 'another@example.com',
        phone: '+919845610895',
        serviceId: 'personal-numerology-reading',
        clientType: 'B2C',
        slotDate: slot.date,
        slotTime: slot.time,
      }),
    });
    assert.equal(duplicate.status, 409);

    const adminHeaders = { 'Content-Type': 'application/json', 'x-admin-key': 'nakuli5-admin-2026' };
    const confirmation = await fetch(`${baseUrl}/api/admin/bookings/${pending.id}`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ action: 'mark_paid' }),
    });
    const confirmed = await confirmation.json();
    assert.equal(confirmation.status, 200);
    assert.equal(confirmed.booking.payment_status, 'PAID');
    assert.equal(confirmed.booking.appointment_status, 'CONFIRMED');

    const replacement = await findAvailableSlot([`${slot.date}|${slot.time}`]);
    assert.ok(replacement);
    const rescheduleRes = await fetch(`${baseUrl}/api/admin/bookings/${pending.id}`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ action: 'reschedule', slotDate: replacement.date, slotTime: replacement.time }),
    });
    const rescheduled = await rescheduleRes.json();
    assert.equal(rescheduleRes.status, 200);
    assert.equal(rescheduled.booking.slot_date, replacement.date);
    assert.equal(rescheduled.booking.slot_time, replacement.time);

    const cancelRes = await fetch(`${baseUrl}/api/admin/bookings/${pending.id}`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ action: 'cancel' }),
    });
    assert.equal(cancelRes.status, 200);
    assert.equal((await cancelRes.json()).booking.appointment_status, 'CANCELLED');
  });

  await t.test('manual course payment approval grants access only after review', async () => {
    const registration = await fetch(`${baseUrl}/api/students/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Course Student',
        email: 'course-student@example.com',
        phone: '9845610894',
        course: 'Numerology Basics',
        password: 'valid-password-123',
      }),
    }).then((response) => response.json());
    assert.ok(registration.token);

    const requestResponse = await fetch(`${baseUrl}/api/students/course-payment-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${registration.token}` },
      body: JSON.stringify({ course: 'Advanced Numerology' }),
    });
    const request = await requestResponse.json();
    assert.equal(requestResponse.status, 201);
    assert.equal(request.status, 'PENDING');
    assert.equal(
      (await getDb().prepare('SELECT COUNT(*) AS count FROM student_course_enrollments WHERE student_id = ? AND course_name = ?')
        .get(registration.student.id, 'Advanced Numerology')).count,
      0,
    );

    const adminHeaders = { 'Content-Type': 'application/json', 'x-admin-key': 'nakuli5-admin-2026' };
    const approval = await fetch(`${baseUrl}/api/admin/course-payment-requests/${request.id}`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ status: 'APPROVED' }),
    });
    assert.equal(approval.status, 200);
    assert.equal(
      (await getDb().prepare('SELECT COUNT(*) AS count FROM student_course_enrollments WHERE student_id = ? AND course_name = ?')
        .get(registration.student.id, 'Advanced Numerology')).count,
      1,
    );
  });

  await t.test('membership QR requests require Admin verification and issue validated access codes', async () => {
    const invalid = await fetch(`${baseUrl}/api/media/membership-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'member@example.com', paymentReference: 'x' }),
    });
    assert.equal(invalid.status, 400);

    const response = await fetch(`${baseUrl}/api/media/membership-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'member@example.com', paymentReference: 'UPI123456789' }),
    });
    const request = await response.json();
    assert.equal(response.status, 201);
    assert.equal(request.status, 'PENDING');
    const beforeApproval = await fetch(`${baseUrl}/api/media/member-pass/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'a'.repeat(64) }),
    }).then((result) => result.json());
    assert.equal(beforeApproval.valid, false);

    const adminHeaders = { 'Content-Type': 'application/json', 'x-admin-key': 'nakuli5-admin-2026' };
    const approval = await fetch(`${baseUrl}/api/admin/media-membership-requests/${request.id}`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ status: 'APPROVED' }),
    });
    assert.equal(approval.status, 200);
    const accessCode = (await getDb().prepare('SELECT access_token FROM media_membership_requests WHERE id = ?')
      .get(request.id)).access_token;
    const verified = await fetch(`${baseUrl}/api/media/member-pass/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: accessCode }),
    }).then((result) => result.json());
    assert.equal(verified.valid, true);
    assert.equal((await fetch(`${baseUrl}/api/admin/media-membership-requests/${request.id}`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ status: 'APPROVED' }),
    })).status, 409);
  });

  await t.test('calculator unlock requests stay pending until an admin approves payment', async () => {
    const paymentReference = `CALC-${crypto.randomUUID()}`;
    const invalidAmount = await fetch(`${baseUrl}/api/calculator-unlock-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gateId: 'vibe-card', amountInr: 19, paymentReference }),
    });
    assert.equal(invalidAmount.status, 400);

    const createdResponse = await fetch(`${baseUrl}/api/calculator-unlock-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gateId: 'vibe-card', amountInr: 20, paymentReference }),
    });
    const created = await createdResponse.json();
    assert.equal(createdResponse.status, 201);
    assert.equal(created.status, 'PENDING');
    assert.match(created.token, /^[a-f0-9]{64}$/);
    const duplicateReference = await fetch(`${baseUrl}/api/calculator-unlock-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gateId: 'vibe-card', amountInr: 20, paymentReference }),
    });
    assert.equal(duplicateReference.status, 409);

    const invalidToken = await fetch(`${baseUrl}/api/calculator-unlock-requests/${created.id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'a'.repeat(64) }),
    });
    assert.equal(invalidToken.status, 404);

    const pending = await fetch(`${baseUrl}/api/calculator-unlock-requests/${created.id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: created.token }),
    });
    assert.equal((await pending.json()).status, 'PENDING');

    const headers = { 'Content-Type': 'application/json', 'x-admin-key': 'nakuli5-admin-2026' };
    const unauthorizedReview = await fetch(`${baseUrl}/api/admin/calculator-unlock-requests/${created.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'APPROVED' }),
    });
    assert.equal(unauthorizedReview.status, 401);

    const dashboard = await fetch(`${baseUrl}/api/admin/dashboard`, { headers }).then((response) => response.json());
    assert.equal(dashboard.calculatorUnlockRequests.find((request) => request.id === created.id).paymentReference, paymentReference);

    const reviewed = await fetch(`${baseUrl}/api/admin/calculator-unlock-requests/${created.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status: 'APPROVED' }),
    });
    assert.equal(reviewed.status, 200);

    const approved = await fetch(`${baseUrl}/api/calculator-unlock-requests/${created.id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: created.token }),
    });
    assert.equal((await approved.json()).status, 'APPROVED');
    assert.equal((await fetch(`${baseUrl}/api/admin/calculator-unlock-requests/${created.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status: 'APPROVED' }),
    })).status, 409);

    const rejectedReference = `CALC-${crypto.randomUUID()}`;
    const rejectedRequest = await fetch(`${baseUrl}/api/calculator-unlock-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gateId: 'vibe-card', amountInr: 20, paymentReference: rejectedReference }),
    }).then((response) => response.json());
    const rejectedReview = await fetch(`${baseUrl}/api/admin/calculator-unlock-requests/${rejectedRequest.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status: 'REJECTED' }),
    });
    assert.equal(rejectedReview.status, 200);
    const rejectedStatus = await fetch(`${baseUrl}/api/calculator-unlock-requests/${rejectedRequest.id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: rejectedRequest.token }),
    });
    assert.equal((await rejectedStatus.json()).status, 'REJECTED');
  });

  await t.test('legacy Razorpay checkout endpoints are retired', async () => {
    const response = await fetch(`${baseUrl}/api/payments/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(response.status, 410);
  });
});
