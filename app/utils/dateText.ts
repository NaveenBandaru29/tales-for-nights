// Dates as `YYYY-MM-DD` text. A calendar day has no time zone, so it is read
// from the local parts and never through toISOString(), which can move it.

const pad = (value: number, size: number) => String(value).padStart(size, '0');

export function toDateText(date: Date): string {
  return [pad(date.getFullYear(), 4), pad(date.getMonth() + 1, 2), pad(date.getDate(), 2)].join('-');
}

/** True for a real calendar day. 2001-02-31 is refused, it does not become 3 March. */
export function isDateText(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Local midnight of that day, or null when the text is not a real day. */
export function fromDateText(value: string): Date | null {
  return isDateText(value) ? new Date(`${value}T00:00:00`) : null;
}
