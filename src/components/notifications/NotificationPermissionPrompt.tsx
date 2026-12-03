import { useRef, useState } from "react";
import Modal from "@/components/common/Modal";
import { requestIosPushPermission } from "@/lib/push/iosPush";

interface Props {
  onClose: () => void;
  onAllow?: () => Promise<void>;
}

// 사전 안내의 별도 시안이 없어 기존 공통 모달과 버튼 토큰을 재사용한다.
export default function NotificationPermissionPrompt({
  onClose,
  onAllow = async () => {
    const permission = await requestIosPushPermission();
    if (
      permission === "error" ||
      permission === "prompt" ||
      permission === "checking"
    )
      throw new Error("알림 권한을 확인하지 못했어요. 다시 시도해주세요.");
  },
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const allow = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      await onAllow();
      onClose();
    } catch {
      setError(
        "알림 설정을 저장하지 못했어요. 다시 시도하거나 나중에 설정해주세요.",
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  return (
    <Modal
      isOpen
      onClose={() => {
        if (!inFlight.current) onClose();
      }}
      ariaLabel="알림을 받아볼까요?"
    >
      <h2 className="text-heading-20-bd text-neutral-900">
        알림을 받아볼까요?
      </h2>
      <p className="text-body-14-md mt-3 break-keep text-neutral-600">
        새 뉴스, 퀴즈, 투자 결과를 놓치지 않게 알려드려요.
      </p>
      {error && (
        <p
          role="alert"
          className="text-body-14-md text-positive mt-3 break-keep"
        >
          {error}
        </p>
      )}
      <div className="mt-6 flex w-full gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          className="text-body-16-bd-tighter min-h-12 min-w-0 flex-1 rounded-xl bg-neutral-50 px-3 text-neutral-600 disabled:opacity-50"
        >
          나중에
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void allow()}
          className="text-body-16-bd-tighter bg-primary min-h-12 min-w-0 flex-1 rounded-xl px-3 text-white disabled:opacity-50"
        >
          {busy ? "처리 중…" : "허용"}
        </button>
      </div>
    </Modal>
  );
}
