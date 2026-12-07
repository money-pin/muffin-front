import { useEffect, useRef } from "react";

// 청크 다운로드·페이지 렌더링 실패 모두 라우트 밖의 정적 코드로 복구한다.
// 전체 재로딩으로 배포 후 바뀐 청크 주소도 최신 index.html에서 다시 읽는다.
export default function RouteErrorPage() {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[var(--max-width-app)] flex-col items-center justify-center gap-6 bg-white px-5 pt-[var(--safe-top)] pb-[var(--safe-bottom)] text-center">
      <div role="alert" className="flex flex-col gap-2 break-keep">
        <h1
          ref={title}
          tabIndex={-1}
          className="text-heading-20-bd text-neutral-900"
        >
          화면을 불러오지 못했어요.
        </h1>
        <p className="text-body-14-md text-neutral-600">
          잠시 후 다시 불러와 주세요.
        </p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="text-body-16-bd-tighter bg-primary min-h-11 rounded-xl px-4 py-3 text-white"
        >
          다시 불러오기
        </button>
        <a
          href="/home"
          className="text-body-14-md min-h-11 rounded-xl bg-neutral-50 px-4 py-3 text-neutral-700"
        >
          홈으로 이동
        </a>
      </div>
    </main>
  );
}
