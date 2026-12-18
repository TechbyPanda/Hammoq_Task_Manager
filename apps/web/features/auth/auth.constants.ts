// Set (httpOnly) by the API on sign-in; the proxy only checks that it exists.
export const AUTH_COOKIE_NAME = "access_token";

// Same limits as the backend validators (auth.validator.ts, user.validator.ts),
// so the browser catches mistakes before a network round-trip.
export const NAME_MAX_LENGTH = 100;
export const PASSWORD_MIN_LENGTH = 8;
// bcrypt silently ignores everything after 72 bytes, so the backend caps it here.
export const PASSWORD_MAX_LENGTH = 72;

export const SIGN_UP_MESSAGES = {
  nameRequired: "Enter your name.",
  emailInvalid: "Enter a valid email address.",
  passwordTooShort: `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
  passwordTooLong: `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`,
  passwordMismatch: "Passwords do not match.",
} as const;

export const SIGN_IN_MESSAGES = {
  emailInvalid: SIGN_UP_MESSAGES.emailInvalid,
  passwordRequired: "Enter your password.",
} as const;
