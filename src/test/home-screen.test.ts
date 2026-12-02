import { describe, expect, it } from "vitest";
import { phonePlatform, shouldShowHomeScreenGuide } from "../lib/home-screen";

describe("First-launch home-screen guide", () => {
  it("shows on the first browser launch", () => {
    expect(shouldShowHomeScreenGuide(false, null)).toBe(true);
  });
  it("does not show again after dismissal", () => {
    expect(shouldShowHomeScreenGuide(false, "yes")).toBe(false);
  });
  it("does not show when already launched from the home-screen app", () => {
    expect(shouldShowHomeScreenGuide(true, null)).toBe(false);
  });
  it("selects iPhone instructions", () => {
    expect(phonePlatform("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", 5)).toBe("ios");
  });
  it("selects Android instructions", () => {
    expect(phonePlatform("Mozilla/5.0 (Linux; Android 15)", 5)).toBe("android");
  });
});