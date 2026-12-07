// Service Worker for StarterKit PWA & Web Push Notifications

const DEFAULT_ICON = "/favicon.ico";
const DEFAULT_URL = "/dashboard";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Push Notification Handler
self.addEventListener("push", (event) => {
  let notificationData = {
    title: "StarterKit Notification",
    body: "You have a new notification.",
    icon: DEFAULT_ICON,
    badge: DEFAULT_ICON,
    url: DEFAULT_URL,
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      notificationData = { ...notificationData, ...parsed };
    } catch {
      notificationData.body = event.data.text();
    }
  }

  const options = {
    body: notificationData.body,
    icon: notificationData.icon || DEFAULT_ICON,
    badge: notificationData.badge || DEFAULT_ICON,
    data: {
      url: notificationData.url || DEFAULT_URL,
    },
    vibrate: [100, 50, 100],
  };

  event.waitUntil(
    self.registration.showNotification(notificationData.title, options)
  );
});

// Notification Click Handler
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || DEFAULT_URL;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && "focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return null;
    })
  );
});
