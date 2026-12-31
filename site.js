(function(){
  'use strict';
  var C=window.LOCWEB_CONFIG||{},$=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

  /* le menu */
  var tete=$('.tete'),ouvre=$('.ouvre'),sous=$('.sous button');
  function menu(o){tete.classList.toggle('ouvert',o);ouvre.setAttribute('aria-expanded',o)}
  function services(o){sous.setAttribute('aria-expanded',o)}
  ouvre.addEventListener('click',function(){menu(!tete.classList.contains('ouvert'))});
  sous.addEventListener('click',function(){services(sous.getAttribute('aria-expanded')!=='true')});
  document.addEventListener('click',function(e){if(!e.target.closest('.sous'))services(false);if(!e.target.closest('.tete'))menu(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(tete.classList.contains('ouvert')){menu(false);ouvre.focus()}services(false)}});

  /* la photo agrandie */
  var d=$('.vue');
  if(d){
    var im=$('img',d),o=$('output',d),k=0,x0=null,liste=function(){return $$('.murs button')};
    var va=function(i){var b=liste();k=(i+b.length)%b.length;var s=$('img',b[k]);im.src=s.dataset.g||s.src;im.alt=s.alt;o.textContent=(k+1)+' / '+b.length};
    document.addEventListener('click',function(e){var b=e.target.closest('.murs button');if(b){va(liste().indexOf(b));d.showModal()}});
    $('.fer',d).onclick=function(){d.close()};$('.avant',d).onclick=function(){va(k-1)};$('.apres',d).onclick=function(){va(k+1)};
    d.addEventListener('close',function(){liste()[k].focus()});
    d.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')va(k-1);if(e.key==='ArrowRight')va(k+1)});
    d.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
    d.addEventListener('touchend',function(e){var n=e.changedTouches[0].clientX-x0;if(Math.abs(n)>50)va(k+(n<0?1:-1))});
  }

  /* la demande de devis */
  var debut=Date.now(),annonce=/[?&](gclid|gbraid|wbraid|gad_source|fbclid|msclkid)=/.test(location.search)||/[?&]utm_medium=(cpc|ads?|paid)/i.test(location.search);
  $$('form.dem').forEach(function(f){
    var b=$('[type=submit]',f),a=$('.alerte',f),texte=b.textContent;
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var v=function(n){return f.elements[n].value.trim()};
      b.disabled=true;b.textContent='Envoi en cours…';a.textContent='';
      fetch(C.supabaseUrl+'/functions/v1/rn-espace',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'demande',nom:v('nom'),telephone:v('telephone'),ville:v('ville'),besoin:v('besoin'),message:v('message'),site_web:v('site_web'),duree:Date.now()-debut,page:document.documentElement.dataset.page,origine:annonce?'annonce':'site'})})
      .then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok)throw new Error(j.refus||'')})})
      .then(function(){
        if(window.gtag)gtag('event','generate_lead',{besoin:v('besoin'),origine:annonce?'annonce':'site'});
        var ok=$('.merci',f);$('b',ok).textContent=v('telephone');$$(':scope > *',f).forEach(function(x){x.hidden=x!==ok});ok.focus();
      })
      .catch(function(x){a.textContent=x.message&&!/fetch|network|load/i.test(x.message)?x.message:'La demande n’est pas partie. Réessayez, ou appelez le 06 05 97 48 97.';b.disabled=false;b.textContent=texte});
    });
  });

  /* ce que RN Couverture a changé depuis son espace */
  if(C.supabaseUrl&&$('main'))fetch(C.supabaseUrl+'/rest/v1/rn_contenu?select=cle,valeur',{headers:{apikey:C.supabaseAnonKey}}).then(function(r){return r.ok?r.json():[]}).then(function(l){
    var m={};l.forEach(function(x){m[x.cle]=x.valeur});
    $$('[data-t]').forEach(function(e){var t=m['t:'+document.documentElement.dataset.page+':'+e.dataset.t];if(t)e.textContent=t});
    $$('main img').forEach(function(i){var n=(i.getAttribute('src')||'').match(/img\/(\d\d)-/),u=n&&m['i:'+n[1]];if(u){i.removeAttribute('srcset');i.src=u;if(i.dataset.g)i.dataset.g=u}});
    var z=$('#nouveaux');
    if(z&&m.galerie){JSON.parse(m.galerie).forEach(function(p){var b=document.createElement('button'),i=document.createElement('img');b.type='button';b.setAttribute('aria-label','Agrandir : '+p.legende);i.src=p.url;i.alt=p.legende;i.loading='lazy';b.appendChild(i);$('.murs',z).appendChild(b)});z.hidden=false}
  }).catch(function(){});

  /* les cookies : aucune mesure avant l'accord, choix gardé 6 mois */
  var CLE='rn-cookies2',PUB='G-LLLXESKTP7',choix=null;
  try{choix=JSON.parse(localStorage.getItem(CLE));if(choix&&Date.now()-choix.le>182*864e5)choix=null}catch(e){}
  function mesurer(){
    if(window.gtag){
      window['ga-disable-'+PUB]=false;
      gtag('consent','update',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted'});
      gtag('event','page_view',{send_to:PUB});
      if(C.ga4Id)gtag('config',C.ga4Id);
    }
    var s=document.createElement('script');s.src=C.mesure;document.body.appendChild(s);
  }
  function bandeau(){
    if($('.cookies'))return;
    var z=document.createElement('section');z.className='cookies';z.setAttribute('aria-label','Choix des cookies');
    z.innerHTML='<p><b>Cookies de mesure</b>Avec votre accord, Google compte les visites et nous dit si nos annonces sont utiles. <a href="/confidentialite.html">En savoir plus</a></p><div><button type="button" class="btn bis" data-c="non">Refuser</button><button type="button" class="btn bis" data-c="oui">Accepter</button></div>';
    z.addEventListener('click',function(e){
      var c=e.target.dataset.c;if(!c)return;
      var avant=choix&&choix.c;choix={c:c,le:Date.now()};try{localStorage.setItem(CLE,JSON.stringify(choix))}catch(x){}
      z.remove();
      if(c==='oui'&&avant!=='oui')mesurer();
      if(c==='non'){
        document.cookie.split(';').forEach(function(k){k=k.split('=')[0].trim();if(/^_(ga|gcl)/.test(k)){var h=location.hostname.split('.');for(var i=0;i<h.length;i++)document.cookie=k+'=;path=/;max-age=0;domain=.'+h.slice(i).join('.');document.cookie=k+'=;path=/;max-age=0'}});
        if(avant==='oui')location.reload();
      }
    });
    document.body.appendChild(z);
  }
  if(C.mesure){if(!choix)bandeau();else if(choix.c==='oui')mesurer()}
  $$('[data-cookies]').forEach(function(b){b.addEventListener('click',bandeau)});
})();
