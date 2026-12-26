export type MarriageCompatibilityPlanId = 'basic' | 'advanced' | 'elite';

export const MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE: string;

export interface MarriageCompatibilityPricing {
  name: string;
  durationMinutes: number;
  standardPriceInr: number;
  womenOfferPriceInr: number;
}

export const MARRIAGE_COMPATIBILITY_PRICING: Record<
  MarriageCompatibilityPlanId,
  MarriageCompatibilityPricing
>;

export function isMarriageCompatibilityPlanId(
  value: string | null | undefined,
): value is MarriageCompatibilityPlanId;
