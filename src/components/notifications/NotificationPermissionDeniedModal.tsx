import { useRef, useState } from "react";
import Modal from "@/components/common/Modal";
import ErrorModal from "@/components/common/ErrorModal";
import { openIosAppSettings } from "@/lib/push/appSettings";

export default function NotificationPermissionDeniedModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [opening, setOpening] = useState(false);
  const [openError, setOpenError] = useState(false);
  const inFlight = useRef(false);
  const close = () => {
    if (!inFlight.current) onClose();
  };
  const openSettings = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setOpening(true);
    try {
      await openIosAppSettings();
      onClose();
    } catch {
      setOpenError(true);
    } finally {
      inFlight.current = false;
      setOpening(false);
    }
  };
  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={close}
        ariaLabel="알림 권한이 필요해요"
        className="max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] max-w-[332px] overflow-y-auto overscroll-contain rounded-2xl px-5 pt-6 pb-5"
        contentClassName="flex flex-col gap-6 text-center"
      >
        <div className="flex flex-col gap-2 break-keep">
          <h2 className="text-heading-20-bd text-neutral-900">
            알림 권한이 필요해요
          </h2>
          <p className="text-body-16-md-tighter leading-[1.6] text-neutral-400">
            알림을 받으려면 iPhone 설정에서 머핀의 알림을 허용해 주세요.
          </p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7em),1fr))] gap-2">
          <button
            type="button"
            onClick={() => void openSettings()}
            disabled={opening}
            className="text-body-16-bd-tighter bg-primary text-neutral-0 min-h-[50px] min-w-0 rounded-lg px-3 py-3 leading-[1.6] [overflow-wrap:anywhere] break-keep disabled:opacity-60"
          >
            설정으로 이동
          </button>
          <button
            type="button"
            onClick={close}
            disabled={opening}
            className="text-body-16-bd-tighter min-h-[50px] min-w-0 rounded-lg bg-neutral-50 px-3 py-3 leading-[1.6] [overflow-wrap:anywhere] break-keep text-neutral-400 disabled:opacity-60"
          >
            확인
          </button>
        </div>
      </Modal>
      {isOpen && openError && (
        <ErrorModal
          isOpen
          info={{
            title: "기기 설정을 열지 못했어요.",
            description: "iPhone 설정에서 머핀의 알림을 허용해 주세요.",
            primaryLabel: "확인",
            action: "close",
            variant: "info",
          }}
          onPrimaryAction={() => setOpenError(false)}
          onClose={() => setOpenError(false)}
        />
      )}
    </>
  );
}
