/**
 * Password Policy Validator
 */
export function passwordError(password) {
  if (typeof password !== 'string' || password.length < 6) {
    return 'Password must be at least 6 characters.';
  }
  return '';
}
