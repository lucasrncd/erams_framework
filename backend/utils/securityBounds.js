export const MAX_ANALYTICS_ROWS = 10000;
export const MAX_ADMIN_LIST_ROWS = 500;

export const boundedLimit = (value, fallback, maximum = fallback) => {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? Math.min(parsed, maximum) : fallback;
};
