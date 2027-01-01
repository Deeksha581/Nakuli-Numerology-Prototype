import type {
  GalleryMediaItem,
  LifePathItem,
  NumerologyResult,
  ServiceItem,
  SlotItem,
  VideoMediaItem,
} from '../types';

export interface ReviewItem {
  id: number;
  author_name: string;
  service_title: string;
  rating: number;
  comment: string;
  location: string;
  created_at: string;
}

export interface ZoomSessionItem {
  id: number;
  title: string;
  description: string;
  starts_at: string;
  duration_minutes: number;
  capacity: number;
  spots_remaining?: number;
  meeting_url?: string;
  booked_count?: number;
  attendees?: Array<Record<string, unknown>>;
}

export interface KundaliBirthInput {
  date: string;
  time: string;
  utcOffset: string;
}

export interface KundaliMatchResult {
  system: string;
  ayanamsa: string;
  score: number;
  maxScore: 36;
  groomMoon: { rashi: string; nakshatra: string };
  brideMoon: { rashi: string; nakshatra: string };
  kootas: Array<{
    name: string;
    score: number;
    maxScore: number;
    groom?: string;
    bride?: string;
    details: string;
    area: string;
  }>;
}

export interface CalculatorUnlockRequest {
  id: number;
  token: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface SiteTrafficSummary {
  pageViews: number;
  uniqueVisitors: number;
  mode: 'live' | 'local';
}

const API_BASE = '';

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const headers = new Headers(options?.headers);

  if (!(options?.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const resolvedUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;

  const res = await fetch(resolvedUrl, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }

  return data as T;
}

export const api = {
  getSiteTrafficSummary: () => request<SiteTrafficSummary>('/api/analytics/summary'),

  logSiteEvent: (
    eventType: 'page_view' | 'share' | 'like',
    target: string,
    visitorKey = ''
  ) =>
    request<{ recorded: boolean }>('/api/analytics/event', {
      method: 'POST',
      body: JSON.stringify({ eventType, target, visitorKey }),
    }),

  saveUserReport: (payload: {
    reportType: 'numerology' | 'horoscope' | 'kundali' | 'nakshatra';
    fullName: string;
    email?: string;
    dateOfBirth?: string;
    gender?: string;
    report: Record<string, unknown>;
    shareWithAdmin?: boolean;
  }) =>
    request<{ id: number; saved: boolean }>('/api/reports', {
      method: 'POST',
      body: JSON.stringify({ ...payload, shareWithAdmin: payload.shareWithAdmin ?? true }),
    }),

  getServices: () => request<{ services: ServiceItem[] }>('/api/services'),

  calculateKundaliMatch: (payload: {
    groom: KundaliBirthInput;
    bride: KundaliBirthInput;
  }) =>
    request<KundaliMatchResult>('/api/kundali/match', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getLifePaths: () => request<{ lifePaths: LifePathItem[] }>('/api/life-paths'),

  getSlots: () => request<{ slots: SlotItem[] }>('/api/slots'),

  getZoomSessions: () => request<{ sessions: ZoomSessionItem[] }>('/api/zoom-sessions'),

  bookZoomSession: (
    sessionId: number,
    payload: { fullName: string; email: string; phone: string; question?: string }
  ) =>
    request<{
      booking: {
        id: number;
        title: string;
        startsAt: string;
        durationMinutes: number;
        meetingUrl: string;
      };
    }>(`/api/zoom-sessions/${sessionId}/book`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAdminZoomSessions: (adminKey: string) =>
    request<{ sessions: ZoomSessionItem[] }>('/api/admin/zoom-sessions', {
      headers: { 'x-admin-key': adminKey },
    }),

  createAdminZoomSession: (
    adminKey: string,
    payload: {
      title: string;
      description: string;
      startsAt: string;
      durationMinutes: number;
      capacity: number;
      meetingUrl: string;
    }
  ) =>
    request<{ id: number; created: boolean }>('/api/admin/zoom-sessions', {
      method: 'POST',
      headers: { 'x-admin-key': adminKey },
      body: JSON.stringify(payload),
    }),

  getNumerologists: () =>
    request<{ numerologists: Array<{ id: number; name: string; title: string; bio: string; photoUrl: string; specialties: string; displayOrder: number }> }>('/api/numerologists'),

  getAdminNumerologists: (adminKey: string) =>
    request<{ numerologists: Array<{ id: number; name: string; title: string; bio: string; photoUrl: string; email: string; phone: string; specialties: string; active: number; displayOrder: number }> }>('/api/admin/numerologists', {
      headers: { 'x-admin-key': adminKey },
    }),

  createAdminNumerologist: (adminKey: string, profile: {
    name: string;
    title: string;
    bio: string;
    photoUrl: string;
    email: string;
    phone: string;
    specialties: string;
    displayOrder: number;
  }) =>
    request<{ id: number; created: boolean }>('/api/admin/numerologists', {
      method: 'POST',
      headers: { 'x-admin-key': adminKey },
      body: JSON.stringify(profile),
    }),

  setAdminNumerologistActive: (adminKey: string, id: number, active: boolean) =>
    request<{ updated: boolean; active: boolean }>(`/api/admin/numerologists/${id}`, {
      method: 'PATCH',
      headers: { 'x-admin-key': adminKey },
      body: JSON.stringify({ active }),
    }),

  purchaseStudentCourseWithWallet: (token: string, course: string) =>
    request<{ course: string; balancePaise: number }>('/api/students/course-wallet-purchase', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ course }),
    }),

  getStudentCoursePaymentRequests: (token: string) =>
    request<{
      requests: Array<{
        id: number;
        courseName: string;
        amountInr: number;
        status: string;
        requestedAt: string;
        adminNote: string | null;
      }>;
    }>('/api/students/course-payment-requests', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  createStudentCoursePaymentRequest: (token: string, course: string) =>
    request<{ id: number; status: string; alreadyRequested: boolean }>('/api/students/course-payment-requests', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ course }),
    }),

  getReviews: () => request<{ reviews: ReviewItem[] }>('/api/reviews'),

  submitReview: (payload: {
    authorName: string;
    serviceTitle: string;
    rating: number;
    comment: string;
    location?: string;
  }) =>
    request<{ id: number; success: boolean }>('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMedia: () =>
    request<{ videos: VideoMediaItem[]; gallery: GalleryMediaItem[] }>('/api/media'),

  requestMediaMembership: (payload: { email: string; paymentReference: string }) =>
    request<{ id: number; status: string }>('/api/media/membership-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createCalculatorUnlockRequest: (payload: {
    gateId: string;
    amountInr: number;
    paymentReference: string;
  }) =>
    request<CalculatorUnlockRequest>('/api/calculator-unlock-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getCalculatorUnlockRequestStatus: (id: number, token: string) =>
    request<{ status: CalculatorUnlockRequest['status'] }>(`/api/calculator-unlock-requests/${id}/status`, {
      method: 'POST',
      body: JSON.stringify({ token }),
    }),

  verifyMediaMemberPass: (token: string) =>
    request<{ valid: boolean }>('/api/media/member-pass/verify', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }),

  calculateNumerology: (payload: {
    fullName: string;
    dob: string;
    focusArea?: string;
  }) =>
    request<{ result: NumerologyResult }>('/api/numerology/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitEnquiry: (payload: {
    fullName: string;
    email: string;
    phone: string;
    otpVerified: boolean;
    serviceCategory: string;
    clientType: 'B2C' | 'B2B';
    dob?: string;
    queryMessage: string;
    compatibilityOfferRequested?: boolean;
  }) =>
    request<{
      enquiry: { id: number; status: string; createdAt: string };
      notifications: {
        adminEmail: { recipient: string; sent: boolean; mode: string; error?: string };
        clientEmail: { recipient: string | null; sent: boolean; mode: string; error?: string };
      };
    }>('/api/enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getCompatibilityOfferInfo: () =>
    request<{ expiresOn: string; active: boolean }>('/api/public/compatibility-offer'),

  createManualBooking: (payload: {
    fullName: string;
    email: string;
    phone: string;
    dob?: string;
    serviceId: string;
    packageId?: string;
    clientType: 'B2C' | 'B2B';
    slotDate: string;
    slotTime: string;
    notes?: string;
  }) =>
    request<{
      booking: {
        id: number;
        referenceCode: string;
        serviceTitle: string;
        slotDate: string;
        slotTime: string;
        amount: number;
        currency: string;
        gateway: string;
        orderId?: string;
        paymentStatus: string;
      };
      notifications?: {
        adminEmail: { recipient: string; sent: boolean; mode: string; error?: string };
        clientEmail: { recipient: string | null; sent: boolean; mode: string; error?: string };
      };
    }>('/api/bookings/manual', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createCustomerWalletBooking: (
    token: string,
    payload: {
      dob?: string;
      serviceId: string;
      packageId?: string;
      clientType: 'B2C' | 'B2B';
      slotDate: string;
      slotTime: string;
      notes?: string;
      requestId: string;
    }
  ) =>
    request<{
      booking: {
        id: number;
        referenceCode: string;
        serviceTitle: string;
        slotDate: string;
        slotTime: string;
        amount: number;
        currency: string;
        gateway: string;
        orderId: string;
        paymentStatus: string;
      };
      notifications?: {
        clientEmail?: { sent?: boolean; mode?: string };
      };
      balancePaise: number;
    }>('/api/customers/wallet/book', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  logChatSession: (payload: {
    fullName?: string;
    gender?: string;
    challenge?: string;
    solution?: string;
    serviceArea: string;
    selectedSlot?: string;
    question?: string;
  }) =>
    request<{ id: number; notifications?: unknown }>('/api/chat/session', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAdminDashboard: (adminKey: string) =>
    request<{
      stats: {
        totalEnquiries: number;
        totalBookings: number;
        paidBookings: number;
        notificationsSent: number;
        chatInteractions: number;
        pageViews: number;
        uniqueVisitors: number;
        contentShares: number;
        contentLikes: number;
        totalStudents: number;
      };
      analytics: {
        mode: 'live' | 'local';
        dailyTraffic: Array<{ day: string; pageViews: number; visitors: number }>;
        topPages: Array<{ path: string; views: number }>;
      };
      enquiries: Array<Record<string, unknown>>;
      bookings: Array<Record<string, unknown>>;
      coursePaymentRequests: Array<{
        id: number;
        studentId: number;
        courseName: string;
        amountInr: number;
        status: string;
        adminNote: string | null;
        requestedAt: string;
        studentName: string;
        studentEmail: string;
      }>;
      mediaMembershipRequests: Array<{
        id: number;
        email: string;
        paymentReference: string;
        status: string;
        requestedAt: string;
      }>;
      calculatorUnlockRequests: Array<{
        id: number;
        gateId: string;
        amountInr: number;
        paymentReference: string;
        status: string;
        requestedAt: string;
      }>;
      notifications: Array<Record<string, unknown>>;
      chatSessions: Array<Record<string, unknown>>;
      reports: Array<Record<string, unknown>>;
      settings: Record<string, string>;
    }>('/api/admin/dashboard', {
      headers: { 'x-admin-key': adminKey },
    }),

  updateAdminBooking: (
    adminKey: string,
    id: number,
    payload:
      | { action: 'cancel' }
      | { action: 'mark_paid' }
      | { action: 'reschedule'; slotDate: string; slotTime: string }
  ) =>
    request<{
      updated: boolean;
      booking: Record<string, unknown>;
      notifications?: Array<{ sent: boolean; mode: string; error?: string }>;
    }>(`/api/admin/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'x-admin-key': adminKey },
      body: JSON.stringify(payload),
    }),

    reviewAdminCoursePaymentRequest: (
      adminKey: string,
      id: number,
      status: 'APPROVED' | 'REJECTED',
      adminNote = '',
    ) =>
      request<{ updated: boolean; status: string }>(`/api/admin/course-payment-requests/${id}`, {
        method: 'PATCH',
        headers: { 'x-admin-key': adminKey },
        body: JSON.stringify({ status, adminNote }),
      }),

  reviewAdminMediaMembershipRequest: (adminKey: string, id: number, status: 'APPROVED' | 'REJECTED') =>
    request<{ updated: boolean; status: string; emailDelivered?: boolean; accessCode?: string }>(`/api/admin/media-membership-requests/${id}`, {
      method: 'PATCH',
      headers: { 'x-admin-key': adminKey },
      body: JSON.stringify({ status }),
    }),

  reviewAdminCalculatorUnlockRequest: (adminKey: string, id: number, status: 'APPROVED' | 'REJECTED') =>
    request<{ updated: boolean; status: string }>(`/api/admin/calculator-unlock-requests/${id}`, {
      method: 'PATCH',
      headers: { 'x-admin-key': adminKey },
      body: JSON.stringify({ status }),
    }),

  getAdminStudents: (adminKey: string) =>
    request<{
      students: Array<{
        id: number;
        fullName: string;
        email: string;
        phone: string | null;
        courseInterest: string | null;
        createdAt: string;
        enrollments: Array<{
          courseName: string;
          enrolledAt: string;
          amountInr: number;
          totalModules: number;
          progressPercent: number;
          completedModules: Array<{ key: string; completedAt: string }>;
        }>;
      }>;
    }>('/api/admin/students', {
      headers: { 'x-admin-key': adminKey },
    }),

  getAdminStudentContent: (adminKey: string) =>
    request<{ overrides: Array<{ courseName: string; moduleKey: string; content: Record<string, string> }> }>('/api/admin/student-content', {
      headers: { 'x-admin-key': adminKey },
    }),

  saveAdminStudentContent: (adminKey: string, courseName: string, moduleKey: string, content: Record<string, string>) =>
    request<{ saved: boolean; content: Record<string, string> }>('/api/admin/student-content', {
      method: 'PUT',
      headers: { 'x-admin-key': adminKey },
      body: JSON.stringify({ courseName, moduleKey, content }),
    }),

  getAdminAnnouncements: (adminKey: string) =>
    request<{ announcements: Array<{ id: number; title: string; body: string; createdAt: string }> }>('/api/admin/announcements', {
      headers: { 'x-admin-key': adminKey },
    }),

  createAdminAnnouncement: (adminKey: string, title: string, body: string) =>
    request<{ announcement: { id: number; title: string; body: string; createdAt: string } }>('/api/admin/announcements', {
      method: 'POST',
      headers: { 'x-admin-key': adminKey },
      body: JSON.stringify({ title, body }),
    }),

  getAdminCertificates: (adminKey: string) =>
    request<{ requests: Array<{ id: number; studentName: string; email: string; courseName: string; status: string; certificateCode: string | null; adminNote: string | null; requestedAt: string; reviewedAt: string | null }> }>('/api/admin/certificates', {
      headers: { 'x-admin-key': adminKey },
    }),

  reviewAdminCertificate: (adminKey: string, id: number, status: 'APPROVED' | 'REJECTED', adminNote = '') =>
    request<{ updated: boolean; status: string; certificateCode: string | null }>(`/api/admin/certificates/${id}`, {
      method: 'PATCH',
      headers: { 'x-admin-key': adminKey },
      body: JSON.stringify({ status, adminNote }),
    }),

  getStudentAnnouncements: (token: string) =>
    request<{ announcements: Array<{ id: number; title: string; body: string; createdAt: string }> }>('/api/students/announcements', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  getStudentCertificate: (token: string, courseName: string) =>
    request<{ certificate: { status: string; certificateCode: string | null; adminNote: string | null; requestedAt: string; reviewedAt: string | null } | null }>(`/api/students/certificate?course=${encodeURIComponent(courseName)}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),

  requestStudentCertificate: (token: string, courseName: string) =>
    request<{ status: string; alreadyRequested: boolean }>('/api/students/certificate-request', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ courseName }),
    }),

  saveAdminSettings: (adminKey: string, settings: Record<string, string>) =>
    request<{ success: boolean; message: string }>('/api/admin/settings', {
      method: 'POST',
      headers: { 'x-admin-key': adminKey },
      body: JSON.stringify(settings),
    }),

  testAdminEmail: (adminKey: string, toEmail: string) =>
    request<{ sent: boolean; mode: string; error?: string }>('/api/admin/test-email', {
      method: 'POST',
      headers: { 'x-admin-key': adminKey },
      body: JSON.stringify({ toEmail }),
    }),

  updateEnquiryStatus: (adminKey: string, id: number, status: string) =>
    request<{ updated: boolean }>(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'x-admin-key': adminKey },
      body: JSON.stringify({ status }),
    }),

  getAdminGallery: (adminKey: string) =>
    request<{ gallery: GalleryMediaItem[] }>('/api/admin/gallery', {
      headers: { 'x-admin-key': adminKey },
    }),

  uploadAdminGalleryImage: (
    adminKey: string,
    payload: {
      image: File;
      title: string;
      category: 'Events' | 'Consultations' | 'Testimonials';
      caption?: string;
    }
  ) => {
    const formData = new FormData();
    formData.append('image', payload.image);
    formData.append('title', payload.title);
    formData.append('category', payload.category);
    formData.append('caption', payload.caption || '');

    return request<{
      success: boolean;
      id: number;
      imageUrl: string;
    }>('/api/admin/gallery', {
      method: 'POST',
      headers: { 'x-admin-key': adminKey },
      body: formData,
    });
  },
};
