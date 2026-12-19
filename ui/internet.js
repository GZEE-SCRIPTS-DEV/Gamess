'use strict';
/* ---------- Navegador de verdade: o celular vira e abre um browser ---------- */
let webPage=null,liSel=null,liQ='',wasWeb=false;
const spark=s=>{const mn=Math.min(...s.h),mx=Math.max(...s.h),sc=mx-mn||1;return`<svg width="80" height="26" viewBox="0 0 80 26"><polyline fill="none" stroke="${s.p>=s.h[0]?'#16c784':'#ea3943'}" stroke-width="1.6" points="${s.h.map((v,i)=>(i/(s.h.length-1||1)*80).toFixed(1)+','+(24-(v-mn)/sc*22).toFixed(1)).join(' ')}"/></svg>`};
const SITES={bolsa:['lowstreet.lc/mercado','LowStreet','#16c784'],li:['lifeinvader.lc','Life Invader','#4a7aff'],seg:['lowmotors.lc/seguros','Low Motors','#2f8fff'],cars:['lowcars.lc/ofertas','Lowcars','#e0902a']};
function bust(c,p){const g=c.getContext('2d');g.fillStyle='#223';g.fillRect(0,0,72,72);g.fillStyle=hex(p.shirt);g.fillRect(14,52,44,20);g.fillStyle=hex(p.skin);g.beginPath();g.arc(36,34,18,0,7);g.fill();g.fillStyle=hex(p.hair);if(p.hs!==2)g.fillRect(18,14,36,10);if(p.hs===1){g.fillRect(16,20,6,30);g.fillRect(50,20,6,30)}g.fillStyle='#222';g.fillRect(28,32,4,4);g.fillRect(40,32,4,4);g.fillRect(31,43,10,2)}
function pageHTML(){
  if(!webPage)return `<div class="sp"><div class="logo">Lowgle</div><div class="sbox">Pesquisar na web ou digitar endereço</div><div class="tiles">${Object.entries(SITES).map(([k,v])=>`<button class="tile" data-w="site:${k}"><i style="background:${v[2]}">${v[1][0]}</i><span>${v[1]}</span></button>`).join('')}</div></div>`;
  if(webPage==='bolsa'){
    const tot=STOCKS.reduce((a,x)=>a+(S.stocks[x.id]||0)*x.p,0);
    return `<div class="hero"><div><small>Valor da carteira</small><h1>${money(Math.round(tot))}</h1></div><div><small>Saldo</small><b>${money(S.money)}</b></div></div>
    <div class="grid2">${STOCKS.map(x=>{const ch=(x.p/x.base-1)*100;return`<div class="sc"><div class="sh"><b>${x.id}</b><small>${x.n}</small></div>${spark(x)}<div class="sp"><b>${money(Math.round(x.p*100)/100)}</b><span class="${ch>=0?'up':'dn'}">${ch>=0?'▲':'▼'} ${Math.abs(ch).toFixed(1)}%</span></div><small>${S.stocks[x.id]||0} ações</small><div class="bs"><button data-w="buy:${x.id}:1">Comprar</button><button data-w="buy:${x.id}:10">+10</button><button data-w="sell:${x.id}:1" class="sell">Vender</button></div></div>`}).join('')}</div>
    <h3>Últimas notícias</h3>${NEWS.length?NEWS.map(n=>`<div class="news"><small>Dia ${n.day} · ${n.h}</small><br>${n.t}</div>`).join(''):'<div class="dim">Sem notícias por enquanto.</div>'}`;
  }
  if(webPage==='li'){
    if(liSel!=null){
      const q=ROSTER[liSel],live=personLive(q);
      return `<div class="lib"><b>Life Invader</b></div><div class="prof"><canvas class="av2" data-av="${q.id}" width="72" height="72"></canvas><div><h2>${q.name}</h2><small>${q.handle} · ${q.age} anos · ${q.job}</small></div></div>
      <div class="row2"><span>Status</span><b style="color:${q.dead?'#ea3943':'#16c784'}">${q.dead?'Falecido(a)':q.isYou&&S.wanted?'Procurado(a) pela polícia':'Ativo(a)'}</b></div>
      ${q.dead?`<div class="news">${q.cause} na ${q.where}, no dia ${q.day}.</div>`:live?`<div class="row2"><span>Localização</span><small>${live}</small></div>`:''}
      <div class="row2"><span>Relacionamento</span><small>${q.rel}</small></div><div class="news">${q.isYou?'Novo(a) por aqui. Mantém a ficha limpa... ou quase.':q.bio}</div>
      <h3>Amigos</h3><div class="grid2">${q.friends.map(f=>`<button class="pc" data-w="li:open:${f}"><b>${ROSTER[f].name}</b><small>${ROSTER[f].job}</small></button>`).join('')}</div>`;
    }
    const rs=searchPeople(liQ);
    return `<div class="lib"><b>Life Invader</b><div class="srch"><input id="liq" placeholder="Buscar pessoas ou profissões..." value="${liQ.replace(/"/g,'')}"><button data-w="li:search">Buscar</button></div></div>
    <div class="grid2">${rs.length?rs.map(q=>`<button class="pc ${q.dead?'dead':''}" data-w="li:open:${q.id}"><b>${q.name}</b><small>${q.job} · ${q.age} anos${q.dead?' · falecido(a)':''}</small></button>`).join(''):'<div class="empty">Ninguém encontrado.</div>'}</div>`;
  }
  if(webPage==='seg')return `<div class="hero seg"><div><h1>Low Motors Seguros</h1><small>Proteção para o seu veículo, na estrada ou no mar</small></div></div>
    <div class="grid2"><div class="sc"><b>Colisão</b><small>Cobre danos de batidas e capotamentos</small></div><div class="sc"><b>Explosão</b><small>Incêndio e destruição total</small></div><div class="sc"><b>Afundamento</b><small>Lanchas e aviões que caírem no mar</small></div><div class="sc"><b>Rastreador</b><small>Instalado nas oficinas parceiras</small></div></div>
    <h3>Seus veículos</h3>${S.garage.length?S.garage.map(e=>`<div class="row2"><span>${CARS[e.id].n} · ${e.plate}</span><small>${e.tracker?'rastreador ✓':'sem rastreador'} · ${e.ins?'seguro ✓':'sem seguro'} · ${e.status==='ok'?'ok':e.status==='wreck'?'destruído':'perdido'}</small></div>`).join(''):'<div class="dim">Nenhum veículo registrado.</div>'}
    <div class="news">Para contratar ou recuperar um veículo, fale com a seguradora pelo Lowzap.<br><button data-w="open:zap:seguro" class="primary">Abrir conversa</button></div>`;
  if(webPage==='cars')return `<div class="hero"><div><h1>Lowcars</h1><small>Entrega no seu local (+15%)</small></div></div><div class="grid2">${Object.entries(CARS).map(([k,c])=>`<div class="sc car"><div class="cimg" style="background:${hex(c.c)}"><svg class="ic"><use href="#i-car"/></svg></div><b>${c.n}</b><small>${Math.round(c.max*3.6)} km/h · casco ${c.hp}</small><button data-w="carbuy:${k}">${money(Math.round(c.price*1.15))}</button></div>`).join('')}</div>`;
  return '';
}
function browserHTML(){
  const st=webPage?SITES[webPage]:['start.lc','Nova guia','#8a94a8'];
  return `<div class="br"><div class="br-tabs"><span class="tab"><i style="background:${st[2]}"></i>${st[1]}</span><span class="tab ghost">+</span><button class="x" data-p="close">×</button></div>
  <div class="br-bar"><button data-p="back">‹</button><button data-w="reload">↻</button><div class="url"><svg class="ic sm"><use href="#i-lock"/></svg><b>https://</b>${st[0]}</div><button data-p="home">⌂</button></div>
  <div class="br-page th-${webPage||'start'}">${pageHTML()}</div></div>`;
}
function mechHTML(){
  return '<h2>Mecânico</h2><div class="dim">Com rastreador, o mecânico leva o veículo até você ($150). Seguro e recuperação: Lowzap.</div>'+(S.garage.length?S.garage.map(e=>`<div class="row"><span>${CARS[e.id].n} · ${e.plate}<br><small>${e.tracker?'rastreador ✓':'sem rastreador'} · ${e.ins?'seguro ✓':'sem seguro'} · ${e.status==='ok'?'ok':e.status==='wreck'?'destruído':'perdido'}</small></span>${e.status==='ok'&&e.tracker?`<button data-w="mech:${e.k}">Chamar</button>`:''}</div>`).join(''):'<div class="empty">Você ainda não tem veículos registrados.</div>');
}
function gramHTML(){
  const users=[...new Set(POSTS.map(p=>p.user))].slice(0,8);
  let h='<div class="gr-top"><b class="grl">Lowgram</b><svg class="ic"><use href="#i-heart"/></svg></div>';
  h+='<div class="stories"><div class="st you"><i><b>+</b></i><small>Seu story</small></div>'+users.map(u=>`<div class="st"><i style="background:linear-gradient(135deg,#f9a03c,#e1306c,#833ab4)"><b>${u[1].toUpperCase()}</b></i><small>${u.slice(1,9)}</small></div>`).join('')+'</div>';
  h+=POSTS.length?POSTS.map((p,i)=>`<div class="post"><div class="ph"><span class="av ring" style="background:${p.col}">${p.user[1].toUpperCase()}</span><div><b>${p.user}${p.ver?'<em class="ver">✔</em>':''}</b><small>${p.street}${p.video?' · vídeo':''}</small></div></div><canvas class="ph" data-i="${i}" data-v="${p.video?1:0}" width="280" height="175"></canvas><div class="acts"><button data-w="like:${i}" class="${p.liked?'on':''}"><svg class="ic"><use href="#i-heart"/></svg></button><svg class="ic"><use href="#i-chat"/></svg></div><div class="likes">${p.likes+Math.floor((tod-p.t)*p.rate)+(p.liked?1:0)} curtidas</div><div class="cap"><b>${p.user}</b> ${p.cap}</div>${p.comments.map(c=>`<div class="cm"><b>${HANDLES[(c.length+i)%HANDLES.length]}</b> ${c}</div>`).join('')}<small class="when">há ${Math.max(1,Math.round(tod-p.t))} min</small></div>`).join(''):'<div class="empty">Nenhuma publicação ainda.</div>';
  return h;
}
renderPhone=function(){
  const ph=$('phone'),web=phoneApp==='web';
  ph.classList.toggle('land',web);
  if(web&&!wasWeb){ph.classList.add('turn');setTimeout(()=>ph.classList.remove('turn'),600)}wasWeb=web;
  let h=`<div class="ph-top"><span>${clockStr()}</span><span>Lowphone</span></div><div class="ph-body ${web?'webb':''}">`;
  const badge=n=>n?`<em>${n}</em>`:'';
  if(!phoneApp){
    h+=`<div class="apps"><button data-p="gram" class="app"><i class="ai gram"><svg class="ic"><use href="#i-cam"/></svg></i><b>Lowgram</b>${badge(unread.gram)}</button><button data-p="zap" class="app"><i class="ai zap"><svg class="ic"><use href="#i-chat"/></svg></i><b>Lowzap</b>${badge(unread.zap)}</button><button data-p="web" class="app"><i class="ai web"><svg class="ic"><use href="#i-globe"/></svg></i><b>Navegador</b></button><button data-p="mech" class="app"><i class="ai mech"><svg class="ic"><use href="#i-wrench"/></svg></i><b>Mecânico</b></button></div>`;
  }else if(phoneApp==='gram')h+=gramHTML();
  else if(web)h+=browserHTML();
  else if(phoneApp==='mech')h+=mechHTML();
  else if(!phoneChat){
    h+='<h2 class="zp">Lowzap</h2>'+(THREADS.length?THREADS.map(t=>{const c=CONTACTS[t.cid],l=t.msgs[t.msgs.length-1];return`<button class="thr" data-p="t:${t.cid}"><span class="av" style="background:${c.c}">${c.n[0]}</span><span><b>${c.n}</b><small>${l?l.t:''}</small></span>${t.unread?`<em>${t.unread}</em>`:''}</button>`}).join(''):'<div class="empty">Nenhuma conversa ainda.</div>');
  }else{
    const t=thread(phoneChat),c=CONTACTS[phoneChat];
    h+=`<h2 class="zp">${c.n}</h2><div class="chat" id="chat">`+t.msgs.map(m=>`<div class="b ${m.f}">${m.t}</div>`).join('')+(t.typing?'<div class="b n typing">digitando…</div>':'')+'</div><div class="opts">'+(t.opts&&!t.typing?t.opts.map((o,i)=>`<button data-o="${i}">${o.t}</button>`).join(''):'')+'</div>';
  }
  h+='</div>'+(web?'':'<div class="ph-nav"><button data-p="back">Voltar</button><button data-p="home">Início</button><button data-p="close">Fechar</button></div>');
  ph.innerHTML=h;const ch=$('chat');if(ch)ch.scrollTop=ch.scrollHeight;
  document.querySelectorAll('#phone canvas.av2').forEach(c=>bust(c,ROSTER[+c.dataset.av]));
  if(phoneApp==='gram')paintFeed();
};
$('phone').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;e.stopPropagation();
  const p=b.dataset.p,w=b.dataset.w,o=b.dataset.o;
  if(o!==undefined)zapReply(phoneChat,+o);
  else if(p==='gram'){phoneApp='gram';unread.gram=0}
  else if(p==='zap'){phoneApp='zap';phoneChat=null}
  else if(p==='web'){phoneApp='web';webPage=null;liSel=null}
  else if(p==='mech')phoneApp='mech';
  else if(p&&p.startsWith('t:')){phoneChat=p.slice(2);const t=thread(phoneChat);unread.zap=Math.max(0,unread.zap-t.unread);t.unread=0;if(phoneChat==='seguro'||phoneChat==='mec')svcMenu(phoneChat)}
  else if(p==='back'){if(phoneApp==='web'){if(liSel!=null)liSel=null;else if(webPage)webPage=null;else phoneApp=null}else if(phoneChat)phoneChat=null;else phoneApp=null}
  else if(p==='home'){phoneApp=null;phoneChat=null;webPage=null;liSel=null}
  else if(p==='close'){closePanel();return}
  else if(w){
    const a=w.split(':');
    if(a[0]==='site'){webPage=a[1];liSel=null}
    else if(a[0]==='buy')buyStock(a[1],+a[2]);else if(a[0]==='sell')sellStock(a[1],+a[2]);
    else if(a[0]==='li'){if(a[1]==='search'){const i=$('liq');liQ=i?i.value:''}else liSel=+a[2]}
    else if(a[0]==='mech'){const en=S.garage.find(x=>String(x.k)===a[1]);if(en)callMechanic(en)}
    else if(a[0]==='carbuy'){const id=a[1],pr=Math.round(CARS[id].price*1.15);if(pay(pr)){const en=newEntry(id);toast('Pedido confirmado. Entrega em instantes...');setTimeout(()=>deliverNear(en),6000);save()}}
    else if(a[0]==='like'){const q=POSTS[+a[1]];if(q)q.liked=!q.liked}
    else if(a[0]==='open'){phoneApp='zap';phoneChat=a[2];svcMenu(a[2])}
  }
  renderPhone();
},true);
$('phone').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='liq'){liQ=e.target.value;renderPhone()}});
svcInit();

