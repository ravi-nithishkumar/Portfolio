import validator from 'validator';

/**
 * Sanitizes input strings to strip malicious characters, HTML tags, and dangerous input
 */
export const sanitizeInput = (str) => {
  if (typeof str !== 'string') return '';
  // Strip low ASCII and escape potential HTML tags
  const unescaped = validator.stripLow(str.trim());
  return validator.escape(unescaped);
};

/**
 * Normalizes email address
 */
export const sanitizeEmail = (email) => {
  if (typeof email !== 'string') return '';
  return validator.normalizeEmail(email.trim()) || email.trim().toLowerCase();
};
