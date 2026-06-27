let bgAlarms = [];

self.addEventListener('install', (event) => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SYNC_ALARMS') {
        bgAlarms = event.data.alarms;
    }
});

setInterval(() => {
    const rightNow = new Date().getTime();
    
    bgAlarms.forEach((alarm) => {
        if (!alarm.triggered && rightNow >= alarm.time) {
            alarm.triggered = true;
            
            self.registration.showNotification("Study Planner Alert", {
                body: "TIME FOR: " + alarm.title.toUpperCase(),
                requireInteraction: true,
                tag: "study-alarm-" + alarm.time
            });

            self.clients.matchAll().then((clients) => {
                clients.forEach((client) => {
                    client.postMessage({
                        type: 'ALARM_TRIGGERED_BACKGROUND',
                        time: alarm.time
                    });
                });
            });
        }
    });
}, 1000);

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    event.waitUntil(
        clients.matchAll({ type: 'window' }).then((clientList) => {
            if (clientList.length > 0) {
                return clientList[0].focus();
            }
            return clients.openWindow('/');
        })
    );
});
