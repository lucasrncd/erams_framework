const transitions = {
  pending: new Set(['approved', 'rejected', 'cancelled']),
  approved: new Set(['ready_to_claim', 'rejected', 'cancelled']),
  ready_to_claim: new Set(['claimed', 'cancelled']),
  claimed: new Set(['returned']),
  returned: new Set(),
  cancelled: new Set(),
  rejected: new Set(),
  archived: new Set(),
};

export const isAllowedRequestTransition = (from, to) => Boolean(transitions[from]?.has(to));
