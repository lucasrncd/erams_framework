import { formatRequestDate } from '../../services/requestDate';

export default function RequestDate({ value }) {
  const formatted = formatRequestDate(value);
  if (!formatted) return <span aria-label="Date unavailable">&mdash;</span>;
  return <span className="inline-flex flex-col whitespace-nowrap">
    <span>{formatted.date}</span>
    <span className="text-gray-500">{formatted.time}</span>
  </span>;
}
