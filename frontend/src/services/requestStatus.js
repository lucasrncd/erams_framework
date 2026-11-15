const requestStatuses = ['Pending', 'Ready-To-Claim', 'Borrowed', 'Returned', 'Cancelled'];
const transitions = Object.fromEntries(
  requestStatuses.map((status) => [status, requestStatuses.filter((candidate) => candidate !== status)]),
);

export const allowedRequestStatuses = status => transitions[status] || [];
