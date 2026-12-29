(function(){
  var b=[].slice.call(document.querySelectorAll('.murs button')),d=document.querySelector('.vue');if(!d||!b.length)return;
  var im=d.querySelector('img'),o=d.querySelector('output'),k=0,x0=null;
  function va(i){k=(i+b.length)%b.length;var s=b[k].querySelector('img');im.src=s.dataset.g;im.alt=s.alt;o.textContent=(k+1)+' / '+b.length}
  b.forEach(function(e,i){e.addEventListener('click',function(){va(i);d.showModal()})});
  d.querySelector('.fer').onclick=function(){d.close()};d.querySelector('.avant').onclick=function(){va(k-1)};d.querySelector('.apres').onclick=function(){va(k+1)};
  d.addEventListener('close',function(){b[k].focus()});
  d.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')va(k-1);if(e.key==='ArrowRight')va(k+1)});
  d.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  d.addEventListener('touchend',function(e){var n=e.changedTouches[0].clientX-x0;if(Math.abs(n)>50)va(k+(n<0?1:-1))});
})();
var f=document.getElementById('f');
if(f){
  var ecrire=function(){
    var v=function(n){return f.elements[n].value.trim()},s=[].map.call(f.querySelectorAll('[name=quoi]:checked'),function(e){return e.value});
    var m='Bonjour, je vous contacte pour '+(s.length>1?s.slice(0,-1).join(', ')+' et '+s[s.length-1]:s[0]||'des travaux de toiture')+', '+v('qui')+(v('ou')?', à '+v('ou'):'')+'.'+(v('det')?' '+v('det')+(/[.!?]$/.test(v('det'))?'':'.'):'')+(v('nom')?' '+v('nom'):'')+(v('num')?', '+v('num'):'');
    document.getElementById('bulle').textContent=m;
    document.querySelector('.sms').href='sms:+33605974897?&body='+encodeURIComponent(m);
  };
  f.addEventListener('input',ecrire);f.addEventListener('submit',function(e){e.preventDefault()});ecrire();
}

var cp=document.querySelector('.copier');
if(cp)cp.addEventListener('click',function(){navigator.clipboard.writeText(document.getElementById('bulle').textContent).then(function(){cp.textContent='Message copié'})});
