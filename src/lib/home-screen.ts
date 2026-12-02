export const HOME_SCREEN_GUIDE_KEY = "bias-hug:home-screen-guide-seen";
export const INSTALL_ARROW_SEEN_KEY = "bias-hug:install-arrow-seen-v2";

export function shouldShowHomeScreenGuide(standalone: boolean, dismissed: string | null) {
  return !standalone && dismissed !== "yes";
}

/**
 * The install tutorial is over once the app runs standalone, or once the guide
 * dialog is closed and the pointing arrow has had its turn. Only then may the
 * check-in ask appear.
 */
export function installStepFinished(standalone: boolean, dialogOpen: boolean, arrowSeen: boolean) {
  return standalone || (!dialogOpen && arrowSeen);
}

export function phonePlatform(userAgent: string, touchPoints: number): "ios" | "android" | "other" {
  if (/iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && touchPoints > 1)) return "ios";
  if (/Android/i.test(userAgent)) return "android";
  return "other";
}