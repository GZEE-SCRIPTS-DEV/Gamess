'use strict';
/* ===== JOGO: estado, entidades, IA, combate, missões, UI ===== */
const $=id=>document.getElementById(id);
const keys={},once={},tv={x:0,y:0},look={yaw:0,pitch:.35,idle:9};
const hit=k=>{const v=once[k];once[k]=0;return v};
const dist2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

/* ---------- dados ---------- */
const WEAPONS={
  fist:{n:'Punhos',dmg:22,rate:.45,melee:1},
  pistol:{n:'Pistola',dmg:26,rate:.32,price:600,pack:24,spread:.008},
  rifle:{n:'Fuzil',dmg:15,rate:.1,price:2800,pack:60,spread:.025,auto:1}
};
const CARS={
  hatch:{n:'Compacto',c:0xe8b030,max:26,acc:14,hp:100,price:1200},
  sedan:{n:'Sedan',c:0x3b6fd0,max:31,acc:16,hp:110,price:2500},
  truck:{n:'Picape',c:0x3a7a4a,max:30,acc:16,hp:170,price:3800},
  sport:{n:'Esportivo',c:0xd02030,max:44,acc:26,hp:90,price:8000}
};
const POLICE={n:'Viatura',c:0xf4f4f4,max:38,acc:24,hp:130};
const S={money:400,hp:100,wanted:0,weapons:['fist','pistol'],cur:'pistol',ammo:{pistol:24,rifle:0},med:1,owned:[]};
try{Object.assign(S,JSON.parse(localStorage.lpc||'{}'));S.hp=100;S.wanted=0}catch(e){}
const save=()=>{try{localStorage.lpc=JSON.stringify({money:S.money,weapons:S.weapons,cur:S.cur,ammo:S.ammo,med:S.med,owned:S.owned})}catch(e){}};

/* ---------- áudio simples ---------- */
let AC;function beep(f,d,type='square',v=.05){try{AC=AC||new AudioContext();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}

/* ---------- modelos low-poly ---------- */
function mk(w,h,d,c,x,y,z,p){const m=new THREE.Mesh(BOX,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=!mobile;if(p)p.add(m);return m}
function limb(p,x,y,w,h,c){const g=new THREE.Group();g.position.set(x,y,0);mk(w,h,w,c,0,-h/2,0,g);p.add(g);return g}
function makeHuman(shirt,pants,skin){
  const g=new THREE.Group();
  mk(.6,.75,.35,shirt,0,1.25,0,g);mk(.3,.3,.3,skin,0,1.8,0,g);
  g.l1=limb(g,-.15,.85,.22,.85,pants);g.l2=limb(g,.15,.85,.22,.85,pants);
  g.a1=limb(g,-.42,1.6,.18,.7,shirt);g.a2=limb(g,.42,1.6,.18,.7,shirt);
  g.gun=mk(.1,.12,.5,0x111111,0,-.6,.25,g.a2);g.gun.visible=false;
  scene.add(g);return g;
}
const WG=new THREE.CylinderGeometry(.42,.42,.3,10).rotateZ(Math.PI/2),wm=new THREE.MeshLambertMaterial({color:0x151515});
function makeCar(c,police){
  const g=new THREE.Group();
  mk(2,.7,4.3,c,0,.75,0,g);mk(1.7,.6,2.3,police?0x1a1f2e:0x9cc4e4,0,1.4,-.2,g);
  if(police){mk(2.02,.25,4.32,0x14182a,0,.6,0,g);g.red=mk(.5,.2,.4,0xff2020,-.4,1.8,-.2,g);g.blu=mk(.5,.2,.4,0x2050ff,.4,1.8,-.2,g)}
  mk(.45,.2,.1,0xffffcc,-.65,.8,2.16,g);mk(.45,.2,.1,0xffffcc,.65,.8,2.16,g);
  mk(.45,.2,.1,0xaa1111,-.65,.8,-2.16,g);mk(.45,.2,.1,0xaa1111,.65,.8,-2.16,g);
  for(const[x,z]of[[-1.05,1.3],[1.05,1.3],[-1.05,-1.3],[1.05,-1.3]]){const w=new THREE.Mesh(WG,wm);w.position.set(x,.42,z);g.add(w)}
  scene.add(g);return g;
}

/* ---------- entidades ---------- */
const peds=[],cops=[],cars=[],pickups=[];
const P={x:0,z:0,y:0,vy:0,h:0,ph:0,fireT:0,aim:0,car:null,arrest:0,mesh:makeHuman(0xd04a2a,0x2a3a6a,0xe0b090)};
{const n=nodePos(4,4);P.x=n.x+8;P.z=n.z+8}
P.mesh.gun.visible=true;

function inSolid(x,z){for(const s of solids)if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1)return 1;return 0}
function pushOut(o,r){
  let hit=false;
  for(const s of solids){
    if(o.x<s.x0-r||o.x>s.x1+r||o.z<s.z0-r||o.z>s.z1+r)continue;
    const cx=clamp(o.x,s.x0,s.x1),cz=clamp(o.z,s.z0,s.z1);let dx=o.x-cx,dz=o.z-cz,d=Math.hypot(dx,dz);
    if(d<r){if(d<1e-4){dx=o.x-(s.x0+s.x1)/2;dz=o.z-(s.z0+s.z1)/2;d=Math.hypot(dx,dz)||1}o.x+=dx/d*(r-d);o.z+=dz/d*(r-d);hit=true}
  }
  return hit;
}
function sidewalkPoint(cx,cz,min,max){
  for(let i=0;i<12;i++){
    const a=rnd(0,6.283),d=rnd(min,max),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
    if(Math.abs(x)<HALF&&Math.abs(z)<HALF&&gh(x,z)>0&&!inSolid(x,z))return{x,z};
  }
  const n=nodePos(Math.random()*(N+1)|0,Math.random()*(N+1)|0);return{x:n.x+8,z:n.z+8};
}

/* ---------- raycast ---------- */
let sA,sB;
function slab(oo,dd,lo,hi){if(Math.abs(dd)<1e-9)return oo>=lo&&oo<=hi;let t0=(lo-oo)/dd,t1=(hi-oo)/dd;if(t0>t1){const x=t0;t0=t1;t1=x}if(t0>sA)sA=t0;if(t1<sB)sB=t1;return sA<=sB}
function rayBox(o,d,s,T){sA=0;sB=T;return slab(o.x,d.x,s.x0,s.x1)&&slab(o.y,d.y,0,s.h)&&slab(o.z,d.z,s.z0,s.z1)?sA:Infinity}
function rayWorld(o,d,T){
  let best=T;const ex=o.x+d.x*T,ez=o.z+d.z*T,x0=Math.min(o.x,ex)-1,x1=Math.max(o.x,ex)+1,z0=Math.min(o.z,ez)-1,z1=Math.max(o.z,ez)+1;
  for(const s of solids){if(s.x1<x0||s.x0>x1||s.z1<z0||s.z0>z1)continue;const t=rayBox(o,d,s,best);if(t<best)best=t}
  return best;
}
function raySphere(o,d,c){const lx=c.x-o.x,ly=c.y-o.y,lz=c.z-o.z,tca=lx*d.x+ly*d.y+lz*d.z;if(tca<0)return Infinity;const d2=lx*lx+ly*ly+lz*lz-tca*tca;return d2>c.r*c.r?Infinity:tca-Math.sqrt(c.r*c.r-d2)}
function los(a,b){const d={x:b.x-a.x,y:0,z:b.z-a.z},L=Math.hypot(d.x,d.z)||1;d.x/=L;d.z/=L;return rayWorld({x:a.x,y:1.4,z:a.z},d,L)>=L}

/* traçantes */
const tracers=[];for(let i=0;i<10;i++){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xffee88}));l.visible=false;l.life=0;l.frustumCulled=false;scene.add(l);tracers.push(l)}
let trI=0;
function tracer(x,y,z,e){const l=tracers[trI++%tracers.length],p=l.geometry.attributes.position;p.setXYZ(0,x,y,z);p.setXYZ(1,e.x,e.y,e.z);p.needsUpdate=true;l.life=.07;l.visible=true}

/* ---------- mensagens / procurado ---------- */
let msgT=0;function say(t){const m=$('msg');m.textContent=t;m.style.opacity=1;msgT=2.8}
let wantedT=0;
function crime(n){if(S.wanted<n){S.wanted=Math.min(5,n);say('Procurado '+'★'.repeat(S.wanted))}wantedT=0}
function hurtPlayer(a){S.hp-=a;$('hit').style.opacity=1;setTimeout(()=>$('hit').style.opacity=0,200)}

/* ---------- pedestres / policiais ---------- */
const SHIRTS=[0x3a7ad0,0xd0503a,0x58b050,0xe0c040,0x9a5ad0,0xeeeeee,0x444444],SKIN=[0xe0b090,0xc08860,0x8a5a3a,0xf0cba8];
function spawnPed(){
  const p=sidewalkPoint(P.x,P.z,35,110),o={isPed:1,mesh:makeHuman(pick(SHIRTS),pick([0x2a2a3a,0x3a4a5a,0x5a4a3a]),pick(SKIN)),x:p.x,z:p.z,y:.25,h:rnd(0,6),hp:40,tx:p.x,tz:p.z,wait:rnd(0,3),fear:0,ph:rnd(0,6),stuck:0};
  peds.push(o);return o;
}
function newTarget(o){const p=sidewalkPoint(o.x,o.z,6,20);o.tx=p.x;o.tz=p.z;o.wait=rnd(.5,4)}
function spawnCop(x,z){const o={isCop:1,mesh:makeHuman(0x1a2a5a,0x151a2a,0xe0b090),x,z,y:0,h:0,hp:70,cd:rnd(.5,1.5),ph:0,leave:0};o.mesh.gun.visible=true;cops.push(o);return o}
function removeEnt(arr,o){const i=arr.indexOf(o);if(i>=0)arr.splice(i,1);scene.remove(o.mesh)}
function animHuman(o,mv,dt){
  const m=o.mesh;o.ph+=mv*dt*2.2;const s=Math.sin(o.ph)*.8*(mv>0?1:0);
  m.l1.rotation.x=s;m.l2.rotation.x=-s;m.a1.rotation.x=-s*.8;m.a2.rotation.x=o.armed?-1.5:s*.8;
  m.position.set(o.x,o.y,o.z);m.rotation.y=o.h;
}
function updPed(o,dt){
  const far=dist2(o,P)>150;
  if(o.dead){o.dt+=dt;o.mesh.rotation.x=-1.5*Math.min(1,o.dt/.4);o.mesh.position.set(o.x,o.y+.25,o.z);if(o.dt>8&&!o.keep)removeEnt(peds,o);return}
  if(far&&!o.keep){const p=sidewalkPoint(P.x,P.z,60,110);o.x=p.x;o.z=p.z;newTarget(o)}
  o.mesh.visible=!far;
  if(o.fear>0){o.fear-=dt;const dx=o.x-o.fx,dz=o.z-o.fz,l=Math.hypot(dx,dz)||1;o.tx=o.x+dx/l*10;o.tz=o.z+dz/l*10}
  const dx=o.tx-o.x,dz=o.tz-o.z,d=Math.hypot(dx,dz);let mv=0;
  if(d<1){if((o.wait-=dt)<=0)newTarget(o)}
  else{mv=o.fear>0?6.5:1.7;o.x+=dx/d*mv*dt;o.z+=dz/d*mv*dt;o.h=lerpA(o.h,Math.atan2(dx,dz),Math.min(1,8*dt))}
  if(pushOut(o,.45)&&++o.stuck>25){newTarget(o);o.stuck=0}
  o.y=gh(o.x,o.z);animHuman(o,mv*1.6,dt);
}
function updCop(o,dt){
  if(o.dead){o.dt+=dt;o.mesh.rotation.x=-1.5*Math.min(1,o.dt/.4);if(o.dt>8)removeEnt(cops,o);return}
  if(!S.wanted){o.leave+=dt;if(o.leave>5||dist2(o,P)>70){removeEnt(cops,o);return}}
  const tx=P.car?P.car.x:P.x,tz=P.car?P.car.z:P.z,dx=tx-o.x,dz=tz-o.z,d=Math.hypot(dx,dz);
  o.h=lerpA(o.h,Math.atan2(dx,dz),Math.min(1,10*dt));let mv=0;
  if(d>(S.wanted?7:3)){mv=S.wanted>3?7:5.5;o.x+=dx/d*mv*dt;o.z+=dz/d*mv*dt}
  pushOut(o,.45);o.y=gh(o.x,o.z);
  if(S.wanted&&d<30&&(o.cd-=dt)<=0&&los(o,{x:tx,z:tz})){
    o.cd=rnd(.7,1.3);beep(220,.08,'square',.03);tracer(o.x,1.4,o.z,{x:tx,y:1.2,z:tz});
    if(Math.random()<.4)hurtPlayer(rnd(4,8)*(P.car?.6:1));
  }
  /* prisão: policial encostado e jogador parado */
  const spd=P.car?Math.abs(P.car.v):(Math.hypot(P.mx||0,P.mz||0)>.1?5:0);
  if(S.wanted&&d<2.4&&spd<4)P.arrest+=dt/cops.length;
  o.armed=1;animHuman(o,mv*1.6,dt);
}

/* ---------- veículos ---------- */
function spawnCar(id,x,z,h,kind,col){
  const t=id==='police'?POLICE:CARS[id],c={isCar:1,id,t,mesh:makeCar(col||t.c,id==='police'),x,z,y:0,h,v:0,hp:t.hp,kind,sp:0,stuck:0,r:1.9,ph:0};
  c.mesh.position.set(x,0,z);c.mesh.rotation.y=h;cars.push(c);return c;
}
function lane(c){const A=nodePos(c.a[0],c.a[1]),B=nodePos(c.b[0],c.b[1]),dx=Math.sign(B.x-A.x),dz=Math.sign(B.z-A.z);return{x:A.x+(B.x-A.x)*c.t-dz*3.5,z:A.z+(B.z-A.z)*c.t+dx*3.5,dx,dz}}
function nextNode(c){
  const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(d=>[c.b[0]+d[0],c.b[1]+d[1]]).filter(n=>n[0]>=0&&n[0]<=N&&n[1]>=0&&n[1]<=N&&!(n[0]===c.a[0]&&n[1]===c.a[1]));
  c.a=c.b;c.b=nb.length?pick(nb):c.a;
}
function placeTraffic(c,min,max){
  for(let k=0;k<30;k++){
    const i=Math.random()*(N+1)|0,j=Math.random()*(N+1)|0,p=nodePos(i,j),d=Math.hypot(p.x-P.x,p.z-P.z);
    if(d<min||d>max)continue;
    const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(q=>[i+q[0],j+q[1]]).filter(n=>n[0]>=0&&n[0]<=N&&n[1]>=0&&n[1]<=N);
    c.a=[i,j];c.b=pick(nb);c.t=Math.random()*.8;const l=lane(c);c.x=l.x;c.z=l.z;c.h=Math.atan2(l.dx,l.dz);return true;
  }
  return false;
}
function spawnTraffic(){const id=pick(['hatch','sedan','truck','hatch','sedan']),c=spawnCar(id,0,0,0,'traffic',pick([0xe8e8e8,0x2a2a2a,0xc03030,0x3070c0,0xe0b030,0x40a060,0x888888]));if(!placeTraffic(c,40,160))removeCar(c);}
function removeCar(c){const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);scene.remove(c.mesh);if(P.car===c)P.car=null}
function hurt(c,a,src){
  if(c.dead)return;c.hp-=a;
  if(src==='player'&&c.kind!=='player'){crime(c.kind==='police'?2:1)}
  if(c.hp<=0){
    c.dead=1;c.dt=0;c.v=0;beep(70,.5,'sawtooth',.12);c.mesh.traverse(m=>{if(m.isMesh)m.material=mat(0x1c1c1c)});
    if(c.kind==='police')crime(3);
    if(P.car===c){hurtPlayer(45);exitCar(true)}
    for(const o of peds)if(!o.dead&&dist2(o,c)<20){o.fear=6;o.fx=c.x;o.fz=c.z}
  }
}
function carMove(c,dt){
  c.x+=Math.sin(c.h)*c.v*dt;c.z+=Math.cos(c.h)*c.v*dt;
  if(pushOut(c,1.8)){const i=Math.abs(c.v);if(i>7)hurt(c,i*.9,'wall');if(c===P.car&&i>7)hurtPlayer(i*.25);c.v*=-.25}
  c.x=clamp(c.x,-HALF-30,HALF+30);c.z=clamp(c.z,-HALF-30,HALF+30);
  c.y=gh(c.x,c.z);
  for(const o of cars){
    if(o===c||o.dead||c.kind==='traffic')continue;
    const dx=o.x-c.x,dz=o.z-c.z,d=Math.hypot(dx,dz),m=c.r+o.r;
    if(d<m&&d>.01){
      const ov=m-d,nx=dx/d,nz=dz/d,rel=Math.abs(c.v-o.v);
      c.x-=nx*ov*.6;c.z-=nz*ov*.6;o.x+=nx*ov*.4;o.z+=nz*ov*.4;
      if(rel>6){hurt(c,rel*.7,c===P.car?'wall':'');hurt(o,rel*.9,c===P.car?'player':'');if(c===P.car)hurtPlayer(rel*.15);beep(90,.12,'square',.08)}
      c.v*=.6;if(o.kind==='parked')o.v=c.v*.5;
    }
  }
  if(Math.abs(c.v)>4&&(c.kind==='player'||c.kind==='police'))for(const o of peds)if(!o.dead&&Math.abs(o.x-c.x)<2&&Math.abs(o.z-c.z)<2&&dist2(o,c)<1.9){
    o.fx=c.x;o.fz=c.z;o.fear=6;o.hp-=Math.abs(c.v)*5;if(o.hp<=0){killEnt(o,c.kind==='player'?'player':'')}
  }
}
function driveCar(c,dt,th,st,hb,boost){
  const mx=c.t.max*(boost?1.25:1),a=c.t.acc*(boost?1.5:1);
  if(th>0)c.v+=th*a*dt*(1-clamp(c.v/mx,0,1)*.85);
  else if(th<0)c.v+=th*(c.v>.5?a*1.6:a*.5)*dt;
  c.v-=c.v*(th?.12:.45)*dt;
  if(hb)c.v-=c.v*Math.min(1,3*dt);
  c.v=clamp(c.v,-9,mx);
  c.h-=st*dt*1.9*clamp(c.v/7,-1,1)*(1-clamp(Math.abs(c.v)/mx,0,1)*.45)*(hb?1.5:1);
  carMove(c,dt);
}
function updCar(c,dt){
  const far=dist2(c,P)>140;c.mesh.visible=!far;
  if(c.dead){c.dt+=dt;if(c.dt>7&&c!==P.car)removeCar(c);c.mesh.position.set(c.x,c.y,c.z);c.mesh.rotation.y=c.h;return}
  if(c.kind==='player'){
    const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-tv.y,s=clamp((keys.KeyD?1:0)-(keys.KeyA?1:0)+tv.x,-1,1);
    driveCar(c,dt,clamp(f,-1,1),s,keys.Space,keys.ShiftLeft||keys.ShiftRight);
  }else if(c.kind==='parked'){
    c.v-=c.v*Math.min(1,2*dt);carMove(c,dt);if(far&&!c.own)removeCar(c)
  }else if(c.kind==='police'){
    const tx=P.car?P.car.x:P.x,tz=P.car?P.car.z:P.z,dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz);
    if(!S.wanted){c.leave=(c.leave||0)+dt;if(c.leave>5||d>70){removeCar(c);return}}
    if(c.rev>0){c.rev-=dt;c.v+=(-8-c.v)*Math.min(1,3*dt);c.h-=.9*dt}
    else{
      c.h=lerpA(c.h,Math.atan2(dx,dz),Math.min(1,2.2*dt));
      const tgt=(!P.car&&d<16)||d<5?0:16+S.wanted*4;c.v+=(tgt-c.v)*Math.min(1,1.6*dt);
      if(!P.car&&d<18&&cops.length<S.wanted*2&&(c.spawnCop=(c.spawnCop||0)-dt)<=0){c.spawnCop=3;spawnCop(c.x+Math.cos(c.h)*2.5,c.z-Math.sin(c.h)*2.5)}
    }
    const px=c.x,pz=c.z;carMove(c,dt);
    if(Math.hypot(c.x-px,c.z-pz)<Math.abs(c.v)*dt*.3&&c.v>3){if((c.stuck+=dt)>.7){c.rev=1.1;c.stuck=0}}else c.stuck=Math.max(0,c.stuck-dt);
    c.ph+=dt*8;if(c.mesh.red){c.mesh.red.visible=Math.sin(c.ph)>0;c.mesh.blu.visible=!c.mesh.red.visible}
    if(far)removeCar(c);
  }else{ /* trânsito */
    if(far&&placeTraffic(c,70,150)){}
    const l=lane(c);let blk=0;
    if(!(c.ghost>0)){
      for(const o of cars){if(o===c||o.dead)continue;const rx=o.x-c.x,rz=o.z-c.z,f=rx*l.dx+rz*l.dz,s=-rx*l.dz+rz*l.dx;if(f>0&&f<9&&Math.abs(s)<2.4){blk=1;break}}
      if(!blk)for(const o of peds){if(o.dead)continue;const rx=o.x-c.x,rz=o.z-c.z,f=rx*l.dx+rz*l.dz,s=-rx*l.dz+rz*l.dx;if(f>0&&f<7&&Math.abs(s)<1.8){blk=1;break}}
      if(!blk&&!P.car){const rx=P.x-c.x,rz=P.z-c.z,f=rx*l.dx+rz*l.dz,s=-rx*l.dz+rz*l.dx;if(f>0&&f<7&&Math.abs(s)<1.8)blk=1}
    }else c.ghost-=dt;
    c.sp+=((blk?0:13)-c.sp)*Math.min(1,3*dt);
    if(blk&&c.sp<.5){if((c.stuck+=dt)>5){c.ghost=3;c.stuck=0}}else c.stuck=0;
    c.t+=c.sp*dt/CELL;if(c.t>=1){c.t-=1;nextNode(c)}
    const n=lane(c),k=Math.min(1,5*dt);c.x+=(n.x-c.x)*k;c.z+=(n.z-c.z)*k;c.h=lerpA(c.h,Math.atan2(n.dx,n.dz),Math.min(1,4*dt));c.v=c.sp;c.y=gh(c.x,c.z)*0;
  }
  c.mesh.position.set(c.x,c.y,c.z);c.mesh.rotation.y=c.h;
}
function enterCar(c){
  if(c.kind==='traffic')crime(1);else if(c.kind==='police')crime(2);
  c.kind='player';c.sp=0;P.car=c;P.mesh.visible=false;say(c.t.n);
}
function exitCar(forced){
  const c=P.car;if(!c)return;
  P.x=c.x+Math.cos(c.h)*2.5;P.z=c.z-Math.sin(c.h)*2.5;pushOut(P,.5);P.y=gh(P.x,P.z);P.vy=0;P.mesh.visible=true;
  if(!c.dead)c.kind='parked';P.car=null;
}

/* ---------- combate ---------- */
function alarm(x,z,r){for(const o of peds)if(!o.dead&&Math.hypot(o.x-x,o.z-z)<r){o.fear=6;o.fx=x;o.fz=z}}
function killEnt(e,src){
  e.dead=1;e.dt=0;
  if(e.isPed&&!e.target){pickups.push({x:e.x,z:e.z,v:Math.round(rnd(10,70)),mesh:mk(.5,.2,.8,0x3ddc5a,e.x,.7,e.z,scene),t:0})}
  if(src==='player')crime(e.isCop?3:1);
}
function damage(e,amt,src){
  if(e.dead)return;
  if(e.isCar){hurt(e,amt*.6,src);return}
  e.hp-=amt;e.fear=6;e.fx=P.x;e.fz=P.z;if(e.hp<=0)killEnt(e,src);
}
function shoot(){
  const w=WEAPONS[S.cur];
  if(w.melee){ /* soco */
    beep(150,.08,'triangle',.06);P.aim=.6;
    for(const e of[...peds,...cops])if(!e.dead&&Math.hypot(e.x-P.x,e.z-P.z)<2.2){
      const a=Math.atan2(e.x-P.x,e.z-P.z);if(Math.abs(((a-P.h+Math.PI)%6.283+6.283)%6.283-Math.PI)<1.2){damage(e,w.dmg,'player');alarm(P.x,P.z,12)}
    }
    return;
  }
  if(S.ammo[S.cur]<=0){say('Sem munição');return}
  S.ammo[S.cur]--;beep(w.auto?190:130,.1,'sawtooth',.07);P.aim=1.5;
  const o=camera.position.clone(),d=new THREE.Vector3();camera.getWorldDirection(d);
  d.x+=rnd(-1,1)*w.spread;d.y+=rnd(-1,1)*w.spread;d.z+=rnd(-1,1)*w.spread;d.normalize();
  let best=rayWorld(o,d,90),tgt=null;
  for(const e of[...peds,...cops,...cars]){
    if(e.dead||e===P.car)continue;
    const t=raySphere(o,d,e.isCar?{x:e.x,y:e.y+1,z:e.z,r:2.1}:{x:e.x,y:e.y+1,z:e.z,r:.6});
    if(t<best){best=t;tgt=e}
  }
  tracer(P.x,P.y+1.4,P.z,{x:o.x+d.x*best,y:o.y+d.y*best,z:o.z+d.z*best});
  alarm(P.x,P.z,35);if(tgt)damage(tgt,w.dmg,'player');
}

/* ---------- missões ---------- */
const marker=new THREE.Mesh(new THREE.CylinderGeometry(3,3,40,14,1,true),new THREE.MeshBasicMaterial({color:0xffe030,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));
marker.visible=false;scene.add(marker);
let M=null;
const rndNode=()=>nodePos(Math.random()*(N+1)|0,Math.random()*(N+1)|0);
function startMission(){
  if(M){say('Você já está em uma missão');return}
  const k=pick(['entrega','corrida','alvo']);
  if(k==='entrega'){
    const A=rndNode();let B=rndNode(),n=0;while(Math.hypot(A.x-B.x,A.z-B.z)<150&&n++<30)B=rndNode();
    const L=Math.hypot(A.x-P.x,A.z-P.z)+Math.hypot(A.x-B.x,A.z-B.z);
    M={title:'Entrega',stages:[{p:A,t:'Pegue o pacote'},{p:B,t:'Entregue o pacote'}],i:0,time:L/8+35,reward:Math.round(250+L*1.6)};
  }else if(k==='corrida'){
    const pts=[];let last=P,L=0;for(let i=0;i<5;i++){const n=rndNode();L+=Math.hypot(n.x-last.x,n.z-last.z);last=n;pts.push({p:n,t:`Checkpoint ${i+1}/5`})}
    M={title:'Corrida (use um veículo)',stages:pts,i:0,time:L/15+25,reward:Math.round(400+L*1.2),car:1};
  }else{
    const n=rndNode(),t=spawnPed();t.x=n.x+8;t.z=n.z+8;t.tx=t.x;t.tz=t.z;t.hp=70;t.keep=1;t.target=1;t.mesh.scale.setScalar(1.1);
    t.mesh.traverse(m=>{if(m.isMesh&&m.scale.y>.7&&m.scale.y<.8)m.material=mat(0xaa0000)});
    M={title:'Eliminar alvo (vermelho)',stages:[{t:'Elimine o alvo',kill:t}],i:0,time:Math.hypot(n.x-P.x,n.z-P.z)/6+45,reward:Math.round(600+Math.hypot(n.x-P.x,n.z-P.z)*1.2),tg:t};
  }
  say('Missão: '+M.title);
}
function endMission(ok){
  if(!M)return;
  if(ok){S.money+=M.reward;say(`Missão completa! +$${M.reward}`);beep(660,.25,'triangle',.08);save()}else say('Missão falhou');
  if(M.tg){M.tg.keep=0;if(!ok)M.tg.fear=0}
  M=null;marker.visible=false;
}
function stagePos(){const s=M.stages[M.i];return s.kill?{x:s.kill.x,z:s.kill.z}:s.p}
function updMission(dt){
  if(!M)return;
  M.time-=dt;if(M.time<=0){endMission(false);return}
  const s=M.stages[M.i],p=stagePos();marker.visible=true;marker.position.set(p.x,20,p.z);
  if(s.kill){if(s.kill.dead)endMission(true)}
  else if(Math.hypot(P.x-p.x,P.z-p.z)<(M.car?9:6)){
    if(M.car&&!P.car){say('Entre em um veículo!');return}
    beep(520,.12,'triangle',.07);if(++M.i>=M.stages.length)endMission(true);
  }
}

/* ---------- lojas, inventário, painéis ---------- */
let paused=false,panel=null,started=false;
function money(a){return'$'+a.toLocaleString('pt-BR')}
function closePanel(){paused=false;panel=null;$('inv').classList.add('hidden');$('shop').classList.add('hidden');for(const k in once)once[k]=0;save()}
function openPanel(kind){
  panel=kind;paused=true;if(document.pointerLockElement)document.exitPointerLock();renderPanel();
}
function renderPanel(){
  if(!panel)return;
  const inv=panel==='inv',el=$(inv?'inv':'shop');$('inv').classList.toggle('hidden',!inv);$('shop').classList.toggle('hidden',inv);
  let h=`<h2>${inv?'Inventário':panel==='deal'?'Concessionária':'Loja de Armas'} <small>${money(S.money)}</small></h2>`;
  if(inv){
    h+='<h3>Armas</h3>'+S.weapons.map(w=>`<button data-a="eq" data-v="${w}" class="${S.cur===w?'sel':''}">${WEAPONS[w].n}${WEAPONS[w].melee?'':' · '+S.ammo[w]}</button>`).join('');
    h+=`<h3>Itens</h3><div class="row"><span>Kit médico ×${S.med}</span><button data-a="med">Usar (H)</button></div>`;
    h+='<h3>Veículos</h3>'+(S.owned.length?S.owned.map(c=>`<div class="row"><span>${CARS[c].n}</span><button data-a="call" data-v="${c}">Chamar</button></div>`).join(''):'<div style="opacity:.6">Nenhum veículo comprado.</div>');
  }else if(panel==='deal'){
    h+=Object.entries(CARS).map(([k,c])=>`<div class="row"><span>${c.n} · ${Math.round(c.max*3.6)} km/h</span><button data-a="buycar" data-v="${k}">${S.owned.includes(k)?'Comprado':money(c.price)}</button></div>`).join('');
  }else{
    h+=['pistol','rifle'].map(w=>`<div class="row"><span>${WEAPONS[w].n}</span><button data-a="buywpn" data-v="${w}">${S.weapons.includes(w)?'Comprada':money(WEAPONS[w].price)}</button></div>`).join('');
    h+=['pistol','rifle'].filter(w=>S.weapons.includes(w)).map(w=>`<div class="row"><span>Munição ${WEAPONS[w].n} +${WEAPONS[w].pack} (${S.ammo[w]})</span><button data-a="buyammo" data-v="${w}">$${WEAPONS[w].pack*8}</button></div>`).join('');
    h+=`<div class="row"><span>Kit médico (${S.med})</span><button data-a="buymed">$150</button></div>`;
  }
  el.innerHTML=h+'<button data-a="close" style="margin-top:12px;width:100%">Fechar</button>';
}
function pay(n){if(S.money<n){say('Dinheiro insuficiente');return 0}S.money-=n;return 1}
function callCar(id){
  const old=cars.find(c=>c.own===id);if(old&&old!==P.car)removeCar(old);else if(old)return;
  const h=P.h,c=spawnCar(id,P.x+Math.sin(h)*5,P.z+Math.cos(h)*5,h,'parked');c.own=id;pushOut(c,1.8);
}
function panelAct(a,v){
  if(a==='close')return closePanel();
  if(a==='eq'){S.cur=v}
  else if(a==='med')useMed();
  else if(a==='call'){callCar(v);closePanel();return}
  else if(a==='buycar'&&!S.owned.includes(v)&&pay(CARS[v].price)){S.owned.push(v);const d=places.find(p=>p.id==='deal');const c=spawnCar(v,d.x-17.5,d.z,0,'parked');c.own=v;say(CARS[v].n+' comprado! Ele está na rua ao lado.');save()}
  else if(a==='buywpn'&&!S.weapons.includes(v)&&pay(WEAPONS[v].price)){S.weapons.push(v);S.ammo[v]+=WEAPONS[v].pack;S.cur=v;save()}
  else if(a==='buyammo'&&pay(WEAPONS[v].pack*8))S.ammo[v]+=WEAPONS[v].pack;
  else if(a==='buymed'&&pay(150))S.med++;
  renderPanel();
}
for(const id of['inv','shop'])$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)panelAct(b.dataset.a,b.dataset.v)});
function useMed(){if(S.med>0&&S.hp<100){S.med--;S.hp=Math.min(100,S.hp+50);say('+50 vida')}}
function cycleWeapon(){S.cur=S.weapons[(S.weapons.indexOf(S.cur)+1)%S.weapons.length]}

/* ---------- respawn ---------- */
let deadT=0,deadMsg='';
function respawn(id){
  const p=places.find(q=>q.id===id);if(P.car){P.car.kind='parked';P.car=null;P.mesh.visible=true}
  P.x=p.x+4;P.z=p.z;P.y=gh(P.x,P.z);P.vy=0;S.hp=100;S.wanted=0;P.arrest=0;endMission(false);S.money=Math.floor(S.money*.9);
  for(const o of cops.slice())removeEnt(cops,o);save();
}
function interact(pl){
  if(pl.id==='deal'||pl.id==='gun')openPanel(pl.id);
  else if(pl.id==='hosp'){if(S.hp>=100)say('Você está saudável');else if(pay(50)){S.hp=100;say('Curado!')}}
  else if(pl.id==='pol'){if(!S.wanted)say('Você não é procurado');else{const c=400*S.wanted;if(pay(c)){S.wanted=0;say('Suborno aceito')}}}
  else startMission();
}
function placeLabel(pl){
  return pl.id==='deal'?'Comprar veículos':pl.id==='gun'?'Loja de armas':pl.id==='hosp'?'Curar ($50)':pl.id==='pol'?(S.wanted?`Subornar ($${400*S.wanted})`:'Delegacia'):M?'Missão em andamento':'Aceitar missão';
}

/* ---------- jogador ---------- */
function updPlayer(dt){
  P.fireT-=dt;P.aim-=dt;
  const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-tv.y,s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+tv.x,click=hit('Mouse0');
  if(P.car){P.x=P.car.x;P.z=P.car.z;P.y=P.car.y;return}
  const run=keys.ShiftLeft||keys.ShiftRight,sp=run?9:5,sy=Math.sin(look.yaw),cy=Math.cos(look.yaw);
  let mx=-sy*f+cy*s,mz=-cy*f-sy*s;const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}
  P.mx=mx;P.mz=mz;P.x+=mx*sp*dt;P.z+=mz*sp*dt;
  if(P.aim>0)P.h=lerpA(P.h,look.yaw+Math.PI,Math.min(1,14*dt));else if(ml>.1)P.h=lerpA(P.h,Math.atan2(mx,mz),Math.min(1,12*dt));
  const g=gh(P.x,P.z);
  if(hit('Space')&&P.y<=g+.05)P.vy=8.5;
  P.vy-=26*dt;P.y+=P.vy*dt;if(P.y<g){P.y=g;P.vy=0}
  pushOut(P,.45);P.x=clamp(P.x,-HALF-30,HALF+30);P.z=clamp(P.z,-HALF-30,HALF+30);
  const W=WEAPONS[S.cur];
  if((W.auto?keys.Mouse0:click)&&P.fireT<=0&&!paused){P.fireT=W.rate;shoot()}
  P.mesh.gun.visible=!W.melee;P.armed=!W.melee&&P.aim>0;
  animHuman(P,Math.min(1,ml)*(run?10:5),dt);
}
/* entrar/sair/interagir + prompt */
function interactions(){
  const pr=$('prompt');let txt='';
  if(P.car){txt='[E] Sair do veículo';if(hit('KeyE'))exitCar()}
  else{
    let near=null,nd=4.5;for(const c of cars)if(!c.dead){const d=dist2(c,P);if(d<nd){nd=d;near=c}}
    if(near)txt=`[E] ${near.kind==='traffic'?'Roubar':'Entrar no'} ${near.t.n}`;
    if(hit('KeyE')&&near)enterCar(near);
  }
  for(const pl of places)if(dist2(pl,P)<5){txt=(txt?txt+'   ':'')+`[F] ${placeLabel(pl)}`;if(hit('KeyF'))interact(pl);break}
  hit('KeyF');
  pr.style.display=txt?'block':'none';pr.textContent=txt;
}

/* ---------- câmera ---------- */
function updCam(dt){
  look.idle+=dt;
  const t=P.car?{x:P.car.x,y:P.car.y+1.5,z:P.car.z}:{x:P.x,y:P.y+1.6,z:P.z};
  if(P.car&&look.idle>1.5)look.yaw=lerpA(look.yaw,P.car.h+Math.PI,Math.min(1,2.5*dt));
  const D=P.car?9.5:5.2,cp=Math.cos(look.pitch),dir={x:Math.sin(look.yaw)*cp,y:Math.sin(look.pitch),z:Math.cos(look.yaw)*cp};
  const d=Math.max(1.2,Math.min(D,rayWorld(t,dir,D+.5)-.6));
  camera.position.set(t.x+dir.x*d,Math.max(.6,t.y+dir.y*d),t.z+dir.z*d);camera.lookAt(t.x,t.y+.1,t.z);
}

/* ---------- HUD ---------- */
const mc=$('map').getContext('2d'),cache={};
function setT(id,v){if(cache[id]!==v){cache[id]=v;$(id).textContent=v}}
let tod=8*60,night=0;
function drawMap(){
  const R=80,Z=1.15,fx=-Math.sin(look.yaw),fz=-Math.cos(look.yaw),o=HALF+40;
  mc.clearRect(0,0,160,160);mc.save();mc.beginPath();mc.arc(R,R,R,0,7);mc.clip();
  mc.translate(R,R);mc.rotate(-Math.PI/2-Math.atan2(fz,fx));mc.scale(Z,Z);
  mc.drawImage(MB,-(P.x+o),-(P.z+o));
  const dot=(x,z,c,r)=>{let dx=x-P.x,dz=z-P.z;const d=Math.hypot(dx,dz),m=R/Z-6;if(d>m){dx*=m/d;dz*=m/d}mc.fillStyle=c;mc.beginPath();mc.arc(dx,dz,r,0,7);mc.fill()};
  for(const c of cars)if(c.kind==='police'&&!c.dead)dot(c.x,c.z,(performance.now()/250|0)%2?'#f33':'#39f',4);
  for(const c of cops)if(!c.dead)dot(c.x,c.z,'#39f',3);
  if(M){const p=stagePos();mc.lineWidth=2;dot(p.x,p.z,'#ffe030',6)}
  mc.restore();
  mc.fillStyle='#fff';mc.strokeStyle='#000';mc.beginPath();mc.moveTo(R,R-8);mc.lineTo(R+6,R+6);mc.lineTo(R,R+3);mc.lineTo(R-6,R+6);mc.closePath();mc.fill();mc.stroke();
}
function updHUD(){
  setT('money',money(S.money));
  const st='★'.repeat(S.wanted)+'☆'.repeat(5-S.wanted);setT('stars',st);$('stars').classList.toggle('blink',S.wanted>0&&cops.length+cars.filter(c=>c.kind==='police').length>0);
  const m=Math.floor(tod)%1440;setT('clock',String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0'));
  $('hp').style.width=clamp(S.hp,0,100)+'%';
  const W=WEAPONS[S.cur];setT('wpn',W.melee?'👊 '+W.n:`🔫 ${W.n} · ${S.ammo[S.cur]}`);
  const v=$('veh');if(P.car){v.style.display='block';setT('veh',`🚗 ${Math.round(Math.abs(P.car.v)*3.6)} km/h · Casco ${Math.max(0,Math.round(P.car.hp))}`)}else v.style.display='none';
  $('cross').style.display=(!P.car&&!WEAPONS[S.cur].melee&&!mobile)?'block':'none';
  const me=$('mission');
  if(M){const p=stagePos(),s=M.stages[M.i];me.style.display='block';me.innerHTML=`<b>${M.title}</b><br>${s.t} · ${Math.round(Math.hypot(p.x-P.x,p.z-P.z))} m · ${Math.max(0,M.time|0)}s · $${M.reward}`}else me.style.display='none';
  if(msgT>0&&(msgT-=.016)<=0)$('msg').style.opacity=0;
  drawMap();
}

/* ---------- laço principal ---------- */
const TRN=mobile?10:16,PEDN=mobile?16:28;
function init(){
  for(let i=0;i<TRN;i++)spawnTraffic();
  for(let i=0;i<PEDN;i++)spawnPed();
  for(const p of peds)newTarget(p);
}
let spawnT=0,last=performance.now();
function update(dt){
  tod+=dt*4;night=setTime(tod,P.car?P.car.x:P.x,P.car?P.car.z:P.z);
  if(hit('Tab')||hit('KeyI')){openPanel('inv');return}
  if(hit('KeyQ'))cycleWeapon();if(hit('KeyH'))useMed();
  for(let i=1;i<=3;i++)if(hit('Digit'+i)&&S.weapons[i-1])S.cur=S.weapons[i-1];
  updPlayer(dt);interactions();
  for(const c of cars.slice())updCar(c,dt);
  for(const o of peds.slice())updPed(o,dt);
  for(const o of cops.slice())updCop(o,dt);
  /* faróis do carro do jogador não usam luzes dinâmicas (otimização): janelas e fog fazem o clima noturno */
  for(const p of pickups.slice()){p.t+=dt;p.mesh.rotation.y+=dt*3;p.mesh.position.y=.7+Math.sin(p.t*3)*.1;if(Math.hypot(p.x-P.x,p.z-P.z)<2){S.money+=p.v;beep(880,.08,'triangle',.05);scene.remove(p.mesh);pickups.splice(pickups.indexOf(p),1)}}
  /* respawn de população e polícia */
  if(peds.length<PEDN)spawnPed();
  while(cars.filter(c=>c.kind==='traffic').length<TRN)spawnTraffic();
  spawnT-=dt;const pc=cars.filter(c=>c.kind==='police'&&!c.dead).length;
  if(S.wanted&&pc<Math.min(1+S.wanted,6)&&spawnT<=0){
    spawnT=3.5;const c=spawnCar('police',0,0,0,'police');
    if(placeTraffic(c,70,140)){c.kind='police';c.v=10}else removeCar(c);
  }
  /* wanted diminui após 18s sem policial por perto */
  if(S.wanted){const nearCop=cops.some(c=>!c.dead&&dist2(c,P)<45)||cars.some(c=>c.kind==='police'&&!c.dead&&dist2(c,P)<45);wantedT=nearCop?0:wantedT+dt;if(wantedT>18){S.wanted--;wantedT=0;say(S.wanted?'Procurado diminuiu':'Você escapou!')}}
  if(P.arrest>0)P.arrest-=dt*.5;
  if(P.arrest>1.5){deadMsg='PRESO';deadT=3.5;P.arrest=0;say('PRESO! Perdeu 10% do dinheiro')}
  updMission(dt);
  if(S.hp<=0&&deadT<=0){deadMsg='MORREU';deadT=3.5;say('VOCÊ MORREU')}
  if(deadT>0){deadT-=dt;if(deadT<=0)respawn(deadMsg==='PRESO'?'pol':'hosp')}
  for(const l of tracers)if(l.life>0&&(l.life-=dt)<=0)l.visible=false;
}
function loop(t){
  requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;
  if(started&&!paused)update(dt);
  updCam(dt);updHUD();renderer.render(scene,camera);
}

/* ---------- entrada ---------- */
addEventListener('keydown',e=>{
  if(['Space','Tab','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
  if(e.code==='Escape'&&panel){closePanel();return}
  if((e.code==='Tab'||e.code==='KeyI')&&panel==='inv'){closePanel();return}
  keys[e.code]=1;if(!e.repeat)once[e.code]=1;
});
addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const cv=$('c');
cv.addEventListener('mousedown',e=>{if(e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents)return;if(e.button===0){keys.Mouse0=1;once.Mouse0=1}});
addEventListener('mouseup',e=>{if(e.button===0)keys.Mouse0=0});
cv.addEventListener('click',()=>{if(!mobile&&started&&!paused&&!document.pointerLockElement)cv.requestPointerLock()});
addEventListener('mousemove',e=>{if(document.pointerLockElement){look.yaw-=e.movementX*.0026;look.pitch=clamp(look.pitch+e.movementY*.0026,-.35,1.1);look.idle=0}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
/* toque (Pointer Events): olhar com o dedo livre, joystick e botões */
const isTouch=e=>e.pointerType==='touch'||e.pointerType==='pen';
cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false}); /* evita mouse simulado/scroll */
let lookId=null,lx=0,ly=0;
cv.addEventListener('pointerdown',e=>{if(!isTouch(e)||lookId!==null)return;lookId=e.pointerId;lx=e.clientX;ly=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==lookId)return;look.yaw-=(e.clientX-lx)*.006;look.pitch=clamp(look.pitch+(e.clientY-ly)*.005,-.35,1.1);lx=e.clientX;ly=e.clientY;look.idle=0});
const lookEnd=e=>{if(e.pointerId===lookId)lookId=null};
cv.addEventListener('pointerup',lookEnd);cv.addEventListener('pointercancel',lookEnd);
const stick=$('stick'),knob=$('knob');let stickId=null;
function stickMove(e){const r=stick.getBoundingClientRect();let dx=(e.clientX-r.left-r.width/2)/50,dy=(e.clientY-r.top-r.height/2)/50;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}tv.x=dx;tv.y=dy;knob.style.transform=`translate(${dx*35}px,${dy*35}px)`}
stick.addEventListener('pointerdown',e=>{e.preventDefault();stickId=e.pointerId;try{stick.setPointerCapture(e.pointerId)}catch(_){}stickMove(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId){e.preventDefault();stickMove(e)}});
const sEnd=e=>{if(e.pointerId===stickId){stickId=null;tv.x=tv.y=0;knob.style.transform=''}};
stick.addEventListener('pointerup',sEnd);stick.addEventListener('pointercancel',sEnd);stick.addEventListener('lostpointercapture',sEnd);
document.querySelectorAll('#touch [data-k]').forEach(b=>{
  const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}keys[k]=1;once[k]=1});
  const up=e=>{e.preventDefault();keys[k]=0};
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
  b.addEventListener('contextmenu',e=>e.preventDefault());
});
if(mobile||'ontouchstart' in window)document.body.classList.add('touch');

$('play').addEventListener('click',()=>{
  started=true;$('start').style.display='none';try{AC=AC||new AudioContext();AC.resume()}catch(e){}
  if(!mobile)cv.requestPointerLock();
});
init();requestAnimationFrame(loop);
addEventListener('beforeunload',save);
