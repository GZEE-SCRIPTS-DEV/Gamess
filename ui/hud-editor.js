'use strict';
/* ---------- editor de botões e HUD (posição, tamanho e opacidade) ---------- */
const UIG={stick:'#stick',btns:'.btns',steer:'#carctl .steer',pedals:'#carctl .pedals',map:'#map',bars:'#bars'};
let UIS={g:{},sc:1,op:1};try{UIS=Object.assign(UIS,JSON.parse(localStorage.lpc_ui||'{}'))}catch(e){}
PLANE_INV=!!UIS.inv;
const saveUI=()=>{try{localStorage.lpc_ui=JSON.stringify(UIS)}catch(e){}};
function applyUI(){
  for(const k in UIG){const el=document.querySelector(UIG[k]);if(!el)continue;const g=UIS.g[k]||{x:0,y:0,s:1};el.style.transform=`translate(${g.x}px,${g.y}px) scale(${g.s*UIS.sc})`}
  document.documentElement.style.setProperty('--uiop',UIS.op);
}
let selK=null,drag=null;
function startEdit(){closePanel();document.body.classList.add('editui');$('uibar').classList.remove('hidden');selK=null;$('uisel').textContent='Toque num grupo e arraste para mover'}
function endEdit(){document.body.classList.remove('editui');$('uibar').classList.add('hidden');for(const k in UIG){const el=document.querySelector(UIG[k]);if(el)el.classList.remove('uisel')}saveUI()}
document.addEventListener('pointerdown',e=>{
  if(!document.body.classList.contains('editui')||e.target.closest('#uibar'))return;
  const k=Object.keys(UIG).find(k=>{const el=document.querySelector(UIG[k]);return el&&el.contains(e.target)});
  if(!k)return;e.stopImmediatePropagation();e.preventDefault();selK=k;
  for(const q in UIG){const el=document.querySelector(UIG[q]);if(el)el.classList.toggle('uisel',q===k)}
  const g=UIS.g[k]=UIS.g[k]||{x:0,y:0,s:1};drag={k,x:e.clientX,y:e.clientY,g:{...g}};$('uisel').textContent='Selecionado: '+({stick:'analógico',btns:'botões de ação',steer:'setas do carro',pedals:'pedais',map:'minimapa',bars:'vida e arma'})[k];$('uisz').value=g.s*100;
},true);
document.addEventListener('pointermove',e=>{if(!drag)return;const g=UIS.g[drag.k];g.x=drag.g.x+e.clientX-drag.x;g.y=drag.g.y+e.clientY-drag.y;applyUI()});
document.addEventListener('pointerup',()=>{if(drag){drag=null;saveUI()}});
$('uisz').addEventListener('input',e=>{if(!selK)return;(UIS.g[selK]=UIS.g[selK]||{x:0,y:0,s:1}).s=e.target.value/100;applyUI()});
$('uidone').addEventListener('click',endEdit);$('uireset').addEventListener('click',()=>{UIS.g={};UIS.sc=1;UIS.op=1;applyUI();saveUI()});
applyUI();

