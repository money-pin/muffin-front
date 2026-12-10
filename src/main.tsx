import { Capacitor } from "@capacitor/core";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";

import { initializeIosPush } from "@/lib/push/iosPush";
import { initAnalytics } from "@/lib/analytics";
import { queryClient } from "@/lib/queryClient";
import { router } from "@/routes/router";
import ForegroundNotificationBanner from "@/components/notifications/ForegroundNotificationBanner";

import "./index.css";

// iOS 앱에서만 하단 내비게이션의 추가 여백을 줄인다.
document.documentElement.dataset.nativePlatform = Capacitor.isNativePlatform()
  ? Capacitor.getPlatform()
  : "web";

initAnalytics();

const disposeIosPush = initializeIosPush((path) => {
  void router.navigate(path, { replace: true });
});
if (import.meta.hot) import.meta.hot.dispose(disposeIosPush);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ForegroundNotificationBanner
        onNavigate={(path) => {
          void router.navigate(path);
        }}
      />
    </QueryClientProvider>
  </StrictMode>,
);
