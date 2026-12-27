(function(){
  var tabs=document.getElementById('tabs'),fia=document.getElementById('sec-fia');
  if(!tabs||!fia)return;
  tabs.style.gridTemplateColumns='repeat(3,1fr)';
  var b=document.createElement('button');
  b.dataset.a='t';b.dataset.v='acai';b.setAttribute('aria-pressed','false');b.textContent='Açaí';
  tabs.children[0].after(b);
  var s=document.createElement('div');s.id='sec-acai';s.hidden=true;
  var f=document.createElement('iframe');
  f.title='Monte seu açaí';
  f.style.cssText='width:100%;height:calc(100dvh - 190px);min-height:420px;border:0;display:block';
  s.appendChild(f);fia.after(s);
  new MutationObserver(function(){s.hidden=b.getAttribute('aria-pressed')!=='true'})
    .observe(tabs,{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
  f.addEventListener('load',function(){
    try{var a=f.contentDocument.querySelector('a[href="loja.html"]');if(a)a.hidden=true}catch(e){}
  });
  (async function(){
    var u='acai.html';
    try{var r=await fetch(u,{method:'HEAD'});if(!r.ok)u='a%C3%A7a%C3%AD.html'}catch(e){}
    f.src=u;
  })();
})();

/* Esconde da aba Loja os produtos das categorias Açaí, Ingredientes e Cobertura */
(function(){
  var V='https://www.gstatic.com/firebasejs/10.14.1/';
  var nz=function(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,'').trim()};
  var esconde=function(c){c=nz(c);return c==='acai'||c.indexOf('ingrediente')===0||c.indexOf('cobertura')===0};
  var ids={},nomes={},un=null,grid=document.getElementById('grid'),cats=document.getElementById('cats');
  function apply(){
    if(grid)grid.querySelectorAll('.tile').forEach(function(t){var b=t.querySelector('[data-id]'),nm=t.querySelector('.nm');t.hidden=b?!!ids[b.dataset.id]:!!(nm&&nomes[nm.textContent.trim()])});
    if(cats)cats.querySelectorAll('button').forEach(function(b){b.hidden=esconde(b.textContent)});
  }
  var mo=new MutationObserver(apply);
  if(grid)mo.observe(grid,{childList:true});
  if(cats)mo.observe(cats,{childList:true});
  (async function(){
    try{
      var A=await import(V+'firebase-app.js'),Au=await import(V+'firebase-auth.js'),F=await import(V+'firebase-firestore.js');
      var app;
      for(var i=0;i<50&&!(app=A.getApps()[0]);i++)await new Promise(function(r){setTimeout(r,200)});
      if(!app)return;
      var db=F.getFirestore(app);
      Au.onAuthStateChanged(Au.getAuth(app),function(u){
        if(un){un();un=null}
        if(!u)return;
        un=F.onSnapshot(F.collection(db,'products'),function(s){
          ids={};nomes={};s.forEach(function(d){var v=d.data();if(esconde(v.cat)){ids[d.id]=1;nomes[String(v.name||'').trim()]=1}});apply();
        },function(){});
      });
    }catch(e){}
  })();
})();

/* Botão "Já paguei" também em Meus pedidos (pedidos da loja geral) */
(function(){
  var V='https://www.gstatic.com/firebasejs/10.14.1/';
  var list=document.getElementById('olist'),cfg={},ords={},uns=[],told={};
  try{told=JSON.parse(localStorage.getItem('told')||'{}')}catch(e){}
  var R=function(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
  function say(t){var m=document.getElementById('msg');if(!m)return;m.textContent=t;clearTimeout(say.t);say.t=setTimeout(function(){m.textContent=''},6000)}
  function addBtns(){
    if(!list)return;
    list.querySelectorAll('button[data-a="pix"]').forEach(function(p){
      var id=p.dataset.id,n=p.nextElementSibling;
      if(n&&n.dataset&&n.dataset.ja)return;
      var b=document.createElement('button');
      b.className='sec';b.style.cssText='width:100%;margin-top:8px';b.dataset.ja=id;
      b.textContent=told[id]?'Aviso enviado. Aguarde a confirmação':'Já paguei';b.disabled=!!told[id];
      p.after(b);
    });
  }
var prep=0,pbox=null,pn=null;
  function avisos(){
    var sec=document.getElementById('sec-ped'),ci=document.getElementById('citems'),t=prep?'Tempo de preparo: cerca de '+prep+' min.':'';
    if(sec){if(!pbox){pbox=document.createElement('div');pbox.className='mut';pbox.style.cssText='margin:6px 0 10px;font-weight:700';sec.insertBefore(pbox,sec.firstChild)}pbox.hidden=!prep;pbox.textContent=t}
    if(ci){if(!pn){pn=document.createElement('div');pn.className='mut';ci.after(pn)}pn.hidden=!prep;pn.textContent=t}
  }
  var promo=null,pb=null;
  (function(){var st=document.createElement('style');st.textContent='@keyframes promo{0%,100%{transform:scale(1)}50%{transform:scale(1.02)}}@media (prefers-reduced-motion:reduce){#promo{animation:none!important}}';document.head.appendChild(st)})();
  function banner(){
    var sec=document.getElementById('sec-loja');if(!sec)return;
    if(!pb){pb=document.createElement('div');pb.id='promo';pb.style.cssText='background:var(--acc);color:var(--acci);border-radius:14px;padding:11px 14px;margin:0 0 10px;font-weight:800;text-align:center;animation:promo 2.4s ease-in-out infinite';sec.insertBefore(pb,sec.firstChild)}
    var ok=promo&&promo.on&&promo.txt;pb.hidden=!ok;pb.textContent=ok?'Promoção do dia: '+promo.txt:'';
  }
  function press(a,id,n){var b=document.createElement('button');b.dataset.a=a;b.dataset.id=id;b.hidden=true;document.body.appendChild(b);for(var k=0;k<n;k++)b.click();b.remove()}
  function again(){
    if(!list)return;
    var arr=Object.keys(ords).map(function(k){var o=ords[k];o.id=k;return o}).sort(function(a,b){return b.t-a.t});
    var rows=list.querySelectorAll(':scope>.row');
    if(!rows.length||rows.length!==arr.length)return;
    rows.forEach(function(r,i){
      var o=arr[i];if(['ent','canc'].indexOf(o.st)<0||r.querySelector('[data-again]'))return;
      var t=r.querySelector('.rh b');if(!t||t.textContent!==R(o.total))return;
      var b=document.createElement('button');b.className='sec';b.dataset.again=o.id;b.style.cssText='width:100%;margin-top:8px';b.textContent='Pedir de novo';r.appendChild(b);
    });
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-again]');if(!b)return;
    var o=ords[b.dataset.again];if(!o)return;
    (o.items||[]).forEach(function(i){press('add',i.p,+i.q||0)});
    var t=document.querySelector('#tabs button[data-v="loja"]');if(t)t.click();
    var bar=document.getElementById('bar');if(bar&&!bar.hidden)bar.click();
  });
  document.addEventListener('change',function(e){
    if(e.target.id==='pay'){var t=document.getElementById('trocopara');if(t)t.hidden=e.target.value!=='din';var pp=document.getElementById('pixparte');if(pp)pp.hidden=e.target.value!=='mix'}
    if(e.target.id==='ret'){var d=document.getElementById('retdt');if(d){d.hidden=e.target.value!=='agendar';var m=new Date(Date.now()+10*60000-new Date().getTimezoneOffset()*60000);d.min=m.toISOString().slice(0,16)}}
  });
  if(list)new MutationObserver(function(){addBtns();again()}).observe(list,{childList:true});
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-ja]');if(!b)return;
    var id=b.dataset.ja,o=ords[id]||{};
    if(!cfg.ntfy){say('A loja ainda não ativou os avisos. Fale com a loja.');return}
    fetch('https://ntfy.sh/'+encodeURIComponent(cfg.ntfy)+'/publish?title='+encodeURIComponent('Cliente avisou o Pix')+'&priority=high&tags=shopping_cart&message='+encodeURIComponent((o.name?'O cliente '+o.name:'Um cliente')+' informou que pagou '+R(o.total)+'. Confira o Pix no banco e toque em Pix recebido.'),{mode:'no-cors'}).catch(function(){});
    told[id]=1;try{localStorage.setItem('told',JSON.stringify(told))}catch(x){}
    b.textContent='Aviso enviado. Aguarde a confirmação';b.disabled=true;
    say('Aviso enviado à loja. Ela confirma assim que o Pix chegar.');
  });
  (async function(){
    try{
      var A=await import(V+'firebase-app.js'),Au=await import(V+'firebase-auth.js'),F=await import(V+'firebase-firestore.js'),app;
      for(var i=0;i<50&&!(app=A.getApps()[0]);i++)await new Promise(function(r){setTimeout(r,200)});
      if(!app)return;
      var db=F.getFirestore(app);
      Au.onAuthStateChanged(Au.getAuth(app),function(u){
        uns.forEach(function(f){f()});uns=[];ords={};prep=0;avisos();promo=null;banner();
        if(!u)return;
        uns.push(F.onSnapshot(F.doc(db,'config','loja'),function(s){cfg=s.data()||{}},function(){}));
        uns.push(F.onSnapshot(F.query(F.collection(db,'orders'),F.where('uid','==',u.uid)),function(s){ords={};s.forEach(function(d){ords[d.id]=d.data()});again()},function(){}));
        uns.push(F.onSnapshot(F.doc(db,'config','prep'),function(s){prep=+((s.data()||{}).min)||0;avisos()},function(){}));
        uns.push(F.onSnapshot(F.doc(db,'config','promo'),function(s){promo=s.data()||null;banner()},function(){}));
      });
    }catch(e){}
  })();
})();

/* Pedido único: junta o carrinho da loja com os açaís montados */
(function(){
  var note=null;
  function fr(){var f=document.querySelector('#sec-acai iframe');try{return f&&f.contentWindow}catch(e){return null}}
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-a="order"]');if(!b)return;
    try{var w=fr();if(w&&w.acaiCupsCount&&w.acaiCupsCount()>0){e.stopImmediatePropagation();e.preventDefault();w.acaiOrder()}}catch(x){}
  },true);
  setInterval(function(){
    var w=fr(),i=null;try{i=w&&w.acaiInfo&&w.acaiInfo()}catch(e){}
    if(!note){var ci=document.getElementById('citems');if(!ci)return;note=document.createElement('div');note.className='mut';ci.after(note)}
    note.hidden=!(i&&i.n>0);
    if(i&&i.n>0)note.textContent='Mais '+i.n+(i.n==1?' açaí montado':' açaís montados')+' na aba Açaí ('+(+i.total).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+'): entram neste mesmo pedido.';
  },700);
})();


/* Cupom de desconto no carrinho da loja */
(function(){
  var V='https://www.gstatic.com/firebasejs/10.14.1/',F=null,db=null,me=null;
  var R=function(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
  function say(t){var m=document.getElementById('msg');if(!m)return;m.textContent=t;clearTimeout(say.t);say.t=setTimeout(function(){m.textContent=''},5000)}
  window.__aplicarCupom=async function(c){
    c=String(c||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(!c){window.__cupom=null;return {ok:true,msg:'Cupom removido.'}}
    if(!F||!db||!me)return {ok:false,msg:'Entre na sua conta primeiro.'};
    try{
      var s=await F.getDoc(F.doc(db,'cupons',c)),d=s.exists()?s.data():null;
      if(!d||!d.on){window.__cupom=null;return {ok:false,msg:'Cupom inválido ou desligado.'}}
      var q=await F.getDocs(F.query(F.collection(db,'orders'),F.where('uid','==',me.uid),F.where('cupom','==',c)));
      var usado=false;q.forEach(function(x){if(x.data().st!=='canc')usado=true});
      if(usado){window.__cupom=null;return {ok:false,msg:'Você já usou este cupom.'}}
      window.__cupom={code:c,pct:+d.pct||0,val:+d.val||0};
      return {ok:true,msg:'Cupom '+c+' aplicado: '+(d.pct?d.pct+'% de desconto.':R(d.val)+' de desconto.')};
    }catch(e){return {ok:false,msg:'Não consegui validar o cupom. Tente de novo.'}}
  };
  var pay=document.getElementById('pay'),lab=pay&&pay.closest('label');
  if(lab){
    var w=document.createElement('div');w.style.cssText='display:flex;gap:8px';
    w.innerHTML='<input id="cupom" placeholder="Cupom de desconto" autocomplete="off" autocapitalize="characters" style="flex:1;min-width:0"><button class="sec" type="button" style="white-space:nowrap">Aplicar</button>';
    lab.before(w);
    w.querySelector('button').addEventListener('click',async function(){
      var r=await window.__aplicarCupom(w.querySelector('input').value);say(r.msg);
      pay.dispatchEvent(new Event('change',{bubbles:true}));
    });
  }
  (async function(){
    try{
      var A=await import(V+'firebase-app.js'),Au=await import(V+'firebase-auth.js'),app;F=await import(V+'firebase-firestore.js');
      for(var i=0;i<50&&!(app=A.getApps()[0]);i++)await new Promise(function(r){setTimeout(r,200)});
      if(!app)return;
      db=F.getFirestore(app);
      Au.onAuthStateChanged(Au.getAuth(app),function(u){me=u;window.__cupom=null});
    }catch(e){}
  })();
})();

/* Avaliação do pedido entregue */
(function(){
  var V='https://www.gstatic.com/firebasejs/10.14.1/',list=document.getElementById('olist'),F=null,db=null,ords={},uns=[],sel={},txt={};
  var R=function(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  function say(t){var m=document.getElementById('msg');if(!m)return;m.textContent=t;clearTimeout(say.t);say.t=setTimeout(function(){m.textContent=''},5000)}
  function pintar(){
    if(!list)return;
    var arr=Object.keys(ords).map(function(k){var o=ords[k];o.id=k;return o}).sort(function(a,b){return b.t-a.t});
    var rows=list.querySelectorAll(':scope>.row');
    if(!rows.length||rows.length!==arr.length)return;
    rows.forEach(function(r,i){
      var o=arr[i];if(o.st!=='ent'||r.querySelector('[data-rate]'))return;
      var t=r.querySelector('.rh b');if(!t||t.textContent!==R(o.total))return;
      var b=document.createElement('div');b.dataset.rate=o.id;b.style.cssText='margin-top:10px;padding-top:10px;border-top:2px dashed var(--line)';
      if(o.nota){b.innerHTML='<div class="mut">Sua avaliação: <span style="color:#f5a400;font-size:18px">'+'★'.repeat(o.nota)+'</span>'+'☆'.repeat(5-o.nota)+'</div>'}
      else{
        var n=sel[o.id]||0;
        b.innerHTML='<div class="mut">Como foi seu pedido?</div><div style="display:flex;gap:4px;margin:6px 0">'+[1,2,3,4,5].map(function(k){return '<button type="button" data-star="'+k+'" data-oid="'+o.id+'" aria-label="'+k+' estrelas" style="background:none;border:0;font-size:32px;line-height:1;padding:2px 4px;color:'+(k<=n?'#f5a400':'var(--line)')+'">★</button>'}).join('')+'</div><input data-com="'+o.id+'" maxlength="200" placeholder="Comentário (opcional)" value="'+esc(txt[o.id]||'')+'" style="margin-bottom:8px"><button class="sec" type="button" data-send="'+o.id+'" style="width:100%">Enviar avaliação</button>';
      }
      r.appendChild(b);
    });
  }
  if(list){
    new MutationObserver(pintar).observe(list,{childList:true});
    list.addEventListener('input',function(e){var id=e.target.dataset&&e.target.dataset.com;if(id)txt[id]=e.target.value});
    list.addEventListener('click',async function(e){
      var b=e.target.closest('button');if(!b)return;
      if(b.dataset.star){var id=b.dataset.oid;sel[id]=+b.dataset.star;list.querySelectorAll('[data-star][data-oid="'+id+'"]').forEach(function(x){x.style.color=+x.dataset.star<=sel[id]?'#f5a400':'var(--line)'})}
      else if(b.dataset.send){
        var id2=b.dataset.send;
        if(!sel[id2]){say('Toque nas estrelas para dar sua nota.');return}
        if(!F||!db)return;
        try{await F.updateDoc(F.doc(db,'orders',id2),{nota:sel[id2],coment:String(txt[id2]||'').trim().slice(0,200)});say('Obrigado pela avaliação!')}
        catch(er){say('Não consegui enviar a avaliação. Tente de novo.')}
      }
    });
  }
  (async function(){
    try{
      var A=await import(V+'firebase-app.js'),Au=await import(V+'firebase-auth.js'),app;F=await import(V+'firebase-firestore.js');
      for(var i=0;i<50&&!(app=A.getApps()[0]);i++)await new Promise(function(r){setTimeout(r,200)});
      if(!app)return;
      db=F.getFirestore(app);
      Au.onAuthStateChanged(Au.getAuth(app),function(u){
        uns.forEach(function(f){f()});uns=[];ords={};
        if(!u)return;
        uns.push(F.onSnapshot(F.query(F.collection(db,'orders'),F.where('uid','==',u.uid)),function(s){ords={};s.forEach(function(d){ords[d.id]=d.data()});pintar()},function(){}));
      });
    }catch(e){}
  })();
})();


/* Logo no topo da loja (centralizada) */
(function(){
  var hrow=document.querySelector('header .hrow');
  if(!hrow||document.getElementById('logo'))return;
  var st=document.createElement('style');
  st.textContent='#logo{display:block;width:88px;height:88px;margin:0 auto 6px;filter:drop-shadow(0 8px 10px rgba(16,41,90,.3));animation:logoIn .7s cubic-bezier(.2,1.3,.4,1) both,logoFloat 4.5s ease-in-out .8s infinite}#logo svg{display:block;width:100%;height:100%}header .hrow{flex-direction:column;align-items:center;text-align:center;position:relative}header .hrow #outb{position:absolute;right:0;top:0}@keyframes logoIn{from{opacity:0;transform:scale(.6) rotate(-10deg)}}@keyframes logoFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@media (prefers-reduced-motion:reduce){#logo{animation:none}}';
  document.head.appendChild(st);
  var d=document.createElement('div');d.id='logo';d.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-label="Loja"><defs><linearGradient id="lgBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe566"/><stop offset="1" stop-color="#ffbf00"/></linearGradient><linearGradient id="lgNavy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2358b8"/><stop offset="1" stop-color="#0d2250"/></linearGradient><clipPath id="lgClip"><path d="M20 52L26 32H94L100 52q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0Z"/></clipPath></defs><circle cx="60" cy="60" r="57" fill="url(#lgBg)" stroke="#10295a" stroke-width="4"/><circle cx="60" cy="60" r="50" fill="none" stroke="#10295a" stroke-width="1.2" stroke-dasharray="1.5 4" stroke-linecap="round" opacity=".45"/><ellipse cx="60" cy="99" rx="31" ry="3.6" fill="#10295a" opacity=".16"/><rect x="26" y="52" width="68" height="46" rx="3" fill="#fff7e6" stroke="#10295a" stroke-width="2.4"/><rect x="34" y="66" width="26" height="22" rx="2" fill="#bfe3ff" stroke="#10295a" stroke-width="2"/><path d="M34 77h26M47 66v22" stroke="#10295a" stroke-width="1.6"/><path d="M37 70l8-3" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/><rect x="68" y="64" width="19" height="34" rx="2" fill="url(#lgNavy)" stroke="#10295a" stroke-width="2"/><circle cx="82" cy="82" r="1.8" fill="#ffd21f"/><g clip-path="url(#lgClip)"><rect x="20" y="30" width="80" height="34" fill="#fff"/><rect x="20.00" y="32" width="11.43" height="32" fill="#d9480f"/><rect x="42.86" y="32" width="11.43" height="32" fill="#d9480f"/><rect x="65.72" y="32" width="11.43" height="32" fill="#d9480f"/><rect x="88.58" y="32" width="11.43" height="32" fill="#d9480f"/></g><path d="M20 52L26 32H94L100 52q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0Z" fill="none" stroke="#10295a" stroke-width="2.4" stroke-linejoin="round"/><rect x="38" y="20" width="44" height="14" rx="4" fill="#10295a"/><g fill="none" stroke="#ffd21f" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M43 23.5V30.5H48.2"/><rect x="52.4" y="23.5" width="6" height="7" rx="3"/><path d="M67.2 23.5V28a2.6 2.6 0 0 1-5.2 0"/><path d="M70 30.5L74 23.5L78 30.5M71.8 28H76.2"/></g><path transform="translate(27 33)" d="M0-5 1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3Z" fill="#fff" opacity=".95"/><path transform="translate(96 84) scale(.6)" d="M0-5 1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3Z" fill="#fff" opacity=".9"/></svg>`;
  hrow.insertBefore(d,hrow.firstChild);
})();


/* Ajudante: conecta ao Firebase já iniciado pelo app */
window.__fb=window.__fb||(async function(){
  try{
    var V='https://www.gstatic.com/firebasejs/10.14.1/',A=await import(V+'firebase-app.js'),Au=await import(V+'firebase-auth.js'),F=await import(V+'firebase-firestore.js'),app;
    for(var i=0;i<50&&!(app=A.getApps()[0]);i++)await new Promise(function(r){setTimeout(r,200)});
    return app?{F:F,Au:Au,db:F.getFirestore(app),auth:Au.getAuth(app)}:null;
  }catch(e){return null}
})();

/* Tela de abertura: o logo aparece grande por um instante */
(function(){
  try{if(sessionStorage.getItem('splash'))return;sessionStorage.setItem('splash','1')}catch(e){}
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var lg=document.getElementById('logo'),t=document.getElementById('ttl');if(!lg)return;
  var ks=document.createElement('style');ks.textContent='@keyframes moeda{0%{opacity:0;transform:rotateY(-720deg) scale(.4)}55%{opacity:1}100%{opacity:1;transform:rotateY(0) scale(1)}}';document.head.appendChild(ks);
  var o=document.createElement('div');o.id='splash';
  o.style.cssText='perspective:900px;position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:var(--bg);transition:opacity .5s ease,transform .5s ease';
  var d=document.createElement('div');d.style.cssText='width:170px;height:170px;filter:drop-shadow(0 14px 18px rgba(16,41,90,.3));animation:moeda 1.3s cubic-bezier(.2,.9,.3,1) both';d.innerHTML=lg.innerHTML;
  var n=document.createElement('div');n.textContent=t?t.textContent:'';n.style.cssText='font:400 30px "Alfa Slab One",Georgia,serif;color:var(--ink);text-align:center;padding:0 20px';
  o.appendChild(d);o.appendChild(n);document.body.appendChild(o);
  setTimeout(function(){o.style.opacity='0';o.style.transform='scale(1.04)';setTimeout(function(){o.remove()},520)},1300);
})();

/* Barra de progresso do pedido */
(function(){
  var list=document.getElementById('olist');if(!list)return;
  var st=document.createElement('style');
  st.textContent='.steps3{display:flex;align-items:flex-start;margin:12px 0 6px}.steps3 .s3{flex:1;text-align:center;position:relative;font-size:11px;font-weight:800;color:var(--mut)}.steps3 .s3::before{content:"";position:absolute;top:9px;left:-50%;width:100%;height:4px;background:var(--line);border-radius:4px;z-index:0}.steps3 .s3:first-child::before{display:none}.steps3 .s3.on::before{background:var(--btn)}.steps3 .d{position:relative;z-index:1;display:block;width:22px;height:22px;margin:0 auto 4px;border-radius:50%;background:var(--card);border:3px solid var(--line);transition:all .3s}.steps3 .s3.on .d{background:var(--btn);border-color:var(--btn)}.steps3 .s3.now{color:var(--ink)}.steps3 .s3.now .d{background:var(--acc);border-color:var(--acc);animation:pulse3 1.6s infinite}@keyframes pulse3{0%{box-shadow:0 0 0 0 rgba(216,35,42,.55)}70%{box-shadow:0 0 0 10px rgba(216,35,42,0)}100%{box-shadow:0 0 0 0 rgba(216,35,42,0)}}@media (prefers-reduced-motion:reduce){.steps3 .s3.now .d{animation:none}}';
  document.head.appendChild(st);
  var NOMES=['Recebido','Preparando','Pronto','Entregue'],IDX={novo:0,sep:1,pronto:2,ent:3};
  function pintar(){
    list.querySelectorAll(':scope>.row').forEach(function(r){
      if(r.querySelector('.steps3'))return;
      var p=r.querySelector('.pill'),m=p&&/s-(novo|sep|pronto|ent)\b/.exec(p.className);if(!m)return;
      var idx=IDX[m[1]],d=document.createElement('div');d.className='steps3';
      d.innerHTML=NOMES.map(function(n,i){return '<div class="s3'+(i<=idx?' on':'')+(i===idx&&idx<3?' now':'')+'"><span class="d"></span>'+n+'</div>'}).join('');
      var rh=r.querySelector('.rh');if(rh)rh.after(d);
    });
  }
  new MutationObserver(pintar).observe(list,{childList:true});pintar();
})();

/* Ícones nas categorias */
(function(){
  var cats=document.getElementById('cats');if(!cats)return;
  var nz=function(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,'').trim()};
  var MAP=[[/bebida|refri|suco|agua|cerveja/,'\uD83E\uDD64'],[/biscoito|bolacha/,'\uD83C\uDF6A'],[/chocolate|barra/,'\uD83C\uDF6B'],[/doce|bala|bomb/,'\uD83C\uDF6C'],[/salgad|snack/,'\uD83E\uDD68'],[/lanche/,'\uD83E\uDD6A'],[/limpeza/,'\uD83E\uDDFC'],[/higiene|perfum/,'\uD83E\uDDF4'],[/mercearia|grao|arroz|feij|massa|cereal/,'\uD83C\uDF3E'],[/carne|frango|peixe/,'\uD83E\uDD69'],[/frio|laticin|leite|queijo|iogurte/,'\uD83E\uDDC0'],[/hortifruti|fruta|verdura|legume/,'\uD83C\uDF4E'],[/padaria|pao|bolo/,'\uD83C\uDF5E'],[/sorvete|gelad/,'\uD83C\uDF68'],[/combo/,'\uD83C\uDF81']];
  function pintar(){
    cats.querySelectorAll('button').forEach(function(b){
      if(b.dataset.ic)return;b.dataset.ic='1';
      var n=nz(b.textContent),e=n==='todas'?'\u2728':'\uD83C\uDFF7\uFE0F';
      for(var i=0;i<MAP.length;i++)if(MAP[i][0].test(n)){e=MAP[i][1];break}
      b.textContent=e+' '+b.textContent;
    });
  }
  new MutationObserver(pintar).observe(cats,{childList:true});pintar();
})();

/* Selo "Aberta agora" no topo */
(function(){
  var sub=document.querySelector('header .sub');if(!sub)return;
  var pill=document.createElement('div');pill.id='aberta';pill.hidden=true;
  pill.style.cssText='display:inline-block;margin-top:8px;padding:4px 14px;border-radius:99px;font-size:13px;font-weight:800;color:#fff';
  sub.after(pill);
  var cfg={},un=null;
  var hm=function(){var p=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),g=function(t){return +p.find(function(x){return x.type===t}).value};return (g('hour')%24)*60+g('minute')};
  var mins=function(s){var a=String(s||'0:0').split(':');return +a[0]*60+(+a[1]||0)};
  var aberta=function(c){if(c.open===false)return false;if(!c.auto)return true;var n=hm(),a=mins(c.from||'07:00'),f=mins(c.to||'23:00');return a<=f?(n>=a&&n<f):(n>=a||n<f)};
  function pintar(){
    if((window.__lotado||0)>Date.now()){pill.style.background='#b45309';pill.textContent='Muitos pedidos agora, voltamos às '+new Date(window.__lotado).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});return}
    var ok=aberta(cfg);pill.style.background=ok?'#1b7a4a':'#b3201f';
    pill.textContent=ok?'Aberta agora'+(cfg.auto&&cfg.to?', até '+cfg.to:''):(cfg.open===false?'Fechada no momento':'Fechada agora'+(cfg.from?', abrimos às '+cfg.from:''));
  }
  setInterval(pintar,60000);window.__pintarAberta=pintar;
  window.__fb.then(function(x){
    if(!x)return;
    x.Au.onAuthStateChanged(x.auth,function(u){
      if(un){un();un=null}
      if(!u)return;
      un=x.F.onSnapshot(x.F.doc(x.db,'config','loja'),function(s){cfg=s.data()||{};window.__cfg=cfg;pill.hidden=false;pintar()},function(){});
    });
  });
})();

/* Selos nos produtos: Novo, Mais pedido, Promoção (o dono escolhe no painel) */
(function(){
  var grid=document.getElementById('grid');if(!grid)return;
  var byName={},selos={},un=[];
  var R=function(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
  var COR={novo:['#1b7a4a','Novo'],mais:['#d8232a','Mais pedido'],promo:['#ff7a00','Promoção']};
  function marcar(){
    grid.querySelectorAll('.tile').forEach(function(t){
      t.querySelectorAll('.selo,.oldp').forEach(function(x){x.remove()});
      var nm=t.querySelector('.nm');if(!nm)return;
      var id=byName[nm.textContent.trim()],s=id&&selos[id];
      if(!s||!COR[s.t])return;
      t.style.position='relative';
      var b=document.createElement('span');b.className='selo';b.textContent=COR[s.t][1];
      b.style.cssText='position:absolute;top:8px;left:8px;z-index:2;background:'+COR[s.t][0]+';color:#fff;font-size:11px;font-weight:800;padding:3px 9px;border-radius:99px;box-shadow:0 2px 6px rgba(0,0,0,.25);animation:logoIn .5s ease both';
      t.appendChild(b);
      if(s.t==='promo'&&s.old>0){var pr=t.querySelector('.price');if(pr){var o=document.createElement('div');o.className='oldp';o.style.cssText='font-size:11px;font-weight:700;color:var(--mut);text-decoration:line-through';o.textContent='de '+R(s.old);pr.before(o)}}
    });
  }
  new MutationObserver(marcar).observe(grid,{childList:true});
  window.__fb.then(function(x){
    if(!x)return;
    x.Au.onAuthStateChanged(x.auth,function(u){
      un.forEach(function(f){f()});un=[];
      if(!u)return;
      un.push(x.F.onSnapshot(x.F.collection(x.db,'products'),function(s){byName={};s.forEach(function(d){byName[String(d.data().name||'').trim()]=d.id});marcar()},function(){}));
      un.push(x.F.onSnapshot(x.F.doc(x.db,'config','selos'),function(s){selos=s.data()||{};marcar()},function(){}));
    });
  });
})();

/* Festa quando o pedido fica pronto: confete, som e vibração */
(function(){
  var prev=null,un=null;
  var st=document.createElement('style');st.textContent='@keyframes confete{to{transform:translateY(110vh) rotate(720deg)}}';document.head.appendChild(st);
  function som(){
    try{
      var C=window.AudioContext||window.webkitAudioContext,a=new C(),t=a.currentTime;
      [523,659,784,1047].forEach(function(f,i){var o=a.createOscillator(),g=a.createGain(),s=t+i*.14;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.25,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.2);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+.22)});
    }catch(e){}
  }
  function festa(){
    var c=document.createElement('div'),cores=['#ffd21f','#d8232a','#10295a','#1b7a4a','#9b4dc4','#ff7a00'];
    c.style.cssText='position:fixed;inset:0;z-index:300;pointer-events:none;overflow:hidden';
    for(var i=0;i<90;i++){var p=document.createElement('span'),w=6+Math.random()*7;p.style.cssText='position:absolute;top:-20px;left:'+(Math.random()*100)+'%;width:'+w+'px;height:'+(w*1.6)+'px;background:'+cores[i%cores.length]+';border-radius:2px;opacity:.95;animation:confete '+(2+Math.random()*2)+'s ease-in '+(Math.random()*.8)+'s forwards';c.appendChild(p)}
    document.body.appendChild(c);setTimeout(function(){c.remove()},4800);
    som();if(navigator.vibrate)navigator.vibrate([200,100,200]);
  }
  window.__festa=festa;
  window.__fb.then(function(x){
    if(!x)return;
    x.Au.onAuthStateChanged(x.auth,function(u){
      if(un){un();un=null}prev=null;
      if(!u)return;
      un=x.F.onSnapshot(x.F.query(x.F.collection(x.db,'orders'),x.F.where('uid','==',u.uid)),function(s){
        var cur={};s.forEach(function(d){cur[d.id]=d.data().st});
        if(prev)Object.keys(cur).forEach(function(id){if(prev[id]&&prev[id]!=='pronto'&&cur[id]==='pronto')festa()});
        prev=cur;
      },function(){});
    });
  });
})();


/* Aba Açaí ocupa a tela toda, com as abas sempre à vista */
(function(){
  var sec=document.getElementById('sec-acai'),tabs=document.getElementById('tabs');
  if(!sec||!tabs)return;
  var st=document.createElement('style');
  st.textContent='#tabs{position:sticky;top:env(safe-area-inset-top,0px);z-index:10;box-shadow:0 6px 14px rgba(16,41,90,.2)}';
  document.head.appendChild(st);
  function ajustar(){
    var f=sec.querySelector('iframe');if(!f||sec.hidden)return;
    f.style.minHeight='0';f.style.height=Math.max(360,window.innerHeight-tabs.offsetHeight-16)+'px';
  }
  new MutationObserver(function(){
    if(sec.hidden)return;
    ajustar();
    setTimeout(function(){var y=tabs.getBoundingClientRect().top+window.pageYOffset;window.scrollTo({top:Math.max(0,y-6),behavior:'smooth'})},90);
  }).observe(sec,{attributes:true,attributeFilter:['hidden']});
  addEventListener('resize',ajustar);
})();


/* Modo lotado: pausa dos pedidos definida pelo dono */
(function(){
  var un=null;
  function atualizar(){
    var p=document.getElementById('pay');if(p)p.dispatchEvent(new Event('change',{bubbles:true}));
    if(window.__pintarAberta)window.__pintarAberta();
  }
  window.__fb.then(function(x){
    if(!x)return;
    x.Au.onAuthStateChanged(x.auth,function(u){
      if(un){un();un=null}window.__lotado=0;
      if(!u)return;
      un=x.F.onSnapshot(x.F.doc(x.db,'config','lotado'),function(s){window.__lotado=+((s.data()||{}).ate)||0;atualizar()},function(){});
    });
  });
  setInterval(function(){if(window.__lotado&&window.__lotado<=Date.now()){window.__lotado=0;atualizar()}},15000);
})();


/* Botão × para tirar um produto inteiro do carrinho, e Esvaziar carrinho */
(function(){
  var ci=document.getElementById('citems');if(!ci)return;
  var st=document.createElement('style');
  st.textContent='.ci{grid-template-columns:auto 1fr auto auto!important}.rmx{width:30px;height:30px;border-radius:50%;border:2px solid var(--wn);background:transparent;color:var(--wn);font-size:18px;font-weight:800;line-height:1;padding:0;display:flex;align-items:center;justify-content:center;transition:transform .12s,background .15s}.rmx:active{transform:scale(.9);background:var(--wn);color:#fff}#limpar{background:none;border:0;color:var(--wn);font-weight:800;text-decoration:underline;padding:6px 0;align-self:flex-start}';
  document.head.appendChild(st);
  function press(id,n){var b=document.createElement('button');b.dataset.a='cm';b.dataset.id=id;b.hidden=true;document.body.appendChild(b);for(var k=0;k<n;k++)b.click();b.remove()}
  function linha(r){var m=r.querySelector('button[data-id]'),q=+((r.querySelector('.step b')||{}).textContent)||0;return m&&q>0?{id:m.dataset.id,q:q}:null}
  function marcar(){
    ci.querySelectorAll('.ci').forEach(function(r){
      if(r.querySelector('.rmx'))return;
      var m=r.querySelector('button[data-id]');if(!m)return;
      var x=document.createElement('button');x.type='button';x.className='rmx';x.dataset.rmx=m.dataset.id;x.setAttribute('aria-label','Tirar do pedido');x.textContent='\u00d7';
      r.insertBefore(x,r.firstChild);
    });
  }
  new MutationObserver(marcar).observe(ci,{childList:true});marcar();
  var lim=document.createElement('button');lim.type='button';lim.id='limpar';lim.textContent='Esvaziar carrinho';ci.after(lim);
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-rmx],#limpar');if(!b)return;
    if(b.id==='limpar'){
      if(!confirm('Esvaziar o carrinho e cancelar esta compra?'))return;
      var todos=[].slice.call(ci.querySelectorAll('.ci')).map(linha).filter(Boolean);
      todos.forEach(function(l){press(l.id,l.q)});
      try{var w=document.querySelector('#sec-acai iframe').contentWindow;if(w&&w.acaiClear)w.acaiClear()}catch(x){}
      return;
    }
    var l=linha(b.closest('.ci'));if(l)press(l.id,l.q);
  });
})();


/* Avise-me quando chegar: o cliente pede aviso de produto esgotado */
(function(){
  var grid=document.getElementById('grid'),sec=document.getElementById('sec-loja');if(!grid||!sec)return;
  var st=document.createElement('style');
  st.textContent='.avisar{width:100%;margin-top:6px;background:transparent!important;color:var(--ink)!important;border:2px solid var(--line)!important;font-size:12px!important;padding:7px 4px!important;cursor:pointer;opacity:1!important}.avisar.on{background:var(--ok)!important;color:#fff!important;border-color:var(--ok)!important}#chegou{display:flex;justify-content:space-between;align-items:center;gap:10px;background:var(--ok);color:#fff;border-radius:14px;padding:11px 14px;margin:0 0 10px;font-weight:800}#chegou button{background:rgba(255,255,255,.25);border:0;border-radius:50%;width:28px;height:28px;color:#fff;font-size:18px;line-height:1;flex:none}';
  document.head.appendChild(st);
  var byName={},byId={},subs={},ctx=null,me=null,un=[],avisados={},chegaram=[],banner=null;
  function say(t){var m=document.getElementById('msg');if(!m)return;m.textContent=t;clearTimeout(say.t);say.t=setTimeout(function(){m.textContent=''},5000)}
  function marcar(){
    grid.querySelectorAll('.tile.out').forEach(function(t){
      var act=t.querySelector('.act'),nm=t.querySelector('.nm');if(!act||!nm)return;
      var id=byName[nm.textContent.trim()];if(!id)return;
      var b=act.querySelector('.avisar');
      if(!b){b=document.createElement('button');b.type='button';b.className='addb avisar';b.dataset.aviso=id;act.appendChild(b)}
      var on=!!subs[id];b.classList.toggle('on',on);b.textContent=on?'Vamos avisar você':'Avisar quando chegar';
    });
  }
  function faixa(){
    if(!banner){banner=document.createElement('div');banner.id='chegou';sec.insertBefore(banner,sec.firstChild)}
    banner.hidden=!chegaram.length;
    banner.innerHTML='<span>Chegou o que você esperava: '+chegaram.map(function(n){return n.replace(/[&<>"]/g,'')}).join(', ')+'</span><button type="button" aria-label="Fechar">\u00d7</button>';
    banner.querySelector('button').onclick=function(){chegaram=[];faixa()};
  }
  function chegou(p){
    chegaram.push(p.name);faixa();say('Chegou: '+p.name+'! Já pode pedir.');
    if(navigator.vibrate)navigator.vibrate([200,100,200]);
    if(window.Notification&&Notification.permission==='granted'){
      var t='Chegou: '+p.name,o={body:'Já está disponível na loja.',icon:'loja-192.png'};
      (navigator.serviceWorker?navigator.serviceWorker.ready.then(function(r){return r.showNotification(t,o)}):Promise.reject()).catch(function(){try{new Notification(t,o)}catch(e){}});
    }
  }
  function conferir(){
    if(!ctx||!me)return;
    Object.keys(subs).forEach(function(id){
      var p=byId[id];
      if(p&&p.qty>0&&!avisados[id]){
        avisados[id]=true;chegou(p);
        ctx.F.deleteDoc(ctx.F.doc(ctx.db,'avisos',id+'_'+me.uid)).catch(function(){});
      }
    });
  }
  new MutationObserver(marcar).observe(grid,{childList:true});
  grid.addEventListener('click',async function(e){
    var b=e.target.closest('[data-aviso]');if(!b)return;
    if(!ctx||!me){say('Entre na sua conta para pedir o aviso.');return}
    var id=b.dataset.aviso,ref=ctx.F.doc(ctx.db,'avisos',id+'_'+me.uid);
    try{
      if(subs[id]){await ctx.F.deleteDoc(ref);say('Aviso cancelado.')}
      else{await ctx.F.setDoc(ref,{pid:id,uid:me.uid,name:(byId[id]&&byId[id].name)||'',t:Date.now()});delete avisados[id];say('Combinado! Você será avisado quando chegar.')}
    }catch(er){say('Não consegui salvar o aviso. Tente de novo.')}
  });
  window.__fb.then(function(x){
    if(!x)return;ctx=x;
    x.Au.onAuthStateChanged(x.auth,function(u){
      un.forEach(function(f){f()});un=[];subs={};me=u;
      if(!u)return;
      un.push(x.F.onSnapshot(x.F.collection(x.db,'products'),function(s){
        byName={};byId={};s.forEach(function(d){var v=d.data(),n=String(v.name||'').trim();byName[n]=d.id;byId[d.id]={name:n,qty:+v.qty||0}});
        marcar();conferir();
      },function(){}));
      un.push(x.F.onSnapshot(x.F.query(x.F.collection(x.db,'avisos'),x.F.where('uid','==',u.uid)),function(s){
        subs={};s.forEach(function(d){subs[d.data().pid]=true});
        marcar();conferir();
      },function(){}));
    });
  });
})();


/* Guarda o pedido em andamento: sobrevive a atualizar a página */
(function(){
  var ci=document.getElementById('citems'),cart=document.getElementById('cart'),tabs=document.getElementById('tabs');
  if(!ci||!cart)return;
  var me=null,pronto=false,TTL=12*3600*1000,tm=null;
  var K=function(){return 'cart_'+(me?me.uid:'x')};
  var val=function(id){var e=document.getElementById(id);return e?e.value:''};
  function ler(){var l=[];ci.querySelectorAll('.ci').forEach(function(r){var m=r.querySelector('button[data-id]'),q=+((r.querySelector('.step b')||{}).textContent)||0;if(m&&q>0)l.push({id:m.dataset.id,q:q})});return l}
  function salvar(){
    if(!pronto||!me)return;
    try{
      var it=ler();
      if(!it.length){localStorage.removeItem(K());return}
      localStorage.setItem(K(),JSON.stringify({t:Date.now(),it:it,open:cart.classList.contains('open'),obs:val('obs'),ret:val('ret'),rdt:val('retdt'),pay:val('pay'),tr:val('trocopara'),pg:[val('pg-din'),val('pg-pix'),val('pg-car')],cup:(window.__cupom||{}).code||''}));
    }catch(e){}
  }
  function press(a,id,n){var b=document.createElement('button');b.dataset.a=a;b.dataset.id=id;b.hidden=true;document.body.appendChild(b);for(var k=0;k<n;k++)b.click();b.remove()}
  function poe(id,v){var e=document.getElementById(id);if(e&&v){e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}}
  function restaurar(){
    try{
      var d=JSON.parse(localStorage.getItem(K())||'null');
      if(d&&Date.now()-d.t<TTL&&d.it&&d.it.length){
        d.it.forEach(function(l){press('add',l.id,l.q)});
        var o=document.getElementById('obs');if(o)o.value=d.obs||'';
        poe('ret',d.ret);var r=document.getElementById('retdt');if(r)r.value=d.rdt||'';
        poe('pay',d.pay==='fia'?'':d.pay);var tr=document.getElementById('trocopara');if(tr)tr.value=d.tr||'';['din','pix','car'].forEach(function(k,j){var q=document.getElementById('pg-'+k);if(q)q.value=(d.pg&&d.pg[j])||''});
        if(d.cup&&window.__aplicarCupom)window.__aplicarCupom(d.cup).then(function(){var p=document.getElementById('pay');if(p)p.dispatchEvent(new Event('change',{bubbles:true}))});
        if(d.open){var bar=document.getElementById('bar');if(bar&&!bar.hidden)bar.click()}
      }
      var v=sessionStorage.getItem('tabv');
      if(v&&v!=='loja'){var b=tabs&&tabs.querySelector('button[data-v="'+v+'"]');if(b)b.click()}
    }catch(e){}
  }
  new MutationObserver(salvar).observe(ci,{childList:true});
  new MutationObserver(salvar).observe(cart,{attributes:true,attributeFilter:['class']});
  document.addEventListener('input',function(e){if(['obs','retdt','trocopara'].indexOf(e.target.id)>=0||/^pg-/.test(e.target.id))salvar()});
  document.addEventListener('change',function(e){if(['ret','pay'].indexOf(e.target.id)>=0)salvar()});
  if(tabs)new MutationObserver(function(){var b=tabs.querySelector('button[aria-pressed="true"]');if(b&&pronto)try{sessionStorage.setItem('tabv',b.dataset.v)}catch(e){}}).observe(tabs,{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
  window.__fb.then(function(x){
    if(!x)return;
    x.Au.onAuthStateChanged(x.auth,function(u){
      me=u;pronto=false;clearInterval(tm);
      if(!u)return;
      var n=0;
      tm=setInterval(function(){n++;if(document.querySelector('#grid .tile')||n>40){clearInterval(tm);restaurar();setTimeout(function(){pronto=true;salvar()},400)}},250);
    });
  });
})();


/* Evita atualizar a página sem querer ao puxar a tela para baixo */
(function(){var st=document.createElement('style');st.textContent='html,body{overscroll-behavior-y:contain}';document.head.appendChild(st)})();


/* Fiado: some para os clientes (só o dono usa, pelo painel) */
(function(){
  var st=document.createElement('style');
  st.textContent='#tabs{grid-template-columns:repeat(3,1fr)!important}#tabs button[data-v="fia"],#sec-fia{display:none!important}';
  document.head.appendChild(st);
  var o=document.getElementById('ofia'),p=document.getElementById('pay');
  function trava(){
    if(o&&(!o.hidden||!o.disabled)){o.hidden=true;o.disabled=true}
    if(p&&p.value==='fia'){p.value='pix';p.dispatchEvent(new Event('change',{bubbles:true}))}
  }
  trava();
  if(o)new MutationObserver(trava).observe(o,{attributes:true,attributeFilter:['hidden','disabled']});
  if(p)p.addEventListener('change',trava);
})();


/* Mantém o app atualizado: reconecta ao voltar do segundo plano */
(function(){
  var oculto=0;
  function religar(){window.__fb.then(function(x){if(x)x.F.disableNetwork(x.db).then(function(){return x.F.enableNetwork(x.db)}).catch(function(){})})}
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){oculto=Date.now();return}
    var fora=oculto?Date.now()-oculto:0;oculto=0;
    if(fora>15*60*1000){location.reload();return}
    if(fora>20000)religar();
  });
  addEventListener('online',religar);
  addEventListener('pageshow',function(e){if(e.persisted)location.reload()});
})();


/* Toque no logo: a moeda gira em 3D */
(function(){
  var lg=document.getElementById('logo');if(!lg)return;
  lg.style.perspective='500px';lg.style.cursor='pointer';
  var n=0;
  lg.addEventListener('click',function(){
    var s=lg.querySelector('svg');if(!s)return;
    n++;s.style.transition='transform 1s cubic-bezier(.25,.9,.3,1)';s.style.transform='rotateY('+(n*360)+'deg)';
  });
})();


/* Cartões de produto com efeito 3D ao tocar */
(function(){
  var grid=document.getElementById('grid');if(!grid)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var st=document.createElement('style');
  st.textContent='#grid .tile{transition:transform .25s ease,box-shadow .25s ease;will-change:transform}#grid .tile.tilt{box-shadow:0 14px 22px rgba(154,52,18,.28);transition:transform .08s ease-out,box-shadow .2s}';
  document.head.appendChild(st);
  var cur=null;
  function inclinar(t,e){
    var r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    t.style.transform='perspective(520px) rotateX('+(-y*16)+'deg) rotateY('+(x*16)+'deg) scale(.97)';
  }
  function soltar(){if(cur){cur.classList.remove('tilt');cur.style.transform='';cur=null}}
  grid.addEventListener('pointerdown',function(e){var t=e.target.closest('.tile');if(!t)return;cur=t;t.classList.add('tilt');inclinar(t,e)});
  grid.addEventListener('pointermove',function(e){if(cur)inclinar(cur,e)});
  ['pointerup','pointercancel','pointerleave'].forEach(function(ev){grid.addEventListener(ev,soltar)});
})();

/* ===== Visual profissional da loja do cliente ===== */
(function(){
  var css=`
:root{--sh2:0 2px 4px rgba(120,53,15,.06),0 10px 26px rgba(120,53,15,.12)}
body{background:var(--bg)}
header{position:relative;overflow:hidden}
header::before{content:"";position:absolute;right:-46px;top:-56px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.12)}
header::after{content:"";position:absolute;left:-34px;bottom:-64px;width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.08)}
header>*{position:relative;z-index:1}
.card,.row{border:1.5px solid rgba(154,52,18,.16);border-radius:20px;box-shadow:var(--sh2)}
input,select{border:1.5px solid rgba(154,52,18,.26);border-radius:14px}
.search input{border-radius:99px;background:var(--card);box-shadow:var(--sh2)}
#tabs{border:0;border-radius:18px;box-shadow:var(--sh2);padding:4px;gap:4px;background:var(--card)}
#tabs button{border:0!important;border-radius:14px;transition:background .25s,color .25s,box-shadow .25s}
#tabs button[aria-pressed="true"]{box-shadow:0 6px 14px rgba(154,52,18,.32)}
.chips button{border:1.5px solid rgba(154,52,18,.22);box-shadow:0 1px 3px rgba(0,0,0,.06)}
.chips button[aria-pressed="true"]{background:linear-gradient(135deg,#e8590c,#f76707);border-color:transparent;color:#fff}
.grid{gap:12px}
#grid:not(.list) .tile{border:0;border-radius:20px;box-shadow:var(--sh2);background:var(--card);position:relative}
#grid:not(.list) .timg{border-bottom:0;border-radius:20px 20px 0 0}
#grid:not(.list) .tile .act{order:2;display:flex;flex-direction:column;align-items:flex-end;gap:4px;width:auto;margin-top:-22px;padding:0 10px 0 0;position:relative;z-index:2}
#grid:not(.list) .tile .info{order:3;padding:6px 12px 12px;gap:3px}
#grid:not(.list) .addb{width:44px;height:44px;padding:0;border-radius:50%;font-size:0;display:flex;align-items:center;justify-content:center;background:var(--acc);box-shadow:0 6px 14px rgba(154,52,18,.38)}
#grid:not(.list) .addb::after{content:"+";font-size:28px;font-weight:700;line-height:1;color:var(--acci)}
#grid:not(.list) .addb:disabled,#grid:not(.list) .addb.avisar{width:auto;height:auto;margin-top:0;font-size:11px;padding:6px 12px;border-radius:99px;box-shadow:none}
#grid:not(.list) .addb:disabled::after,#grid:not(.list) .addb.avisar::after{content:none}
#grid:not(.list) .stp{background:var(--card);border:0;border-radius:99px;padding:3px;box-shadow:0 6px 14px rgba(154,52,18,.28)}
#grid:not(.list) .stp button{width:32px;height:32px;border-radius:50%}
.pi{font-size:26px}
.st{background:rgba(217,72,15,.1);padding:2px 8px;border-radius:99px;width:fit-content}
#cart{border:0;border-radius:26px 26px 0 0;box-shadow:0 -14px 44px rgba(0,0,0,.28)}
#cart::before{content:"";display:block;width:44px;height:5px;border-radius:99px;background:rgba(0,0,0,.16);margin:-4px auto 2px;flex:none}
#bar{border-radius:20px;box-shadow:0 12px 28px rgba(154,52,18,.4)}
.ci>span:not(.step){display:flex;align-items:center;gap:10px;min-width:0}
.cth{width:42px;height:42px;border-radius:12px;object-fit:cover;flex:none;background:var(--soft);display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--mut)}
footer.mut{opacity:.55;font-size:11px}
#destaques{margin:0 0 12px}
#destaques .dh{font:400 20px "Alfa Slab One",Georgia,serif;margin:2px 2px 8px}
#destaques .dscroll{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 12px;scrollbar-width:none}
#destaques .dscroll::-webkit-scrollbar{display:none}
.dcard{flex:none;width:138px;scroll-snap-align:start;border:0;border-radius:18px;background:var(--card);box-shadow:var(--sh2);padding:0 0 10px;text-align:left;overflow:hidden;position:relative;display:flex;flex-direction:column;gap:2px}
.dcard .di{width:100%;aspect-ratio:1/1;object-fit:cover;display:flex;align-items:center;justify-content:center;background:var(--soft);font:400 38px "Alfa Slab One",serif;color:var(--mut)}
.dcard .dn{font-weight:800;font-size:13px;line-height:1.2;padding:8px 10px 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.6em}
.dcard .dp{font:400 20px "Alfa Slab One",serif;color:var(--acc);padding:0 10px}
.dcard .dt{position:absolute;top:8px;left:8px;color:#fff;font-size:11px;font-weight:800;padding:3px 9px;border-radius:99px;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.dcard:active{transform:scale(.97)}
@media (prefers-color-scheme:dark){
  :root{--sh2:0 2px 4px rgba(0,0,0,.35),0 10px 26px rgba(0,0,0,.35)}
  .card,.row{border-color:rgba(255,138,61,.28)}
  input,select{border-color:rgba(255,138,61,.35)}
  .chips button{border-color:rgba(255,138,61,.3)}
}
@media (prefers-reduced-motion:reduce){.dcard:active{transform:none}}
`;
  var st=document.createElement('style');st.id='tema-pro';st.textContent=css;document.head.appendChild(st);
})();

/* Destaques: carrossel com os produtos que têm selo (Novo, Mais pedido, Promoção) */
(function(){
  var sec=document.getElementById('sec-loja'),srow=sec&&sec.querySelector('.srow');if(!sec||!srow)return;
  var box=document.createElement('div');box.id='destaques';box.hidden=true;sec.insertBefore(box,srow);
  var byId={},selos={},un=[];window.__imgs=window.__imgs||{};
  var nz=function(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,'').trim()};
  var fora=function(c){c=nz(c);return c==='acai'||c.indexOf('ingrediente')===0||c.indexOf('cobertura')===0};
  var R=function(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var COR={promo:['#ff7a00','Promoção',0],novo:['#1b7a4a','Novo',1],mais:['#d8232a','Mais pedido',2]};
  function press(id){var b=document.createElement('button');b.dataset.a='add';b.dataset.id=id;b.hidden=true;document.body.appendChild(b);b.click();b.remove()}
  function pintar(){
    var l=Object.keys(selos).map(function(id){var p=byId[id],s=selos[id];return p&&s&&COR[s.t]&&p.qty>0&&!fora(p.cat)?{id:id,p:p,s:s}:null}).filter(Boolean).sort(function(a,b){return COR[a.s.t][2]-COR[b.s.t][2]}).slice(0,10);
    box.hidden=!l.length;if(!l.length){box.innerHTML='';return}
    box.innerHTML='<div class="dh">Destaques</div><div class="dscroll">'+l.map(function(x){var p=x.p;return '<button type="button" class="dcard" data-dest="'+x.id+'">'+(p.img?'<img class="di" src="'+p.img+'" alt="">':'<span class="di">'+esc(p.name.slice(0,1).toUpperCase())+'</span>')+'<span class="dt" style="background:'+COR[x.s.t][0]+'">'+COR[x.s.t][1]+'</span><span class="dn">'+esc(p.name)+'</span><span class="dp">'+R(p.price)+'</span></button>'}).join('')+'</div>';
  }
  box.addEventListener('click',function(e){var b=e.target.closest('[data-dest]');if(!b)return;press(b.dataset.dest);if(navigator.vibrate)navigator.vibrate(10)});
  window.__fb.then(function(x){
    if(!x)return;
    x.Au.onAuthStateChanged(x.auth,function(u){
      un.forEach(function(f){f()});un=[];
      if(!u)return;
      un.push(x.F.onSnapshot(x.F.collection(x.db,'products'),function(s){
        byId={};s.forEach(function(d){var v=d.data();byId[d.id]={name:String(v.name||'').trim(),price:+v.price||0,qty:+v.qty||0,cat:v.cat||'',img:v.img||''};if(v.img)window.__imgs[byId[d.id].name]=v.img});
        window.__prodById=byId;pintar();if(window.__onImgs)window.__onImgs();
      },function(){}));
      un.push(x.F.onSnapshot(x.F.doc(x.db,'config','selos'),function(s){selos=s.data()||{};pintar()},function(){}));
    });
  });
})();

/* Animação: o produto voa até o carrinho */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.addb[data-a="add"],.dcard[data-dest]');
    if(!b||b.disabled||!b.animate)return;
    var r=b.getBoundingClientRect(),x0=r.left+r.width/2,y0=r.top+r.height/2;
    setTimeout(function(){
      var bar=document.getElementById('bar'),x1=innerWidth/2,y1=innerHeight-40;
      if(bar&&!bar.hidden){var q=bar.getBoundingClientRect();x1=q.left+q.width/2;y1=q.top+q.height/2}
      var d=document.createElement('div');
      d.style.cssText='position:fixed;left:'+(x0-9)+'px;top:'+(y0-9)+'px;width:18px;height:18px;border-radius:50%;background:var(--acc);box-shadow:0 4px 10px rgba(0,0,0,.35);z-index:400;pointer-events:none';
      document.body.appendChild(d);
      var a=d.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+((x1-x0)*.5)+'px,'+((y1-y0)*.5-60)+'px) scale(1.2)',opacity:1,offset:.45},{transform:'translate('+(x1-x0)+'px,'+(y1-y0)+'px) scale(.3)',opacity:.4}],{duration:560,easing:'cubic-bezier(.4,0,.6,1)'});
      a.onfinish=function(){d.remove();var bb=document.getElementById('bar');if(bb&&bb.animate)bb.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:260})};
    },30);
    if(navigator.vibrate)navigator.vibrate(8);
  },true);
})();

/* Foto do produto na lista do carrinho */
(function(){
  var ci=document.getElementById('citems');if(!ci)return;
  function fotos(){
    var img=window.__imgs||{};
    ci.querySelectorAll('.ci').forEach(function(r){
      var n=r.querySelector('span:not(.step)');if(!n)return;
      var texto='';n.childNodes.forEach(function(c){if(c.nodeType===3)texto+=c.nodeValue});texto=texto.trim();
      var src=img[texto]||'',old=n.querySelector('.cth');
      if(old&&((old.tagName==='IMG'&&old.getAttribute('src')===src)||(old.tagName==='SPAN'&&!src)))return;
      if(old)old.remove();
      var t=document.createElement(src?'img':'span');t.className='cth';
      if(src){t.src=src;t.alt=''}else{t.textContent=texto.slice(0,1).toUpperCase()}
      n.insertBefore(t,n.firstChild);
    });
  }
  window.__onImgs=fotos;
  new MutationObserver(fotos).observe(ci,{childList:true});fotos();
})();

/* Retirada: contagem dos minutos e aviso "quero retirar antes" */
(function(){
  var list=document.getElementById('olist');if(!list)return;
  var ords={},ctx=null,un=null,K='adiou',adiou={};
  try{adiou=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
  var R=function(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
  var hhmm=function(t){return new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})};
  function say(t){var m=document.getElementById('msg');if(!m)return;m.textContent=t;clearTimeout(say.t);say.t=setTimeout(function(){m.textContent=''},5000)}
  function minutos(ret){var m=/em\s+(\d+)\s*min/i.exec(ret||'');if(m)return +m[1];if(/em\s+1\s*hora/i.test(ret||''))return 60;return 0}
  function texto(dl){var ms=dl-Date.now(),min=Math.ceil(ms/60000);return ms>60000?'Retirada em '+min+' min (às '+hhmm(dl)+')':ms>0?'Retirada em instantes (às '+hhmm(dl)+')':'Já pode retirar (marcado para '+hhmm(dl)+')'}
  function tick(){
    list.querySelectorAll('.rcd').forEach(function(d){
      var dl=+d.dataset.dl,t=d.querySelector('.rt'),b=d.querySelector('button'),o=ords[d.dataset.oid],ja=adiou[d.dataset.oid]||(o&&o.adiantar);
      if(t)t.textContent=texto(dl);
      if(b){b.disabled=!!ja;b.textContent=ja?'Aviso enviado':'Quero retirar antes';b.hidden=(dl-Date.now()<60000)&&!ja}
    });
  }
  function pintar(){
    var arr=Object.keys(ords).map(function(k){var o=ords[k];o.id=k;return o}).sort(function(a,b){return b.t-a.t});
    var rows=list.querySelectorAll(':scope>.row');
    if(!rows.length||rows.length!==arr.length)return;
    rows.forEach(function(r,i){
      var o=arr[i];if(['novo','sep'].indexOf(o.st)<0||r.querySelector('.rcd'))return;
      var m=minutos(o.ret);if(!m)return;
      var t=r.querySelector('.rh b');if(!t||t.textContent!==R(o.total))return;
      var d=document.createElement('div');d.className='rcd';d.dataset.dl=o.t+m*60000;d.dataset.oid=o.id;
      d.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:var(--soft);border-radius:12px;padding:10px 12px;margin:8px 0';
      d.innerHTML='<b class="rt" style="font-size:14px"></b><button type="button" class="sec" style="padding:7px 12px;font-size:13px"></button>';
      var rh=r.querySelector('.rh');if(rh)rh.after(d);
    });
    tick();
  }
  list.addEventListener('click',function(e){
    var b=e.target.closest('.rcd button');if(!b)return;
    var d=b.closest('.rcd'),id=d.dataset.oid,o=ords[id];if(!o||adiou[id])return;
    adiou[id]=1;try{localStorage.setItem(K,JSON.stringify(adiou))}catch(x){}
    tick();
    var cfg=window.__cfg||{};
    if(cfg.ntfy)fetch('https://ntfy.sh/'+encodeURIComponent(cfg.ntfy)+'/publish?title='+encodeURIComponent('Cliente quer retirar antes')+'&priority=high&tags=bell&message='+encodeURIComponent('O cliente '+(o.name||'')+' quer retirar o pedido de '+R(o.total)+' antes do horário marcado (às '+hhmm(+d.dataset.dl)+').'),{mode:'no-cors'}).catch(function(){});
    if(ctx)ctx.F.updateDoc(ctx.F.doc(ctx.db,'orders',id),{adiantar:Date.now()}).catch(function(){});
    say('Aviso enviado à loja!');
  });
  new MutationObserver(pintar).observe(list,{childList:true});
  setInterval(tick,15000);
  window.__fb.then(function(x){
    if(!x)return;ctx=x;
    x.Au.onAuthStateChanged(x.auth,function(u){
      if(un){un();un=null}ords={};
      if(!u)return;
      un=x.F.onSnapshot(x.F.query(x.F.collection(x.db,'orders'),x.F.where('uid','==',u.uid)),function(s){ords={};s.forEach(function(d){ords[d.id]=d.data()});pintar()},function(){});
    });
  });
})();

/* Senha do pedido: número da fila, que o atendente chama */
(function(){
  var list=document.getElementById('olist');if(!list)return;
  var ords={},un=null;
  var R=function(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
  function pintar(){
    var arr=Object.keys(ords).map(function(k){var o=ords[k];o.id=k;return o}).sort(function(a,b){return b.t-a.t});
    var rows=list.querySelectorAll(':scope>.row');
    if(!rows.length||rows.length!==arr.length)return;
    rows.forEach(function(r,i){
      var o=arr[i];if(['novo','sep','pronto'].indexOf(o.st)<0||!o.num)return;
      var t=r.querySelector('.rh b'),rh=r.querySelector('.rh');if(!t||!rh||t.textContent!==R(o.total))return;
      var d=r.querySelector('.senha'),txt=o.st==='pronto'?'Senha '+o.num+' pronta! Pode retirar.':'Sua senha: '+o.num;
      if(!d){d=document.createElement('div');d.className='senha';d.style.cssText='background:var(--btn);color:var(--btni);border-radius:14px;padding:10px 12px;margin:8px 0;text-align:center;font:400 22px "Alfa Slab One",Georgia,serif';rh.after(d)}
      if(d.textContent!==txt)d.textContent=txt;
    });
  }
  new MutationObserver(pintar).observe(list,{childList:true});
  window.__fb.then(function(x){
    if(!x)return;
    x.Au.onAuthStateChanged(x.auth,function(u){
      if(un){un();un=null}ords={};
      if(!u)return;
      un=x.F.onSnapshot(x.F.query(x.F.collection(x.db,'orders'),x.F.where('uid','==',u.uid)),function(s){ords={};s.forEach(function(d){ords[d.id]=d.data()});pintar()},function(){});
    });
  });
})();


/* Pedidos organizados (cliente): açaís por copo e compras da loja em lista */
(function(){
  var list=document.getElementById('olist');if(!list)return;
  var st=document.createElement('style');st.textContent=`.ped{margin:8px 0}.ped-meta{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.ped-meta span{border-radius:99px;padding:3px 10px;font-size:12px;font-weight:800;background:var(--bg);color:var(--ink)}.ped-t{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);margin:10px 0 4px}.ped-cup{background:var(--bg);border-radius:12px;padding:10px 12px;margin:6px 0;font-size:14px;line-height:1.5}.ped-cup b{display:block;margin-bottom:2px}.ped-cup span{font-weight:800;color:var(--mut);font-size:12px}.ped-li{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px dashed var(--line);font-size:14px}`;document.head.appendChild(st);
  var ords={},un=null;
  var R=function(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var nz0=function(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()};
  function agrupar(items,catOf){
    var cups=[],loja=[],cur=null;
    var limpa=function(n){return String(n||'').replace(/^\+\s*/,'').replace(/\s*\(copo\s*\d+\)\s*$/i,'')};
    (items||[]).forEach(function(i){
      var n=String(i.n||''),c=nz0(catOf(i));
      if(/^\+\s/.test(n)){
        if(cur)(c.indexOf('cobertura')===0?cur.cob:cur.ing).push(limpa(n));
        else loja.push({q:i.q,n:limpa(n),pr:i.pr});
      }else if(c==='acai'||/^acai\b/.test(nz0(n))){
        cur={n:limpa(n),ing:[],cob:[]};cups.push(cur);
      }else{cur=null;loja.push({q:i.q,n:limpa(n),pr:i.pr})}
    });
    return {cups:cups,loja:loja};
  }
  function htmlItens(g,esc,R){
    var h='';
    if(g.cups.length)h+='<div class="ped-t">Açaís ('+g.cups.length+')</div>'+g.cups.map(function(c,k){
      return '<div class="ped-cup"><b>'+(g.cups.length>1?'Copo '+(k+1)+': ':'')+esc(c.n)+'</b>'
        +(c.ing.length?'<div><span>Ingredientes:</span> '+c.ing.map(esc).join(', ')+'</div>':'')
        +(c.cob.length?'<div><span>Cobertura:</span> '+c.cob.map(esc).join(', ')+'</div>':'')
        +(!c.ing.length&&!c.cob.length?'<div><span>Sem ingredientes</span></div>':'')+'</div>';
    }).join('');
    if(g.loja.length)h+='<div class="ped-t">Compras da loja ('+g.loja.reduce(function(s,x){return s+(+x.q||0)},0)+' '+(g.loja.reduce(function(s,x){return s+(+x.q||0)},0)==1?'item':'itens')+')</div>'+g.loja.map(function(x){return '<div class="ped-li"><span>'+x.q+'x '+esc(x.n)+'</span><b>'+R((+x.pr||0)*(+x.q||0))+'</b></div>'}).join('');
    return h;
  }

  function catOf(i){var p=window.__prodById&&window.__prodById[i.p];return p?p.cat:''}
  function organizar(){
    var arr=Object.keys(ords).map(function(k){var o=ords[k];o.id=k;return o}).sort(function(a,b){return b.t-a.t});
    var rows=list.querySelectorAll(':scope>.row');
    if(!rows.length||rows.length!==arr.length)return;
    rows.forEach(function(r,i){
      if(r.querySelector('.ped'))return;
      var o=arr[i],t=r.querySelector('.rh b');if(!t||t.textContent!==R(o.total))return;
      var m=r.querySelector(':scope>.mut');if(!m)return;
      m.hidden=true;
      var d=document.createElement('div');d.className='ped';
      d.innerHTML='<div class="ped-meta"><span>'+new Date(o.t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'</span></div>'+htmlItens(agrupar(o.items,catOf),esc,R);
      m.after(d);
    });
  }
  new MutationObserver(organizar).observe(list,{childList:true});
  setInterval(organizar,3000);
  window.__fb.then(function(x){
    if(!x)return;
    x.Au.onAuthStateChanged(x.auth,function(u){
      if(un){un();un=null}ords={};
      if(!u)return;
      un=x.F.onSnapshot(x.F.query(x.F.collection(x.db,'orders'),x.F.where('uid','==',u.uid)),function(s){ords={};s.forEach(function(d){ords[d.id]=d.data()});organizar()},function(){});
    });
  });
})();

/* Tela de entrada: primeiro só o login; "Criar cadastro" abre a outra tela */
(function(){
  var g=function(id){return document.getElementById(id)};
  var au=g('auth');if(!au)return;
  var h=au.querySelector('h2'),dica=au.querySelector('p.mut'),nm=g('nm'),em=g('em'),pw=g('pw'),dois=au.querySelector('.two');
  if(!h||!nm||!em||!pw||!dois)return;
  var st=document.createElement('style');
  st.textContent='#auth{max-width:420px;margin:18px auto;padding:22px 18px}#auth h2{font-size:26px;margin:0}#auth .sub2{margin:0 0 4px;font-size:14px}#auth input{padding:13px 16px;font-size:16px}#auth .two button{padding:13px}#auth .esq{background:none;border:0;color:var(--ink);font-weight:800;text-decoration:underline;padding:8px 0;align-self:center}';
  document.head.appendChild(st);
  au.insertBefore(em,nm);
  if(dica)dica.hidden=true;dois.hidden=true;
  nm.placeholder='Nome';em.placeholder='E-mail';pw.placeholder='Senha (6 ou mais caracteres)';
  var sub=document.createElement('p');sub.className='mut sub2';h.after(sub);
  var ver=document.createElement('label');ver.style.cssText='flex-direction:row;align-items:center;gap:8px';
  ver.innerHTML='<input type="checkbox" id="cad-ver" style="width:18px;height:18px;padding:0"> Mostrar senha';pw.after(ver);
  var r1=document.createElement('div');r1.className='two';
  r1.innerHTML='<button class="pri" type="button" data-a="login">Entrar</button><button class="sec" type="button" id="cad-abrir">Criar cadastro</button>';
  var r2=document.createElement('div');r2.className='two';
  r2.innerHTML='<button class="pri" type="button" id="cad-ok">Criar</button><button class="sec" type="button" id="cad-x">Cancelar</button>';
  var esq=document.createElement('button');esq.type='button';esq.className='esq';esq.id='cad-esq';esq.textContent='Esqueci minha senha';
  dois.after(r1);r1.after(r2);r2.after(esq);
  var cad=false;
  function say(t){var m=g('msg');if(!m)return;m.textContent=t;clearTimeout(say.t);say.t=setTimeout(function(){m.textContent=''},6000)}
  var ERR={'auth/email-already-in-use':'Esse e-mail já tem cadastro. Toque em Cancelar e depois em Entrar.','auth/weak-password':'A senha precisa ter 6 ou mais caracteres.','auth/invalid-email':'E-mail inválido.','auth/network-request-failed':'Sem conexão com a internet.','auth/too-many-requests':'Muitas tentativas. Espere um pouco e tente de novo.','auth/operation-not-allowed':'O login por e-mail e senha não está ativado no Firebase.'};
  function modo(c){
    cad=c;
    h.textContent=c?'Criar cadastro':'Entrar';
    sub.textContent=c?'Preencha os dados para criar o seu cadastro.':'Entre para fazer o seu pedido.';
    nm.hidden=!c;r1.hidden=c;r2.hidden=!c;esq.hidden=c;
    pw.setAttribute('autocomplete',c?'new-password':'current-password');
  }
  modo(false);
  g('cad-abrir').addEventListener('click',function(){modo(true);em.focus()});
  g('cad-x').addEventListener('click',function(){modo(false)});
  g('cad-ver').addEventListener('change',function(){pw.type=this.checked?'text':'password'});
  async function criar(){
    var e=em.value.trim(),n=nm.value.trim(),p=pw.value;
    if(!e||!n||!p){say('Preencha e-mail, nome e senha.');return}
    var ok=g('cad-ok');ok.disabled=true;
    try{
      var x=await window.__fb;if(!x)throw {code:'auth/network-request-failed'};
      var cr=await x.Au.createUserWithEmailAndPassword(x.auth,e,p);
      await x.Au.updateProfile(cr.user,{displayName:n});
      await x.F.setDoc(x.F.doc(x.db,'customers',cr.user.uid),{name:n,email:e,fiadoOk:false,limit:0,balance:0});
      await x.Au.signOut(x.auth);
      nm.value='';modo(false);
      say('Cadastro criado! Agora toque em Entrar.');
    }catch(er){say(ERR[er&&er.code]||'Não consegui criar o cadastro. Confira os dados e tente de novo.')}
    ok.disabled=false;
  }
  g('cad-ok').addEventListener('click',criar);
  esq.addEventListener('click',async function(){
    var e=em.value.trim();if(!e){say('Digite seu e-mail e toque de novo em Esqueci minha senha.');return}
    try{var x=await window.__fb;await x.Au.sendPasswordResetEmail(x.auth,e);say('Se esse e-mail tiver cadastro, enviamos um LINK para criar a nova senha. Olhe a caixa de entrada, o spam e as promoções. Pode levar alguns minutos.')}
    catch(er){say(ERR[er&&er.code]||'Não consegui enviar o e-mail. Confira o endereço.')}
  });
  au.addEventListener('keydown',function(e){
    if(e.key!=='Enter'||e.target.tagName!=='INPUT'||e.target.type==='checkbox')return;
    e.preventDefault();
    if(cad)criar();else{var b=au.querySelector('[data-a="login"]');if(b)b.click()}
  });
})();
