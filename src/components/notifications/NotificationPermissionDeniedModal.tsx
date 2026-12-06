import Modal from "@/components/common/Modal";

export default function NotificationPermissionDeniedModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="알림 권한이 필요해요"
      className="max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] max-w-[332px] overflow-y-auto overscroll-contain rounded-2xl px-5 pt-6 pb-5"
      contentClassName="flex flex-col gap-6 text-center"
    >
      <div className="flex flex-col gap-2 break-keep">
        <h2 className="text-heading-20-bd text-neutral-900">
          알림 권한이 필요해요
        </h2>
        <p className="text-body-16-md-tighter leading-[1.6] text-neutral-400">
          알림을 받으려면 iPhone 설정 → 알림 → 머핀에서 알림을 허용해 주세요.
        </p>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="text-body-16-bd-tighter bg-primary text-neutral-0 min-h-[50px] w-full rounded-lg px-3 py-3 leading-[1.6] [overflow-wrap:anywhere] break-keep"
      >
        확인
      </button>
    </Modal>
  );
}
