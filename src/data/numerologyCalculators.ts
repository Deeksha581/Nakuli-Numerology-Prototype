import { Car, Grid3X3, Heart, Moon, Sparkles, ShieldCheck, Star, Zap } from 'lucide-react';

export const NUMEROLOGY_CALCULATORS = [
  {
    id: 'core-vibe-check',
    type: 'birthdate',
    title: 'Core Vibe Check (Life Path by DOB)',
    description: 'Reveal your Core Vibe (Life Path), Birthday Number, Driver (Mulank), and Spiritual Icks/OP Stats (Lo Shu grid) from your birth date.',
    icon: Star,
    category: 'Birth Numerology',
    href: '/free-numerology-report',
  },
  {
    id: 'main-character-code',
    type: 'name',
    title: 'Main Character Code (Name Numerology)',
    description: 'Calculate your name number with Chaldean (OG) and Pythagorean (Standard) systems — Expression, Soul Urge, Personality.',
    icon: Moon,
    category: 'Name Analysis',
    href: '/calculators/name-number-numerology',
  },
  {
    id: 'spiritual-icks-op-stats',
    type: 'loshu',
    title: 'Spiritual Icks / OP Stats (Lo Shu Grid)',
    description: 'Map birth date digits to the 3×3 Lo Shu grid. Missing = Spiritual Icks (growth edges). Repeated = OP Stats (strengths).',
    icon: Grid3X3,
    category: 'Birth Numerology',
    href: '/calculators?type=loshu#working-calculator',
  },
  {
    id: 'cosmic-winks',
    type: 'angel',
    title: 'Cosmic Winks (Angel Numbers: 111, 444, 1111)',
    description: 'Decode repeating sequences (111, 222, 333, 444, 555, 777, 888, 999, 1111) and their traditional symbolic themes.',
    icon: Sparkles,
    category: 'Angel Numbers',
    href: '/calculators?type=angel#working-calculator',
  },
  {
    id: 'green-flag-scanner',
    type: 'compatibility',
    title: 'Green Flag Scanner (Match Maker)',
    description: 'Compare two Core Vibes (Life Paths) from birth dates. Get compatibility with Green Flag / Beige Flag / Red Flag assessment.',
    icon: Heart,
    category: 'Compatibility',
    href: '/calculators/match-maker',
  },
  {
    id: 'whip-vibe-check',
    type: 'vehicle',
    title: 'Whip Vibe Check (Vehicle Number)',
    description: 'Check your vehicle registration number vibration. Digits only, letters ignored. Get your Whip Vibe profile.',
    icon: Car,
    category: 'Vehicle Numerology',
    href: '/calculators?type=vehicle#working-calculator',
  },
] as const;

export const KUNDALI_CALCULATOR = {
  id: 'kundali-matching',
  title: '36-Guna Vibe Check (Kundali Matching)',
  description: 'Traditional 36-point Ashtakoota Guna Milan. Green Flag (28-36), Beige Flag (18-27), Red Flag (<18). Birth details only, not name-based.',
  icon: ShieldCheck,
  category: 'Vedic Compatibility',
  href: '/kundali-matching',
} as const;
