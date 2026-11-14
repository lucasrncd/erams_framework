const dateFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit', hour12: true });

export function formatRequestDate(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  let normalized = value.trim().replace(' ', 'T');
  // Database timestamps without an offset represent local Philippine schedules.
  if (/T.*[+-]\d{2}$/.test(normalized)) normalized += ':00';
  if (/T/.test(normalized) && !/(Z|[+-]\d{2}:?\d{2})$/i.test(normalized)) normalized += '+08:00';
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return null;
  return { date: dateFormat.format(date), time: timeFormat.format(date) };
}
