import { QueryClient } from "@tanstack/react-query";

// 앱 전체에서 하나만 쓰는 쿼리 클라이언트.
// 로그인·로그아웃 때 이전 계정 데이터를 비우려고 auth 쪽에서도 가져다 쓴다 (#344)
export const queryClient = new QueryClient();
