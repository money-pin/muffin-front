import ErrorModal from "@/components/common/ErrorModal";
import { DEFAULT_ERROR_MESSAGE } from "@/lib/errorMessages";

// 별도 오류 화면을 만들지 않고 기존 공통 모달로 코드 로딩 실패를 복구한다.
export default function RouteErrorPage() {
  const goHome = () => window.location.replace("/home");
  return (
    <ErrorModal
      isOpen
      info={{ ...DEFAULT_ERROR_MESSAGE, secondaryLabel: "홈으로" }}
      autoFocusPrimaryAction
      onPrimaryAction={() => window.location.reload()}
      onSecondaryAction={goHome}
      onClose={goHome}
    />
  );
}
