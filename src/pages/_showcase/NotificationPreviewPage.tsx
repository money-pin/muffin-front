import { useEffect, useState } from "react";
import ForegroundNotificationBanner from "@/components/notifications/ForegroundNotificationBanner";
import NotificationPermissionPrompt from "@/components/notifications/NotificationPermissionPrompt";
import NotificationPermissionDeniedModal from "@/components/notifications/NotificationPermissionDeniedModal";
import { createForegroundNotifications } from "@/lib/push/foregroundNotification";
import { resolveNotificationDestination } from "@/lib/notificationNavigation";

const EXAMPLES = [
  {
    label: "뉴스 배너",
    title: "오늘 아침 뉴스가 구워졌어요",
    body: "반도체 수출, 3개월째 증가 외 9건",
    deepLink: "muffin://news/1",
  },
  {
    label: "퀴즈 배너",
    title: "오늘의 한입 퀴즈 도착!",
    body: "3문항 풀고 최대 30만원 받아가세요.",
    deepLink: "muffin://quiz/today",
  },
  {
    label: "긴 문구 배너",
    title:
      "제목이 긴 알림도 화면 너비에 맞춰 한 줄로 표시되는지 확인하는 미리보기예요",
    body: "본문이 길어도 다음 줄로 밀리거나 화면 밖으로 넘치지 않고 한 줄 말줄임 처리되는지 확인해보세요.",
    deepLink: "muffin://ranking",
  },
];
const buttonClass =
  "text-body-14-md min-h-11 rounded-xl border border-neutral-100 bg-white px-4 py-2 text-neutral-900";

// DEV 조건의 lazy route에서만 로드한다. 실제 로그인·권한·서버 설정은 건드리지 않는다.
export default function NotificationPreviewPage() {
  const [store] = useState(() =>
    createForegroundNotifications({
      session: () => "development-preview",
      isActive: () => true,
      resolve: (link) =>
        resolveNotificationDestination(link, window.location.origin),
      schedule: (callback, delay) => setTimeout(callback, delay),
      cancel: (timer) =>
        clearTimeout(timer as ReturnType<typeof setTimeout> | undefined),
    }),
  );
  const [prompt, setPrompt] = useState<"success" | "failure" | null>(null);
  const [deniedOpen, setDeniedOpen] = useState(false);
  const [message, setMessage] = useState(
    "버튼으로 실제 알림 컴포넌트를 띄워보세요.",
  );
  useEffect(() => () => store.clear(), [store]);

  return (
    <div className="min-h-dvh bg-neutral-50 px-5 pt-24 pb-10">
      <ForegroundNotificationBanner
        store={store}
        onNavigate={(path) =>
          setMessage(`배너 클릭 확인: ${path} (실제 이동하지 않음)`)
        }
      />
      <h1 className="text-heading-24-md text-neutral-900">알림 UI 미리보기</h1>
      <p className="text-body-14-md mt-3 break-keep text-neutral-600">
        개발 전용 화면이에요. 로그인 없이 확인할 수 있고, 기기 권한 요청이나
        서버 저장은 하지 않아요.
      </p>
      <section className="mt-8" aria-labelledby="banner-preview-heading">
        <h2
          id="banner-preview-heading"
          className="text-heading-18-bd text-neutral-900"
        >
          인앱 배너
        </h2>
        <p className="text-body-14-md mt-2 break-keep text-neutral-600">
          화면 상단에 표시돼요. 6초 후 사라지고, 마우스를 올리거나 포커스하면
          유지돼요.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {EXAMPLES.map(({ label, title, body, deepLink }) => (
            <button
              key={label}
              type="button"
              className={buttonClass}
              onClick={() => store.receive({ title, body, data: { deepLink } })}
            >
              {label}
            </button>
          ))}
          <button type="button" className={buttonClass} onClick={store.clear}>
            배너 닫기
          </button>
        </div>
      </section>
      <section className="mt-8" aria-labelledby="consent-preview-heading">
        <h2
          id="consent-preview-heading"
          className="text-heading-18-bd text-neutral-900"
        >
          알림 사전 안내
        </h2>
        <p className="text-body-14-md mt-2 break-keep text-neutral-600">
          현재 공통 모달 디자인이에요. ‘알림 켜기’는 짧은 처리 중 상태 후 성공
          또는 실패를 흉내 내요. iOS 시스템 팝업은 뜨지 않아요.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              store.clear();
              setPrompt("success");
            }}
          >
            사전 안내 보기
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              store.clear();
              setPrompt("failure");
            }}
          >
            저장 실패 상태 보기
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              store.clear();
              setDeniedOpen(true);
            }}
          >
            권한 거부 안내 보기
          </button>
        </div>
      </section>
      <p
        role="status"
        className="text-body-14-md mt-8 break-all text-neutral-600"
      >
        {message}
      </p>
      {prompt && (
        <NotificationPermissionPrompt
          onClose={() => {
            setPrompt(null);
            setMessage(
              "사전 안내를 닫았어요. 실제 권한·설정은 변경되지 않았어요.",
            );
          }}
          onAllow={async () => {
            await new Promise<void>((resolve) => setTimeout(resolve, 600));
            if (prompt === "failure") throw new Error("Preview save failure");
          }}
        />
      )}
      <NotificationPermissionDeniedModal
        isOpen={deniedOpen}
        onClose={() => setDeniedOpen(false)}
      />
    </div>
  );
}
