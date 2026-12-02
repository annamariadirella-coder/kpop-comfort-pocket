export const REMINDERS_DISABLED_KEY = "bias-hug:reminders-disabled";
export const REMINDERS_HINT_KEY = "bias-hug:reminders-hint-seen-v2";

export function shouldAutoEnableReminders(
  phone: boolean,
  permission: NotificationPermission | "unsupported",
  token: string | null,
  disabled: string | null,
) {
  return phone && permission === "granted" && !token && disabled !== "yes";
}

/**
 * The check-in ask waits its turn: it appears only after the install-arrow
 * tutorial is over, and never again after "Not now" or once reminders are on.
 */
export function shouldShowRemindersHint({
  phone,
  installStepDone,
  hintDismissed,
  pushOn,
}: {
  phone: boolean;
  installStepDone: boolean;
  hintDismissed: boolean;
  pushOn: boolean;
}) {
  return phone && installStepDone && !hintDismissed && !pushOn;
}
