# Student portal setup

## Course fees

The portal currently has **draft demonstration prices**:

| Course | Draft fee |
| --- | ---: |
| Numerology Basics | ₹999 |
| Advanced Numerology | ₹2,999 |
| Chaldean Numerology | ₹2,499 |
| Vedic Numerology | ₹2,499 |
| Lo Shu Grid | ₹1,499 |

These are draft guide prices, not final charges. Students can request course access, but must wait for the team to confirm the final price before paying by the site's UPI QR. Admin verifies the payment manually and grants enrollment only after receipt is confirmed. To publish final prices, set `STUDENT_COURSE_PRICES_INR` and `STUDENT_COURSE_PRICES_CONFIRMED=true` in the server environment. The value is a JSON object whose keys must match the course names exactly, for example:

```env
STUDENT_COURSE_PRICES_INR={"Numerology Basics":999,"Advanced Numerology":2999,"Chaldean Numerology":2499,"Vedic Numerology":2499,"Lo Shu Grid":1499}
STUDENT_COURSE_PRICES_CONFIRMED=true
```

No online payment gateway credentials are required. Student registration and course access are separate; course access is granted only after Admin confirms a manual payment.

Set a stable, private `SESSION_SECRET` in the server environment, especially for production. Students use email as their username, but email-link verification is disabled.

## Learning portal

Each course includes four lesson outlines, a practice activity, a topic search link to YouTube, and a completion control. Signed-in progress is stored in the app database. Zoom sessions are scheduled from Admin Console and listed on the existing Zoom sessions page. The Telegram button uses the site's current student group link. Certificates remain subject to instructor assessment and approval.

Lesson video links currently search YouTube by topic because course-specific playlists have not been provided. Replace these topic searches with approved lesson URLs when the final playlists are available.
