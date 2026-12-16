import { Capacitor, registerPlugin } from "@capacitor/core";

interface AppSettingsPlugin {
  open: () => Promise<void>;
}

const AppSettings = registerPlugin<AppSettingsPlugin>("AppSettings");

// 임의의 URL scheme이 아닌 UIApplication.openSettingsURLString을 네이티브에서 연다.
export async function openIosAppSettings(): Promise<void> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "ios") {
    throw new Error("iOS 앱에서만 기기 설정을 열 수 있어요.");
  }
  await AppSettings.open();
}
