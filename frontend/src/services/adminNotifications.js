import { SESSION_EXPIRED_MESSAGE } from './api.js';
export const notifySuccess = (message) => notify(message, 'success');
export const notifyError = (message) => {
  // Session expiry has one login-screen message, regardless of concurrent failures.
  if (message !== SESSION_EXPIRED_MESSAGE) notify(message, 'error');
};

function notify(message, type) {
  if (message) window.dispatchEvent(new CustomEvent('erams:notification', { detail: { message, type } }));
}
