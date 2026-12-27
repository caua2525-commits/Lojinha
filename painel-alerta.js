/* Painel do dono: alerta vermelho quando o total do pedido não bate com os preços do catálogo */
(function(){
  var V='https://www.gstatic.com/firebasejs/10.14.1/';
  var list=document.getElementById('plist'),ords={},uns=[];
  window.__pedidos=function(){return ords};
  var R=function(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
  function problema(o){
    var its=o.items||[],prods;
    if(!its.length)return 'Pedido sem itens.';
    if(its.some(function(i){return !(i.q>=1)||i.q%1!==0}))return 'Há item com quantidade inválida.';
    try{prods=S.products}catch(e){return ''}
    if(!prods)return '';
    var exp=0;
    its.forEach(function(i){var p=prods.find(function(x){return x.id===i.p});if(p)exp+=p.price*i.q});
    exp=Math.round(exp*100)/100;
    var d=+o.desc||0;
    if(d>0){
      if(window.__cupons){
        var cp=window.__cupons[o.cupom];
        if(!cp||!cp.on)return 'O cupom '+(o.cupom||'')+' não existe ou está desligado.';
        var ok=Math.min(exp,Math.round((cp.pct?exp*cp.pct/100:cp.val)*100)/100);
        if(Math.abs(ok-d)>0.01)return 'O desconto ('+R(d)+') não confere com o cupom '+o.cupom+' ('+R(ok)+').';
        if(Object.keys(ords).some(function(k){var x=ords[k];return x.uid===o.uid&&x.cupom===o.cupom&&x.st!=='canc'&&x.t<o.t}))return 'O cliente já usou o cupom '+o.cupom+' antes.';
      }
      exp=Math.round((exp-d)*100)/100;
    }
    if(Math.abs(exp-(+o.total||0))>0.01)return 'O total do pedido ('+R(o.total)+') não bate com os preços do catálogo ('+R(exp)+').';
    return '';
  }
  var LB={novo:'Novo',sep:'Separado',pronto:'Pronto',ent:'Entregue',canc:'Cancelado'};
function conferir(){
  var inp=document.getElementById('cc'),out=document.getElementById('ccr');if(!inp||!out)return;
  var v=inp.value;out.textContent='';if(v.length<3)return;
  function add(t,ok){var d=document.createElement('div');d.textContent=t;d.style.cssText='margin-top:8px;padding:10px 12px;border-radius:12px;font-weight:700;font-size:14px;'+(ok?'background:rgba(27,122,74,.14);border-left:4px solid #1b7a4a':'background:var(--wb);color:var(--wn);border-left:4px solid var(--wn)');out.appendChild(d)}
  var m=Object.keys(ords).filter(function(k){return String(ords[k].code||'')===v}).map(function(k){return {id:k,o:ords[k]}}).sort(function(a,b){return b.o.t-a.o.t}).slice(0,3);
  if(!m.length){add('Nenhum pedido com esse código.',false);return}
  m.forEach(function(x){var o=x.o,ok=['novo','sep','pronto'].indexOf(o.st)>=0;
    add((ok?'Confere: ':o.st==='ent'?'Já entregue: ':'Cancelado: ')+(o.name||'Cliente')+', '+R(o.total)+', '+(o.items||[]).map(function(i){return i.q+'x '+i.n}).join(', ')+' ('+LB[o.st]+', '+(o.pay==='mix'?pgTxt(pgOf(o))+(pgOf(o).pix>0?(o.paid?' (Pix confirmado)':' (Pix a confirmar)'):''):o.pay==='pix'?(o.paid?'Pix confirmado':'Pix a confirmar'):o.pay==='din'?'dinheiro na retirada':o.pay==='car'?'cartão na retirada':'fiado')+')',ok)});
}
(function(){
  if(!list||!list.previousElementSibling)return;
  var h=list.previousElementSibling,box=document.createElement('div');box.className='card';
  box.innerHTML='<label>Conferir código de retirada<input id="cc" inputmode="numeric" maxlength="3" placeholder="3 números do cliente" autocomplete="off"></label><div id="ccr"></div>';
  h.parentNode.insertBefore(box,h);
  box.querySelector('input').addEventListener('input',function(){this.value=this.value.replace(/\D/g,'').slice(0,3);conferir()});
})();
function mark(){
    if(!list)return;
    list.querySelectorAll('.row').forEach(function(card){
      if(card.querySelector('.alerta'))return;
      var b=card.querySelector('button[data-id]');if(!b)return;
      var o=ords[b.dataset.id];if(!o||['novo','sep','pronto'].indexOf(o.st)<0)return;
      if(o.obs&&!card.querySelector('.obs3')){var rh=card.querySelector('.rh'),ob=document.createElement('div');ob.className='obs3';ob.textContent='Obs: '+o.obs;ob.style.cssText='background:#fff3b0;color:#5a4000;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:14px;font-weight:700';if(rh)rh.after(ob)}
      var ex=[];if(o.ret&&!/^em\s+\d+\s*(min|hora)/i.test(o.ret))ex.push('Retirada: '+o.ret);if(o.pay==='mix'){var g0=pgOf(o),rs=[];if(g0.din)rs.push('dinheiro '+R(g0.din));if(g0.car)rs.push('cartão '+R(g0.car));if(rs.length)ex.push('Cobrar na retirada: '+rs.join(' + '))}if(o.pay==='din'&&o.troco>o.total)ex.push('Troco para '+R(o.troco)+': devolver '+R(o.troco-o.total));
      if(ex.length&&!card.querySelector('.ret3')){var rh2=card.querySelector('.rh'),r3=document.createElement('div');r3.className='ret3';r3.textContent=ex.join(' | ');r3.style.cssText='background:#e3ecff;color:#10295a;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:14px;font-weight:700';if(rh2)rh2.after(r3)}
      var t=problema(o);if(!t)return;
      var d=document.createElement('div');d.className='alerta';
      d.style.cssText='background:var(--wb);color:var(--wn);border-radius:10px;padding:8px 10px;margin-bottom:8px;font-size:13px;font-weight:700';
      d.textContent='Atenção: '+t+' Confira antes de confirmar o Pix.';
      card.insertBefore(d,card.firstChild);
    });
  }
  if(list)new MutationObserver(mark).observe(list,{childList:true});
  (async function(){
    try{
      var A=await import(V+'firebase-app.js'),Au=await import(V+'firebase-auth.js'),F=await import(V+'firebase-firestore.js'),app;
      for(var i=0;i<50&&!(app=A.getApps()[0]);i++)await new Promise(function(r){setTimeout(r,200)});
      if(!app)return;
      var db=F.getFirestore(app);
      Au.onAuthStateChanged(Au.getAuth(app),function(u){
        uns.forEach(function(f){f()});uns=[];ords={};
        if(!u)return;
        uns.push(F.onSnapshot(F.collection(db,'orders'),function(s){ords={};s.forEach(function(d){ords[d.id]=d.data()});mark();conferir()},function(){}));
      });
    }catch(e){}
  })();
})();

/* Visual do painel do dono: mais limpo, com menos texto e animações leves */
(function(){
  var css=`
:root{--bg:#f4f7f5;--line:#e3ebe6;--sh:0 1px 2px rgba(16,40,28,.06),0 6px 18px rgba(16,40,28,.06)}
@media (prefers-color-scheme:dark){:root{--bg:#0c1511;--line:#22322a;--sh:0 1px 2px rgba(0,0,0,.3),0 6px 18px rgba(0,0,0,.25)}}
body{-webkit-tap-highlight-color:transparent}
main{padding-bottom:120px}
h1{font-size:24px;font-weight:800;letter-spacing:-.02em}
h2{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin:26px 0 2px}
.card,.row,.tile{border:0;box-shadow:var(--sh);border-radius:18px}
.card,.row{padding:16px}
.tot{border-radius:22px;background:linear-gradient(135deg,var(--br),#12a064);box-shadow:0 10px 28px rgba(15,123,79,.28)}
.tot b{font-size:38px;letter-spacing:-.02em}
input,select{border:1.5px solid transparent;border-radius:12px;padding:12px 14px;transition:border-color .2s,box-shadow .2s}
input:focus,select:focus{outline:0;border-color:var(--br);box-shadow:0 0 0 4px rgba(15,123,79,.18)}
.pri,.sec,.seg button,.chips button{border:0;border-radius:14px;transition:transform .12s ease,box-shadow .2s,background .2s}
.pri{background:linear-gradient(135deg,var(--br),#12a064)}
.sec{background:var(--bg)}
.pri:active,.sec:active,.seg button:active,.chips button:active{transform:scale(.96)}
.seg button[aria-pressed="true"]{box-shadow:0 4px 14px rgba(15,123,79,.3)}
nav{left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom,0px));border:0;border-radius:24px;box-shadow:0 10px 30px rgba(0,0,0,.22);padding:6px}
nav button{border-radius:18px;transition:background .25s,color .25s,transform .12s}
nav button:active{transform:scale(.94)}
section:not([hidden]){animation:pe-in .3s ease both}
@keyframes pe-in{from{opacity:0;transform:translateY(8px)}}
#msg:not(:empty){bottom:calc(92px + env(safe-area-inset-bottom,0px));border-radius:16px;animation:pe-toast .3s ease both}
@keyframes pe-toast{from{opacity:0;transform:translateY(12px) scale(.96)}}
.card.add>.mut:not([id]),#pinset .mut{display:none}
details.acc{margin:0}
details.acc>summary{list-style:none;cursor:pointer;font-weight:700;display:flex;justify-content:space-between;align-items:center;padding:2px 0}
details.acc>summary::-webkit-details-marker{display:none}
details.acc>summary::after{content:"";width:9px;height:9px;border-right:2.5px solid var(--mut);border-bottom:2.5px solid var(--mut);transform:rotate(45deg);transition:transform .25s}
details.acc[open]>summary::after{transform:rotate(-135deg)}
.accb{display:flex;flex-direction:column;gap:10px;padding-top:12px}
details.acc[open] .accb{animation:pe-in .25s ease both}
.qk{display:flex;justify-content:space-between;align-items:center;background:var(--card);box-shadow:var(--sh);border-radius:18px;padding:14px 16px;font-weight:700;margin:10px 0}
.qk input{appearance:none;-webkit-appearance:none;width:50px;height:30px;padding:0;border:0;border-radius:99px;background:var(--line);position:relative;transition:background .25s}
.qk input::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .25s}
.qk input:checked{background:var(--br)}
.qk input:checked::after{transform:translateX(20px)}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;
  var st=document.createElement('style');st.id='pe-style';st.textContent=css;document.head.appendChild(st);
  function acc(c){
    if(c.dataset.acc)return;var t=c.querySelector(':scope>b');if(!t)return;c.dataset.acc='1';
    var d=document.createElement('details'),s=document.createElement('summary'),b=document.createElement('div');
    d.className='acc';b.className='accb';s.textContent=t.textContent;t.remove();
    while(c.firstChild)b.appendChild(c.firstChild);
    d.appendChild(s);d.appendChild(b);c.appendChild(d);
  }
  document.querySelectorAll('#v-estoque>.card.add').forEach(acc);
  var ol=document.getElementById('ologged');
  if(ol){
    var cards=[].slice.call(ol.querySelectorAll(':scope>.card.add'));
    cards.forEach(function(c){acc(c);ol.appendChild(c)});
    var o=document.getElementById('oopen');
    if(o){
      var l=document.createElement('label');l.className='qk';
      l.innerHTML='<span>Aceitar pedidos</span><input type="checkbox" id="qk">';
      ol.insertBefore(l,ol.firstChild);
      var q=l.querySelector('input');q.checked=o.checked;
      q.addEventListener('change',function(){o.checked=q.checked;o.dispatchEvent(new Event('change',{bubbles:true}))});
      setInterval(function(){if(document.activeElement!==q)q.checked=o.checked},800);
    }
  }
})();

/* Tema profissional do painel: azul-marinho e amarelo, igual à identidade da loja */
(function(){
  var css=`
:root{--bg:#f2f4fa;--card:#fff;--ink:#0f2350;--mut:#5d6b8c;--line:#e1e6f2;--br:#10295a;--bri:#fff;--wn:#c62828;--wb:#fdeaea;--sh:0 1px 2px rgba(16,41,90,.06),0 8px 22px rgba(16,41,90,.08)}
@media (prefers-color-scheme:dark){:root{--bg:#0a1430;--card:#122450;--ink:#eef2ff;--mut:#9fb0d6;--line:#243a6b;--br:#ffd21f;--bri:#10295a;--wn:#ff8a7e;--wb:#3a1b22;--sh:0 1px 2px rgba(0,0,0,.35),0 8px 22px rgba(0,0,0,.3)}}
body{font-family:Figtree,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
header{max-width:none;margin:0;padding-top:20px;padding-bottom:22px;padding-left:max(16px,calc((100vw - 640px)/2 + 16px));padding-right:max(16px,calc((100vw - 640px)/2 + 16px));background:linear-gradient(135deg,#10295a,#1d4ba0);border-radius:0 0 28px 28px;box-shadow:0 10px 30px rgba(16,41,90,.25)}
h1{font-family:"Alfa Slab One",Georgia,serif;font-weight:400;font-size:27px;color:#fff}
#hoje{color:#ffd21f;font-weight:700;text-transform:capitalize;margin-top:2px}
header .sec{background:rgba(255,255,255,.14);color:#fff;border:0}
header input{color:var(--ink)}
main{padding-top:18px}
#busca{background:var(--card);box-shadow:var(--sh);border-radius:99px;padding-left:18px}
.tot{position:relative;overflow:hidden;background:linear-gradient(135deg,#10295a,#2257b8);color:#fff;box-shadow:0 12px 28px rgba(16,41,90,.3)}
.tot::after{content:"";position:absolute;right:-34px;top:-34px;width:130px;height:130px;border-radius:50%;background:rgba(255,210,31,.22)}
.tot b{color:#ffd21f}
.tile{border-top:4px solid #ffd21f}
.row{border-left:4px solid #ffd21f}
.badge{background:#ffd21f;color:#10295a}
.pri{background:var(--br);color:var(--bri)}
.sec{background:var(--bg);color:var(--ink)}
#done{background:#ffd21f;color:#10295a;box-shadow:0 8px 18px rgba(255,210,31,.35)}
.seg button[aria-pressed="true"]{box-shadow:0 4px 14px rgba(16,41,90,.3)}
input:focus,select:focus{border-color:#ffd21f;box-shadow:0 0 0 4px rgba(255,210,31,.28)}
nav button{display:flex;flex-direction:column;align-items:center;gap:1px;font-size:11px;font-weight:700;padding:8px 2px}
nav button::before{font-size:19px;line-height:1.2;filter:grayscale(.6);opacity:.75;transition:filter .25s,opacity .25s,transform .25s}
nav button[aria-current="page"]{background:var(--br);color:var(--bri)}
nav button[aria-current="page"]::before{filter:none;opacity:1;transform:translateY(-1px) scale(1.1)}
#n-vender::before{content:"\\1F6D2"}#n-estoque::before{content:"\\1F4E6"}#n-resumo::before{content:"\\1F4CA"}#n-fiado::before{content:"\\1F4D2"}#n-ped::before{content:"\\1F9FE"}
`;
  var st=document.createElement('style');st.id='pe-tema';st.textContent=css;document.head.appendChild(st);
  var m=document.querySelector('meta[name="theme-color"]');if(m)m.content='#10295a';
  var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Figtree:wght@500;700;800&display=swap';
  document.head.appendChild(l);
})();

/* Resumo: itens mais e menos vendidos na semana */
(function(){
  var sec=document.getElementById('v-resumo'),res=document.getElementById('res');
  if(!sec)return;
  var card=document.createElement('div');card.className='card';card.id='semana';
  sec.insertBefore(card,sec.firstChild);
  var nz=function(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var extra=function(p){var c=p?nz(p.cat):'';return c.indexOf('ingrediente')===0||c.indexOf('cobertura')===0};
  function linha(n,q,max,cor){
    var w=max?Math.max(q>0?4:0,q/max*100):0;
    return '<div style="margin:10px 0 2px"><div style="display:flex;justify-content:space-between;gap:10px;font-weight:700"><span>'+esc(n)+'</span><span>'+q+' un</span></div><div style="height:6px;border-radius:99px;background:var(--bg);margin-top:5px"><div style="height:6px;border-radius:99px;width:'+w+'%;background:'+cor+';transition:width .5s ease"></div></div></div>';
  }
  function bloco(t,arr,max,cor){
    if(!arr.length)return '';
    return '<div class="mut" style="margin-top:16px;text-transform:uppercase;letter-spacing:.06em;font-weight:700">'+t+'</div>'+arr.map(function(x){return linha(x.n,x.q,max,cor)}).join('');
  }
  function pintar(){
    var S2;try{S2=S}catch(e){return}
    var ds=[];for(var i=0;i<7;i++)ds.push(new Date(Date.now()-i*864e5).toLocaleDateString('sv-SE'));
    var m={};
    function add(id,n,q){var x=m[id]||(m[id]={n:n,q:0});x.q+=q}
    (S2.sales||[]).forEach(function(s){if(ds.indexOf(s.d)<0)return;(s.items||[]).forEach(function(i){if(i.p!=='avulso')add(i.p,i.n,+i.q||0)})});
    ds.forEach(function(d){var o=(S2.days||{})[d]||{};Object.keys(o).forEach(function(id){add(id,o[id].n,+o[id].q||0)})});
    var prods=S2.products||[],byId={};prods.forEach(function(p){byId[p.id]=p});
    var normais=[],extras=[];
    Object.keys(m).forEach(function(id){var p=byId[id],x={id:id,n:p?p.name:m[id].n,q:m[id].q};(extra(p)?extras:normais).push(x)});
    prods.forEach(function(p){if(!m[p.id]&&!extra(p))normais.push({id:p.id,n:p.name,q:0})});
    var top=normais.filter(function(x){return x.q>0}).sort(function(a,b){return b.q-a.q}).slice(0,5),inTop={};
    top.forEach(function(x){inTop[x.id]=1});
    var low=normais.filter(function(x){return byId[x.id]&&!inTop[x.id]}).sort(function(a,b){return a.q-b.q||a.n.localeCompare(b.n,'pt-BR')}).slice(0,5);
    var ex=extras.filter(function(x){return x.q>0}).sort(function(a,b){return b.q-a.q}).slice(0,5);
    var h='<b>Semana: mais e menos vendidos</b><div class="mut">Últimos 7 dias</div>';
    if(!top.length&&!ex.length)h+='<p class="mut">Nenhuma venda nos últimos 7 dias.</p>';
    else{var mx=top.length?top[0].q:0;h+=bloco('Mais vendidos',top,mx,'var(--br)')+bloco('Menos vendidos',low,mx,'var(--wn)')+bloco('Ingredientes e coberturas mais pedidos',ex,ex.length?ex[0].q:0,'#ffd21f')}
    if(card.innerHTML!==h)card.innerHTML=h;
  }
  if(res)new MutationObserver(pintar).observe(res,{childList:true});
  pintar();setTimeout(pintar,800);setInterval(pintar,30000);
})();


/* Tempo de preparo: o dono define e o cliente vê na loja */
(function(){
  var V='https://www.gstatic.com/firebasejs/10.14.1/',ol=document.getElementById('ologged');
  if(!ol)return;
  var l=document.createElement('label');
  l.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:12px;background:var(--card);box-shadow:var(--sh);border-radius:18px;padding:12px 16px;font-weight:700;margin:10px 0';
  l.innerHTML='<span>Tempo de preparo (minutos)</span><input id="prepmin" type="number" inputmode="numeric" min="0" max="180" placeholder="0" style="width:84px;text-align:center">';
  var qk=ol.querySelector('.qk');if(qk)qk.after(l);else ol.insertBefore(l,ol.firstChild);
  var inp=l.querySelector('input'),F=null,db=null,uns=[];
  function say(t){var m=document.getElementById('msg');if(!m)return;m.textContent=t;setTimeout(function(){m.textContent=''},4000)}
  inp.addEventListener('change',async function(){
    if(!F||!db){say('Entre na conta da loja online primeiro.');return}
    var n=Math.max(0,Math.min(180,Math.round(+inp.value||0)));inp.value=n||'';
    try{await F.setDoc(F.doc(db,'config','prep'),{min:n});say(n?'Tempo de preparo: '+n+' min.':'Tempo de preparo removido.')}catch(e){say('Não consegui salvar o tempo de preparo.')}
  });
  (async function(){
    try{
      var A=await import(V+'firebase-app.js'),Au=await import(V+'firebase-auth.js'),app;F=await import(V+'firebase-firestore.js');
      for(var i=0;i<50&&!(app=A.getApps()[0]);i++)await new Promise(function(r){setTimeout(r,200)});
      if(!app)return;
      db=F.getFirestore(app);
      Au.onAuthStateChanged(Au.getAuth(app),function(u){
        uns.forEach(function(f){f()});uns=[];
        if(!u)return;
        uns.push(F.onSnapshot(F.doc(db,'config','prep'),function(s){if(document.activeElement!==inp)inp.value=(s.data()||{}).min||''},function(){}));
      });
    }catch(e){}
  })();
})();

/* Aviso no celular quando um produto chega no estoque mínimo */
(function(){
  var prev=null;
  function aviso(p){
    var t;try{t=S.cfg.ntfy}catch(e){return}
    if(!t)return;
    fetch('https://ntfy.sh/'+encodeURIComponent(t)+'/publish?title='+encodeURIComponent(p.qty<=0?'Acabou: '+p.name:'Estoque baixo: '+p.name)+'&tags=warning&message='+encodeURIComponent(p.qty<=0?'O estoque zerou.':'Restam '+p.qty+' unidades.'),{mode:'no-cors'}).catch(function(){});
  }
  setInterval(function(){
    var ps;try{ps=S.products}catch(e){return}
    if(!ps)return;
    var cur={};ps.forEach(function(p){cur[p.id]=p.qty<=(p.min==null?5:p.min)});
    if(prev)ps.forEach(function(p){if(cur[p.id]&&!prev[p.id])aviso(p)});
    prev=cur;
  },4000);
})();


/* Promoção do dia: faixa no topo da loja, ligada e desligada pelo dono */
(function(){
  var V='https://www.gstatic.com/firebasejs/10.14.1/',ol=document.getElementById('ologged');
  if(!ol)return;
  var t=document.createElement('label');t.className='qk';
  t.innerHTML='<span>Promoção do dia na loja</span><input type="checkbox" id="promoon">';
  var x=document.createElement('div');
  x.style.cssText='background:var(--card);box-shadow:var(--sh);border-radius:18px;padding:12px 16px;margin:10px 0';
  x.innerHTML='<input id="promotxt" maxlength="80" placeholder="Ex.: Açaí 500ml por R$ 14 hoje" autocomplete="off">';
  var pm=document.getElementById('prepmin'),anc=pm&&pm.parentNode;
  if(anc){anc.after(t);t.after(x)}else{ol.insertBefore(x,ol.firstChild);ol.insertBefore(t,ol.firstChild)}
  var on=t.querySelector('input'),tx=x.querySelector('input'),F=null,db=null,uns=[];
  function say(m){var e=document.getElementById('msg');if(!e)return;e.textContent=m;setTimeout(function(){e.textContent=''},4000)}
  async function salvar(){
    if(!F||!db){say('Entre na conta da loja online primeiro.');return}
    var txt=tx.value.trim().slice(0,80);
    try{await F.setDoc(F.doc(db,'config','promo'),{txt:txt,on:on.checked});say(on.checked&&txt?'Promoção publicada na loja.':'Promoção desligada.')}catch(e){say('Não consegui salvar a promoção.')}
  }
  on.addEventListener('change',salvar);tx.addEventListener('change',salvar);
  (async function(){
    try{
      var A=await import(V+'firebase-app.js'),Au=await import(V+'firebase-auth.js'),app;F=await import(V+'firebase-firestore.js');
      for(var i=0;i<50&&!(app=A.getApps()[0]);i++)await new Promise(function(r){setTimeout(r,200)});
      if(!app)return;
      db=F.getFirestore(app);
      Au.onAuthStateChanged(Au.getAuth(app),function(u){
        uns.forEach(function(f){f()});uns=[];
        if(!u)return;
        uns.push(F.onSnapshot(F.doc(db,'config','promo'),function(s){var d=s.data()||{};if(document.activeElement!==tx)tx.value=d.txt||'';if(document.activeElement!==on)on.checked=!!d.on},function(){}));
      });
    }catch(e){}
  })();
})();

/* Resumo: gráficos por dia da semana, por horário e clientes que mais compram */
(function(){
  var sec=document.getElementById('v-resumo'),res=document.getElementById('res');
  if(!sec)return;
  var card=document.createElement('div');card.className='card';card.id='graficos';
  var ant=document.getElementById('semana');
  if(ant)ant.after(card);else sec.insertBefore(card,sec.firstChild);
  var R=function(v){return (+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var DIA=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],DIAF=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
  var tit=function(t){return '<div class="mut" style="margin-top:16px;text-transform:uppercase;letter-spacing:.06em;font-weight:700">'+t+'</div>'};
  function colunas(vals,rot){
    var mx=Math.max.apply(null,vals),best=mx>0?vals.indexOf(mx):-1,g=vals.length>10?2:6;
    var barras=vals.map(function(v,i){return '<div style="flex:1;min-width:0;display:flex;align-items:flex-end;height:100%"><div style="width:100%;height:'+(v?Math.max(4,v/mx*100):0)+'%;border-radius:6px 6px 2px 2px;background:'+(i===best?'var(--br)':'var(--mut)')+';opacity:'+(i===best?1:.4)+';transition:height .5s ease"></div></div>'}).join('');
    var nomes=rot.map(function(r){return '<div style="flex:1;min-width:0;display:flex;justify-content:center"><span style="white-space:nowrap;font-size:10px;font-weight:700;color:var(--mut)">'+r+'</span></div>'}).join('');
    return '<div style="display:flex;align-items:flex-end;gap:'+g+'px;height:96px;margin-top:10px">'+barras+'</div><div style="display:flex;gap:'+g+'px;margin-top:4px">'+nomes+'</div>';
  }
  function pintar(){
    var S2;try{S2=S}catch(e){return}
    var desde=Date.now()-28*864e5,dia=[0,0,0,0,0,0,0],hor=[],n=0,i;
    for(i=0;i<24;i++)hor.push(0);
    (S2.sales||[]).forEach(function(s){if(!(s.t>=desde))return;var d=new Date(s.t),v=+s.tot||0;dia[d.getDay()]+=v;hor[d.getHours()]+=v;n++});
    var h='<b>Quando a loja mais vende</b><div class="mut">Últimos 28 dias</div>';
    if(!n)h+='<p class="mut">Ainda sem vendas para mostrar.</p>';
    else{
      var md=dia.indexOf(Math.max.apply(null,dia)),mh=hor.indexOf(Math.max.apply(null,hor));
      h+='<div class="mut" style="margin-top:6px">Melhor dia: <b>'+DIAF[md]+'</b>. Horário de pico: <b>'+mh+'h</b>.</div>';
      h+=tit('Por dia da semana')+colunas(dia,DIA);
      h+=tit('Por horário')+colunas(hor,hor.map(function(_,k){return k%3===0?k+'h':''}));
    }
    var po=window.__pedidos?window.__pedidos():{},g={},lim=Date.now()-30*864e5;
    Object.keys(po).forEach(function(k){var o=po[k];if(o.st!=='ent'||!(o.t>=lim))return;var key=o.uid||o.name,x=g[key]||(g[key]={n:o.name||'Cliente',q:0,v:0});x.q++;x.v+=+o.total||0});
    var cl=Object.keys(g).map(function(k){return g[k]}).sort(function(a,b){return b.v-a.v}).slice(0,5);
    if(cl.length)h+=tit('Clientes que mais compram (30 dias)')+cl.map(function(c){return '<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px dashed var(--line);font-weight:700"><span>'+esc(c.n)+'<br><span class="mut">'+c.q+(c.q==1?' pedido':' pedidos')+'</span></span><span>'+R(c.v)+'</span></div>'}).join('');
    var av=Object.keys(po).map(function(k){return po[k]}).filter(function(o){return o.nota>=1&&o.t>=lim});
    if(av.length){
      var sm=av.reduce(function(a,o){return a+(+o.nota)},0)/av.length;
      h+=tit('Avaliações dos clientes (30 dias)')+'<div style="font-weight:800;font-size:22px;margin-top:6px">'+sm.toFixed(1).replace('.',',')+' <span style="color:#f5a400">★</span> <span class="mut">('+av.length+(av.length==1?' avaliação':' avaliações')+')</span></div>';
      h+=av.filter(function(o){return o.coment}).sort(function(a,b){return b.t-a.t}).slice(0,5).map(function(o){return '<div style="padding:8px 0;border-bottom:1px dashed var(--line)"><span style="color:#f5a400">'+'★'.repeat(o.nota)+'</span><span class="mut">'+'★'.repeat(5-o.nota)+'</span> <b>'+esc(o.name||'Cliente')+'</b><br>'+esc(o.coment)+'</div>'}).join('');
    }
    if(card.innerHTML!==h)card.innerHTML=h;
  }
  if(res)new MutationObserver(pintar).observe(res,{childList:true});
  pintar();setTimeout(pintar,900);setInterval(pintar,30000);
})();


/* Cupons de desconto: o dono cria, liga, desliga e exclui */
(function(){
  var V='https://www.gstatic.com/firebasejs/10.14.1/',ol=document.getElementById('ologged');
  if(!ol)return;
  var c=document.createElement('div');c.className='card';
  c.innerHTML='<details class="acc"><summary>Cupons de desconto</summary><div class="accb"><input id="cpcode" placeholder="Código (ex.: PRIMEIRA10)" maxlength="15" autocapitalize="characters" autocomplete="off"><div class="two"><select id="cptipo"><option value="pct">% de desconto</option><option value="val">R$ de desconto</option></select><input id="cpval" inputmode="decimal" placeholder="Valor" autocomplete="off"></div><button class="pri" id="cpsave" type="button">Salvar cupom</button><div class="mut">Cada cliente pode usar o mesmo cupom uma vez.</div><div id="cplist"></div></div></details>';
  ol.appendChild(c);
  var F=null,db=null,uns=[],lista={};
  function say(m){var e=document.getElementById('msg');if(!e)return;e.textContent=m;setTimeout(function(){e.textContent=''},4000)}
  function pintar(){
    var ids=Object.keys(lista).sort();
    document.getElementById('cplist').innerHTML=ids.map(function(id){var d=lista[id];
      return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px dashed var(--line)"><span><b>'+id+'</b><br><span class="mut">'+(d.pct?d.pct+'% de desconto':'R$ '+String(d.val).replace('.',',')+' de desconto')+', '+(d.on?'ligado':'desligado')+'</span></span><span style="display:flex;gap:6px"><button class="sec" type="button" data-cp="tog" data-id="'+id+'" style="padding:8px 12px">'+(d.on?'Desligar':'Ligar')+'</button><button class="sec" type="button" data-cp="del" data-id="'+id+'" style="padding:8px 12px">Excluir</button></span></div>'}).join('');
  }
  c.addEventListener('click',async function(e){
    var b=e.target.closest('button');if(!b)return;
    if(!F||!db){say('Entre na conta da loja online primeiro.');return}
    try{
      if(b.id==='cpsave'){
        var code=document.getElementById('cpcode').value.toUpperCase().replace(/[^A-Z0-9]/g,''),tipo=document.getElementById('cptipo').value,v=parseFloat(String(document.getElementById('cpval').value).replace(',','.'));
        if(code.length<3){say('Use um código de 3 a 15 letras ou números.');return}
        if(!(v>0)||(tipo==='pct'&&v>100)){say(tipo==='pct'?'Informe uma porcentagem de 1 a 100.':'Informe o valor do desconto em reais.');return}
        await F.setDoc(F.doc(db,'cupons',code),{pct:tipo==='pct'?v:0,val:tipo==='val'?v:0,on:true});
        document.getElementById('cpcode').value='';document.getElementById('cpval').value='';say('Cupom '+code+' salvo.');
      }else if(b.dataset.cp==='tog'){await F.updateDoc(F.doc(db,'cupons',b.dataset.id),{on:!lista[b.dataset.id].on})}
      else if(b.dataset.cp==='del'){if(confirm('Excluir o cupom '+b.dataset.id+'?'))await F.deleteDoc(F.doc(db,'cupons',b.dataset.id))}
    }catch(er){say('Não consegui salvar o cupom. Confira se as regras do Firestore foram atualizadas.')}
  });
  (async function(){
    try{
      var A=await import(V+'firebase-app.js'),Au=await import(V+'firebase-auth.js'),app;F=await import(V+'firebase-firestore.js');
      for(var i=0;i<50&&!(app=A.getApps()[0]);i++)await new Promise(function(r){setTimeout(r,200)});
      if(!app)return;
      db=F.getFirestore(app);
      Au.onAuthStateChanged(Au.getAuth(app),function(u){
        uns.forEach(function(f){f()});uns=[];lista={};window.__cupons=undefined;pintar();
        if(!u)return;
        uns.push(F.onSnapshot(F.collection(db,'cupons'),function(s){lista={};s.forEach(function(d){lista[d.id]=d.data()});window.__cupons=lista;pintar()},function(){}));
      });
    }catch(e){}
  })();
})();


/* Logo no topo do painel do dono (centralizada) */
(function(){
  var h=document.querySelector('header'),t=document.getElementById('ttl');
  if(!h||!t||document.getElementById('logo'))return;
  var st=document.createElement('style');
  st.textContent='header{text-align:center}#logo{display:block;width:80px;height:80px;margin:0 auto 6px;filter:drop-shadow(0 8px 12px rgba(0,0,0,.35));animation:logoIn .7s cubic-bezier(.2,1.3,.4,1) both,logoFloat 4.5s ease-in-out .8s infinite}#logo svg{display:block;width:100%;height:100%}#ptag{display:inline-block;margin:0 0 6px;padding:2px 12px;border-radius:99px;background:rgba(255,255,255,.16);color:#fff;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}@keyframes logoIn{from{opacity:0;transform:scale(.6) rotate(-10deg)}}@keyframes logoFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@media (prefers-reduced-motion:reduce){#logo{animation:none}}';
  document.head.appendChild(st);
  var d=document.createElement('div');d.id='logo';d.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-label="Loja"><defs><linearGradient id="lgBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe566"/><stop offset="1" stop-color="#ffbf00"/></linearGradient><linearGradient id="lgNavy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2358b8"/><stop offset="1" stop-color="#0d2250"/></linearGradient><clipPath id="lgClip"><path d="M20 52L26 32H94L100 52q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0Z"/></clipPath></defs><circle cx="60" cy="60" r="57" fill="url(#lgBg)" stroke="#10295a" stroke-width="4"/><circle cx="60" cy="60" r="50" fill="none" stroke="#10295a" stroke-width="1.2" stroke-dasharray="1.5 4" stroke-linecap="round" opacity=".45"/><ellipse cx="60" cy="99" rx="31" ry="3.6" fill="#10295a" opacity=".16"/><rect x="26" y="52" width="68" height="46" rx="3" fill="#fff7e6" stroke="#10295a" stroke-width="2.4"/><rect x="34" y="66" width="26" height="22" rx="2" fill="#bfe3ff" stroke="#10295a" stroke-width="2"/><path d="M34 77h26M47 66v22" stroke="#10295a" stroke-width="1.6"/><path d="M37 70l8-3" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/><rect x="68" y="64" width="19" height="34" rx="2" fill="url(#lgNavy)" stroke="#10295a" stroke-width="2"/><circle cx="82" cy="82" r="1.8" fill="#ffd21f"/><g clip-path="url(#lgClip)"><rect x="20" y="30" width="80" height="34" fill="#fff"/><rect x="20.00" y="32" width="11.43" height="32" fill="#d9480f"/><rect x="42.86" y="32" width="11.43" height="32" fill="#d9480f"/><rect x="65.72" y="32" width="11.43" height="32" fill="#d9480f"/><rect x="88.58" y="32" width="11.43" height="32" fill="#d9480f"/></g><path d="M20 52L26 32H94L100 52q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0q-5.7 9-11.4 0Z" fill="none" stroke="#10295a" stroke-width="2.4" stroke-linejoin="round"/><rect x="38" y="20" width="44" height="14" rx="4" fill="#10295a"/><g fill="none" stroke="#ffd21f" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M43 23.5V30.5H48.2"/><rect x="52.4" y="23.5" width="6" height="7" rx="3"/><path d="M67.2 23.5V28a2.6 2.6 0 0 1-5.2 0"/><path d="M70 30.5L74 23.5L78 30.5M71.8 28H76.2"/></g><path transform="translate(27 33)" d="M0-5 1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3Z" fill="#fff" opacity=".95"/><path transform="translate(96 84) scale(.6)" d="M0-5 1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3Z" fill="#fff" opacity=".9"/></svg>`;
  var g=document.createElement('div');g.id='ptag';g.textContent='Painel do dono';
  h.insertBefore(d,h.firstChild);d.after(g);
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

/* Selos nos produtos: o dono escolhe Novo, Mais pedido ou Promoção em cada produto */
(function(){
  var lista=document.getElementById('lista');if(!lista)return;
  var selos={},ctx=null,un=null;
  function say(m){var e=document.getElementById('msg');if(!e)return;e.textContent=m;clearTimeout(say.t);say.t=setTimeout(function(){e.textContent=''},4000)}
  function decorar(){
    lista.querySelectorAll(':scope>.row').forEach(function(r){
      if(r.querySelector('.selo-ctl'))return;
      var inp=r.querySelector('[data-id]');if(!inp)return;
      var id=inp.dataset.id,s=selos[id]||{},w=document.createElement('div');
      w.className='selo-ctl';w.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px';
      w.innerHTML='<label>Selo na loja<select data-selo="'+id+'"><option value="">Sem selo</option><option value="novo">Novo</option><option value="mais">Mais pedido</option><option value="promo">Promoção</option></select></label><label>Preço antigo (R$)<input data-old="'+id+'" inputmode="decimal" placeholder="Só na promoção" autocomplete="off"></label>';
      w.querySelector('select').value=s.t||'';w.querySelector('input').value=s.old?String(s.old).replace('.',','):'';
      r.appendChild(w);
    });
  }
  new MutationObserver(decorar).observe(lista,{childList:true});decorar();
  lista.addEventListener('change',async function(e){
    var id=e.target.dataset&&(e.target.dataset.selo||e.target.dataset.old);if(!id)return;
    if(!ctx){say('Entre na conta da loja online primeiro (aba Pedidos).');return}
    var w=e.target.closest('.selo-ctl'),t=w.querySelector('select').value,old=parseFloat(String(w.querySelector('input').value).replace(',','.'))||0;
    var val=t?(t==='promo'&&old>0?{t:t,old:old}:{t:t}):ctx.F.deleteField(),obj={};obj[id]=val;
    try{await ctx.F.setDoc(ctx.F.doc(ctx.db,'config','selos'),obj,{merge:true});say(t?'Selo salvo.':'Selo removido.')}
    catch(er){say('Não consegui salvar o selo.')}
  });
  window.__fb.then(function(x){
    if(!x)return;ctx=x;
    x.Au.onAuthStateChanged(x.auth,function(u){
      if(un){un();un=null}selos={};
      if(!u)return;
      un=x.F.onSnapshot(x.F.doc(x.db,'config','selos'),function(s){
        selos=s.data()||{};
        lista.querySelectorAll('.selo-ctl').forEach(function(w){if(!w.contains(document.activeElement))w.remove()});decorar();
      },function(){});
    });
  });
})();


/* Modo lotado: o dono pausa os novos pedidos por um tempo */
(function(){
  var ol=document.getElementById('ologged');if(!ol)return;
  var c=document.createElement('div');c.className='card';
  c.innerHTML='<b>Modo lotado</b><div class="mut" id="lotst" style="margin:4px 0 10px">Recebendo pedidos normalmente.</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><button class="sec" type="button" data-min="15">Pausar 15 min</button><button class="sec" type="button" data-min="30">Pausar 30 min</button><button class="sec" type="button" data-min="60">Pausar 1 hora</button></div><button class="pri" id="lotoff" type="button" style="margin-top:8px;width:100%" hidden>Voltar a receber pedidos</button>';
  var pm=document.getElementById('prepmin'),anc=pm&&pm.parentNode;
  if(anc)anc.after(c);else ol.insertBefore(c,ol.firstChild);
  var ate=0,ctx=null,un=null;
  function say(m){var e=document.getElementById('msg');if(!e)return;e.textContent=m;clearTimeout(say.t);say.t=setTimeout(function(){e.textContent=''},4000)}
  function pintar(){
    var on=ate>Date.now();
    document.getElementById('lotst').textContent=on?'Pausado até '+new Date(ate).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'. Os clientes veem "Muitos pedidos no momento".':'Recebendo pedidos normalmente.';
    document.getElementById('lotoff').hidden=!on;
  }
  c.addEventListener('click',async function(e){
    var b=e.target.closest('button');if(!b)return;
    if(!ctx){say('Entre na conta da loja online primeiro (aba Pedidos).');return}
    var v=b.id==='lotoff'?0:Date.now()+(+b.dataset.min)*60000;
    try{await ctx.F.setDoc(ctx.F.doc(ctx.db,'config','lotado'),{ate:v});say(v?'Novos pedidos pausados.':'Pedidos liberados.')}
    catch(er){say('Não consegui salvar o modo lotado.')}
  });
  setInterval(pintar,20000);
  window.__fb.then(function(x){
    if(!x)return;ctx=x;
    x.Au.onAuthStateChanged(x.auth,function(u){
      if(un){un();un=null}ate=0;pintar();
      if(!u)return;
      un=x.F.onSnapshot(x.F.doc(x.db,'config','lotado'),function(s){ate=+((s.data()||{}).ate)||0;pintar()},function(){});
    });
  });
})();


/* Avise-me quando chegar: o dono vê quantos clientes esperam cada produto */
(function(){
  var lista=document.getElementById('lista'),sec=document.getElementById('v-resumo');
  var cont={},nomes={},un=null;
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var card=null;
  function marcarLista(){
    if(!lista)return;
    lista.querySelectorAll(':scope>.row').forEach(function(r){
      var inp=r.querySelector('[data-id]');if(!inp)return;
      var n=cont[inp.dataset.id]||0,el=r.querySelector('.espera');
      if(!n){if(el)el.remove();return}
      if(!el){el=document.createElement('div');el.className='espera';el.style.cssText='background:#e3ecff;color:#10295a;border-radius:10px;padding:6px 10px;margin:6px 0;font-size:13px;font-weight:700';var rh=r.querySelector('.rh');if(rh)rh.after(el);else r.insertBefore(el,r.firstChild)}
      el.textContent=n+(n==1?' cliente espera':' clientes esperam')+' a reposição';
    });
  }
  function marcarResumo(){
    if(!sec)return;
    if(!card){card=document.createElement('div');card.className='card';card.id='espera';var g=document.getElementById('graficos');if(g)g.after(card);else sec.insertBefore(card,sec.firstChild)}
    var ids=Object.keys(cont).sort(function(a,b){return cont[b]-cont[a]}).slice(0,8);
    card.hidden=!ids.length;
    card.innerHTML='<b>Clientes esperando reposição</b>'+ids.map(function(id){return '<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px dashed var(--line);font-weight:700"><span>'+esc(nomes[id]||'Produto')+'</span><span>'+cont[id]+'</span></div>'}).join('');
  }
  if(lista)new MutationObserver(marcarLista).observe(lista,{childList:true});
  window.__fb.then(function(x){
    if(!x)return;
    x.Au.onAuthStateChanged(x.auth,function(u){
      if(un){un();un=null}cont={};nomes={};marcarLista();marcarResumo();
      if(!u)return;
      un=x.F.onSnapshot(x.F.collection(x.db,'avisos'),function(s){
        cont={};nomes={};
        s.forEach(function(d){var v=d.data();cont[v.pid]=(cont[v.pid]||0)+1;nomes[v.pid]=v.name||nomes[v.pid]});
        marcarLista();marcarResumo();
      },function(){});
    });
  });
})();


/* Painel: guarda a venda em andamento (aba Vender) e evita atualizar sem querer */
(function(){
  var st=document.createElement('style');st.textContent='html,body{overscroll-behavior-y:contain}';document.head.appendChild(st);
  var K='pe_venda',TTL=12*3600*1000,g=function(id){return document.getElementById(id)};
  function salvar(){
    try{
      if(!Object.keys(cart).length){localStorage.removeItem(K);return}
      localStorage.setItem(K,JSON.stringify({t:Date.now(),c:cart,p:pay,r:g('rec').value,n:g('ncli').value,k:g('cli').value}));
    }catch(e){}
  }
  try{
    var d=JSON.parse(localStorage.getItem(K)||'null');
    if(d&&Date.now()-d.t<TTL&&d.c){
      var ok={};
      Object.keys(d.c).forEach(function(id){var p=P(id);if(p&&p.qty>0)ok[id]=Math.min(+d.c[id]||0,p.qty)});
      if(Object.keys(ok).length){
        cart=ok;if(d.p)pay=d.p;
        g('rec').value=d.r||'';g('ncli').value=d.n||'';
        render();
        if(d.k)g('cli').value=d.k;
      }
    }
    var tv=sessionStorage.getItem('ptab');if(tv&&tv!=='vender')tab(tv);
  }catch(e){}
  ['click','input','change'].forEach(function(ev){document.addEventListener(ev,function(){setTimeout(salvar,60)})});
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('nav button[data-v]');if(b)try{sessionStorage.setItem('ptab',b.dataset.v)}catch(x){}});
})();


/* Clientes do app não têm mais fiado: some o botão de liberar e o limite */
(function(){
  var st=document.createElement('style');
  st.textContent='#clist .two,#clist [data-a="ofia"]{display:none!important}';
  document.head.appendChild(st);
})();

/* Fiado: mostra só a dívida atual; o que já foi quitado sai da lista (continua guardado para o Resumo) */
(function(){
  var antigo=window.hist;
  window.hist=function(id,open){
    try{
      var led=S.led.filter(function(l){return l.cid===id}).slice().sort(function(a,b){return a.t-b.t}),run=0,corte=0;
      led.forEach(function(l){run=Math.round((run+l.amt)*100)/100;if(run<=0.005)corte=l.t});
      var ev=[].concat(
        S.sales.filter(function(s){return s.cid===id&&s.pay==='fia'}).map(function(s){return {t:s.t,x:s.items.map(function(i){return i.q+'x '+esc(i.n)}).join(', '),v:s.tot}}),
        S.led.filter(function(l){return l.cid===id&&l.amt<0}).map(function(l){return {t:l.t,x:'Pagamento ('+PL[l.m||'din']+')',v:l.amt}})
      ).filter(function(e){return e.t>corte}).sort(function(a,b){return b.t-a.t}).slice(0,40);
      if(!ev.length)return '';
      return '<details'+(open?' open':'')+'><summary class="mut">Itens pegos e pagamentos ('+ev.length+')</summary>'+ev.map(function(e){return '<div class="pl"><span>'+new Date(e.t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' '+hh(e.t)+': '+e.x+'</span><b>'+R(e.v)+'</b></div>'}).join('')+'</details>';
    }catch(e){return antigo?antigo(id,open):''}
  };
  try{renderFia()}catch(e){}
})();


/* Mantém o painel atualizado: reconecta ao voltar do segundo plano */
(function(){
  var oculto=0;
  function religar(){window.__fb.then(function(x){if(x)x.F.disableNetwork(x.db).then(function(){return x.F.enableNetwork(x.db)}).catch(function(){})})}
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){oculto=Date.now();return}
    var fora=oculto?Date.now()-oculto:0;oculto=0;
    if(fora>30*60*1000){location.reload();return}
    if(fora>20000)religar();
  });
  addEventListener('online',religar);
  addEventListener('pageshow',function(e){if(e.persisted)location.reload()});
})();

/* Venda rápida: mais vendidos, repetir última venda e venda por valor */
(function(){
  var tot=document.getElementById('tot');if(!tot)return;
  var card=document.createElement('div');card.className='card';card.id='rapida';
  card.innerHTML='<b>Venda rápida</b><div id="rtop"></div><div class="mut" style="margin-top:12px">Venda por valor (sem escolher produtos)</div><input id="vrv" inputmode="decimal" placeholder="Valor (R$)" autocomplete="off" style="margin-top:6px"><label style="margin-top:6px">Data da venda<input id="vrd" type="date"></label><label class="chk"><input type="checkbox" id="vnf"> Com nota fiscal</label><label class="chk"><input type="checkbox" id="vsv"> Serviço</label><div class="mut" style="margin-top:8px">Para dividir o pagamento: preencha os campos abaixo (um pode ficar em branco) e toque em Dividir pagamento.</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px"><input id="vpg-din" inputmode="decimal" placeholder="Dinheiro" autocomplete="off"><input id="vpg-pix" inputmode="decimal" placeholder="Pix" autocomplete="off"><input id="vpg-car" inputmode="decimal" placeholder="Cartão" autocomplete="off"></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px"><button class="pri" type="button" data-vv="din">Dinheiro</button><button class="pri" type="button" data-vv="pix">Pix</button><button class="pri" type="button" data-vv="car">Cartão</button><button class="pri" type="button" data-vv="mix" style="grid-column:span 3">Dividir pagamento</button></div>';
  tot.after(card);
  document.getElementById('vrd').value=today();
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  function topVendidos(){
    var lim=Date.now()-30*864e5,m={};
    (S.sales||[]).forEach(function(s){if(!(s.t>=lim))return;(s.items||[]).forEach(function(i){if(i.p!=='avulso')m[i.p]=(m[i.p]||0)+(+i.q||0)})});
    return Object.keys(m).map(function(id){return {id:id,q:m[id],p:P(id)}}).filter(function(x){return x.p&&x.p.qty>0}).sort(function(a,b){return b.q-a.q}).slice(0,8);
  }
  function ultima(){
    var s=(S.sales||[]).slice().sort(function(a,b){return b.t-a.t})[0];
    return s&&s.items&&s.items.some(function(i){return P(i.p)})?s:null;
  }
  function pintar(){
    var top=topVendidos(),u=ultima(),h='';
    if(top.length)h+='<div class="mut" style="margin-top:8px">Mais vendidos: toque para adicionar ao carrinho</div><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">'+top.map(function(x){return '<button class="sec" type="button" data-q="'+x.id+'" style="padding:8px 12px;text-align:left"><span>'+esc(x.p.name)+'</span><br><b>'+R(x.p.price)+'</b></button>'}).join('')+'</div>';
    if(u)h+='<button class="sec" type="button" data-rep="1" style="width:100%;margin-top:10px">Repetir última venda</button>';
    var el=document.getElementById('rtop');if(el&&el.innerHTML!==h)el.innerHTML=h;
  }
  card.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.dataset.q)addCart(b.dataset.q,1);
    else if(b.dataset.rep){var u=ultima();if(!u)return;u.items.forEach(function(i){if(P(i.p))addCart(i.p,+i.q||1)})}
    else if(b.dataset.vv){
      var inp=document.getElementById('vrv'),v=num(inp.value);
      if(!(v>0)){msg('Digite o valor da venda.');return}
      var t=rd(v),pgm=null;
      if(b.dataset.vv==='mix'){var rr=pgRead(t,'vpg-');if(rr.err){msg(rr.err);return}pgm=rr.pg}
      var dd=document.getElementById('vrd').value||today(),tt=dd===today()?Date.now():new Date(dd+'T12:00:00').getTime();
      S.sales.push({id:uid(),t:tt,d:dd,pay:b.dataset.vv,pg:pgm||undefined,tot:t,rec:t,cid:undefined,nf:document.getElementById('vnf').checked,srv:document.getElementById('vsv').checked,items:[{p:'avulso',n:'Venda avulsa',q:1,pr:t,c:0}]});
      inp.value='';['din','pix','car'].forEach(function(k){document.getElementById('vpg-'+k).value=''});document.getElementById('vrd').value=today();document.getElementById('vnf').checked=false;document.getElementById('vsv').checked=false;save();render();msg('Venda de '+R(t)+' registrada em '+dd.split('-').reverse().join('/')+' ('+(pgm?pgTxt(pgm):PL[b.dataset.vv])+').');
    }
  });
  new MutationObserver(pintar).observe(tot,{childList:true});
  pintar();setTimeout(pintar,500);
})();

/* Som quando chega pedido novo (autoatendimento no balcão) */
(function(){
  var vistos=null,t0=Date.now();
  function bip(){
    try{
      var C=window.AudioContext||window.webkitAudioContext,a=new C(),t=a.currentTime;
      [880,1175,1319].forEach(function(f,i){var o=a.createOscillator(),g=a.createGain(),s=t+i*.16;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.3,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.3);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+.32)});
    }catch(e){}
  }
  setInterval(function(){
    var po=window.__pedidos?window.__pedidos():null;if(!po)return;
    var ids=Object.keys(po);
    if(vistos===null||Date.now()-t0<6000){vistos=vistos||{};ids.forEach(function(k){vistos[k]=1});return}
    ids.forEach(function(k){if(!vistos[k]){vistos[k]=1;if(po[k].st==='novo')bip()}});
  },2000);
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

/* Retirada: contagem dos minutos e aviso de que o cliente quer retirar antes */
(function(){
  var list=document.getElementById('plist');if(!list)return;
  var t0=Date.now(),visto=null;
  var hhmm=function(t){return new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})};
  function minutos(ret){var m=/em\s+(\d+)\s*min/i.exec(ret||'');if(m)return +m[1];if(/em\s+1\s*hora/i.test(ret||''))return 60;return 0}
  function cor(ms){return ms<0?['#ffd9d6','#7d1a12']:ms<5*60000?['#fff3b0','#5a4000']:['#e3ecff','#10295a']}
  function texto(dl){var ms=dl-Date.now();if(ms<=0)return 'Passou do horário de retirada ('+hhmm(dl)+') há '+Math.max(1,Math.floor(-ms/60000))+' min';return 'Retirada em '+Math.ceil(ms/60000)+' min (às '+hhmm(dl)+')'}
  function atualiza(el){var dl=+el.dataset.dl,c=cor(dl-Date.now());el.textContent=texto(dl);el.style.background=c[0];el.style.color=c[1]}
  function bip(){
    try{var C=window.AudioContext||window.webkitAudioContext,a=new C(),t=a.currentTime;
      [1047,784,1047].forEach(function(f,i){var o=a.createOscillator(),g=a.createGain(),s=t+i*.18;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.3,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.3);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+.32)})}catch(e){}
  }
  function marca(){
    var ords=window.__pedidos?window.__pedidos():{};
    list.querySelectorAll('.row').forEach(function(card){
      var b=card.querySelector('button[data-id]');if(!b)return;
      var o=ords[b.dataset.id];if(!o)return;
      var rh=card.querySelector('.rh'),m=minutos(o.ret);
      if(o.num&&rh&&!card.querySelector('.num3')){var nb=document.createElement('span');nb.className='num3';nb.textContent='#'+o.num;nb.style.cssText='background:#10295a;color:#ffd21f;border-radius:99px;padding:2px 12px;font:800 15px ui-monospace,Menlo,monospace;margin-right:8px;white-space:nowrap';rh.insertBefore(nb,rh.firstChild)}
      if(m&&['novo','sep'].indexOf(o.st)>=0&&!card.querySelector('.rcd3')&&rh){
        var el=document.createElement('div');el.className='rcd3';el.dataset.dl=o.t+m*60000;
        el.style.cssText='border-radius:10px;padding:8px 10px;margin:6px 0;font-size:14px;font-weight:800';atualiza(el);rh.after(el);
      }
      if(o.adiantar&&!card.querySelector('.adi3')&&rh){
        var a=document.createElement('div');a.className='adi3';a.textContent='Cliente quer retirar antes do horário!';
        a.style.cssText='background:#d9480f;color:#fff;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:14px;font-weight:800';rh.after(a);
      }
    });
  }
  new MutationObserver(marca).observe(list,{childList:true});
  setInterval(function(){list.querySelectorAll('.rcd3').forEach(atualiza);marca()},5000);
  setInterval(function(){
    var po=window.__pedidos?window.__pedidos():null;if(!po)return;
    var ids=Object.keys(po).filter(function(k){return po[k].adiantar});
    if(visto===null||Date.now()-t0<6000){visto=visto||{};ids.forEach(function(k){visto[k]=1});return}
    ids.forEach(function(k){
      if(visto[k])return;visto[k]=1;bip();
      var e=document.getElementById('msg');if(e){e.textContent='O cliente '+(po[k].name||'')+' quer retirar antes!';setTimeout(function(){e.textContent=''},6000)}
      if(navigator.vibrate)navigator.vibrate([200,100,200]);
    });
  },3000);
})();

/* Senha dos pedidos: 1, 2, 3... e recomeça do 1 quando a fila esvazia */
(function(){
  var ctx=null,trab=false,ATIVOS=['novo','sep','pronto'];
  function numerar(){
    if(!ctx||trab||!ctx.auth.currentUser)return;
    var po=window.__pedidos?window.__pedidos():null;if(!po)return;
    var ids=Object.keys(po).map(function(k){return {id:k,o:po[k]}});
    var sem=ids.filter(function(x){return !x.o.num&&ATIVOS.indexOf(x.o.st)>=0}).sort(function(a,b){return a.o.t-b.o.t});
    if(!sem.length)return;
    var max=ids.filter(function(x){return x.o.num&&ATIVOS.indexOf(x.o.st)>=0}).reduce(function(m,x){return Math.max(m,x.o.num)},0);
    trab=true;
    Promise.all(sem.map(function(x){max++;return ctx.F.updateDoc(ctx.F.doc(ctx.db,'orders',x.id),{num:max})})).catch(function(){}).then(function(){trab=false});
  }
  setInterval(numerar,2500);
  window.__fb.then(function(x){ctx=x});
})();

/* Contas do MEI: entradas, saídas, limite anual e relatórios */
(function(){
  var nav=document.querySelector('nav'),main=document.querySelector('main');
  if(!nav||!main||typeof S==='undefined'||typeof tab!=='function')return;
  var g=function(id){return document.getElementById(id)};
  var hoje=function(){return new Date().toLocaleDateString('sv-SE')};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var br=function(d){var a=String(d).split('-');return a[2]+'/'+a[1]+'/'+a[0]};
  var fm=function(v){return (+v||0).toFixed(2).replace('.',',')};
  var CATS=['Mercadoria / Estoque','Embalagens','Luz, água e internet','Aluguel','Transporte','Impostos (DAS)','Equipamentos','Outros'];
  var st=document.createElement('style');
  st.textContent='#n-contas::before{content:"\\1F4B0"}#v-contas .bar{height:10px;border-radius:99px;background:var(--bg);overflow:hidden;margin:8px 0}#v-contas .bar i{display:block;height:100%;border-radius:99px;background:var(--br);transition:width .6s ease}#v-contas .k{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}#v-contas .k div{background:var(--bg);border-radius:14px;padding:10px 8px;text-align:center}#v-contas .k b{display:block;font-size:16px;font-variant-numeric:tabular-nums}#v-contas .k span{font-size:11px;color:var(--mut);font-weight:700}#v-contas .neg{color:var(--wn)}';
  document.head.appendChild(st);
  var nb=document.createElement('button');nb.id='n-contas';nb.dataset.a='tab';nb.dataset.v='contas';nb.setAttribute('aria-current','false');nb.textContent='Contas';nav.appendChild(nb);
  var sec=document.createElement('section');sec.id='v-contas';sec.hidden=true;
  sec.innerHTML='<div class="card add"><b>Contas do MEI</b><label>Mês<input id="ct-mes" type="month"></label><div id="ct-res"></div></div>'
  +'<div class="card add" id="ct-lim"></div>'
  +'<div class="card add"><b>Lembretes do MEI</b><div class="mut" id="ct-das"></div><div class="mut">Declaração anual (DASN-SIMEI): até 31 de maio. Guarde as notas fiscais de compra e venda.</div><div class="two"><button class="sec" type="button" data-ct="das">Gerar o DAS</button><button class="sec" type="button" data-ct="portal">Portal do MEI</button></div></div>'
  +'<details class="card"><summary><b>Registrar compra ou despesa</b></summary><div class="add" style="margin-top:10px"><div class="srch"><input id="ct-chave" inputmode="numeric" placeholder="Chave da nota (44 números)" autocomplete="off"><button class="sec" type="button" data-ct="qr">Ler QR Code</button></div><div class="mut" id="ct-nfinfo"></div><div class="two"><input id="ct-v" inputmode="decimal" placeholder="Valor (R$)" autocomplete="off"><input id="ct-d" type="date"></div><label>Categoria<select id="ct-c">'+CATS.map(function(c){return '<option>'+c+'</option>'}).join('')+'</select></label><input id="ct-f" placeholder="Onde comprou ou o que foi (ex.: Atacadão, conta de luz)" autocomplete="off"><label>Forma de pagamento<select id="ct-p"><option value="din">Dinheiro</option><option value="pix">Pix</option><option value="car">Cartão</option></select></label><input id="ct-o" placeholder="Nº da nota ou observação (opcional)" autocomplete="off"><button class="pri" type="button" data-ct="salvar">Salvar despesa</button></div></details>'
  +'<div class="card"><b>Saídas do mês</b><div id="ct-list"></div></div>'
  +'<div class="card add"><b>Relatórios</b><button class="sec" type="button" data-ct="csv">Baixar planilha do mês (Excel)</button><button class="sec" type="button" data-ct="rel">Relatório mensal de receitas brutas</button></div>'
  +'<details class="card"><summary><b>Dados do CNPJ</b></summary><div class="add" style="margin-top:10px"><div class="srch"><input id="ct-cnpj" inputmode="numeric" placeholder="CNPJ (só números)" autocomplete="off"><button class="sec" type="button" data-ct="cnpj">Buscar</button></div><input id="ct-razao" placeholder="Razão social" autocomplete="off"><label>Data de abertura<input id="ct-ab" type="date"></label><div class="mut" id="ct-sit"></div><button class="pri" type="button" data-ct="cfg">Salvar dados</button></div></details>';
  main.appendChild(sec);
  var cfg=function(){S.cfg=S.cfg||{};return S.cfg};
  function mes(){return g('ct-mes').value||hoje().slice(0,7)}
  function saidas(m){
    var l=[];
    (S.desp||[]).forEach(function(x){if((x.d||'').slice(0,7)===m)l.push({id:x.id,d:x.d,desc:x.desc||'',cat:x.cat||'Outros',forma:x.forma||'',v:+x.v||0,man:true,obs:x.obs||'',chave:x.chave||'',cnpj:x.cnpj||'',nf:x.nf||'',url:x.url||'',emit:x.emit||''})});
    (S.buys||[]).forEach(function(b){if((b.d||'').slice(0,7)===m)l.push({id:b.id,d:b.d,desc:'Estoque: '+b.n+' ('+b.q+' un)'+(b.f?' - '+b.f:''),cat:'Mercadoria / Estoque',forma:'',v:rd(b.q*b.c),man:false,obs:''})});
    return l.sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0});
  }
  function vendas(m){var t=0,n=0,por={};(S.sales||[]).forEach(function(s){if((s.d||'').slice(0,7)===m){t+=s.tot;n++;if(s.pay==='mix'){var g=splitOf(s);['din','pix','car'].forEach(function(k){if(g[k])por[k]=(por[k]||0)+g[k]})}else por[s.pay]=(por[s.pay]||0)+s.tot}});return {t:rd(t),n:n,por:por}}
  function ano(a){var t=0;(S.sales||[]).forEach(function(s){if((s.d||'').slice(0,4)===a)t+=s.tot});return rd(t)}
  function limite(a){var ab=cfg().abertura||'';if(ab.slice(0,4)===a){var mm=+ab.slice(5,7);return 6750*(13-mm)}return 81000}
  function proxDas(){var d=new Date(),a=d.getFullYear(),m=d.getMonth(),alvo=new Date(a,m,20);if(d.getDate()>20)alvo=new Date(a,m+1,20);var dias=Math.ceil((alvo-new Date(a,m,d.getDate()))/864e5);return {dias:dias,txt:alvo.toLocaleDateString('pt-BR')}}
  function pintar(){
    var m=mes(),v=vendas(m),sd=saidas(m),ts=rd(sd.reduce(function(s,x){return s+x.v},0)),sobra=rd(v.t-ts),A=m.slice(0,4),fat=ano(A),lim=limite(A),pc=Math.min(100,Math.round(fat/lim*100));
    g('ct-res').innerHTML='<div class="k"><div><span>Entradas (vendas)</span><b>'+R(v.t)+'</b></div><div><span>Saídas</span><b>'+R(ts)+'</b></div><div><span>Sobra</span><b class="'+(sobra<0?'neg':'')+'">'+R(sobra)+'</b></div></div>'
      +'<div class="mut" style="margin-top:8px">Vendas por forma: Dinheiro '+R(v.por.din||0)+' | Pix '+R(v.por.pix||0)+' | Cartão '+R(v.por.car||0)+(v.por.fia?' | Fiado '+R(v.por.fia):'')+'</div>'
      +'<div class="mut">Compras de estoque pelo menu Estoque entram nas saídas sozinhas.</div>';
    g('ct-lim').innerHTML='<b>Limite do MEI em '+A+'</b><div class="bar"><i style="width:'+pc+'%;background:'+(pc>=100?'var(--wn)':pc>=80?'#e8a100':'var(--br)')+'"></i></div><div class="mut">Faturado no ano: <b>'+R(fat)+'</b> de '+R(lim)+' ('+pc+'%)</div>'
      +(pc>=100?'<div class="neg" style="font-weight:700">Passou do limite. Fale com seu contador ou com o Sebrae.</div>':pc>=80?'<div style="font-weight:700;color:#a86b00">Atenção: você já usou mais de 80% do limite do ano.</div>':'')
      +(cfg().abertura&&cfg().abertura.slice(0,4)===A?'<div class="mut">No ano da abertura, o limite é proporcional aos meses de atividade.</div>':'');
    var pd=proxDas();g('ct-das').innerHTML='<b class="'+(pd.dias<=3?'neg':'')+'">Próximo DAS: '+pd.txt+(pd.dias===0?' (hoje!)':' (faltam '+pd.dias+' dias)')+'</b><br>Em 2026, o DAS do comércio é R$ 82,05. Em 2027 o valor muda com o salário mínimo.';
    g('ct-list').innerHTML=sd.length?sd.map(function(x){return '<div class="pl"><span>'+br(x.d)+': '+esc(x.desc||x.cat)+'<br><span class="mut">'+esc(x.cat)+(x.obs?' - '+esc(x.obs):'')+(x.man?'':' (automático)')+'</span>'+(x.chave?'<br><span class="mut">Nota '+x.nf+' | CNPJ '+cnpjFmt(x.cnpj)+'</span>':'')+'</span><span style="text-align:right"><b>'+R(x.v)+'</b>'+(x.url?'<br><button class="del" type="button" data-ctopen="'+x.id+'">Ver nota</button>':'')+(x.man?'<br><button class="del" type="button" data-ctdel="'+x.id+'">Excluir</button>':'')+'</span></div>'}).join(''):'<p class="mut">Nenhuma compra ou despesa neste mês.</p>';
  }
  function carregaCfg(){var c=cfg();g('ct-cnpj').value=c.cnpj||'';g('ct-razao').value=c.razao||'';g('ct-ab').value=c.abertura||'';g('ct-sit').textContent=c.sit?'Situação cadastral: '+c.sit+(c.cnae?' | Atividade: '+c.cnae:''):''}
  async function busca(){
    var n=g('ct-cnpj').value.replace(/\D/g,'');if(n.length!==14){msg('Digite os 14 números do CNPJ.');return}
    try{
      var r=await fetch('https://brasilapi.com.br/api/cnpj/v1/'+n);if(!r.ok)throw new Error('x');var d=await r.json(),c=cfg();
      c.cnpj=n;c.razao=d.razao_social||'';c.abertura=d.data_inicio_atividade||c.abertura||'';c.sit=d.descricao_situacao_cadastral||'';c.cnae=d.cnae_fiscal_descricao||'';
      save();carregaCfg();pintar();msg('Dados do CNPJ carregados.');
    }catch(e){msg('Não consegui buscar o CNPJ agora. Preencha à mão.')}
  }
  function csv(){
    var m=mes(),L=[['Data','Tipo','Descrição','Categoria','Forma de pagamento','Valor (R$)','Chave de acesso','CNPJ do emitente']];
    (S.sales||[]).filter(function(s){return (s.d||'').slice(0,7)===m}).sort(function(a,b){return a.t-b.t}).forEach(function(s){L.push([br(s.d),'Entrada','Venda: '+(s.items||[]).map(function(i){return i.q+'x '+i.n}).join(', '),'Vendas',payTxt(s),fm(s.tot)])});
    saidas(m).reverse().forEach(function(x){L.push([br(x.d),'Saída',x.desc,x.cat,PL[x.forma]||x.forma||'',fm(-x.v),x.chave?'="'+x.chave+'"':'',x.cnpj?'="'+x.cnpj+'"':''])});
    var v=vendas(m),ts=rd(saidas(m).reduce(function(s,x){return s+x.v},0));
    L.push(['','','','','','']);L.push(['','Total entradas','','','',fm(v.t)]);L.push(['','Total saídas','','','',fm(-ts)]);L.push(['','Sobra','','','',fm(v.t-ts)]);
    L=L.map(function(r){while(r.length<8)r.push('');return r});
    var txt='\uFEFF'+L.map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"'}).join(';')}).join('\r\n');
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv;charset=utf-8'}));a.download='contas-'+m+'.csv';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1500);msg('Planilha baixada.');
  }
  function cents(v){return Math.round((+v||0)*100)}
  function BRL(c){return (c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
  function dadosMes(m){
    var dias={};
    (S.sales||[]).forEach(function(s){
      if((s.d||'').slice(0,7)!==m)return;
      var d=dias[s.d]||(dias[s.d]={sem:0,com:0,srv:0}),c=cents(s.tot);
      if(s.srv)d.srv+=c;else if(s.nf)d.com+=c;else d.sem+=c;
    });
    var lista=Object.keys(dias).sort().map(function(k){var x=dias[k];return {d:k,sem:x.sem,com:x.com,srv:x.srv,tot:x.sem+x.com+x.srv}});
    var T={sem:0,com:0,srv:0,tot:0};
    lista.forEach(function(x){T.sem+=x.sem;T.com+=x.com;T.srv+=x.srv;T.tot+=x.tot});
    return {lista:lista,T:T};
  }
  function parcial(m){return m>=hoje().slice(0,7)}
  function relatorio(){
    var m=mes(),D=dadosMes(m),c=cfg(),mm=m.split('-'),par=parcial(m),agora=new Date().toLocaleString('pt-BR');
    var w=window.open('','_blank');if(!w){msg('O navegador bloqueou a janela. Permita pop-ups e tente de novo.');return}
    var linhas=D.lista.map(function(x){return '<tr><td>'+br(x.d)+'</td><td class="n">'+BRL(x.sem)+'</td><td class="n">'+BRL(x.com)+'</td><td class="n">'+BRL(x.srv)+'</td><td class="n"><b>'+BRL(x.tot)+'</b></td></tr>'}).join('');
    var dados=JSON.stringify({m:m,l:D.lista,T:D.T}).replace(/</g,'\\u003c');
    w.document.write('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Relatório mensal de receitas brutas</title><style>'
      +'body{font:15px/1.45 Arial,sans-serif;padding:18px;max-width:760px;margin:auto;color:#111}h1{font-size:19px;margin:0 0 8px}table{width:100%;border-collapse:collapse;margin:14px 0;font-variant-numeric:tabular-nums}td,th{border:1px solid #999;padding:6px 8px}th{background:#eee;text-align:left;font-size:13px}td.n,th.n{text-align:right}tfoot td{background:#f3f3f3;font-weight:700}'
      +'.parcial{background:#fff3cd;border:2px solid #e0a800;color:#5a4000;border-radius:8px;padding:10px 12px;font-weight:700;margin:10px 0}.barra{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:12px 0}.barra button{padding:10px 16px;font-size:15px}.barra label{font-size:14px}.rodape{margin-top:22px;padding-top:10px;border-top:1px solid #999;font-size:12px;color:#444}'
      +'@media print{.nao-imprimir{display:none!important}body{padding:0}}</style></head><body>'
      +'<h1>Relatório Mensal das Receitas Brutas</h1>'
      +'<p><b>Empreendedor:</b> '+esc(c.razao||'(preencha a razão social)')+'<br><b>CNPJ:</b> <span id="cnpj" data-real="'+esc(cnpjFmt(c.cnpj)||'')+'">'+esc(cnpjFmt(c.cnpj)||'(preencha o CNPJ)')+'</span><br><b>Período:</b> '+mm[1]+'/'+mm[0]+'</p>'
      +(par?'<div class="parcial">RELATÓRIO PARCIAL (em andamento): o mês ainda não foi encerrado e os valores podem mudar. Dados até '+agora+'.</div>':'')
      +'<div class="barra nao-imprimir"><button type="button" onclick="print()">Imprimir ou salvar em PDF</button><button type="button" id="csv">Exportar CSV</button><label><input type="checkbox" id="mask"> Ocultar CNPJ (para capturas de tela)</label></div>'
      +'<table><thead><tr><th>Dia</th><th class="n">Revenda sem NF</th><th class="n">Revenda com NF</th><th class="n">Serviços</th><th class="n">Total do dia</th></tr></thead><tbody>'+(linhas||'<tr><td colspan="5">Sem vendas no mês</td></tr>')+'</tbody>'
      +'<tfoot><tr><td>Total do mês</td><td class="n">'+BRL(D.T.sem)+'</td><td class="n">'+BRL(D.T.com)+'</td><td class="n">'+BRL(D.T.srv)+'</td><td class="n">'+BRL(D.T.tot)+'</td></tr></tfoot></table>'
      +'<p>Guarde as notas fiscais de compra e de venda junto com este relatório.</p><p>Data: ____/____/______ &nbsp; Assinatura: ______________________________</p>'
      +'<div class="rodape">Gerado em '+agora+(par?' | relatório parcial':'')+'. Documento de controle interno: não substitui o relatório oficial nem a orientação do contador.</div>'
      +'<script>var D='+dados+';'
      +'function f2(c){return (c/100).toFixed(2).replace(".",",")}'
      +'document.getElementById("mask").addEventListener("change",function(){var el=document.getElementById("cnpj"),r=el.getAttribute("data-real");if(!r)return;if(!this.checked){el.textContent=r;return}var tot=r.replace(/\\D/g,"").length,n=0;el.textContent=r.replace(/\\d/g,function(d){n++;return n>tot-2?d:"*"})});'
      +'document.getElementById("csv").addEventListener("click",function(){var L=[["Dia","Revenda sem NF","Revenda com NF","Servicos","Total do dia"]];D.l.forEach(function(x){var p=x.d.split("-");L.push([p[2]+"/"+p[1]+"/"+p[0],f2(x.sem),f2(x.com),f2(x.srv),f2(x.tot)])});L.push(["Total do mes",f2(D.T.sem),f2(D.T.com),f2(D.T.srv),f2(D.T.tot)]);var t="\\uFEFF"+L.map(function(r){return r.map(function(v){return "\\""+String(v).replace(/"/g,"\\"\\"")+"\\""}).join(";")}).join("\\r\\n");var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/csv;charset=utf-8"}));a.download="receitas-brutas-"+D.m+".csv";a.click()});'
      +'<\/script></body></html>');
    w.document.close();
  }
  var nota=null,scanSt=null,scanT=null;
  var cnpjFmt=function(c){return String(c||'').replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,'$1.$2.$3/$4-$5')};
  function dvOk(k){var s=0,p=2,i;for(i=42;i>=0;i--){s+=(+k[i])*p;p=p===9?2:p+1}var r=s%11,dv=r<2?0:11-r;return dv===+k[43]}
  function parseNota(txt){
    var t=String(txt||''),m=t.replace(/\s+/g,'').match(/\d{44}/);
    if(!m)return null;
    var k=m[0];
    if(!dvOk(k))return {erro:'Essa chave parece inválida. Confira os números.'};
    var r={chave:k,cnpj:k.slice(6,20),serie:+k.slice(22,25),nf:+k.slice(25,34)};
    var v=/[?&]vNF=([\d.,]+)/i.exec(t);if(v)r.valor=parseFloat(v[1].replace(',','.'));
    var h=/[?&]dhEmi=([0-9a-f]+)/i.exec(t);
    if(h){try{var s2='',i;for(i=0;i<h[1].length;i+=2)s2+=String.fromCharCode(parseInt(h[1].substr(i,2),16));if(/^\d{4}-\d{2}-\d{2}/.test(s2))r.data=s2.slice(0,10)}catch(e){}}
    if(/^https?:/i.test(t.trim()))r.url=t.trim();
    return r;
  }
  async function aplicarNota(txt){
    var r=parseNota(txt);
    if(!r){msg('Não achei a chave de 44 números nesse QR Code.');return}
    if(r.erro){msg(r.erro);return}
    if((S.desp||[]).some(function(x){return x.chave===r.chave})){msg('Essa nota já foi registrada.');return}
    nota=r;g('ct-chave').value=r.chave;
    if(r.valor>0&&!g('ct-v').value)g('ct-v').value=String(r.valor).replace('.',',');
    if(r.data)g('ct-d').value=r.data;
    g('ct-nfinfo').textContent='Nota nº '+r.nf+' (série '+r.serie+'), emitente CNPJ '+cnpjFmt(r.cnpj)+' - buscando o nome...';
    try{
      var x=await fetch('https://brasilapi.com.br/api/cnpj/v1/'+r.cnpj);
      if(x.ok){var d=await x.json();r.emitente=d.nome_fantasia||d.razao_social||'';if(r.emitente&&!g('ct-f').value)g('ct-f').value=r.emitente;g('ct-nfinfo').textContent='Nota nº '+r.nf+' (série '+r.serie+'): '+r.emitente+' - CNPJ '+cnpjFmt(r.cnpj)}
    }catch(e){g('ct-nfinfo').textContent='Nota nº '+r.nf+' (série '+r.serie+'), emitente CNPJ '+cnpjFmt(r.cnpj)}
    msg('Nota lida. Confira o valor e salve.');
  }
  function fechaScan(){clearInterval(scanT);if(scanSt)scanSt.getTracks().forEach(function(t){t.stop()});scanSt=null;var b=g('ct-scan');if(b)b.hidden=true}
  async function lerQr(){
    if(!('BarcodeDetector' in window)){msg('Este navegador não lê QR Code pela câmera. Digite ou cole a chave da nota.');return}
    try{
      var det=new BarcodeDetector({formats:['qr_code']}),box=g('ct-scan');
      if(!box){
        box=document.createElement('div');box.id='ct-scan';
        box.style.cssText='position:fixed;inset:0;z-index:70;background:#000;display:flex;flex-direction:column';
        box.innerHTML='<video id="ct-vid" playsinline muted style="flex:1;width:100%;min-height:0;object-fit:cover"></video><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 16px;background:var(--card)"><span>Aponte a câmera para o QR Code da nota</span><button class="pri" type="button" id="ct-sx" style="width:auto;margin:0;padding:10px 18px">Fechar</button></div>';
        document.body.appendChild(box);g('ct-sx').onclick=fechaScan;
      }
      box.hidden=false;
      scanSt=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
      var v=g('ct-vid');v.srcObject=scanSt;await v.play();
      scanT=setInterval(async function(){try{var r=await det.detect(v);if(!r.length)return;fechaScan();aplicarNota(r[0].rawValue)}catch(e){}},400);
    }catch(e){msg('Não consegui abrir a câmera. Confira a permissão.');fechaScan()}
  }
  g('ct-chave').addEventListener('change',function(){var v=this.value;if(!v.trim())return;if(v.replace(/\D/g,'').length>=44||/https?:/i.test(v))aplicarNota(v);else msg('A chave da nota tem 44 números.')});
  sec.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.dataset.ctopen){var it=(S.desp||[]).find(function(x){return x.id===b.dataset.ctopen});if(it&&it.url)window.open(it.url,'_blank');return}
    if(b.dataset.ctdel){if(confirm('Excluir esta despesa?')){S.desp=(S.desp||[]).filter(function(x){return x.id!==b.dataset.ctdel});save();pintar();msg('Despesa excluída.')}return}
    var a=b.dataset.ct;
    if(a==='qr'){lerQr();return}
    if(a==='salvar'){
      var v=num(g('ct-v').value);if(!(v>0)){msg('Digite o valor da despesa.');return}
      S.desp=S.desp||[];S.desp.push({id:uid(),d:g('ct-d').value||hoje(),v:rd(v),cat:g('ct-c').value,desc:g('ct-f').value.trim(),forma:g('ct-p').value,obs:g('ct-o').value.trim(),chave:nota?nota.chave:'',cnpj:nota?nota.cnpj:'',nf:nota?nota.nf:'',url:nota&&nota.url?nota.url:'',emit:nota&&nota.emitente?nota.emitente:''});
      ['ct-v','ct-f','ct-o','ct-chave'].forEach(function(i){g(i).value=''});nota=null;g('ct-nfinfo').textContent='';save();pintar();msg('Despesa salva.');
    }else if(a==='csv')csv();else if(a==='rel')relatorio();else if(a==='cnpj')busca();
    else if(a==='cfg'){var c=cfg();c.cnpj=g('ct-cnpj').value.replace(/\D/g,'');c.razao=g('ct-razao').value.trim();c.abertura=g('ct-ab').value;save();pintar();msg('Dados salvos.')}
    else if(a==='das')window.open('https://www8.receita.fazenda.gov.br/SimplesNacional/Aplicacoes/ATSPO/pgmei.app/Identificacao','_blank');
    else if(a==='portal')window.open('https://www.gov.br/empresas-e-negocios/pt-br/empreendedor','_blank');
  });
  g('ct-mes').value=hoje().slice(0,7);g('ct-d').value=hoje();
  g('ct-mes').addEventListener('change',pintar);
  var origTab=window.tab;
  window.tab=function(v){
    if(v==='contas'){
      ['vender','estoque','resumo','fiado','ped'].forEach(function(k){var s=g('v-'+k),b=g('n-'+k);if(s)s.hidden=true;if(b)b.setAttribute('aria-current','false')});
      sec.hidden=false;nb.setAttribute('aria-current','page');
      var sr=document.querySelector('.srch'),ct=g('cats');if(sr)sr.hidden=true;if(ct)ct.hidden=true;
      carregaCfg();pintar();scrollTo(0,0);return;
    }
    sec.hidden=true;nb.setAttribute('aria-current','false');
    return origTab.apply(this,arguments);
  };
})();


/* Pedidos organizados: açaís por copo e compras da loja em lista */
(function(){
  var list=document.getElementById('plist');if(!list)return;
  var st=document.createElement('style');st.textContent=`.ped{margin:8px 0}.ped-meta{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.ped-meta span{border-radius:99px;padding:3px 10px;font-size:12px;font-weight:800;background:var(--bg);color:var(--ink)}.ped-t{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);margin:10px 0 4px}.ped-cup{background:var(--bg);border-radius:12px;padding:10px 12px;margin:6px 0;font-size:14px;line-height:1.5}.ped-cup b{display:block;margin-bottom:2px}.ped-cup span{font-weight:800;color:var(--mut);font-size:12px}.ped-li{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px dashed var(--line);font-size:14px}`;document.head.appendChild(st);
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var hhmm=function(t){return new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})};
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

  var ST={novo:['Novo','#ffe38a','#5a4000'],sep:['Separado','#ffd0bd','#7a2a10'],pronto:['Pronto','#c5ecd3','#0f5a33'],ent:['Entregue','#dfe6f5','#27396b'],canc:['Cancelado','#f6cfcb','#7d1a12']};
  function pag(o){return o.pay==='mix'?pgTxt(pgOf(o))+(pgOf(o).pix>0?(o.paid?' (Pix confirmado)':' (Pix a confirmar)'):''):o.pay==='pix'?(o.paid?'Pix confirmado':'Pix a confirmar'):o.pay==='din'?'Dinheiro na retirada':o.pay==='car'?'Cartão na retirada':'Fiado'}
  function catOf(i){var p=null;try{p=P(i.p)}catch(e){}return p?p.cat:''}
  function organizar(){
    var po=window.__pedidos?window.__pedidos():{},arr=Object.keys(po).map(function(k){var o=po[k];o.id=k;return o});
    var ac=arr.filter(function(o){return ['novo','sep','pronto'].indexOf(o.st)>=0}).sort(function(a,b){return a.t-b.t});
    var ol=arr.filter(function(o){return o.st==='ent'||o.st==='canc'}).sort(function(a,b){return b.t-a.t}).slice(0,8);
    var ord=ac.concat(ol),rows=list.querySelectorAll(':scope>.row');
    if(!rows.length||rows.length!==ord.length)return;
    rows.forEach(function(r,i){
      if(r.querySelector('.ped'))return;
      var o=ord[i],nm=r.querySelector('.rh .nmi');
      if(!nm||nm.textContent.trim()!==String(o.name||'').trim())return;
      var muts=r.querySelectorAll(':scope>.mut');if(muts.length<2)return;
      muts.forEach(function(m){m.hidden=true});
      var s=ST[o.st]||[o.st,'#eee','#333'],d=document.createElement('div');d.className='ped';
      d.innerHTML='<div class="ped-meta"><span>'+hhmm(o.t)+'</span><span style="background:'+s[1]+';color:'+s[2]+'">'+s[0]+'</span><span>'+pag(o)+'</span></div>'+htmlItens(agrupar(o.items,catOf),esc,R);
      var b=r.querySelector(':scope>.two');if(b)b.before(d);else r.appendChild(d);
    });
  }
  new MutationObserver(organizar).observe(list,{childList:true});
  setInterval(organizar,3000);
})();

/* Sincronia entre os celulares dos donos (v3): junta as mudanças dos dois lados e nunca apaga o que ainda não subiu */
(function(){
  if(typeof S==='undefined')return;
  var VERSAO='20261227',ARR=['clients','led','loss','buys','adj','desp'];
  var ctx=null,tocou=0,rm=null,rdias={},procM='',procD={},sujo=true,restaurando=false,avisou=false,un=[],ultSync=0,ultMerge=0,estado='';
  var BK='pe_base3',base={prod:null,arr:{},cfg:null,dia:{}};
  try{var b0=JSON.parse(localStorage.getItem(BK)||'null');if(b0&&b0.dia)base=b0}catch(e){}
  var gravaBase=function(){try{localStorage.setItem(BK,JSON.stringify(base))}catch(e){}};
  var sv=window.save;window.save=function(){tocou=Date.now();sujo=true;return sv.apply(this,arguments)};
  var vazio=function(){return !S.products.length&&!S.sales.length&&!S.led.length};
  var foco=function(){var a=document.activeElement;return !!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))};
  function grava(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
  function stable(o){
    if(o===null||typeof o!=='object')return JSON.stringify(o);
    if(Array.isArray(o))return '['+o.map(stable).join(',')+']';
    return '{'+Object.keys(o).filter(function(k){return o[k]!==undefined}).sort().map(function(k){return JSON.stringify(k)+':'+stable(o[k])}).join(',')+'}';
  }
  function semImg(p){var q={};Object.keys(p).forEach(function(k){if(k!=='img')q[k]=p[k]});return q}
  function mainSig(){
    var m={};Object.keys(S).forEach(function(k){if(k!=='sales'&&k!=='bkT')m[k]=S[k]});
    m.products=(S.products||[]).map(semImg);
    return stable(m);
  }
  function ids(a){return a.map(function(s){return s.id}).sort().join('|')}
  function pedeSync(){if(Date.now()-ultSync>20000){ultSync=Date.now();if(window.cloudSync)window.cloudSync()}}
  function setBase(R){
    base.prod={};(R.products||[]).forEach(function(p){base.prod[p.id]=stable(semImg(p))});
    base.arr={};ARR.forEach(function(n){base.arr[n]=(R[n]||[]).map(function(x){return x.id})});
    base.cfg=JSON.parse(JSON.stringify(R.cfg||{}));
    gravaBase();
  }
  function mesclaProdutos(R){
    var lp={},rp={},ordem=[],out=[];
    (S.products||[]).forEach(function(p){lp[p.id]=p});
    (R.products||[]).forEach(function(p){rp[p.id]=p;ordem.push(p.id)});
    (S.products||[]).forEach(function(p){if(!rp[p.id])ordem.push(p.id)});
    ordem.forEach(function(id){
      var l=lp[id],r=rp[id],ls=l?stable(semImg(l)):null,rs=r?stable(semImg(r)):null,bs=base.prod[id]||null;
      if(ls===rs){if(l)out.push(l);return}
      if(ls===bs){if(r){var m=Object.assign({},r);if(l&&l.img)m.img=l.img;out.push(m)}return}
      if(rs===bs){if(l)out.push(l);return}
      if(l&&r&&bs){
        var bo=JSON.parse(bs),m3={};
        Object.keys(Object.assign({},r,l)).forEach(function(k){m3[k]=(stable(l[k])!==stable(bo[k]))?l[k]:r[k]});
        if(typeof bo.qty==='number')m3.qty=bo.qty+((+l.qty||0)-bo.qty)+((+r.qty||0)-bo.qty);
        if(l.img)m3.img=l.img;out.push(m3);
      }else if(l)out.push(l);else if(r)out.push(r);
    });
    return out;
  }
  function mesclaArr(nome,Ra){
    var L=S[nome]||[],R=Ra||[],b=base.arr[nome],li={},ri={},bi={},res=[];
    L.forEach(function(x){li[x.id]=x});R.forEach(function(x){ri[x.id]=x});(b||[]).forEach(function(id){bi[id]=1});
    var ordem=R.map(function(x){return x.id}).concat(L.filter(function(x){return !ri[x.id]}).map(function(x){return x.id}));
    ordem.forEach(function(id){
      var inL=!!li[id],inR=!!ri[id],inB=!!bi[id];
      if(inL&&inR)res.push(li[id]);
      else if(inL){if(!(b&&inB))res.push(li[id])}
      else if(inR){if(!(b&&inB))res.push(ri[id])}
    });
    return res;
  }
  function mesclaCfg(Rc){
    var L=S.cfg||{},R=Rc||{},b=base.cfg,out={};
    Object.keys(Object.assign({},R,L)).forEach(function(k){
      var lv=L[k],rv=R[k];
      if(stable(lv)===stable(rv)){if(lv!==undefined)out[k]=lv;return}
      if(!b){if(lv!==undefined&&lv!==''&&lv!==null)out[k]=lv;else if(rv!==undefined)out[k]=rv;return}
      if(stable(lv)===stable(b[k])){if(rv!==undefined)out[k]=rv}else out[k]=lv;
    });
    return out;
  }
  function campos(){
    var c=S.cfg||{},set=function(id,v){var e=document.getElementById(id);if(e&&document.activeElement!==e)e.value=v==null?'':v};
    set('px',c.pix);set('pn',c.pnome);set('pc',c.pcid);set('pw',c.wa);set('nt',c.ntfy);set('ofrom',c.from||'07:00');set('oto',c.to||'23:00');set('sn',c.name);
    var o=document.getElementById('oopen');if(o)o.checked=c.open!==false;var a=document.getElementById('oauto');if(a)a.checked=!!c.auto;
  }
  function aplicarMain(R,t){
    var novo=Object.assign({},S,{products:mesclaProdutos(R),cfg:mesclaCfg(R.cfg)});
    ARR.forEach(function(n){novo[n]=mesclaArr(n,R[n])});
    novo.days=Object.assign({},R.days||{},S.days||{});
    novo.bkT=Math.max(S.bkT||0,t||0);
    S=novo;setBase(R);campos();
  }
  async function restaurarTudo(){
    var x=ctx,ds=await x.F.getDocs(x.F.collection(x.db,'backup')),main=null,t=0,sales=[];
    ds.forEach(function(d){
      if(d.id==='main'){main=JSON.parse(d.data().json);t=d.data().t||0}
      else if(d.id.indexOf('s-')===0){sales=sales.concat(JSON.parse(d.data().json))}
    });
    if(!main)return false;
    var ps=await x.F.getDocs(x.F.collection(x.db,'products')),im={};
    ps.forEach(function(d){if(d.data().img)im[d.id]=d.data().img});
    (main.products||[]).forEach(function(p){if(im[p.id])p.img=im[p.id]});
    S=Object.assign(DEF(),main,{sales:sales,bkT:t});cart={};grava();
    setBase(main);base.dia={};
    var porDia={};sales.forEach(function(s){(porDia[s.d]=porDia[s.d]||[]).push(s)});
    Object.keys(porDia).forEach(function(d){base.dia[d]=ids(porDia[d])});
    gravaBase();campos();render();
    return true;
  }
  function buscaImgs(){
    if(buscaImgs.t&&Date.now()-buscaImgs.t<60000)return;buscaImgs.t=Date.now();
    var x=ctx;if(!x)return;
    x.F.getDocs(x.F.collection(x.db,'products')).then(function(ps){
      var im={};ps.forEach(function(d){if(d.data().img)im[d.id]=d.data().img});
      var ch=false;S.products.forEach(function(p){if(!p.img&&im[p.id]){p.img=im[p.id];ch=true}});
      if(ch){grava();try{render()}catch(e){}}
    }).catch(function(){});
  }
  function ouvir(){
    un.forEach(function(f){f()});un=[];
    if(!ctx||!ctx.auth.currentUser)return;
    var x=ctx;
    un.push(x.F.onSnapshot(x.F.collection(x.db,'backup'),function(s){
      s.docChanges().forEach(function(c){
        var d=c.doc;
        if(d.id==='main'){rm=c.type==='removed'?null:{t:d.data().t||0,json:d.data().json}}
        else if(d.id.indexOf('s-')===0){var dia=d.id.slice(2);if(c.type==='removed')delete rdias[dia];else rdias[dia]=d.data().json}
      });
      sujo=true;
    },function(){}));
  }
  function mostra(){
    var el=document.getElementById('ad-sinc');if(!el)return;
    el.textContent='Versão do painel: '+VERSAO+'. Sincronia: '+(estado||'conferindo...');
  }
  async function tentar(){
    var x=ctx;if(!x||!x.auth.currentUser||restaurando||document.hidden){mostra();return}
    if(vazio()){
      if(rm){restaurando=true;try{if(await restaurarTudo()){estado='em dia';msg('Dados carregados da nuvem.')}}catch(e){}restaurando=false}
      mostra();return;
    }
    if(foco()||Date.now()-tocou<5000)return;
    if(!sujo){mostra();return}
    sujo=false;
    var mudou=false,pend=false,R=null;
    if(rm){try{R=JSON.parse(rm.json)}catch(e){}}
    if(R){
      var ms=mainSig(),rs=stable(R);
      if(ms===rs){if(!base.prod||stable(base.prod)!==stable((function(){var o={};(R.products||[]).forEach(function(p){o[p.id]=stable(semImg(p))});return o})()))setBase(R);estado='em dia'}
      else if(!base.prod){estado='dados diferentes do celular principal: toque em Atualizar tudo da nuvem agora'}
      else{aplicarMain(R,rm.t);mudou=true;pend=true;estado='junto os dois lados'}
    }
    Object.keys(rdias).forEach(function(dia){
      var remote=[];try{remote=JSON.parse(rdias[dia])}catch(e){return}
      var loc=S.sales.filter(function(s){return s.d===dia}),li=ids(loc),ri=ids(remote);
      if(li===ri){if(base.dia[dia]!==li){base.dia[dia]=li;gravaBase()}}
      else if(base.dia[dia]===li){S.sales=S.sales.filter(function(s){return s.d!==dia}).concat(remote);base.dia[dia]=ri;gravaBase();mudou=true}
      else if(base.dia[dia]===ri){pend=true}
      else{
        var tem={};loc.forEach(function(s){tem[s.id]=1});
        var falta=remote.filter(function(s){return !tem[s.id]});
        if(falta.length){S.sales=S.sales.concat(falta);mudou=true}
        pend=true;
      }
    });
    if(pend)pedeSync();
    if(mudou){grava();try{render()}catch(e){}if(S.products.some(function(p){return !p.img}))buscaImgs()}
    mostra();
  }
  setInterval(tentar,3000);
  window.__sincTudo=async function(){
    if(!ctx||!ctx.auth.currentUser){msg('Entre na conta da loja online primeiro (aba Pedidos).');return}
    if(!confirm('Isto troca os dados DESTE celular pelos da nuvem (os mesmos do celular principal). Continuar?'))return;
    restaurando=true;
    try{if(await restaurarTudo()){estado='em dia';msg('Tudo atualizado com os dados da nuvem.')}else msg('Ainda não há backup na nuvem.')}
    catch(e){msg('Não consegui atualizar agora. Confira a internet e as permissões.')}
    restaurando=false;mostra();
  };
  window.__atualizarApp=async function(){
    try{if(navigator.serviceWorker){var rs=await navigator.serviceWorker.getRegistrations();for(var i=0;i<rs.length;i++)await rs[i].unregister()}}catch(e){}
    try{if(window.caches){var ks=await caches.keys();for(var j=0;j<ks.length;j++)await caches.delete(ks[j])}}catch(e){}
    location.reload();
  };
  window.__fb.then(function(x){
    if(!x)return;ctx=x;
    x.Au.onAuthStateChanged(x.auth,function(u){rm=null;rdias={};sujo=true;ouvir()});
  });
})();

/* Esqueci a senha na tela de entrada do painel */
(function(){
  var o=document.getElementById('oauth');if(!o)return;
  var b=document.createElement('button');b.type='button';b.className='sec';b.textContent='Esqueci a senha';o.appendChild(b);
  b.addEventListener('click',async function(){
    var e=document.getElementById('oe').value.trim();
    if(!e){msg('Digite seu e-mail no campo acima e toque de novo.');return}
    try{var x=await window.__fb;await x.Au.sendPasswordResetEmail(x.auth,e);msg('Se esse e-mail tiver cadastro, enviamos um LINK para criar a nova senha. Olhe a caixa de entrada, o spam e as promoções. Pode levar alguns minutos.')}
    catch(er){msg('Não consegui enviar. Confira o e-mail.')}
  });
})();

/* Administradores: mostra quem está conectado, confere a permissão de dono e deixa o dono principal adicionar outros */
(function(){
  var ol=document.getElementById('ologged');if(!ol)return;
  var MAIN='jcaua175@gmail.com',FIXOS=['jcaua175@gmail.com','lerianporto34@gmail.com'];
  var g=function(id){return document.getElementById(id)};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var c=document.createElement('div');c.className='card';
  c.innerHTML='<details class="acc" open><summary>Administradores</summary><div class="accb"><div class="mut" id="ad-st"></div><div class="mut" id="ad-sinc"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="sec" type="button" data-ad="tudo">Atualizar tudo da nuvem agora</button><button class="sec" type="button" data-ad="app">Atualizar o app (limpar cache)</button></div><div id="ad-btns" style="display:grid;grid-template-columns:1fr 1fr;gap:8px" hidden><button class="sec" type="button" data-ad="copiar">Copiar meu e-mail</button><button class="sec" type="button" data-ad="zap">Pedir acesso pelo WhatsApp</button></div><div id="ad-list"></div><div id="ad-add" class="add" hidden><input id="ad-em" type="email" placeholder="E-mail do novo administrador" autocomplete="off"><button class="pri" type="button" data-ad="add">Adicionar administrador</button></div></div></details>';
  ol.appendChild(c);
  var ctx=null,un=null,eu='',dono=false,lista={};
  function say(m){var e=g('msg');if(!e)return;e.textContent=m;clearTimeout(say.t);say.t=setTimeout(function(){e.textContent=''},5000)}
  function pintar(){
    var st=g('ad-st'),btns=g('ad-btns'),add=g('ad-add'),ls=g('ad-list');
    if(!eu){st.textContent='Entre na conta da loja online (no topo desta tela) para conferir o seu acesso de dono.';btns.hidden=true;add.hidden=true;ls.innerHTML='';return}
    st.innerHTML='Conectado como <b>'+esc(eu)+'</b>.<br>'+(dono?'Permissão de dono: <b>ativa</b>.':'<b style="color:var(--wn)">SEM permissão de dono.</b> O painel não consegue ler nem salvar os dados da loja. Peça ao administrador principal para adicionar este e-mail aqui.');
    btns.hidden=dono;add.hidden=!(dono&&eu===MAIN);
    var todos={};FIXOS.forEach(function(e){todos[e]='fixo'});Object.keys(lista).forEach(function(e){todos[e]=todos[e]||'app'});
    ls.innerHTML=dono?Object.keys(todos).sort().map(function(e){return '<div class="pl"><span>'+esc(e)+(e===MAIN?' (principal)':'')+'</span>'+(todos[e]==='app'&&eu===MAIN?'<button class="del" type="button" data-ad="rem" data-em="'+esc(e)+'">Remover</button>':'')+'</div>'}).join(''):'';
  }
  async function checar(){
    if(!ctx||!ctx.auth.currentUser){eu='';dono=false;pintar();return}
    eu=String(ctx.auth.currentUser.email||'').toLowerCase();
    try{await ctx.F.getDoc(ctx.F.doc(ctx.db,'backup','main'));dono=true}catch(e){dono=false}
    pintar();
    if(dono&&!un){un=ctx.F.onSnapshot(ctx.F.collection(ctx.db,'owners'),function(s){lista={};s.forEach(function(d){lista[d.id]=1});pintar()},function(){})}
  }
  c.addEventListener('click',async function(e){
    var b=e.target.closest('button');if(!b||!b.dataset.ad)return;
    var a=b.dataset.ad;
    if(a==='tudo'){if(window.__sincTudo)window.__sincTudo();return}
    if(a==='app'){if(window.__atualizarApp)window.__atualizarApp();return}
    if(a==='copiar'){try{await navigator.clipboard.writeText(eu);say('E-mail copiado.')}catch(x){say('Seu e-mail: '+eu)}}
    else if(a==='zap')window.open('https://wa.me/?text='+encodeURIComponent('Oi! Meu e-mail no painel da loja é '+eu+'. Me adicione como administradora, por favor.'),'_blank');
    else if(a==='add'){
      var em=(g('ad-em').value||'').trim().toLowerCase();
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){say('Digite um e-mail válido.');return}
      try{await ctx.F.setDoc(ctx.F.doc(ctx.db,'owners',em),{t:Date.now(),por:eu});g('ad-em').value='';say('Administrador adicionado. Ele já pode entrar com esse e-mail.')}
      catch(er){say('Não consegui adicionar. Confira se as regras novas do Firebase foram publicadas.')}
    }else if(a==='rem'){
      if(!confirm('Remover o acesso de '+b.dataset.em+'?'))return;
      try{await ctx.F.deleteDoc(ctx.F.doc(ctx.db,'owners',b.dataset.em));say('Acesso removido.')}catch(er){say('Não consegui remover.')}
    }
  });
  setInterval(function(){if(ctx&&!dono)checar()},10000);
  window.__fb.then(function(x){
    if(!x)return;ctx=x;
    x.Au.onAuthStateChanged(x.auth,function(u){if(un){un();un=null}lista={};dono=false;checar()});
  });
  pintar();
})();

/* Resumo: marcar cada venda como "com nota fiscal" e/ou "serviço" (usado no relatório mensal) */
(function(){
  var res=document.getElementById('res');if(!res)return;
  function marca(){
    res.querySelectorAll('.row').forEach(function(r){
      if(r.querySelector('.fl3'))return;
      var c=r.querySelector('button[data-a="cancel"]');if(!c)return;
      var s=S.sales.find(function(x){return x.id===c.dataset.id});if(!s)return;
      var d=document.createElement('div');d.className='fl3';d.style.cssText='display:flex;gap:16px;flex-wrap:wrap';
      d.innerHTML='<button class="del" type="button" style="color:var(--br)" data-fl="nf" data-id="'+s.id+'">Com nota fiscal: '+(s.nf?'sim':'não')+'</button><button class="del" type="button" style="color:var(--br)" data-fl="srv" data-id="'+s.id+'">Serviço: '+(s.srv?'sim':'não')+'</button>';
      c.before(d);
    });
  }
  res.addEventListener('click',function(e){
    var b=e.target.closest('button[data-fl]');if(!b)return;
    var s=S.sales.find(function(x){return x.id===b.dataset.id});if(!s)return;
    s[b.dataset.fl]=!s[b.dataset.fl];save();render();
  });
  new MutationObserver(marca).observe(res,{childList:true});marca();
})();

/* Memória do navegador: as fotos dos produtos saem do armazenamento principal e o painel avisa se não conseguir salvar */
(function(){
  try{if(localStorage.getItem(KEY))localStorage.removeItem('lojinha_v2')}catch(e){}
  var DBN='pe_img',ST='kv',timer=null,pronto=false;
  function abre(){return new Promise(function(ok,no){var q=indexedDB.open(DBN,1);q.onupgradeneeded=function(){q.result.createObjectStore(ST)};q.onsuccess=function(){ok(q.result)};q.onerror=function(){no(q.error)}})}
  function lerImgs(){return abre().then(function(db){return new Promise(function(ok){var t=db.transaction(ST).objectStore(ST).get('imgs');t.onsuccess=function(){ok(t.result||null)};t.onerror=function(){ok(null)}})}).catch(function(){return null})}
  function gravaImgs(m){return abre().then(function(db){db.transaction(ST,'readwrite').objectStore(ST).put(m,'imgs')}).catch(function(){})}
  function avisaCheia(){
    if(document.getElementById('pe-cheio'))return;
    var b=document.createElement('div');b.id='pe-cheio';
    b.style.cssText='position:fixed;left:10px;right:10px;top:10px;z-index:90;background:#b3201f;color:#fff;border-radius:14px;padding:12px 14px;font-weight:700;font-size:14px';
    b.textContent='A memória do navegador está cheia: as últimas mudanças NÃO estão sendo salvas neste celular. Baixe um backup na aba Estoque e me avise.';
    document.body.appendChild(b);
  }
  var orig=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
    if(k===KEY&&typeof v==='string'){
      try{
        var o=JSON.parse(v),m={},n=0;
        (o.products||[]).forEach(function(p){if(p.img){m[p.id]=p.img;delete p.img;n++}});
        v=JSON.stringify(o);
        if(pronto||n){clearTimeout(timer);timer=setTimeout(function(){gravaImgs(m)},600)}
      }catch(e){}
    }
    try{return orig.call(this,k,v)}catch(e){if(k===KEY)avisaCheia();throw e}
  };
  lerImgs().then(function(m){
    if(m){var ch=false;S.products.forEach(function(p){if(!p.img&&m[p.id]){p.img=m[p.id];ch=true}});if(ch)try{render()}catch(e){}}
    pronto=true;
  });
  function uso(){
    var el=document.getElementById('pe-mem'),bk=document.getElementById('bkst');
    if(!el&&bk&&bk.parentNode){el=document.createElement('div');el.id='pe-mem';el.className='mut';bk.parentNode.appendChild(el)}
    if(!el)return;
    var t=0;try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);t+=(k.length+String(localStorage.getItem(k)).length)*2}}catch(e){}
    el.textContent='Memória do navegador usada: '+(t/1048576).toFixed(1).replace('.',',')+' MB de uns 5 MB.';
  }
  setInterval(uso,10000);setTimeout(uso,1500);
})();
