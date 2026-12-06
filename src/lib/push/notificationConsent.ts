import type { NotificationSettings } from "@/lib/mypageApi";

export type NotificationPermission =
  "checking" | "prompt" | "granted" | "denied" | "error";

export function initialNotificationSettings(
  permission: NotificationPermission,
): NotificationSettings {
  if (permission !== "granted" && permission !== "denied") {
    throw new Error("알림 권한을 확인하지 못했어요. 다시 시도해주세요.");
  }
  const enabled = permission === "granted";
  return {
    newsUpdate: enabled,
    dailyQuiz: enabled,
    investResult: enabled,
    rankingChange: enabled,
  };
}

// 신규 온보딩의 명시적인 동의에만 사용한다. 앱 복귀·로그인·재등록에서는 호출하지 않는다.
export async function completeInitialNotificationConsent(deps: {
  request: () => Promise<NotificationPermission>;
  save: (settings: NotificationSettings) => Promise<unknown>;
  isCurrent: () => boolean;
}) {
  const assertCurrent = () => {
    if (!deps.isCurrent()) throw new Error("로그인 상태가 변경되었어요.");
  };
  assertCurrent();
  const permission = await deps.request();
  assertCurrent();
  await deps.save(initialNotificationSettings(permission));
  assertCurrent();
}
