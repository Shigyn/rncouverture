// RN Couverture : son espace. Demandes de devis, textes, photos, alertes.
(function(){
  'use strict';
  var R=window.RN,CLE='rn-espace-jeton',app=document.getElementById('app');
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var jeton=null;try{jeton=localStorage.getItem(CLE)}catch(e){}
  var D={demandes:[],contenu:{}},vue='demandes',tri='cours',page=R.pages[0][0],textes=null,occupe=false;

  function appel(action,extra){
    return fetch(R.fn,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({action:action,jeton:jeton},extra||{}))}).catch(function(){throw new Error('Pas de connexion internet. Réessayez.')}).then(function(r){
      return r.json().catch(function(){return {}}).then(function(j){
        if(r.status===401&&action!=='connexion'){sortir(j.refus);throw new Error('')}
        if(!r.ok)throw new Error(j.refus||'Le serveur ne répond pas. Réessayez.');
        return j;
      });
    });
  }
  function sortir(m){jeton=null;try{localStorage.removeItem(CLE)}catch(e){}code(m)}
  var mn;
  function bulle(t,faux){if(!t)return;var b=document.querySelector('.bulle');if(!b){b=document.createElement('p');b.className='bulle';b.setAttribute('role','status');document.body.appendChild(b)}b.textContent=t;b.classList.toggle('faux',!!faux);b.hidden=false;clearTimeout(mn);mn=setTimeout(function(){b.hidden=true},faux?6000:2600)}
  var rate=function(x){bulle(x.message,true)};

  function code(m){
    app.innerHTML='<form class="code"><img src="icone-192.png" alt="" width="84" height="84"><h1>Mon espace</h1><label>Votre code à 8 chiffres<input inputmode="numeric" maxlength="11" autocomplete="off" required></label><button class="btn">Entrer</button><p role="alert">'+esc(m)+'</p></form>';
    var f=app.firstChild,c=f.querySelector('input'),e=f.querySelector('p');c.focus();
    f.addEventListener('submit',function(x){x.preventDefault();e.textContent='Vérification…';appel('connexion',{code:c.value}).then(function(j){jeton=j.jeton;try{localStorage.setItem(CLE,jeton)}catch(y){}lire()}).catch(function(y){e.textContent=y.message;c.select()})});
  }
  function lire(){
    if(!app.querySelector('.haut'))app.innerHTML='<p class="attente">Chargement…</p>';
    return appel('lire').then(function(j){D=j;dessiner()}).catch(function(x){if(jeton){if(app.querySelector('.haut'))rate(x);else app.innerHTML='<p class="attente">'+esc(x.message)+' <button class="btn" data-lire>Réessayer</button></p>'}});
  }

  var VUES=[['demandes','Demandes'],['textes','Textes'],['photos','Photos'],['alertes','Alertes']];
  function dessiner(){
    var n=D.demandes.filter(function(d){return !d.spam&&d.statut==='nouvelle'}).length;
    app.innerHTML='<header class="haut"><div><b>RN Couverture</b><span><a href="/" target="_blank" rel="noopener">Voir le site</a><button data-sortir>Se déconnecter</button></span></div><nav>'+VUES.map(function(v){return '<button data-vue="'+v[0]+'"'+(vue===v[0]?' aria-current="page"':'')+'>'+v[1]+(v[0]==='demandes'&&n?' <i>'+n+'</i>':'')+'</button>'}).join('')+'</nav></header><section class="corps">'+{demandes:demandes,textes:vueTextes,photos:photos,alertes:alertes}[vue]()+'</section>';
    if(vue==='alertes')etatAlertes();
  }

  /* demandes */
  var STAT={nouvelle:'Nouvelle',rappelee:'Rappelée',terminee:'Terminée'};
  function quand(d){d=new Date(d);var j=new Date();var h=d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}).replace(':',' h ');return (d.toDateString()===j.toDateString()?'Aujourd’hui':d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))+' à '+h}
  var dans={cours:function(d){return !d.spam&&d.statut!=='terminee'},finies:function(d){return !d.spam&&d.statut==='terminee'},spam:function(d){return d.spam}};
  function demandes(){
    var l=D.demandes.filter(dans[tri]);
    return '<div class="ligne"><h1>Demandes de devis</h1><button class="lien" data-lire>Actualiser</button></div><div class="choix">'+[['cours','En cours'],['finies','Terminées'],['spam','Indésirables']].map(function(t){return '<button data-tri="'+t[0]+'"'+(tri===t[0]?' aria-pressed="true"':'')+'>'+t[1]+' '+D.demandes.filter(dans[t[0]]).length+'</button>'}).join('')+'</div>'+
    (l.length?l.map(function(d){
      var tel=esc(d.telephone.replace(/\s/g,''));
      return '<article class="dem '+esc(d.statut)+'" data-id="'+esc(d.id)+'"><div class="ligne"><h2>'+esc(d.besoin)+'</h2><em>'+(d.spam?esc(d.raison||'Indésirable'):STAT[d.statut]||'')+'</em></div><p class="qui"><b>'+esc(d.nom)+'</b>, '+esc(d.ville)+'</p>'+(d.message?'<p class="mes">'+esc(d.message)+'</p>':'')+'<p class="gris">'+quand(d.cree_le)+(d.origine==='annonce'?', depuis une publicité':'')+'</p><div class="gestes"><a class="btn" href="tel:'+tel+'">Appeler le '+esc(d.telephone)+'</a><a class="btn bis" href="sms:'+tel+'">SMS</a>'+
      (d.spam?'<button class="btn bis" data-spam="non">Ce n’est pas un indésirable</button>':(d.statut==='nouvelle'?'<button class="btn bis" data-stat="rappelee">Marquer rappelée</button>':'')+(d.statut!=='terminee'?'<button class="btn bis" data-stat="terminee">Terminer</button>':'<button class="btn bis" data-stat="rappelee">Rouvrir</button>')+'<button class="lien" data-spam="oui">Indésirable</button>')+'<button class="lien" data-suppr>Supprimer</button></div></article>';
    }).join(''):'<p class="vide">'+{cours:'Aucune demande en cours. Dès qu’un visiteur remplit le formulaire, sa demande arrive ici.',finies:'Aucune demande terminée.',spam:'Aucun message indésirable. Le filtre les range ici, puis les efface après 30 jours.'}[tri]+'</p>');
  }

  /* textes */
  var NOMS={H1:'Grand titre',H2:'Titre',H3:'Titre',SUMMARY:'Question',B:'Titre court'};
  function vueTextes(){
    var h='<h1>Textes du site</h1><p class="aide">Choisissez une page, changez un texte, enregistrez. Un texte vidé reprend sa version d’origine.</p><label class="champ">Page<select data-page>'+R.pages.map(function(p){return '<option value="'+p[0]+'"'+(p[0]===page?' selected':'')+'>'+esc(p[1])+'</option>'}).join('')+'</select></label>';
    if(!textes||textes.page!==page){chargerTextes();return h+'<p class="attente">Chargement…</p>'}
    return h+'<form class="textes">'+textes.liste.map(function(t){var v=D.contenu[t.cle]||t.origine;return '<label class="champ"><span>'+t.nom+(D.contenu[t.cle]?' <small>modifié</small>':'')+'</span><textarea data-cle="'+t.cle+'" maxlength="1200" rows="'+Math.min(7,Math.ceil(v.length/62))+'">'+esc(v)+'</textarea></label>'}).join('')+'<div class="valide"><button class="btn">Enregistrer</button><a class="btn bis" href="/'+page+'" target="_blank" rel="noopener">Voir la page</a></div></form>';
  }
  function chargerTextes(){
    var p=page;
    fetch('/'+p,{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(h){
      var vus={},l=[];
      [].forEach.call(new DOMParser().parseFromString(h,'text/html').querySelectorAll('main [data-t]'),function(e){var c='t:'+p.slice(0,-5)+':'+e.dataset.t;if(!vus[c]){vus[c]=1;l.push({cle:c,nom:NOMS[e.tagName]||'Texte',origine:e.textContent.trim()})}});
      textes={page:p,liste:l};if(vue==='textes'&&page===p)dessiner();
    }).catch(function(){rate(new Error('La page ne s’ouvre pas. Réessayez.'))});
  }

  /* photos */
  function photos(){
    var g=[];try{g=JSON.parse(D.contenu.galerie||'[]')}catch(e){}
    return '<h1>Mes chantiers</h1><p class="aide">Ajoutez une photo : elle passe en premier sur la page « Nos chantiers ».</p><form class="ajout"><label class="champ">Ce qu’on voit sur la photo<input maxlength="80" placeholder="Toiture en zinc, Paris 11e" required></label><label class="btn">Choisir la photo<input type="file" accept="image/*" data-ajout hidden></label></form>'+
    (g.length?'<div class="grille">'+g.map(function(p){return '<figure><img src="'+esc(p.url)+'" alt="" loading="lazy"><figcaption>'+esc(p.legende)+'</figcaption><button class="lien" data-retirer="'+esc(p.url)+'">Supprimer</button></figure>'}).join('')+'</div>':'')+
    '<h1 class="second">Photos du site</h1><p class="aide">Remplacez une photo par une des vôtres. Elle change sur toutes les pages où elle apparaît.</p><div class="grille">'+R.photos.map(function(p){var c='i:'+p[0],u=D.contenu[c];return '<figure><img src="'+esc(u||'/img/'+p[0]+'-p.webp')+'" alt="" loading="lazy"><figcaption>'+esc(p[1])+'</figcaption><label class="lien">Remplacer<input type="file" accept="image/*" data-photo="'+c+'" hidden></label>'+(u?'<button class="lien" data-origine="'+c+'">Remettre l’ancienne</button>':'')+'</figure>'}).join('')+'</div>';
  }
  function reduire(f){
    return new Promise(function(ok,non){
      var i=new Image(),u=URL.createObjectURL(f);
      i.onload=function(){var k=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.82))};
      i.onerror=function(){non(new Error('Cette photo ne s’ouvre pas. Essayez-en une autre.'))};i.src=u;
    });
  }

  /* alertes */
  var peut='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
  function alertes(){return '<h1>Alertes sur ce téléphone</h1><p class="aide">Recevez une alerte dès qu’une demande de devis arrive, même quand cette page est fermée.</p><div data-al><p class="attente">Vérification…</p></div>'}
  function etatAlertes(){
    var z=app.querySelector('[data-al]');
    if(!peut){z.innerHTML='<p class="vide">Sur iPhone : ouvrez cette page dans Safari, touchez Partager puis « Sur l’écran d’accueil ». Ouvrez ensuite l’icône RN Couverture et revenez ici.</p>';return}
    navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(r){return r.pushManager.getSubscription()}).then(function(a){
      z.innerHTML=Notification.permission==='denied'?'<p class="vide">Les notifications sont bloquées pour ce site. Autorisez-les dans les réglages du navigateur, puis revenez ici.</p>':a?'<p class="vide">Les alertes sont actives sur cet appareil.</p><button class="btn bis" data-stop>Arrêter les alertes</button>':'<button class="btn" data-active>Activer les alertes</button>';
    }).catch(function(){z.innerHTML='<p class="vide">Les alertes ne marchent pas sur cet appareil.</p>'});
  }
  function octets(s){s=s.replace(/-/g,'+').replace(/_/g,'/');var b=atob(s+'==='.slice((s.length+3)%4));return Uint8Array.from(b,function(c){return c.charCodeAt(0)})}

  app.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b||occupe)return;var d=b.dataset;
    if('sortir' in d)return sortir();
    if('lire' in d)return lire();
    if(d.vue){vue=d.vue;dessiner();window.scrollTo(0,0);return}
    if(d.tri){tri=d.tri;return dessiner()}
    var a=b.closest('[data-id]'),x=a&&D.demandes.filter(function(q){return q.id===a.dataset.id})[0];
    if(d.stat){b.disabled=true;return appel('demande-statut',{id:x.id,statut:d.stat}).then(function(){x.statut=d.stat;dessiner();bulle('Demande mise à jour')}).catch(function(y){b.disabled=false;rate(y)})}
    if(d.spam){b.disabled=true;var s=d.spam==='oui';return appel('demande-statut',{id:x.id,spam:s}).then(function(){x.spam=s;x.raison=s?'classé par vous':null;dessiner();bulle(s?'Rangée dans Indésirables':'Remise dans les demandes')}).catch(function(y){b.disabled=false;rate(y)})}
    if('suppr' in d){if(!confirm('Supprimer définitivement la demande de '+x.nom+' ?'))return;return appel('demande-supprimer',{id:x.id}).then(function(){D.demandes=D.demandes.filter(function(q){return q!==x});dessiner();bulle('Demande supprimée')}).catch(rate)}
    if(d.origine)return appel('photo',{cle:d.origine}).then(function(){delete D.contenu[d.origine];dessiner();bulle('Ancienne photo remise')}).catch(rate);
    if(d.retirer){if(!confirm('Supprimer cette photo de vos chantiers ?'))return;return appel('galerie-supprimer',{url:d.retirer}).then(function(j){D.contenu.galerie=JSON.stringify(j.galerie);dessiner();bulle('Photo supprimée')}).catch(rate)}
    if('active' in d){
      b.disabled=true;
      return Notification.requestPermission().then(function(p){if(p!=='granted')throw new Error('Il faut accepter les notifications.');return navigator.serviceWorker.ready}).then(function(r){return r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:octets(D.cle_alerte)})}).then(function(s){return appel('alerte-activer',{abonnement:s.toJSON()})}).then(function(){etatAlertes();bulle('Alertes activées')}).catch(function(y){etatAlertes();rate(y)});
    }
    if('stop' in d)return navigator.serviceWorker.ready.then(function(r){return r.pushManager.getSubscription()}).then(function(s){if(!s)return;return appel('alerte-arreter',{endpoint:s.endpoint}).then(function(){return s.unsubscribe()})}).then(function(){etatAlertes();bulle('Alertes arrêtées')}).catch(rate);
  });
  app.addEventListener('change',function(e){
    var t=e.target;
    if('page' in t.dataset){page=t.value;return dessiner()}
    var f=t.files&&t.files[0];if(!f||occupe)return;
    var leg=t.form&&t.form.querySelector('input[maxlength]');
    if('ajout' in t.dataset&&leg.value.trim().length<3){t.value='';leg.focus();return bulle('Écrivez d’abord ce qu’on voit sur la photo.',true)}
    occupe=true;bulle('Envoi de la photo…');
    reduire(f).then(function(x){return t.dataset.photo?appel('photo',{cle:t.dataset.photo,donnees:x}).then(function(j){D.contenu[t.dataset.photo]=j.url}):appel('galerie-ajouter',{legende:leg.value,donnees:x}).then(function(j){D.contenu.galerie=JSON.stringify(j.galerie)})}).then(function(){occupe=false;dessiner();bulle('Photo en ligne')}).catch(function(x){occupe=false;t.value='';rate(x)});
  });
  app.addEventListener('submit',function(e){
    e.preventDefault();if(!e.target.classList.contains('textes'))return;
    var l=[];[].forEach.call(e.target.querySelectorAll('textarea'),function(a){var t=textes.liste.filter(function(x){return x.cle===a.dataset.cle})[0],v=a.value.trim();if(v===t.origine)v='';if(v!==(D.contenu[t.cle]||''))l.push({cle:t.cle,valeur:v})});
    if(!l.length)return bulle('Rien n’a changé.');
    var b=e.target.querySelector('.btn');b.disabled=true;
    appel('textes',{liste:l}).then(function(){l.forEach(function(x){if(x.valeur)D.contenu[x.cle]=x.valeur;else delete D.contenu[x.cle]});var y=scrollY;dessiner();scrollTo(0,y);bulle('Enregistré : c’est sur votre site')}).catch(function(x){b.disabled=false;rate(x)});
  });
  // Pas d'appel en boucle : on relit seulement quand il revient sur la page.
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&jeton&&vue==='demandes'&&app.querySelector('.haut'))lire()});
  if(jeton)lire();else code('');
})();
