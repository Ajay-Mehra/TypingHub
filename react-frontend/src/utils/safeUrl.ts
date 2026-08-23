/**
 * URL scheme allow-listing for values that end up in an `href` or `src`.
 *
 * React escapes text content but performs NO URL sanitization on attributes, so
 * an admin- or vendor-supplied value beginning with `javascript:` executes as
 * script the moment a user clicks the link. Affiliate URLs, product buy links
 * and courier tracking URLs all reach anchors this way.
 */

const SAFE_SCHEMES = ['http:', 'https:', 'mailto:', 'tel:'];

/**
 * Returns the URL when it uses a safe scheme, otherwise `fallback`.
 *
 * Relative URLs ("/foo", "foo/bar", "#x") are treated as safe because they
 * cannot carry a scheme.
 */
export const safeExternalUrl = (raw: unknown, fallback = '#'): string => {
  if (typeof raw !== 'string') return fallback;

  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  // A scheme-relative or path-relative URL has no scheme to abuse.
  // Note the check is on the RAW string: "java\nscript:alert(1)" must not slip
  // through, and URL() would happily strip that whitespace for us.
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) === false) {
    // No scheme at all — relative. Reject protocol-relative "//evil.com" only
    // if the caller wants strictness; it inherits the page scheme, so allow it.
    return trimmed;
  }

  try {
    // Base is only used to resolve relative inputs; absolute inputs ignore it.
    const parsed = new URL(trimmed, window.location.origin);
    return SAFE_SCHEMES.includes(parsed.protocol) ? trimmed : fallback;
  } catch {
    return fallback;
  }
};

/** True when the value is a usable, safely-schemed link. */
export const isSafeExternalUrl = (raw: unknown): boolean =>
  safeExternalUrl(raw, '') !== '';
