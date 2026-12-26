import { Car, Grid3X3, Heart, Moon, Sparkles } from 'lucide-react';

export const NUMEROLOGY_CALCULATORS = [
  {
    id: 'angel-number',
    type: 'angel',
    title: 'Angel Number Calculator',
    description: 'Enter a repeating number to explore its traditional symbolic theme.',
    icon: Sparkles,
    category: 'Angel Numbers',
    href: '/calculators?type=angel#working-calculator',
  },
  {
    id: 'name-numerology',
    type: 'name',
    title: 'Name Number Calculator',
    description: 'Explore your name number through Pythagorean and Chaldean systems.',
    icon: Moon,
    category: 'Name Analysis',
    href: '/calculators?type=name#working-calculator',
  },
  {
    id: 'match-maker',
    type: 'compatibility',
    title: 'Match Maker',
    description: 'Compare two Life Path numbers using a basic numerology calculation.',
    icon: Heart,
    category: 'Numerology Match',
    href: '/calculators?type=compatibility#working-calculator',
  },
  {
    id: 'loshu-grid',
    type: 'loshu',
    title: 'Lo Shu Grid Calculator',
    description: 'Study the number patterns and missing numbers in your date of birth.',
    icon: Grid3X3,
    category: 'Birth Numerology',
    href: '/calculators?type=loshu#working-calculator',
  },
  {
    id: 'vehicle-number',
    type: 'vehicle',
    title: 'Vehicle Number Calculator',
    description: 'Reduce the digits in a vehicle registration to a single number.',
    icon: Car,
    category: 'Vehicle Numerology',
    href: '/calculators?type=vehicle#working-calculator',
  },
] as const;

export const KUNDALI_CALCULATOR = {
  id: 'kundali-matching',
  title: 'Kundali Matching Calculator (36 Guna)',
  description: 'Calculate the eight traditional Ashtakoota scores separately from numerology.',
  icon: Heart,
  category: 'Vedic Compatibility',
  href: '/kundali-matching',
} as const;
