/* Wenchat Service Worker */
self.addEventListener('install', function(event){
  self.skipWaiting();
});

self.addEventListener('activate', function(event){
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function(event){
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch(e){
    data = { title: 'Wenchat', body: event.data ? event.data.text() : '' };
  }
  const title = data.title || 'Wenchat';
  const options = {
    body: data.body || '',
    tag: data.tag || 'wc',
    data: data.data || {},
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [80, 40, 80],
    requireInteraction: false
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function(event){
  event.notification.close();
  const d = event.notification.data || {};
  let url = '/';
  if(d.type === 'private' && d.nick) url = '/?open=private&nick=' + encodeURIComponent(d.nick);
  else if(d.type === 'group' && d.id) url = '/?open=group&id=' + encodeURIComponent(d.id);
  else if(d.type === 'channel' && d.id) url = '/?open=channel&id=' + encodeURIComponent(d.id);
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList){
      for(const client of clientList){
        if('focus' in client){
          client.focus();
          client.postMessage({ type: 'open', data: d });
          return;
        }
      }
      if(self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});
