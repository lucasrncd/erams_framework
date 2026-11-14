const transitions = {
  Pending: ['Approved', 'Rejected', 'Cancelled'],
  Approved: ['Ready-To-Claim', 'Rejected', 'Cancelled'],
  'Ready-To-Claim': ['Borrowed', 'Cancelled'],
  Borrowed: ['Returned'],
  Returned: [],
  Cancelled: [],
  Rejected: [],
};

export const allowedRequestStatuses = status => transitions[status] || [];
