import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { resetDbForTests } from '../server/db.js';
import { sendRealEmail, updateSystemSettings } from '../server/lib/notifications.js';

process.env.DB_PATH = ':memory:';
for (const key of [
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'SMTP_FROM',
  'SMTP_SECURE',
  'EMAIL_USER',
  'EMAIL_APP_PASSWORD',
  'RESEND_API_KEY',
]) {
  delete process.env[key];
}

test('SMTP email delivery sends a message and reports rejected credentials', async (t) => {
  let rejectAuthentication = false;
  let receivedMessage = '';
  const server = net.createServer((socket) => {
    let buffer = '';
    let readingMessage = false;
    socket.write('220 test.local ESMTP\r\n');

    socket.on('data', (chunk) => {
      buffer += chunk.toString();
      let lineEnd = buffer.indexOf('\r\n');
      while (lineEnd !== -1) {
        const line = buffer.slice(0, lineEnd);
        buffer = buffer.slice(lineEnd + 2);

        if (readingMessage) {
          if (line === '.') {
            readingMessage = false;
            socket.write('250 2.0.0 Message accepted\r\n');
          } else {
            receivedMessage += `${line}\r\n`;
          }
        } else if (line.startsWith('EHLO')) {
          socket.write('250-test.local\r\n250 AUTH PLAIN LOGIN\r\n');
        } else if (line.startsWith('AUTH ')) {
          socket.write(
            rejectAuthentication
              ? '535 5.7.8 Authentication rejected\r\n'
              : '235 2.7.0 Authentication successful\r\n'
          );
        } else if (line.startsWith('MAIL FROM:') || line.startsWith('RCPT TO:')) {
          socket.write('250 2.1.0 Accepted\r\n');
        } else if (line === 'DATA') {
          readingMessage = true;
          socket.write('354 End data with <CR><LF>.<CR><LF>\r\n');
        } else if (line === 'QUIT') {
          socket.write('221 2.0.0 Bye\r\n');
          socket.end();
        } else {
          socket.write('250 OK\r\n');
        }

        lineEnd = buffer.indexOf('\r\n');
      }
    });
  });

  server.on('connection', (socket) => socket.on('error', () => {}));
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(async () => {
    server.close();
    await resetDbForTests();
  });

  const address = server.address();
  assert.ok(address && typeof address === 'object');
  (await updateSystemSettings({
    SMTP_HOST: '127.0.0.1',
    SMTP_PORT: String(address.port),
    SMTP_USER: 'sender@example.test',
    SMTP_PASS: 'test-password',
    SMTP_FROM: 'Test Sender <sender@example.test>',
    SMTP_SECURE: 'false',
  }));

  const delivered = await sendRealEmail({
    to: 'recipient@example.test',
    subject: 'Test alert',
    text: 'Test message body',
  });
  assert.equal(delivered.sent, true);
  assert.equal(delivered.mode, 'LIVE_SMTP');
  assert.match(receivedMessage, /To: recipient@example\.test/i);
  assert.match(receivedMessage, /Subject: Test alert/i);

  rejectAuthentication = true;
  const rejected = await sendRealEmail({
    to: 'recipient@example.test',
    subject: 'Rejected alert',
    text: 'This message should not be delivered',
  });
  assert.equal(rejected.sent, false);
  assert.equal(rejected.mode, 'LIVE_FAILED');
  assert.match(rejected.error, /rejected authentication/i);
});
