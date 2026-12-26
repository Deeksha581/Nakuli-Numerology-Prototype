export interface LocalBirthDateTimeInput {
  date: string;
  time: string;
  utcOffset: string;
}

export function parseLocalBirthDateTime(
  input: LocalBirthDateTimeInput,
): Date;
