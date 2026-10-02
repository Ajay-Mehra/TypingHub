export const PHONE_QUERY = '(max-width: 576px)';

/**
 * True on phone-width screens. Read once at first render to choose a compact
 * initial layout (for example collapsed FAQ answers); crawler snapshots are
 * taken at desktop width, so they keep the expanded markup.
 */
export const isPhoneViewport = (): boolean => (
  typeof window !== 'undefined'
  && typeof window.matchMedia === 'function'
  && window.matchMedia(PHONE_QUERY).matches
);
