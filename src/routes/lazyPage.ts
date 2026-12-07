import type { ComponentType } from "react";

// 경로·권한 가드·handle은 즉시 등록하고 화면 코드만 해당 경로 진입 시 불러온다.
export function lazyPage(load: () => Promise<{ default: ComponentType }>) {
  return async () => ({ Component: (await load()).default });
}
