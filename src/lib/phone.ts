/**
 * True when the browser looks like a phone. Tablets and desktops are excluded:
 * Android tablets have no "Mobile" token, iPads report "iPad" (or a desktop
 * Macintosh agent) rather than "iPhone".
 */
export function isPhoneUserAgent(userAgent: string): boolean {
  if (/iPhone|iPod/i.test(userAgent)) return true;
  return /Android/i.test(userAgent) && /Mobile/i.test(userAgent);
}

/** Phone check for browser code; false during server rendering. */
export function isPhoneDevice(): boolean {
  return typeof navigator !== "undefined" && isPhoneUserAgent(navigator.userAgent);
}
