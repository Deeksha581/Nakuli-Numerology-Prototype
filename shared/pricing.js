export const MARRIAGE_COMPATIBILITY_OFFER_EXPIRY_DATE = '2027-01-31';

export const MARRIAGE_COMPATIBILITY_PRICING = {
  basic: {
    name: 'Basic',
    durationMinutes: 30,
    standardPriceInr: 1499,
    womenOfferPriceInr: 750,
  },
  advanced: {
    name: 'Advanced',
    durationMinutes: 45,
    standardPriceInr: 2999,
    womenOfferPriceInr: 1500,
  },
  elite: {
    name: 'Elite',
    durationMinutes: 75,
    standardPriceInr: 4999,
    womenOfferPriceInr: 2500,
  },
};

export function isMarriageCompatibilityPlanId(value) {
  return typeof value === 'string' &&
    Object.hasOwn(MARRIAGE_COMPATIBILITY_PRICING, value);
}
