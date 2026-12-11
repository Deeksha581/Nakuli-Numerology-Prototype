export interface ServiceItem {
  id: string;
  title: string;
  category: string;
  vertical: string;
  description: string;
  deliverables: string[];
  durationMinutes: number;
  priceInr: number;
  priceUsd: number;
  featured: boolean;
}

export interface LifePathItem {
  number: number;
  archetype: string;
  characteristics: string;
  element: string;
  luckyDays: string;
  luckyColors: string;
  strengths: string[];
  growthFocus: string;
  recommendedServiceId: string;
}

export interface SlotItem {
  id: string;
  date: string;
  dateLabel: string;
  time: string;
  available: boolean;
}

export interface NumerologyResult {
  fullName: string;
  dob: string;
  mulank: number;
  bhagyank: number;
  lifePath: number;
  masterNumber: number | null;
  pythagoreanTotal: number;
  expressionNumber: number | null;
  chaldeanTotal: number;
  chaldeanRoot: number | null;
  personalYear: number;
  lifePathProfile: LifePathItem;
  recommendedService: {
    id: string;
    title: string;
    priceInr: number;
    priceUsd: number;
  };
}

export interface VideoMediaItem {
  id: string;
  title: string;
  category: 'Events' | 'Consultations' | 'Testimonials';
  duration: string;
  sourceType: 'mp4' | 'youtube' | 'vimeo';
  videoUrl: string;
  thumbnailUrl: string;
  description: string;
}

export interface GalleryMediaItem {
  id: string;
  title: string;
  category: 'Events' | 'Consultations' | 'Testimonials';
  caption: string;
  imageUrl: string;
}

export interface PaymentReceipt {
  referenceCode: string;
  orderId: string;
  transactionId: string;
  gateway: string;
  method: string;
  amount: number;
  currency: string;
  serviceTitle: string;
  slotDate: string;
  slotTime: string;
  customerName: string;
  customerEmail: string;
  paidAt: string;
}
