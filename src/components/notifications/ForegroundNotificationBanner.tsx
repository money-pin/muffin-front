import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { foregroundNotifications } from "@/lib/push/foregroundNotificationStore";

export default function ForegroundNotificationBanner({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const notification = useSyncExternalStore(
    foregroundNotifications.subscribe,
    foregroundNotifications.getSnapshot,
  );
  if (!notification) return null;
  return createPortal(
    <div className="pointer-events-none fixed top-[calc(var(--safe-top)+8px)] left-1/2 z-[70] w-full max-w-[var(--max-width-app)] -translate-x-1/2 px-5">
      <div role="status" aria-live="polite" aria-atomic="true">
        <button
          key={notification.id}
          type="button"
          onClick={() =>
            foregroundNotifications.activate(notification.id, (path) =>
              onNavigate(`/notifications/open?url=${encodeURIComponent(path)}`),
            )
          }
          onPointerEnter={foregroundNotifications.pause}
          onPointerLeave={foregroundNotifications.resume}
          onFocus={foregroundNotifications.pause}
          onBlur={foregroundNotifications.resume}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              foregroundNotifications.clear();
            }
          }}
          className="focus-visible:outline-primary pointer-events-auto flex min-h-14 w-full flex-col justify-center gap-0.5 rounded-xl bg-neutral-100 px-4 py-3 text-left text-neutral-900 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {notification.title && (
            <span className="text-body-14-md w-full truncate">
              {notification.title}
            </span>
          )}
          {notification.body && (
            <span className="text-caption-12-md w-full truncate text-neutral-600">
              {notification.body}
            </span>
          )}
        </button>
      </div>
    </div>,
    document.body,
  );
}
