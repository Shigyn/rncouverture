// Alertes de RN Couverture. Rien n'est gardé hors ligne : une vieille liste de demandes tromperait.
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('push',function(e){
  var d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.titre||'RN Couverture',{body:d.corps||'',icon:'icone-192.png',badge:'icone-192.png',data:'/espace/'}));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window'}).then(function(l){for(var i=0;i<l.length;i++)if(l[i].url.indexOf('/espace/')>0)return l[i].focus();return self.clients.openWindow('/espace/')}));
});
