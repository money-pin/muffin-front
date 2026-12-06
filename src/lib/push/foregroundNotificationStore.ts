import { getAccountId, getAuthSessionRevision } from "@/lib/auth";
import { resolveNotificationDestination } from "@/lib/notificationNavigation";
import { createForegroundNotifications } from "./foregroundNotification";

let active = true;
export const foregroundNotifications = createForegroundNotifications({
  session: () => {
    const account = getAccountId();
    return account ? `${account}:${getAuthSessionRevision()}` : null;
  },
  isActive: () =>
    active &&
    typeof document !== "undefined" &&
    document.visibilityState === "visible",
  resolve: (link) =>
    resolveNotificationDestination(link, window.location.origin),
  schedule: (callback, delay) => setTimeout(callback, delay),
  cancel: (timer) =>
    clearTimeout(timer as ReturnType<typeof setTimeout> | undefined),
});
export function setNotificationAppActive(value: boolean) {
  active = value;
  if (!value) foregroundNotifications.clear();
}
