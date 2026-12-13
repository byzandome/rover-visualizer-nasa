export interface ApiRequest {
  url: string;
  params: Record<string, string>;
}

/** The day after a `YYYY-MM-DD` date. */
export function nextDay(date: string): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + 1);
  return toDay(day);
}

export function toDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Today where the visitor is, which is what a date field should start on. */
export function localToday(now = new Date()): string {
  return now.toLocaleDateString('en-CA');
}

export function daysAgo(days: number, from = new Date()): string {
  return toDay(new Date(from.getTime() - days * 86_400_000));
}

/** Feeds are undocumented or external: fail loudly instead of rendering garbage. */
export function expectArray<T>(value: T[] | undefined, source: string): T[] {
  if (!Array.isArray(value)) throw new Error(`Unexpected response from ${source}`);
  return value;
}
