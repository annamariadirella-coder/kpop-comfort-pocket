import { describe, expect, it } from "vitest";
import { REMINDERS_DISABLED_KEY, REMINDERS_HINT_KEY, shouldAutoEnableReminders, shouldShowRemindersHint } from "../lib/reminder-preference";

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

describe("Check-in hint", () => {
  it("stores its dismissal under its own key", () => {
    expect(REMINDERS_HINT_KEY).toBe("bias-hug:reminders-hint-seen-v2");
    expect(REMINDERS_HINT_KEY).not.toBe(REMINDERS_DISABLED_KEY);
  });
  it("waits for the install arrow before asking about notifications", () => {
    expect(shouldShowRemindersHint({ phone: true, installStepDone: false, hintDismissed: false, pushOn: false })).toBe(false);
  });
  it("asks once the install step is over", () => {
    expect(shouldShowRemindersHint({ phone: true, installStepDone: true, hintDismissed: false, pushOn: false })).toBe(true);
  });
  it("never asks again after 'Not now'", () => {
    expect(shouldShowRemindersHint({ phone: true, installStepDone: true, hintDismissed: true, pushOn: false })).toBe(false);
  });
  it("does not ask when notifications are already on", () => {
    expect(shouldShowRemindersHint({ phone: true, installStepDone: true, hintDismissed: false, pushOn: true })).toBe(false);
  });
  it("does not ask on a computer", () => {
    expect(shouldShowRemindersHint({ phone: false, installStepDone: true, hintDismissed: false, pushOn: false })).toBe(false);
  });
});
