import { describe, expect, it } from "vitest";
import { shouldAutoEnableReminders } from "../lib/reminder-preference";

describe("Default phone reminders", () => {
  it("enables by default after notification consent has been granted", () => {
    expect(shouldAutoEnableReminders(true, "granted", null, null)).toBe(true);
  });
  it("never requests permission automatically", () => {
    expect(shouldAutoEnableReminders(true, "default", null, null)).toBe(false);
    expect(shouldAutoEnableReminders(true, "denied", null, null)).toBe(false);
    expect(shouldAutoEnableReminders(true, "unsupported", null, null)).toBe(false);
  });
  it("keeps reminders off after the user disables them", () => {
    expect(shouldAutoEnableReminders(true, "granted", null, "yes")).toBe(false);
  });
  it("does not enable reminders on a computer", () => {
    expect(shouldAutoEnableReminders(false, "granted", null, null)).toBe(false);
  });
  it("does not register again when reminders are already active", () => {
    expect(shouldAutoEnableReminders(true, "granted", "existing-token", null)).toBe(false);
  });
});