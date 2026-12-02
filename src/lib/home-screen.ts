export const HOME_SCREEN_GUIDE_KEY = "bias-hug:home-screen-guide-seen";

export function shouldShowHomeScreenGuide(standalone: boolean, dismissed: string | null) {
  return !standalone && dismissed !== "yes";
}

export function phonePlatform(userAgent: string, touchPoints: number): "ios" | "android" | "other" {
  if (/iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && touchPoints > 1)) return "ios";
  if (/Android/i.test(userAgent)) return "android";
  return "other";
}