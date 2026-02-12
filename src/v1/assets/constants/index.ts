/* Constants from .env file */
export const LOGO_URL = process.env.LOGO_URL;
export const JWT_SECRET = process.env.JWT_SECRET;
export const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL;

/* Basic Constants for Layali */
export const COPY_YEAR = new Date().getFullYear();

// Pagination Constants
export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_PAGE_LIMIT = 100;

// Roles
export const ROLES = ["USER", "ADMIN", "HOST"];

// Email OTP Types
export const RATE_LIMIT_OTP_COUNT = 5;
export const EMAIL_OTP_TYPES = ["EMAIL_VERIFICATION_CURRENT", "EMAIL_VERIFICATION_NEW", "ACCOUNT_VERIFICATION"];
