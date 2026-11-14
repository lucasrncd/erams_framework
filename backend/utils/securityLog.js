const safeCodes = new Set(['23503','23505','23514','22023','PGRST202','42883']);
// Deliberately do not serialize errors: provider messages/details may contain credentials or PII.
export function logError(event, error) {
  console.error({ event, code: safeCodes.has(error?.code) ? error.code : 'INTERNAL_ERROR' });
}
