export interface DateNumbers {
  year: number;
  month: number;
  day: number;
  birthdayNumber: number;
  mulank: number;
  lifePath: number;
  bhagyank: number;
  masterNumber: number | null;
  attitudeNumber: number;
  dateTotal: number;
}

export interface NameNumbers {
  pythagoreanTotal: number;
  expressionNumber: number;
  soulUrgeTotal: number;
  soulUrgeNumber: number | null;
  personalityTotal: number;
  personalityNumber: number | null;
  chaldeanTotal: number;
  chaldeanNumber: number;
}

export interface VehicleNumber {
  digits: string;
  total: number;
  number: number;
}

export function reduceToSingleDigit(value: number, preserveMaster?: boolean): number;
export function sumDigits(value: string | number): number;
export function getDateParts(value: string): { year: number; month: number; day: number } | null;
export function calculateDateNumbers(dateOfBirth: string): DateNumbers;
export function calculatePersonalYear(day: number, month: number, year: number): number;
export function calculateNameNumbers(name: string): NameNumbers;
export function calculateLoShuCounts(dateOfBirth: string): Record<number, number>;
export function calculateVehicleNumber(registration: string): VehicleNumber;
