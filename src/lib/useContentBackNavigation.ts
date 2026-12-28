import { useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

// 뉴스·브리핑 알림은 기존 방문 기록과 무관하게 상위 뉴스 탭으로 돌아간다.
// replace로 상세를 기록에 남기지 않아 뒤로가기로 같은 알림 화면이 반복되지 않게 한다.
export function useContentBackNavigation() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromNotification = searchParams.get("from") === "notification";

  return useCallback(() => {
    if (fromNotification) {
      void navigate("/news", { replace: true });
    } else {
      void navigate(-1);
    }
  }, [fromNotification, navigate]);
}
