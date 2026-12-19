'use strict';
/* ---------- salvar tudo: autosave, posição, conversas, bolsa, segredos ---------- */
window.extraSave=function(){
  return{px:(P.car||P).x,pz:(P.car||P).z,
    threads:THREADS.filter(t=>t.cid!=='seguro'&&t.cid!=='mec').map(t=>({cid:t.cid,msgs:t.msgs.slice(-25),unread:t.unread})),
    posts:POSTS.slice(0,8).map(q=>({...q})),prices:Object.fromEntries(STOCKS.map(x=>[x.id,x.p])),
    dead:ROSTER.filter(q=>q.dead).map(q=>({id:q.id,day:q.day,where:q.where,cause:q.cause})),
    atms:ATMOBJS.map(a=>a.cd?'1':'0').join(''),cams:CAMOBJS.map(c=>c.dead?'1':'0').join(''),unread:{gram:unread.gram,zap:unread.zap}};
};
(function restore(){
  try{
    if(S.threads)for(const t of S.threads)if(!THREADS.find(x=>x.cid===t.cid))THREADS.push({cid:t.cid,msgs:t.msgs,opts:null,unread:t.unread||0,typing:0});
    if(S.posts)for(const q of S.posts)POSTS.push(q);
    if(S.prices)for(const x of STOCKS)if(S.prices[x.id])x.p=S.prices[x.id];
    if(S.dead)for(const d of S.dead){const q=ROSTER[d.id];if(q){q.dead=1;q.day=d.day;q.where=d.where;q.cause=d.cause}}
    if(S.atms)ATMOBJS.forEach((a,i)=>{if(S.atms[i]==='1')a.cd=1});
    if(S.cams)CAMOBJS.forEach((c,i)=>{if(S.cams[i]==='1'){c.dead=true;c.led.material=ledOff;c.mesh.rotation.x=.7}});
    if(S.unread)Object.assign(unread,S.unread);
    if(typeof S.px==='number'&&Math.abs(S.px)<2500&&Math.abs(S.pz)<2500){P.x=S.px;P.z=S.pz;P.y=Math.max(gh(P.x,P.z),SEA)}
  }catch(e){}
})();
let asT=20;HOOKS.push(dt=>{if((asT-=dt)<=0){asT=20;save()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});

/* ---------- partida ---------- */
initFixed();
for(const g of ['Mouse0'])void g;
$('creditsBtn').addEventListener('click',()=>$('creditsBox').classList.toggle('hidden'));
const menuSettings=$('menuSettings');
function drawMenuSettings(){menuSettings.innerHTML=`<label>Qualidade gráfica <select id="menuGfx">${['Muito baixo','Baixo','Médio','Alto','Ultra'].map((n,i)=>`<option value="${i}" ${i===window.GFX?'selected':''}>${n}</option>`).join('')}</select></label><label>Volume <input id="menuVol" type="range" min="0" max="100" value="${VOL*100}"></label><button id="menuVoice" class="ghost">Voz: ${VOICE?'ligada':'desligada'}</button>`;}
$('settingsBtn').addEventListener('click',()=>{menuSettings.classList.toggle('hidden');drawMenuSettings()});
menuSettings.addEventListener('change',e=>{if(e.target.id==='menuGfx')setGfx(+e.target.value)});
menuSettings.addEventListener('input',e=>{if(e.target.id==='menuVol'){VOL=+e.target.value/100;saveAudio()}});
menuSettings.addEventListener('click',e=>{if(e.target.id==='menuVoice'){VOICE=!VOICE;saveAudio();drawMenuSettings()}});
let initialGfx=mobile?2:3;try{const g=localStorage.getItem('lpc.graphics');if(g!==null&&/^[0-4]$/.test(g))initialGfx=+g}catch(_){}setGfx(initialGfx);
window.__boot();
