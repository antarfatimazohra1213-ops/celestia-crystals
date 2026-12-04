/// <reference lib="webworker" />

/** @type {ServiceWorkerGlobalScope} */
const worker = self;

worker.addEventListener("push", (event) => {
  const payload = new URLSearchParams(event.data?.text() ?? "");
  const title = payload.get("title") ?? "Celestia";
  const target = payload.get("url") ?? "/admin/notifications";
  event.waitUntil((async () => {
    await worker.registration.showNotification(title, {
      body: payload.get("body") ?? "",
      icon: "/favicon.png",
      badge: "/favicon.png",
      tag: payload.get("tag") ?? "celestia-admin",
      data: target,
      renotify: false,
    });
    // Open admin tabs refresh their unread counts straight away.
    const clients = await worker.clients.matchAll({ type: "window", includeUncontrolled: true });
    clients.forEach((client) => client.postMessage({ type: "celestia-admin-notification" }));
  })());
});

worker.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const raw = typeof event.notification.data === "string" ? event.notification.data : "/admin/notifications";
  // Only same-origin admin pages can be opened from a notification.
  const candidate = new URL(raw, worker.location.origin);
  const target = candidate.origin === worker.location.origin && candidate.pathname.startsWith("/admin")
    ? candidate : new URL("/admin/notifications", worker.location.origin);
  event.waitUntil(worker.clients.openWindow(target.href));
});
