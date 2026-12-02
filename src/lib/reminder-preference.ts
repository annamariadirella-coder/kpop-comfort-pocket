export const REMINDERS_DISABLED_KEY = "bias-hug:reminders-disabled";

export function shouldAutoEnableReminders(
  phone: boolean,
  permission: NotificationPermission | "unsupported",
  token: string | null,
  disabled: string | null,
) {
  return phone && permission === "granted" && !token && disabled !== "yes";
}