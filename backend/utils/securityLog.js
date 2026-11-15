const safeCodes = new Set(['23503','23505','23514','23502','22023','22P02','42703','42804','PGRST202','PGRST204','PGRST205','42883']);
// Deliberately do not serialize errors: provider messages/details may contain credentials or PII.
export function logError(event, error) {
  console.error({ event, code: safeCodes.has(error?.code) ? error.code : 'INTERNAL_ERROR' });
}
