/** Text as a search pattern that matches it letter by letter. */
export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// date formatter

// Date and time, shown as 12-Dec-2026, 01:55 PM
/** `YYYY-MM-DD` text as `DD-MMM-YYYY`. The day never moves with the time zone. */
export const formatDay = (text: string) => formatDate(`${text}T00:00:00`).split(',')[0];

export const formatDate = (date: Date | string, timeZone?: string) => {
  const value = new Date(date);
  const part = (options: Intl.DateTimeFormatOptions) =>
    value.toLocaleDateString('en-US', { ...options, timeZone });
  const time = value.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone,
  });

  return `${part({ day: '2-digit' })}-${part({ month: 'short' })}-${part({ year: 'numeric' })}, ${time}`;
};
