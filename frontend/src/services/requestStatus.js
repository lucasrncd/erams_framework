const requestStatuses = ['Pending', 'Ready-To-Claim', 'Borrowed', 'Return Pending', 'Returned', 'Cancelled', 'Rejected'];
const transitions = Object.fromEntries(
  requestStatuses.map((status) => [status, requestStatuses.filter((candidate) => candidate !== status)]),
);

export const allowedRequestStatuses = status => transitions[status] || [];

const STATUS_BADGE_CLASSES = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-300',
  'Ready-To-Claim': 'bg-sky-100 text-sky-800 border-sky-300',
  Borrowed: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  'Return Pending': 'bg-orange-100 text-orange-800 border-orange-300',
  Returned: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-300',
  Rejected: 'bg-[#550000]/10 text-[#550000] border-[#550000]/30',
};

export const statusBadgeClass = (status) =>
  STATUS_BADGE_CLASSES[status] || 'bg-amber-100 text-amber-800 border-amber-300';
