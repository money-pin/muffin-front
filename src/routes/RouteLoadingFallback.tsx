export default function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-label="화면을 불러오고 있어요."
      className="mx-auto min-h-dvh w-full max-w-[var(--max-width-app)] bg-white px-5 pt-[calc(var(--safe-top)+1rem)]"
    >
      <span className="sr-only">화면을 불러오고 있어요.</span>
      <div
        aria-hidden="true"
        className="flex animate-pulse flex-col gap-5 motion-reduce:animate-none"
      >
        <div className="h-7 w-24 rounded-lg bg-neutral-100" />
        <div className="h-40 w-full rounded-2xl bg-neutral-50" />
        <div className="h-24 w-full rounded-2xl bg-neutral-50" />
      </div>
    </div>
  );
}
