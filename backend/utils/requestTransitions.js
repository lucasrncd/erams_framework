const requestStatuses = ['pending', 'ready_to_claim', 'borrowed', 'return_pending', 'returned', 'cancelled', 'rejected'];
const transitions = Object.fromEntries(
  requestStatuses.map((status) => [status, new Set(requestStatuses.filter((candidate) => candidate !== status))]),
);

export const isAllowedRequestTransition = (from, to) => Boolean(transitions[from]?.has(to));
