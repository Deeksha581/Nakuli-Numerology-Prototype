import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { getDb, resetDbForTests } from '../server/db.js';

process.env.DB_PATH = ':memory:';

test('API endpoints and booking workflow', async (t) => {
  const app = createApp();
  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;

  t.after(() => {
    server.close();
    resetDbForTests();
  });

  await t.test('GET /api/health returns ok status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const data = await res.json();
    assert.equal(res.status, 200);
    assert.equal(data.status, 'ok');
    assert.equal(data.domain, 'numerologybangalore.in');
  });

  await t.test('GET /api/services returns 12 services', async () => {
    const res = await fetch(`${baseUrl}/api/services`);
    const data = await res.json();
    assert.equal(res.status, 200);
    assert.equal(data.services.length, 12);
  });

  await t.test('POST /api/otp/send and verify works', async () => {
    const sendRes = await fetch(`${baseUrl}/api/otp/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '+919845610894' })
    });
    const sendData = await sendRes.json();
    assert.equal(sendRes.status, 200);
    assert.ok(sendData.demoOtp);

    const verifyRes = await fetch(`${baseUrl}/api/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '+919845610894', code: sendData.demoOtp })
    });
    const verifyData = await verifyRes.json();
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyData.verified, true);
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

  await t.test('POST /api/payments/create-order and /api/payments/verify workflow', async () => {
    const orderRes = await fetch(`${baseUrl}/api/payments/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Priya Iyer',
        email: 'priya@example.com',
        phone: '+919845610894',
        serviceId: 'personal-numerology-reading',
        clientType: 'B2C',
        slotDate: '2026-12-01',
        slotTime: '10:30 AM IST',
        gateway: 'razorpay'
      })
    });
    const orderData = await orderRes.json();
    assert.equal(orderRes.status, 201);
    assert.ok(orderData.booking.orderId);

    const verifyRes = await fetch(`${baseUrl}/api/payments/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: orderData.booking.orderId,
        simulatedMethod: 'UPI'
      })
    });
    const verifyData = await verifyRes.json();
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyData.verified, true);
    assert.equal(verifyData.receipt.amount, 1599);
  });
});
