import { NextRequest, NextResponse } from "next/server";

/** Service worker FCM généré côté serveur (config publique uniquement). */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const config = {
    apiKey: searchParams.get("apiKey") ?? "",
    authDomain: searchParams.get("authDomain") ?? "",
    projectId: searchParams.get("projectId") ?? "",
    messagingSenderId: searchParams.get("messagingSenderId") ?? "",
    appId: searchParams.get("appId") ?? "",
  };

  const body = `
importScripts("https://www.gstatic.com/firebasejs/11.6.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.6.0/firebase-messaging-compat.js");
firebase.initializeApp(${JSON.stringify(config)});
const messaging = firebase.messaging();
messaging.onBackgroundMessage(function(payload) {
  const title = payload.notification && payload.notification.title ? payload.notification.title : "MULTI-TECH";
  const options = {
    body: payload.notification && payload.notification.body ? payload.notification.body : "",
    data: payload.data || {},
  };
  self.registration.showNotification(title, options);
});
self.addEventListener("notificationclick", function(event) {
  event.notification.close();
  const data = event.notification.data || {};
  const type = data.type || data.notification_type || "";
  let target = "/notifications";
  if (data.id) target = "/notifications?id=" + encodeURIComponent(String(data.id));
  else if (data.conversation_id) target = "/messages/" + data.conversation_id;
  else if (data.mission_id && String(type).includes("review")) target = "/avis/nouveau/" + data.mission_id;
  else if (data.request_id) target = "/demandes/" + data.request_id;
  event.waitUntil(clients.openWindow(target));
});
`;

  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Service-Worker-Allowed": "/",
      "Cache-Control": "no-cache",
    },
  });
}
