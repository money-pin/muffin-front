import { Capacitor, type PluginListenerHandle } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";
import { App } from "@capacitor/app";
import { AUTH_SESSION_CHANGED_EVENT, getAccessToken } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { resolveNotificationDestination } from "@/lib/notificationNavigation";
import { registerDeviceToken } from "./deviceTokenApi";
import {
  createDeviceTokenRegistration,
  parseApnsEnvironment,
  type IosPushStatus,
} from "./deviceTokenRegistration";
import type { NotificationPermission } from "./notificationConsent";
import {
  foregroundNotifications,
  setNotificationAppActive,
} from "./foregroundNotificationStore";

let permission: NotificationPermission = "checking";
const permissionSubscribers = new Set<() => void>();
const publishPermission = (value: NotificationPermission) => {
  permission = value;
  permissionSubscribers.forEach((listener) => listener());
};
export const getIosNotificationPermission = () => permission;
export const subscribeIosNotificationPermission = (listener: () => void) => {
  permissionSubscribers.add(listener);
  return () => {
    permissionSubscribers.delete(listener);
  };
};
let permissionVersion = 0;
export async function checkIosNotificationPermission(): Promise<NotificationPermission> {
  if (!isIosPushSupported()) return "error";
  const version = ++permissionVersion;
  try {
    const result = await PushNotifications.checkPermissions();
    const value =
      result.receive === "granted"
        ? "granted"
        : result.receive === "denied"
          ? "denied"
          : "prompt";
    if (version === permissionVersion) publishPermission(value);
    return value;
  } catch {
    if (version === permissionVersion) publishPermission("error");
    return "error";
  }
}

let state: IosPushStatus = "checking";
const subscribers = new Set<() => void>();
const publish = (value: IosPushStatus) => {
  if (state === value) return;
  state = value;
  subscribers.forEach((listener) => listener());
};
export const subscribeIosPush = (listener: () => void) => {
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
  };
};
export const getIosPushStatus = () => state;
export const isIosPushSupported = () =>
  Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios";

let controller: ReturnType<typeof createDeviceTokenRegistration> | null = null;
let startPromise: Promise<void> | null = null;
let navigateNotification: ((path: string) => void) | null = null;

export function initializeIosPush(onNavigate: (path: string) => void) {
  if (!isIosPushSupported() || controller) return () => {};
  navigateNotification = onNavigate;
  const instance = createDeviceTokenRegistration({
    environment: parseApnsEnvironment(import.meta.env.VITE_APNS_ENVIRONMENT),
    getAccessToken,
    checkPermissions: async () => ({
      receive: await checkIosNotificationPermission(),
    }),
    requestPermissions: () => PushNotifications.requestPermissions(),
    register: () => PushNotifications.register(),
    upload: registerDeviceToken,
    errorCode: (error) => (error instanceof ApiError ? error.code : undefined),
    onStatus: publish,
  });
  controller = instance;
  let disposed = false;
  const listeners: PluginListenerHandle[] = [];
  const add = async (promise: Promise<PluginListenerHandle>) => {
    const handle = await promise;
    if (disposed) await handle.remove();
    else listeners.push(handle);
  };
  const sessionChanged = () => {
    foregroundNotifications.clear();
    instance.sessionChanged();
  };
  const refresh = async () => {
    await instance.refresh();
    // 로그인 전·환경 미설정 상태에서도 기기 권한은 설정 화면에 반영한다.
    if (
      !disposed &&
      (state === "signed-out" || state === "configuration-error")
    )
      await checkIosNotificationPermission();
  };
  const visibilityChanged = () => {
    setNotificationAppActive(document.visibilityState === "visible");
    if (document.visibilityState === "visible") void refresh();
  };
  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    instance.dispose();
    foregroundNotifications.clear();
    window.removeEventListener(AUTH_SESSION_CHANGED_EVENT, sessionChanged);
    document.removeEventListener("visibilitychange", visibilityChanged);
    listeners.forEach((handle) => {
      void handle.remove().catch(() => {});
    });
    if (controller === instance) {
      controller = null;
      startPromise = null;
    }
  };
  startPromise = (async () => {
    try {
      // SDK가 탭 이벤트를 보관하므로 종료 상태에서 시작해도 리스너 등록 시 전달된다.
      await add(
        PushNotifications.addListener(
          "pushNotificationActionPerformed",
          (action) => {
            if (disposed || action.actionId !== "tap") return;
            const destination = resolveNotificationDestination(
              action.notification.data?.deepLink,
              window.location.origin,
            );
            if (destination)
              onNavigate(
                `/notifications/open?url=${encodeURIComponent(destination)}`,
              );
          },
        ),
      );
      await add(
        PushNotifications.addListener("registration", ({ value }) => {
          void instance.receiveToken(value);
        }),
      );
      await add(
        PushNotifications.addListener("registrationError", () =>
          instance.registrationFailed(),
        ),
      );
      // OS 배너는 끄고 앱 내부의 배너만 표시한다. 수신 자체로 화면을 이동하지 않는다.
      await add(
        PushNotifications.addListener(
          "pushNotificationReceived",
          (notification) => {
            if (!disposed && getAccessToken())
              foregroundNotifications.receive(notification);
          },
        ),
      );
      await add(
        App.addListener("appStateChange", ({ isActive }) => {
          setNotificationAppActive(isActive);
          if (isActive) void refresh();
        }),
      );
      const appState = await App.getState();
      setNotificationAppActive(appState.isActive);
      if (disposed) return;
      window.addEventListener(AUTH_SESSION_CHANGED_EVENT, sessionChanged);
      document.addEventListener("visibilitychange", visibilityChanged);
      await refresh();
    } catch {
      if (!disposed) {
        publish("error");
        cleanup();
      }
    }
  })();
  return cleanup;
}

// 시스템 팝업은 사용자가 사전 안내에서 '허용'을 선택했을 때만 요청한다.
let permissionRequest: Promise<NotificationPermission> | null = null;
export function requestIosPushPermission(): Promise<NotificationPermission> {
  if (!isIosPushSupported()) return Promise.resolve("error");
  if (permissionRequest) return permissionRequest;
  const task = (async (): Promise<NotificationPermission> => {
    let value = await checkIosNotificationPermission();
    if (value === "prompt") {
      try {
        await PushNotifications.requestPermissions();
        value = await checkIosNotificationPermission();
      } catch {
        value = "error";
        publishPermission(value);
      }
    }
    await refreshIosPushRegistration();
    return value;
  })();
  permissionRequest = task;
  void task.finally(() => {
    if (permissionRequest === task) permissionRequest = null;
  });
  return task;
}

// 권한 확인과 토큰 재등록은 서버의 종류별 수신 설정을 변경하지 않는다.
export async function refreshIosPushRegistration() {
  await startPromise;
  if (!controller && navigateNotification) {
    initializeIosPush(navigateNotification);
    await startPromise;
  }
  await controller?.refresh();
}

// 서버 로그아웃 요청과 토큰 PUT이 겹치지 않도록 등록만 일시 중단한다.
// 서버의 토큰 삭제나 OS 알림 권한 해제를 대신하지 않는다.
export function pauseIosPushRegistration() {
  return controller?.pause() ?? (() => {});
}
