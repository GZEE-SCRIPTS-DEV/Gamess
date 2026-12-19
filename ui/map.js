'use strict';
/* ---------- mapa com zoom, arrastar e legenda ---------- */
let mapZ=2.2,mapC={x:0,z:0};const mapSpan=()=>2*MAPR/mapZ,ptrs=new Map();let pinch0=1;
const CATN={deal:'Concessionárias',used:'Lojas de carros',gun:'Lojas de armas',hosp:'Hospitais',pol:'Delegacias',bank:'Bancos',cloth:'Lojas de roupas',food:'Lanchonetes',conv:'Lojinhas 24h',work:'Oficinas',seg:'Seguradora',m:'Contatos de missão',hangar:'Aeroporto',marina:'Marina'};
drawBig=function(){
  const c=bctx,W=bm.width,H=bm.height,sp=mapSpan();
  mapC.x=clamp(mapC.x,-MAPR+sp/2,MAPR-sp/2);mapC.z=clamp(mapC.z,-MAPR+sp/2,MAPR-sp/2);
  const x0=mapC.x-sp/2,z0=mapC.z-sp/2,X=x=>(x-x0)/sp*W,Y=z=>(z-z0)/sp*H;
  c.clearRect(0,0,W,H);c.drawImage(MB,(x0+MAPR)*MS,(z0+MAPR)*MS,sp*MS,sp*MS,0,0,W,H);
  c.font='bold 10px sans-serif';c.textAlign='center';c.lineJoin='round';
  if(mapZ>=3.2){c.font='9px sans-serif';c.fillStyle='rgba(255,255,255,.85)';c.textAlign='left';
    for(let i=0;i<=N;i++){const x=X(XS[i]);if(x>0&&x<W){c.save();c.translate(x+2,H*.5);c.rotate(Math.PI/2);c.fillText(NS[i],-30,0);c.restore()}const y=Y(ZS[i]);if(y>0&&y<H)c.fillText(EW[i],W*.35,y-2)}
    c.textAlign='center';c.font='bold 10px sans-serif'}
  const ic=Math.min(12,5+mapZ*1.3);
  for(const pl of places){const x=X(pl.x),y=Y(pl.z);if(x<-20||y<-20||x>W+20||y>H+20)continue;drawIcon(c,pl.ic,x,y,pl.id==='m'?ic*.75:ic,hex(pl.c));
    if(mapZ>=2.4&&pl.id!=='m'){c.lineWidth=3;c.strokeStyle='#000';c.strokeText(pl.n,x,y+ic*1.3+9);c.fillStyle='#fff';c.fillText(pl.n,x,y+ic*1.3+9)}}
  for(const q of cars)if(q.kind==='police'&&!q.dead)drawIcon(c,'siren',X(q.x),Y(q.z),5,(performance.now()/250|0)%2?'#f33':'#39f');
  const ep=evPos();if(ep)drawIcon(c,EV.type==='chase'?'siren':'alert',X(ep.x),Y(ep.z),9,'#ff6a00');
  if(M){const q=stagePos();drawIcon(c,'star',X(q.x),Y(q.z),9,'#e0b000')}
  if(GPS){c.strokeStyle='#2de2ff';c.lineWidth=2;c.setLineDash([6,4]);c.beginPath();c.moveTo(X((P.car||P).x),Y((P.car||P).z));c.lineTo(X(GPS.x),Y(GPS.z));c.stroke();c.setLineDash([]);drawIcon(c,'alert',X(GPS.x),Y(GPS.z),8,'#2de2ff')}
  const q=P.car||P,h=P.car?P.car.h:P.h;c.save();c.translate(X(q.x),Y(q.z));c.rotate(Math.atan2(Math.sin(h),-Math.cos(h)));
  c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.moveTo(0,-11);c.lineTo(8,9);c.lineTo(0,5);c.lineTo(-8,9);c.closePath();c.fill();c.stroke();c.restore();
  c.fillStyle='rgba(0,0,0,.5)';c.fillRect(8,H-24,70,16);c.fillStyle='#fff';c.font='10px sans-serif';c.textAlign='left';c.fillText('Zoom '+mapZ.toFixed(1)+'x',12,H-12);
};
function buildLegend(){
  const lg=$('legend');if(!lg)return;const q=P.car||P;let h='';
  if(typeof storyActive!=='undefined'&&storyActive&&chapter<chapters.length){const t=storyTarget();h+=`<div class="lg mis"><b>HISTÓRIA</b><div>${chapters[chapter][0]}</div><small>${Math.round(Math.hypot(t.x-q.x,t.z-q.z))} m</small> <button data-lg="story">Localizar</button></div>`;}
  if(M){const pp=stagePos();h+=`<div class="lg mis"><b>MISSÃO</b><div>${M.title}</div><small>${M.stages[M.i].t}<br>${Math.round(Math.hypot(pp.x-q.x,pp.z-q.z))} m · ${Math.max(0,M.time|0)}s · $${M.reward}</small></div>`}
  else if(PM)h+='<div class="lg mis"><b>MISSÃO</b><small>Responda a mensagem no Lowzap</small></div>';
  else h+='<div class="lg mis"><b>MISSÃO</b><small>Nenhuma. Procure os pontos amarelos.</small></div>';
  if(GPS)h+=`<div class="lg"><b>GPS</b> <small>${Math.round(Math.hypot(GPS.x-q.x,GPS.z-q.z))} m</small> <button data-lg="clr">limpar</button></div>`;
  const by={};places.forEach((p,i)=>{(by[p.id]=by[p.id]||[]).push([p,i])});
  for(const id in by){h+=`<div class="lgh">${CATN[id]||id}</div>`+by[id].sort((a,b)=>Math.hypot(a[0].x-q.x,a[0].z-q.z)-Math.hypot(b[0].x-q.x,b[0].z-q.z)).map(([p,i])=>`<button class="lgp" data-lgp="${i}"><i style="background:${hex(p.c)}"></i><span>${p.n}</span><small>${Math.round(Math.hypot(p.x-q.x,p.z-q.z))} m</small></button>`).join('')}
  lg.innerHTML=h;
}
$('legend').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.lg==='story'){const t=storyTarget();mapC={x:t.x,z:t.z};mapZ=5;storyGPS()}
  else if(b.dataset.lg==='clr'){GPS=null;gpsM.visible=false}
  else if(b.dataset.lgp!==undefined){const p=places[+b.dataset.lgp];mapC={x:p.x,z:p.z};mapZ=Math.max(mapZ,3.5);if(!GPS||Math.hypot(GPS.x-p.x,GPS.z-p.z)>14)setGPS(p.x,p.z)}
  buildLegend();
});
setInterval(()=>{if(panel==='map'&&ptab==='map')buildLegend()},1000);
const wpos=e=>{const r=bm.getBoundingClientRect(),sp=mapSpan();return{x:mapC.x+((e.clientX-r.left)/r.width-.5)*sp,z:mapC.z+((e.clientY-r.top)/r.height-.5)*sp}};
function zoomAt(e,f){const w=wpos(e),r=bm.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,pz=(e.clientY-r.top)/r.height-.5;mapZ=clamp(mapZ*f,1,10);const sp=mapSpan();mapC={x:w.x-px*sp,z:w.z-pz*sp}}
bm.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e,e.deltaY<0?1.25:.8)},{passive:false});
bm.addEventListener('pointerdown',e=>{ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false});try{bm.setPointerCapture(e.pointerId)}catch(_){}if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y)/mapZ}});
bm.addEventListener('pointermove',e=>{
  const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(Math.hypot(e.clientX-p.sx,e.clientY-p.sy)>6)p.moved=true;
  if(ptrs.size===2){const[a,b]=[...ptrs.values()];mapZ=clamp(Math.hypot(a.x-b.x,a.y-b.y)/pinch0,1,10);return}
  if(p.moved){const r=bm.getBoundingClientRect(),sp=mapSpan();mapC.x-=dx/r.width*sp;mapC.z-=dy/r.height*sp}
});
const mapUp=e=>{const p=ptrs.get(e.pointerId);if(!p)return;ptrs.delete(e.pointerId);if(!p.moved&&ptrs.size===0&&e.type==='pointerup'){const w=wpos(e);setGPS(w.x,w.z);buildLegend()}};
bm.addEventListener('pointerup',mapUp);bm.addEventListener('pointercancel',mapUp);
$('mzi').addEventListener('click',()=>{mapZ=clamp(mapZ*1.35,1,10)});$('mzo').addEventListener('click',()=>{mapZ=clamp(mapZ/1.35,1,10)});
$('mzc').addEventListener('click',()=>{mapC={x:(P.car||P).x,z:(P.car||P).z};mapZ=2.5});

