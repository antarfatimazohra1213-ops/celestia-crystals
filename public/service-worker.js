/// <reference lib="webworker" />

/** @type {ServiceWorkerGlobalScope} */
const worker = self;

worker.addEventListener("push", (event) => {
  const payload = new URLSearchParams(event.data?.text() ?? "");
  const title = payload.get("title") ?? "Celestia";
  const target = payload.get("url") ?? "/admin";
  event.waitUntil(worker.registration.showNotification(title, {
    body: payload.get("body") ?? "",
    icon: "/images/celestia-logo.png",
    badge: "/images/celestia-logo.png",
    tag: payload.get("tag") ?? "celestia-admin",
    data: target,
    renotify: false,
  }));
});

worker.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Notifications created here always point to the store's own order dashboard.
  const target = new URL("/admin/orders", worker.location.origin);
  event.waitUntil(worker.clients.openWindow(target.href));
});
