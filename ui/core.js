'use strict';
/* ===== INTERFACE: tela inicial, menu de pausa com mapa, tela cheia, botões contextuais, celular ===== */
window.VOL=1;window.VOICE=true;
try{const a=JSON.parse(localStorage.getItem('lpc.audio')||'null');if(a){if(Number.isFinite(a.volume))VOL=Math.max(0,Math.min(1,a.volume));if(typeof a.voice==='boolean')VOICE=a.voice}}catch(_){}
function saveAudio(){try{localStorage.setItem('lpc.audio',JSON.stringify({volume:VOL,voice:VOICE}))}catch(_){}}
const _beep=beep;beep=(f,d,t,v)=>_beep(f,d,t,(v??.05)*VOL);
const _nb=nb;nb=(d,v,f,q)=>_nb(d,v*VOL,f,q);
const _speak=speak;speak=function(t,f){if(VOICE===false){const r=$('radio');r.textContent='RÁDIO · '+t;r.style.opacity=1;clearTimeout(speak.h2);speak.h2=setTimeout(()=>r.style.opacity=0,6500);return}_speak(t,f)};
/* teclado digitando num campo não aciona o jogo */
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')e.stopImmediatePropagation()},true);
addEventListener('keyup',e=>{if(e.target&&e.target.tagName==='INPUT')e.stopImmediatePropagation()},true);

/* ---------- tela cheia automática ao deitar o celular ---------- */
const isLand=()=>matchMedia('(orientation:landscape)').matches;
function tryFS(){const e=document.documentElement;if(document.fullscreenElement||!e.requestFullscreen)return;try{e.requestFullscreen({navigationUI:'hide'}).then(()=>{try{screen.orientation.lock('landscape')}catch(_){}}).catch(()=>{})}catch(_){}}
addEventListener('orientationchange',()=>setTimeout(()=>{if(started&&isLand())tryFS()},200));
addEventListener('resize',()=>{if(started&&mobile&&isLand())tryFS()});
document.addEventListener('touchend',()=>{if(started&&mobile&&isLand()&&!document.fullscreenElement)tryFS()},{passive:true});

/* ---------- tela inicial (câmera orbitando a ilha) ---------- */
let menuT=0;
const _uc3=updCam;
updCam=function(dt){
  if(!started){menuT+=dt;const a=menuT*.05,R=1100;camera.position.set(Math.cos(a)*R*.75,300+Math.sin(menuT*.1)*40,Math.sin(a)*R*.75);camera.lookAt(0,10,0);night=setTime(16.5*60+menuT*4,0,0);updWorld(dt);return}
  _uc3(dt);
};
$('play').addEventListener('click',()=>{
  const nm=($('pname').value||'').trim();if(nm){S.name=nm.slice(0,16);ROSTER[0].name=S.name;ROSTER[0].handle='@'+S.name.toLowerCase().replace(/[^a-z]+/g,'_')}
  document.body.classList.add('playing');tryFS();save();
});
$('newgame').addEventListener('click',()=>{if(confirm('Apagar o progresso salvo e começar um novo jogo?')){try{localStorage.removeItem('lpc');localStorage.removeItem('lpc.story')}catch(e){}location.reload()}});
$('howto').addEventListener('click',()=>$('howbox').classList.toggle('hidden'));
$('pname').value=S.name&&S.name!=='Low'?S.name:'';
try{$('play').textContent=localStorage.lpc?'SINGLE PLAYER — CONTINUAR':'SINGLE PLAYER'}catch(e){}

/* ---------- menu de pausa (abre ao tocar no minimapa ou com M / Tab / Esc) ---------- */
let ptab='map';
function showTab(t){
  ptab=t;document.querySelectorAll('.ptabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  $('pmap').classList.toggle('hidden',t!=='map');$('pbody').classList.toggle('hidden',t==='map');if(t!=='map')$('pbody').innerHTML=pauseBody(t);
}
function pauseBody(t){
  if(t==='items'){
    let h=`<div class="row"><span>Dinheiro</span><b>${money(S.money)}</b></div><div class="row"><span>Banco</span><b>${money(S.bank)}</b></div><div class="row"><span>Dia do jogo</span><b>${Math.floor(tod/1440)+1} · ${clockStr()}</b></div>`;
    h+='<h3>Armas</h3>'+S.weapons.map(w=>`<button data-pa="eq" data-v="${w}" class="${S.cur===w?'sel':''}">${WEAPONS[w].n}${WEAPONS[w].melee?'':' · '+S.ammo[w]}</button>`).join('');
    h+=`<h3>Colete · ${Math.round(S.armor)}/100</h3>`+(S.vests.length?S.vests.map((l,i)=>`<button data-pa="vest" data-v="${i}">${VESTS[l][0]}</button>`).join(''):'<div class="dim">Nenhum colete na mochila (máx. 5). Compre na loja de armas.</div>');
    h+='<h3>Lanches</h3>'+(SNACKS.some(s=>S.bag[s[0]]>0)?SNACKS.filter(s=>S.bag[s[0]]>0).map(s=>`<button data-pa="eat" data-v="${s[0]}">${s[1]} ×${S.bag[s[0]]} · +${s[2]}</button>`).join(''):'<div class="dim">Sem lanches. Compre na Lojinha 24h.</div>');
    if(RAP)h+=`<h3>Ficha policial</h3><div class="dim">${describe(RAP)}. Expira em ${5-(Math.floor(tod/1440)-RAP.day)} dia(s).</div>`;
    return h;
  }
  if(t==='opts'){
    return `<h3>Som</h3><div class="row"><span>Volume dos efeitos</span><input type="range" min="0" max="100" value="${VOL*100}" data-pa="vol"></div>
    <div class="row"><span>Voz da polícia</span><button data-pa="voice">${VOICE?'Ligada':'Desligada'}</button></div>
    <h3>Gráficos</h3><div>${['Muito baixo','Baixo','Médio','Alto','Ultra'].map((q,i)=>`<button data-pa="gfx" data-v="${i}" class="${(window.GFX??2)===i?'sel':''}">${q}</button>`).join('')}</div>
    <h3>Botões e HUD</h3>
    <div class="row"><span>Tamanho geral</span><input type="range" min="60" max="160" value="${UIS.sc*100}" data-pa="uisc"></div>
    <div class="row"><span>Opacidade</span><input type="range" min="25" max="100" value="${UIS.op*100}" data-pa="uiop"></div>
    <div><button data-pa="uiedit" class="sel">Editar posição e tamanho</button><button data-pa="uireset">Restaurar layout</button></div>
    <div class="row"><span>Avião: inverter o analógico</span><button data-pa="pinv">${PLANE_INV?'Invertido':'Normal'}</button></div>
    <h3>Tela</h3><button data-pa="fs">Tela cheia</button>`;
  }
  if(t==='help'){
    return `<div class="dim" style="line-height:1.7"><b>Andar</b> WASD · <b>Correr</b> Shift · <b>Pular</b> Espaço · <b>Câmera</b> mouse · <b>V</b> 1ª pessoa<br><b>Atirar</b> clique · <b>Roda de armas</b> segure Q · <b>Colete</b> B · <b>Lanche</b> H<br><b>Veículo</b> E · <b>Buzina</b> G · <b>Moto</b>: Espaço dá grau · <b>Avião</b>: W/S motor, Espaço sobe, Shift desce<br><b>Celular</b> P · <b>Mapa/Pausa</b> M, Tab, Esc ou toque no minimapa<br><b>Interagir</b> F (lojas, bancos, missões)<br><br>Dica: longe demais da ilha pelo mar, avião ou barco, o motor falha e há tubarões.</div>`;
  }
  if(t==='secrets'){
    return `<div class="dim">Segredos encontrados: ${S.eggs.length}/6 · Peças da nave: ${S.parts.length}/8</div>`+Object.entries(EGGS).map(([k,n])=>`<div class="row"><span>${S.eggs.includes(k)?n:'???'}</span><b>${S.eggs.includes(k)?'✓':'?'}</b></div>`).join('')+'<div class="dim" style="margin-top:8px">Explore a ilha, as montanhas, o mar e a cidade em diferentes horários.</div>';
  }
  return '';
}
const _rp2=renderPanel;
let mapWas=false;
renderPanel=function(){_rp2();if(panel==='map'){if(!mapWas){mapWas=true;mapZ=2.2;mapC={x:(P.car||P).x,z:(P.car||P).z}}showTab(ptab);buildLegend()}else mapWas=false};
document.querySelectorAll('.ptabs button').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.t)));
function setGfx(q){
  q=Math.max(0,Math.min(4,Math.round(Number(q)||0)));window.GFX=q;
  renderer.setPixelRatio(Math.min(devicePixelRatio,[.65,1,1.5,2,2.5][q]));
  renderer.shadowMap.enabled=q>=3&&!mobile;sun.castShadow=q>=3&&!mobile;resize();
  try{localStorage.setItem('lpc.graphics',String(q))}catch(_){}
}
$('pbody').addEventListener('click',e=>{
  const b=e.target.closest('[data-pa]');if(!b)return;const a=b.dataset.pa,v=b.dataset.v;
  if(a==='eq')S.cur=v;else if(a==='vest')equipVest(+v);else if(a==='eat'){const s=SNACKS.find(x=>x[0]===v);if(S.bag[v]>0&&S.hp<100){S.bag[v]--;S.hp=Math.min(100,S.hp+s[2]);say(s[1]+' · +'+s[2])}}
  else if(a==='voice'){VOICE=!VOICE;saveAudio()}else if(a==='gfx')setGfx(+v);else if(a==='fs')tryFS();
  else if(a==='pinv'){PLANE_INV=!PLANE_INV;UIS.inv=PLANE_INV;saveUI()}
  else if(a==='uiedit'){startEdit();return}else if(a==='uireset'){UIS.g={};UIS.sc=1;UIS.op=1;saveUI();applyUI()}
  showTab(ptab);
});
$('pbody').addEventListener('input',e=>{const a=e.target.dataset.pa;if(a==='vol'){VOL=e.target.value/100;saveAudio()}else if(a==='uisc'){UIS.sc=e.target.value/100;applyUI();saveUI()}else if(a==='uiop'){UIS.op=e.target.value/100;applyUI();saveUI()}});
$('psave').addEventListener('click',()=>{save();toast('Jogo salvo')});
$('pquit').addEventListener('click',()=>{save();location.reload()});
/* Tab / I abrem a pausa; perder o ponteiro do mouse também */
addEventListener('keydown',e=>{if((e.code==='Tab'||e.code==='KeyI')&&started){e.preventDefault();e.stopImmediatePropagation();toggleMap()}},true);
document.addEventListener('pointerlockchange',()=>{if(started&&!document.pointerLockElement&&!panel&&!wheelOpen)setTimeout(()=>{if(!document.pointerLockElement&&!panel&&started)toggleMap()},80)});

/* ---------- botões de toque contextuais e HUD ---------- */
HOOKS.push(dt=>{
  const b=document.body;b.classList.toggle('foot',!P.car);
  let near=false;if(!P.car)for(const c of cars)if(!c.dead&&dist2(c,P)<4.5){near=true;break}
  b.classList.toggle('ctxE',near||!!P.car);b.classList.toggle('ctxF',!P.car&&places.some(pl=>dist2(pl,P)<5));
  b.classList.toggle('inplane',!!(P.car&&P.car.t.plane));b.classList.toggle('inmoto',!!(P.car&&P.car.t.moto));
});
const _upd=update;
update=function(dt){if(wheelOpen)dt*=.2;_upd(dt);for(const h of HOOKS)h(dt)};
const _updHUD=updHUD;
updHUD=function(){_updHUD();$('ar').parentElement.style.display=S.armor>0?'block':'none'};

