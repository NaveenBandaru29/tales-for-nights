// date formatter

// Date and time, shown as 12-Dec-2026, 01:55 PM
export const formatDate = (date: Date | string) => {
  const value = new Date(date);
  const day = String(value.getDate()).padStart(2, '0');
  const month = value.toLocaleDateString('en-US', { month: 'short' });
  const time = value.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return `${day}-${month}-${value.getFullYear()}, ${time}`;
};
