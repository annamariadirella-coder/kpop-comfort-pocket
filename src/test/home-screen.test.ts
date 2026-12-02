import { describe, expect, it } from "vitest";
import { installStepFinished, phonePlatform, shouldShowHomeScreenGuide } from "../lib/home-screen";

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

describe("Install tutorial sequence", () => {
  it("is not finished while the arrow still has to point", () => {
    expect(installStepFinished(false, false, false)).toBe(false);
  });
  it("is not finished while the guide dialog is open", () => {
    expect(installStepFinished(false, true, true)).toBe(false);
  });
  it("is finished once the arrow has had its turn", () => {
    expect(installStepFinished(false, false, true)).toBe(true);
  });
  it("is finished straight away in the installed app", () => {
    expect(installStepFinished(true, false, false)).toBe(true);
  });
});
