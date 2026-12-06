export interface ForegroundNotification {
  id: number;
  title: string;
  body: string;
  destination: string;
  session: string;
}

// 메모리에만 보관한다. 로그인 전·백그라운드 알림이나 다른 계정의 내용을 재노출하지 않는다.
export function createForegroundNotifications(deps: {
  session: () => string | null;
  isActive: () => boolean;
  resolve: (link: unknown) => string | null;
  schedule: (callback: () => void, delay: number) => unknown;
  cancel: (timer: unknown) => void;
}) {
  let current: ForegroundNotification | null = null;
  let sequence = 0;
  let timer: unknown;
  const listeners = new Set<() => void>();
  const publish = () => listeners.forEach((listener) => listener());
  const clear = () => {
    deps.cancel(timer);
    timer = undefined;
    if (current) {
      current = null;
      publish();
    }
  };
  const resume = () => {
    deps.cancel(timer);
    if (current) timer = deps.schedule(clear, 6000);
  };
  return {
    getSnapshot: () => current,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    clear,
    pause: () => {
      deps.cancel(timer);
    },
    resume,
    receive: (notification: {
      title?: unknown;
      body?: unknown;
      data?: { deepLink?: unknown };
    }) => {
      const session = deps.session();
      if (!session || !deps.isActive()) return;
      const destination = deps.resolve(notification.data?.deepLink);
      const title =
        typeof notification.title === "string"
          ? notification.title.trim().slice(0, 160)
          : "";
      const body =
        typeof notification.body === "string"
          ? notification.body.trim().slice(0, 500)
          : "";
      if (!destination || (!title && !body)) return;
      current = { id: ++sequence, title, body, destination, session };
      resume();
      publish();
    },
    activate: (id: number, navigate: (destination: string) => void) => {
      if (!current || current.id !== id) return;
      const notification = current;
      clear();
      if (notification.session !== deps.session() || !deps.isActive()) return;
      navigate(notification.destination);
    },
  };
}
