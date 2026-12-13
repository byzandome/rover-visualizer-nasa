/** APOD changes at midnight in New York. No imports: the Vercel function uses this too. */
const NEW_YORK = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export function newYorkClock(now: Date): { day: string; secondsLeft: number } {
  const part = Object.fromEntries(NEW_YORK.formatToParts(now).map((p) => [p.type, p.value]));
  const elapsed =
    Number(part['hour']) * 3600 + Number(part['minute']) * 60 + Number(part['second']);
  return {
    day: `${part['year']}-${part['month']}-${part['day']}`,
    secondsLeft: 86_400 - elapsed,
  };
}
