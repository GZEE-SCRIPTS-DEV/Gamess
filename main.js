'use strict';
/* ===== JOGO: estado, entidades, IA, combate, missões, UI ===== */
const $=id=>document.getElementById(id);
const keys={},once={},tv={x:0,y:0},look={yaw:0,pitch:.35,idle:9};
const hit=k=>{const v=once[k];once[k]=0;return v};
let fp=false,GPS=null,heli=null;
const pmin=()=>fp?-1.3:-.35,pmax=()=>fp?1.3:1.1;
const dist2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

/* ---------- dados ---------- */
const WEAPONS={
  fist:{n:'Punhos',dmg:22,rate:.45,melee:1},
  pistol:{n:'Pistola',dmg:26,rate:.32,price:600,pack:24,spread:.008},
  smg:{n:'Submetralhadora',dmg:12,rate:.07,price:1800,pack:90,spread:.04,auto:1},
  shotgun:{n:'Escopeta',dmg:11,rate:.8,price:2200,pack:16,spread:.07,pellets:7},
  rifle:{n:'Fuzil',dmg:15,rate:.1,price:2800,pack:60,spread:.025,auto:1}
};
const WLIST=['pistol','smg','shotgun','rifle'];
const CARS={
  hatch:{n:'Compacto',c:0xe8b030,max:26,acc:14,hp:100,price:1200},
  sedan:{n:'Sedan',c:0x3b6fd0,max:31,acc:16,hp:110,price:2500},
  truck:{n:'Picape',c:0x3a7a4a,max:30,acc:16,hp:170,price:3800},
  sport:{n:'Esportivo',c:0xd02030,max:44,acc:26,hp:90,price:8000}
};
const POLICE={n:'Viatura',c:0xf4f4f4,max:38,acc:24,hp:130};
const S={money:400,hp:100,wanted:0,weapons:['fist','pistol'],cur:'pistol',ammo:{pistol:24,rifle:0},med:1,owned:[]};
try{Object.assign(S,JSON.parse(localStorage.lpc||'{}'));S.hp=100;S.wanted=0}catch(e){}
for(const w of WLIST)S.ammo[w]=S.ammo[w]||0;
S.outfit=Object.assign({shirt:0,pants:0,hat:0,glass:0,jack:0,hair:0,tat:0},S.outfit);
S.own=Object.assign({shirt:[0],pants:[0],hat:[0],glass:[0],jack:[0],hair:[0,1,2,3],tat:[0]},S.own);S.bank=S.bank||0;
const hex=c=>'#'+c.toString(16).padStart(6,'0');
const SHIRTC=[['Vermelha',0xd04a2a,0],['Azul',0x3a6ad0,60],['Preta',0x222222,80],['Branca',0xeeeeee,60],['Verde',0x3a9a5a,60],['Amarela',0xe0c040,60],['Roxa',0x8a4ad0,90]];
const PANTC=[['Jeans',0x2a3a6a,0],['Preta',0x1a1a1e,60],['Cáqui',0x9a8a60,60],['Vinho',0x7a2a3a,80]];
const HATS=[['Nenhum',0,0],['Boné',1,80],['Cartola',2,200],['Gorro',3,70]];
const GLASS=[['Nenhum',0,0],['Óculos escuros',1,100]];
const JACK=[['Sem jaqueta',0,0],['Jaqueta preta',0x1c1c22,250],['Jaqueta marrom',0x6a4a2a,250]];
const HAIRS=[['Curto',0,0],['Longo',1,0],['Careca',2,0],['Rabo',3,0]];
const TATS=[['Nenhuma',0,0,''],['Dragão (braço)',1,150,'com tatuagem de dragão no braço'],['Teia (pescoço)',2,150,'com tatuagem de teia no pescoço'],['Lágrima (rosto)',3,120,'com tatuagem de lágrima no rosto']];
const CATS=[['Camisa','shirt',SHIRTC,1],['Calça','pants',PANTC,1],['Chapéu','hat',HATS,0],['Óculos','glass',GLASS,0],['Jaqueta','jack',JACK,0],['Cabelo','hair',HAIRS,0],['Tatuagem','tat',TATS,0]];
const outfitOpts=()=>{const o=S.outfit;return{shirt:SHIRTC[o.shirt][1],pants:PANTC[o.pants][1],skin:0xe0b090,hairStyle:HAIRS[o.hair][1],hat:HATS[o.hat][1],glass:GLASS[o.glass][1],jacket:JACK[o.jack][1],tattoo:TATS[o.tat][1]}};
function applyOutfit(){scene.remove(P.mesh);P.mesh=makeHuman(outfitOpts());P.mesh.gun.visible=!WEAPONS[S.cur].melee}
const save=()=>{try{localStorage.lpc=JSON.stringify(Object.assign({money:S.money,weapons:S.weapons,cur:S.cur,ammo:S.ammo,med:S.med,owned:S.owned,garage:S.garage,armor:S.armor,vests:S.vests,bag:S.bag,stocks:S.stocks,eggs:S.eggs,parts:S.parts,name:S.name,tod:typeof tod==='number'?tod:480,bank:S.bank,outfit:S.outfit,own:S.own},window.extraSave?window.extraSave():{}))}catch(e){}};

/* ---------- áudio: motor, sirene, ambiente, armas ---------- */
let AC,whiteB,brownB,eng,engG,eng2,eng2G,sir,sirG,ambG,birdT=2,cricT=0,hornT=15,thT=0,skT=0;
function beep(f,d,type='square',v=.05){if(!AC)return;try{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
function nb(dur,vol,freq,q=1){if(!AC||!whiteB)return;try{const s=AC.createBufferSource();s.buffer=whiteB;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q;const g=AC.createGain();g.gain.setValueAtTime(vol,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+dur);s.connect(f);f.connect(g);g.connect(AC.destination);s.start(0,Math.random()*1.5);s.stop(AC.currentTime+dur)}catch(e){}}
const crash=()=>{nb(.3,.5,350,.7);beep(70,.2,'sine',.15)},boom=()=>{nb(.8,.8,200,.5);beep(50,.6,'sine',.2)};
function horn(v=.06){beep(420,.35,'square',v);beep(520,.35,'square',v*.8)}
function gunSnd(w){nb(w.pellets?.25:w.auto?.1:.16,.55,w.pellets?900:w.auto?1800:1400,.6);beep(w.pellets?70:110,.1,'sine',.18)}
function audioInit(){
  try{
    AC=new(window.AudioContext||window.webkitAudioContext)();AC.resume();
    const mkb=fill=>{const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);fill(b.getChannelData(0));return b};
    whiteB=mkb(d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1});
    brownB=mkb(d=>{let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}});
    const amb=AC.createBufferSource();amb.buffer=brownB;amb.loop=true;const af=AC.createBiquadFilter();af.type='lowpass';af.frequency.value=700;
    ambG=AC.createGain();ambG.gain.value=.3;amb.connect(af);af.connect(ambG);ambG.connect(AC.destination);amb.start();
    const osc=(type,fc)=>{const o=AC.createOscillator();o.type=type;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=fc;const g=AC.createGain();g.gain.value=0;o.connect(f);f.connect(g);g.connect(AC.destination);o.start();return[o,g]};
    [eng,engG]=osc('sawtooth',500);[eng2,eng2G]=osc('sawtooth',400);[sir,sirG]=osc('square',2500);
  }catch(e){AC=null}
}
function audioUpd(dt){
  if(!AC||!eng)return;
  const t=AC.currentTime,c=P.car,live=!paused,sp=c&&live?Math.abs(c.v):0;
  eng.frequency.setTargetAtTime(48+(sp%10)*5+Math.min(3,sp/10|0)*14,t,.06);
  engG.gain.setTargetAtTime(c&&live&&!c.dead?.05+.05*Math.min(1,sp/25)+(keys.KeyW?.02:0):0,t,.08);
  let nd=999,nc=null,pd=999;
  for(const o of cars){if(o===c||o.dead)continue;const d=dist2(o,P);if(o.kind==='police'&&d<pd)pd=d;if(d<nd&&Math.abs(o.v)>1){nd=d;nc=o}}
  eng2.frequency.setTargetAtTime(nc?45+Math.abs(nc.v)*4:50,t,.1);eng2G.gain.setTargetAtTime(nc&&live?.05*clamp(1-nd/45,0,1):0,t,.1);
  sir.frequency.setTargetAtTime(Math.sin(t*3.3)>0?820:620,t,.015);sirG.gain.setTargetAtTime(live&&(S.wanted||EV)&&pd<130?.035*(1-pd/130):0,t,.05);
  const inside=rooms.some(r=>P.x>r.x0&&P.x<r.x1&&P.z>r.z0&&P.z<r.z1);
  ambG.gain.setTargetAtTime((inside?.08:.3-.14*night)*(live?1:.4),t,.3);
  if(!live)return;
  if(c&&keys.Space&&sp>8&&(skT-=dt)<=0){skT=.12;nb(.1,.08,2200,3)}
  if(night<.5&&!inside&&(birdT-=dt)<=0){birdT=rnd(1.5,5);const f=rnd(2400,3800);beep(f,.07,'sine',.02);setTimeout(()=>beep(f*1.2,.08,'sine',.02),110)}
  if(night>.6&&!inside&&(cricT-=dt)<=0){cricT=rnd(.15,.3);beep(4300,.05,'sine',.012)}
  if(nc&&nd<70&&(hornT-=dt)<=0){hornT=rnd(12,35);horn(.03)}
  if(heli&&(thT-=dt)<=0){const d=Math.hypot(heli.x-P.x,heli.z-P.z);thT=.13;nb(.07,.25*clamp(1-d/140,0,1),160,.8)}
}

/* ---------- modelos low-poly ---------- */
function mk(w,h,d,c,x,y,z,p){const m=new THREE.Mesh(BOX,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=!mobile;if(p)p.add(m);return m}
function limb(p,x,y,w,h,c){const g=new THREE.Group();g.position.set(x,y,0);mk(w,h,w,c,0,-h/2,0,g);p.add(g);return g}
const hmat=new THREE.MeshLambertMaterial({vertexColors:true});
function part(list,parent){
  const B=mkBuf();for(const q of list)addBox(B,q[4],q[5],q[6],q[0],q[1],q[2],q[3],4,4);
  const m=new THREE.Mesh(bufGeo(B),hmat);m.castShadow=!mobile;parent.add(m);return m;
}
function limb2(p,x,y,w,h1,h2,c1,c2,extra){
  const g=new THREE.Group();g.position.set(x,y,0);part([[w,h1,w,c1,0,-h1/2,0]],g);
  const k=new THREE.Group();k.position.set(0,-h1,0);part([[w*.92,h2,w*.92,c2,0,-h2/2,0],...(extra||[])],k);g.add(k);g.low=k;p.add(g);return g;
}
function makeHuman(o={}){
  const sh=o.shirt??0x3a7ad0,pn=o.pants??0x2a3a5a,sk=o.skin??0xe0b090,hr=o.hair??0x2a1a10,jk=o.jacket||0;
  const g=new THREE.Group();g.rotation.order='YXZ';g.scale.setScalar(.8);
  const b=new THREE.Group();g.add(b);g.body=b;
  const L=[[.5,.3,.34,pn,0,1,0],[.66,.62,.38,sh,0,1.44,0],[.54,.08,.36,0x1e1e1e,0,1.13,0],[.14,.12,.14,sk,0,1.82,0],[.34,.34,.32,sk,0,2.02,0],
    [.06,.08,.06,sk,0,1.99,.18],[.05,.05,.02,0x111111,-.08,2.06,.165],[.05,.05,.02,0x111111,.08,2.06,.165],[.05,.1,.06,sk,-.19,2.02,0],[.05,.1,.06,sk,.19,2.02,0]];
  if(jk)L.push([.72,.64,.44,jk,0,1.42,0],[.16,.62,.02,sh,0,1.44,.23]);
  if(o.pack)L.push([.4,.5,.16,0x445566,0,1.45,-.3]);
  const hs=o.hairStyle||0;
  if(hs!==2)L.push([.36,.12,.34,hr,0,2.22,-.01],[.36,.22,.1,hr,0,2.08,-.14]);
  if(hs===1)L.push([.36,.5,.1,hr,0,1.92,-.15]);
  if(hs===3)L.push([.1,.32,.1,hr,0,2,-.22]);
  if(o.glass)L.push([.38,.08,.04,0x0a0a0a,0,2.06,.17]);
  if(o.tattoo===2)L.push([.16,.08,.16,0x2a3a8a,0,1.83,0]);if(o.tattoo===3)L.push([.04,.07,.02,0x2a3a8a,.1,1.97,.17]);
  const h=o.hat;
  if(h===1)L.push([.38,.1,.36,0x2a6ad0,0,2.28,0],[.3,.03,.18,0x2a6ad0,0,2.23,.24]);
  else if(h===2)L.push([.3,.28,.3,0x111111,0,2.42,0],[.48,.04,.48,0x111111,0,2.27,0]);
  else if(h===3)L.push([.38,.2,.36,0xd0a030,0,2.3,0]);
  else if(h===4)L.push([.38,.12,.36,0x0a0a14,0,2.28,0],[.32,.03,.2,0x0a0a14,0,2.22,.24],[.08,.08,.02,0xd8c040,0,2.28,.19]);
  part(L,b);
  const shoes=[[.24,.12,.34,0x151515,0,-.43,.05],[.25,.04,.35,0xeeeeee,0,-.5,.05]],hand=[[.17,.15,.17,sk,0,-.4,0],...(o.tattoo===1&&!jk?[[.21,.12,.21,0x2a3a8a,0,-.2,0]]:[])],sl=jk||sh,fa=jk||sk;
  g.l1=limb2(g,-.14,.98,.22,.49,.49,pn,pn,shoes);g.l2=limb2(g,.14,.98,.22,.49,.49,pn,pn,shoes);
  g.a1=limb2(g,-.42,1.68,.2,.34,.34,sl,fa,hand);g.a2=limb2(g,.42,1.68,.2,.34,.34,sl,fa,hand);
  g.gun=mk(.1,.14,.5,0x111111,0,-.4,.3,g.a2.low);g.gun.visible=false;
  scene.add(g);return g;
}
const WG=new THREE.CylinderGeometry(.42,.42,.3,12).rotateZ(Math.PI/2),RG=new THREE.CylinderGeometry(.25,.25,.32,8).rotateZ(Math.PI/2);
const wm=new THREE.MeshLambertMaterial({color:0x151515}),rimM=new THREE.MeshLambertMaterial({color:0xc4c9d2});
function makeCar(c,police,id){
  const g=new THREE.Group(),K=[],sport=id==='sport',truck=id==='truck',hatch=id==='hatch';
  const L=truck?4.8:hatch?3.8:4.4,cab=truck?1.7:L*.42,cz=truck?L*.2:-L*.06,body=police?0xf4f4f4:c,A=(w,h,d,col,x,y,z)=>K.push([w,h,d,col,x,y,z]);
  A(2,.5,L,body,0,.62,0);A(1.96,.2,L*.3,body,0,.95,L*.33);
  A(1.84,.55,cab,police?0x15192a:body,0,1.2,cz);A(1.87,.38,cab*.82,0x7fb5d8,0,1.24,cz);A(1.7,.08,cab*.9,police?0x15192a:body,0,1.53,cz);
  A(2.04,.2,.14,0x222428,0,.5,L/2);A(2.04,.2,.14,0x222428,0,.5,-L/2);
  A(.5,.2,.08,0xfff4c0,-.68,.74,L/2+.02);A(.5,.2,.08,0xfff4c0,.68,.74,L/2+.02);A(1,.14,.06,0x111111,0,.6,L/2+.03);
  A(.5,.16,.08,0xcc1111,-.7,.76,-L/2-.02);A(.5,.16,.08,0xcc1111,.7,.76,-L/2-.02);
  A(.14,.12,.2,body,-1.07,1.2,cz+cab*.4);A(.14,.12,.2,body,1.07,1.2,cz+cab*.4);
  if(truck){A(1.9,.12,2.4,0x2a2a2e,0,.92,-L*.3);A(.1,.4,2.4,body,-.95,1.1,-L*.3);A(.1,.4,2.4,body,.95,1.1,-L*.3);A(1.9,.4,.1,body,0,1.1,-L/2+.05)}
  if(sport){A(1.8,.08,.5,0x111111,0,1.25,-L/2+.2);A(.1,.3,.1,0x111111,-.7,1.1,-L/2+.2);A(.1,.3,.1,0x111111,.7,1.1,-L/2+.2);A(.4,.02,L,0xffffff,0,.89,0)}
  if(police)A(2.02,.28,L*.46,0x15192a,0,.65,0);
  part(K,g);
  if(police){g.red=mk(.5,.2,.4,0xff2020,-.4,1.68,cz,g);g.blu=mk(.5,.2,.4,0x2050ff,.4,1.68,cz,g)}
  g.wheels=[];
  for(const[x,z]of[[-1.05,L*.3],[1.05,L*.3],[-1.05,-L*.3],[1.05,-L*.3]]){const w=new THREE.Group();w.position.set(x,.42,z);w.add(new THREE.Mesh(WG,wm),new THREE.Mesh(RG,rimM));g.add(w);g.wheels.push(w)}
  scene.add(g);return g;
}

/* ---------- entidades ---------- */
const peds=[],cops=[],cars=[],pickups=[];
const P={x:0,z:0,y:0,vy:0,h:0,ph:0,fireT:0,aim:0,car:null,arrest:0,mesh:makeHuman(outfitOpts())};
{const n=nodePos(6,6);P.x=n.x+RWX[6]/2+1.6;P.z=n.z+RWZ[6]/2+1.6}
P.mesh.gun.visible=true;

function inSolid(x,z){for(const s of solidsAt(x,z))if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1)return 1;return 0}
function pushOut(o,r){
  let hit=false;
  for(const s of solidsAt(o.x,o.z)){
    if(o.x<s.x0-r||o.x>s.x1+r||o.z<s.z0-r||o.z>s.z1+r)continue;
    const cx=clamp(o.x,s.x0,s.x1),cz=clamp(o.z,s.z0,s.z1);let dx=o.x-cx,dz=o.z-cz,d=Math.hypot(dx,dz);
    if(d<r){if(d<1e-4){dx=o.x-(s.x0+s.x1)/2;dz=o.z-(s.z0+s.z1)/2;d=Math.hypot(dx,dz)||1}o.x+=dx/d*(r-d);o.z+=dz/d*(r-d);hit=true}
  }
  return hit;
}
function sidewalkPoint(cx,cz,min,max){
  for(let i=0;i<12;i++){
    const a=rnd(0,6.283),d=rnd(min,max),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
    if(Math.abs(x)<HALF&&Math.abs(z)<HALF&&gh(x,z)===.25&&!inSolid(x,z))return{x,z};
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
let wantedT=0,RAP=null,searching=false,lostT=0,LKP=null,seeT=0,photoCd=0,lastSpeak=0;
/* ---------- rádio policial (voz) ---------- */
function speak(t,force){
  const r=$('radio');r.textContent='RÁDIO · '+t;r.style.opacity=1;clearTimeout(speak.h);speak.h=setTimeout(()=>r.style.opacity=0,6500);
  try{
    if(!window.speechSynthesis||(!force&&performance.now()-lastSpeak<2500))return;lastSpeak=performance.now();
    const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.rate=1.05;u.pitch=.7;u.volume=.9;
    const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith('pt'));if(v)u.voice=v;
    speechSynthesis.cancel();nb(.15,.3,2500,2);speechSynthesis.speak(u);
  }catch(e){}
}
const lookNow=()=>({shirt:S.outfit.shirt,pants:S.outfit.pants,hat:S.outfit.hat,jack:S.outfit.jack,glass:S.outfit.glass,hair:S.outfit.hair,tat:S.outfit.tat});
const armedNow=()=>!WEAPONS[S.cur].melee,ATTRS=['shirt','pants','hat','jack','glass','hair','tat'];
function describe(r){
  const l=r.look,k=r.known||ATTRS,a=[];
  if(k.includes('shirt'))a.push('de camisa '+SHIRTC[l.shirt][0].toLowerCase());
  if(k.includes('pants'))a.push('calça '+PANTC[l.pants][0].toLowerCase());
  if(k.includes('jack')&&l.jack)a.push('usando '+JACK[l.jack][0].toLowerCase());
  if(k.includes('hat')&&l.hat)a.push('de '+HATS[l.hat][0].toLowerCase());
  if(k.includes('glass')&&l.glass)a.push('de óculos escuros');
  if(k.includes('hair'))a.push('cabelo '+HAIRS[l.hair][0].toLowerCase());
  if(k.includes('tat')&&l.tat&&!(l.tat===1&&l.jack))a.push(TATS[l.tat][3]);
  if(r.armed!=null)a.push(r.armed?'armado':'aparentemente desarmado');
  if(r.car)a.push('em um '+r.car.t.n.toLowerCase());
  if(r.ev==='camera')a.push('flagrado por câmera de segurança');
  return a.length?a.join(', '):'sem descrição clara';
}
function recognized(){
  if(!RAP)return false;
  if(RAP.car&&RAP.car===P.car&&!RAP.car.dead)return true;
  const b=lookNow();let d=0;for(const k of RAP.known)if(RAP.look[k]!==b[k])d++;
  if(RAP.armed&&armedNow())d-=1;
  return d<=(RAP.known.length>=5?1:0);
}
const chasePt=()=>searching&&LKP?LKP:(P.car||P);
const insideRoom=()=>rooms.some(r=>P.x>r.x0&&P.x<r.x1&&P.z>r.z0&&P.z<r.z1);
function witnesses(){const t=P.car||P;return peds.filter(o=>!o.dead&&!(o.rag>0)&&!o.rob&&dist2(o,t)<28&&los(o,t))}
const evidenceCam=()=>window.camSees?window.camSees():false;
function crime(n,why='Crime'){
  const t=P.car||P,W=witnesses();
  const cop=cops.some(o=>!o.dead&&dist2(o,t)<45&&los(o,t))||cars.some(c=>c.kind==='police'&&!c.dead&&dist2(c,t)<45&&los(c,t))||(heli&&dist2(heli,t)<80),cam=evidenceCam();
  if(photoCd<=0&&W.length&&Math.random()<.65){
    const o=pick(W);
    if(!(o.photo>0)&&!(o.call>0)){o.photo=2.2;o.shot={why,look:lookNow(),street:streetAt(t.x,t.z),car:P.car?P.car.id:null,carCol:P.car?P.car.t.c:0,armed:armedNow(),cops:cop};photoCd=10}
  }
  if(cop||cam||n>=4){applyCrime(n,why,cop||n>=4?'full':'camera');return}
  if(W.length){const o=W.find(w=>!(w.photo>0)&&!(w.call>0))||W.find(w=>!(w.call>0));if(o){o.call=3.5;o.callN=n;o.callWhy=why}}
  if(S.wanted>0)wantedT=0;
}
function applyCrime(n,why,ev='npc'){
  const t=P.car||P,first=!S.wanted,full=ev==='full'||ev==='camera';
  let known=full?ATTRS.slice():ATTRS.slice().sort(()=>Math.random()-.5).slice(0,2+(Math.random()<.4?1:0));
  if(RAP&&Math.floor(tod/1440)-RAP.day<5)known=[...new Set([...RAP.known,...known])];
  RAP={day:Math.floor(tod/1440),look:lookNow(),known,armed:full?armedNow():(Math.random()<.55?armedNow():null),car:(full||Math.random()<.5)?(P.car||null):null,why,ev};
  wantedT=0;searching=false;lostT=0;LKP={x:t.x,z:t.z};
  if(S.wanted<n){S.wanted=Math.min(5,n);say('Procurado '+'★'.repeat(S.wanted))}
  if(first){speak(`Atenção todas as unidades. ${why} na ${streetAt(t.x,t.z)}. ${ev==='camera'?'Imagens de câmera de segurança: ':''}Suspeito ${describe(RAP)}.`,true);rafaHint()}
}
function loseWanted(){S.wanted=0;searching=false;speak('Perdemos de vista o meliante. Retornem para o departamento.',true);say('Você escapou!')}
function policeUpdate(dt){
  if(!S.wanted){searching=false;return}
  if((seeT-=dt)>0)return;seeT=.25;
  const t=P.car||P,look=o=>!o.dead&&dist2(o,t)<50&&los(o,t);
  const sees=cops.some(look)||cars.some(c=>c.kind==='police'&&look(c))||(heli&&!heli.dead&&!insideRoom()&&Math.hypot(heli.x-t.x,heli.z-t.z)<55);
  if(sees&&recognized()){
    lostT=0;LKP={x:t.x,z:t.z};
    if(searching){searching=false;speak('Meliante foi encontrado na '+streetAt(t.x,t.z)+'. Todas as unidades, em perseguição.',true)}
  }else{
    lostT+=.25;
    if(!searching&&lostT>(sees?3:6)){searching=true;speak('Perdemos o contato visual com o meliante. Unidades, vasculhem a região da '+streetAt(LKP.x,LKP.z)+'.',true)}
    if(searching&&lostT>(sees?12:28))loseWanted();
  }
}
function hurtPlayer(a){S.hp-=a;$('hit').style.opacity=1;setTimeout(()=>$('hit').style.opacity=0,200)}

/* ---------- pedestres / policiais ---------- */
const SHIRTS=[0x3a7ad0,0xd0503a,0x58b050,0xe0c040,0x9a5ad0,0xeeeeee,0x444444],SKIN=[0xe0b090,0xc08860,0x8a5a3a,0xf0cba8];
function spawnPed(){
  const p=sidewalkPoint(P.x,P.z,35,110),o={isPed:1,mesh:makeHuman({shirt:pick(SHIRTS),pants:pick([0x2a2a3a,0x3a4a5a,0x5a4a3a,0x1a1a1e]),skin:pick(SKIN),hair:pick([0x2a1a10,0x5a3a1a,0xc8a050,0x111111,0x884422]),hairStyle:pick([0,0,1,2,3]),hat:Math.random()<.2?pick([1,3]):0,glass:Math.random()<.15?1:0,jacket:Math.random()<.25?pick([0x1c1c22,0x6a4a2a,0x445a3a]):0,pack:Math.random()<.15}),x:p.x,z:p.z,y:.25,h:rnd(0,6),hp:40,tx:p.x,tz:p.z,wait:rnd(0,3),fear:0,ph:rnd(0,6),stuck:0};
  peds.push(o);return o;
}
function rectPar(lx,lz,hw,hh){lx=clamp(lx,-hw,hw);lz=clamp(lz,-hh,hh);const nx=lx/hw,nz=lz/hh;
  if(nz<=-Math.abs(nx))return lx+hw;if(nx>=Math.abs(nz))return 2*hw+lz+hh;if(nz>=Math.abs(nx))return 2*hw+2*hh+(hw-lx);return 4*hw+2*hh+(hh-lz)}
function rectPos(u,hw,hh){const Pm=4*(hw+hh);u=((u%Pm)+Pm)%Pm;if(u<2*hw)return[u-hw,-hh];u-=2*hw;if(u<2*hh)return[hw,u-hh];u-=2*hh;if(u<2*hw)return[hw-u,hh];u-=2*hw;return[-hw,hh-u]}
function newTarget(o){
  o.ip=Math.random()<.3;o.wait=rnd(1.5,6);
  const bk=blockAt(o.x,o.z);
  if(!bk||Math.abs(o.x)>=HALF-1||Math.abs(o.z)>=HALF-1){const p=sidewalkPoint(o.x,o.z,6,20);o.tx=p.x;o.tz=p.z;return}
  const cx=(bk.x0+bk.x1)/2,cz=(bk.z0+bk.z1)/2,hw=(bk.x1-bk.x0)/2-1.1,hh=(bk.z1-bk.z0)/2-1.1;
  o.dir=o.dir||(Math.random()<.5?1:-1);
  if(Math.random()<.18){
    const lx=o.x-cx,lz=o.z-cz;let tx=o.x,tz=o.z;
    if(Math.abs(lx)/hw>=Math.abs(lz)/hh){const sg=Math.sign(lx)||1;tx+=sg*((RWX[sg>0?bk.i+1:bk.i]||11)+3.5)}else{const sg=Math.sign(lz)||1;tz+=sg*((RWZ[sg>0?bk.j+1:bk.j]||11)+3.5)}
    if(Math.abs(tx)<HALF&&Math.abs(tz)<HALF&&gh(tx,tz)===.25){o.tx=tx;o.tz=tz;o.wait=.3;return}
  }
  const q=rectPos(rectPar(o.x-cx,o.z-cz,hw,hh)+o.dir*rnd(10,30),hw,hh);o.tx=cx+q[0];o.tz=cz+q[1];
}
function spawnCop(x,z,patrol){const o={isCop:1,mesh:makeHuman({shirt:0x1a2a5a,pants:0x151a2a,hat:4}),x,z,y:0,h:0,hp:70,cd:rnd(.5,1.5),ph:0,leave:0,patrol,wait:rnd(0,3),tx:x,tz:z};o.mesh.gun.visible=true;cops.push(o);if(patrol)newTarget(o);return o}
function removeEnt(arr,o){const i=arr.indexOf(o);if(i>=0)arr.splice(i,1);scene.remove(o.mesh);o.mesh.traverse(m=>{if(m.geometry&&m.geometry!==BOX)m.geometry.dispose()})}
function animHuman(o,mv,dt){
  const m=o.mesh;o.ph+=mv*dt*2.2;const target=mv>0?Math.min(1,mv/2):0;o.gait=(o.gait||0)+(target-(o.gait||0))*(1-Math.exp(-dt*12));const a=o.gait,s=Math.sin(o.ph)*.8*a;
  m.l1.rotation.x=s;m.l2.rotation.x=-s;m.l1.low.rotation.x=Math.max(0,s)*1.1;m.l2.low.rotation.x=Math.max(0,-s)*1.1;
  m.a1.rotation.x=-s*.8;m.a2.rotation.x=o.armed?-1.5:s*.8;m.a1.low.rotation.x=-.3-Math.max(0,-s)*.6;m.a2.low.rotation.x=o.armed?-.1:-.3-Math.max(0,s)*.6;
  if(o.phone){m.a2.rotation.x=o.phone===2?-1.5:-2.3;m.a2.low.rotation.x=o.phone===2?-.1:-1.3}
  m.body.position.y=Math.abs(Math.sin(o.ph))*.05*a;
  m.position.set(o.x,o.y,o.z);m.rotation.set(0,o.h,0);
}
/* física de pessoas: ao serem atingidas são lançadas, giram e caem */
function ragdoll(e,vx,vz,vy){e.rag=1.1;e.vx=vx;e.vz=vz;e.vy=vy}
function ragStep(e,dt){
  if(!(e.rag>0))return false;
  e.rag-=dt;e.x+=e.vx*dt;e.z+=e.vz*dt;e.y+=e.vy*dt;e.vy-=26*dt;
  const g=gh(e.x,e.z);if(e.y<g){e.y=g;e.vy=0;e.vx*=.88;e.vz*=.88}
  pushOut(e,.45);e.mesh.position.set(e.x,e.y+.25,e.z);e.mesh.rotation.set(-1.4,e.h,0);return true;
}
function carHits(c){
  const sp=Math.abs(c.v);if(sp<3.2)return;
  const sg=Math.sign(c.v),fx=Math.sin(c.h)*sg,fz=Math.cos(c.h)*sg;
  const test=o=>{const rx=o.x-c.x,rz=o.z-c.z;if(Math.abs(rx)>3.4||Math.abs(rz)>3.4)return false;const f=rx*fx+rz*fz,l=Math.abs(-rx*fz+rz*fx);return f>-2.2&&f<2.7&&l<1.3};
  for(const o of[...peds,...cops]){
    if(o.dead||o.rag>0||!test(o))continue;
    ragdoll(o,fx*sp*.9+rnd(-1,1),fz*sp*.9+rnd(-1,1),3+sp*.18);
    if(o.isPed){o.fear=6;o.fx=c.x;o.fz=c.z}
    damage(o,sp*3.5,c.kind==='player'?'player':'car');
    if(c.kind==='player'&&!o.dead&&o.isPed)crime(1,'Atropelamento');
    nb(.12,.3,260,.8);c.v*=.94;
  }
  if(!P.car&&c.kind!=='player'&&!(P.rag>0)&&test(P)){
    hurtPlayer(sp*1.8);P.rag=.8;P.kx=fx*sp*.9;P.kz=fz*sp*.9;P.vy=3+sp*.12;nb(.15,.4,240,.8);c.v*=.92;
  }
}
function updPed(o,dt){
  const far=dist2(o,P)>150;
  if(o.dead){if(ragStep(o,dt))return;o.dt+=dt;o.mesh.rotation.x=-1.5*Math.min(1,o.dt/.4);o.mesh.position.set(o.x,o.y+.25,o.z);if(o.dt>8&&!o.keep)removeEnt(peds,o);return}
  if(far&&!o.keep){const p=sidewalkPoint(P.x,P.z,60,110);o.x=p.x;o.z=p.z;newTarget(o)}
  o.mesh.visible=!far;
  if(ragStep(o,dt))return;
  if(o.call>0||o.photo>0){
    const t=P.car||P;o.h=lerpA(o.h,Math.atan2(t.x-o.x,t.z-o.z),Math.min(1,8*dt));o.phone=o.photo>0?2:1;
    if(o.call>0&&(o.call-=dt)<=0){o.phone=0;applyCrime(o.callN,o.callWhy)}
    if(o.photo>0&&(o.photo-=dt)<=0){o.phone=0;publishPhoto(o)}
    o.y=gh(o.x,o.z);animHuman(o,0,dt);return;
  }
  if(o.fear>0&&!o.rob){o.fear-=dt;const dx=o.x-o.fx,dz=o.z-o.fz,l=Math.hypot(dx,dz)||1;o.tx=o.x+dx/l*10;o.tz=o.z+dz/l*10}
  const dx=o.tx-o.x,dz=o.tz-o.z,d=Math.hypot(dx,dz);let mv=0;
  if(d<1){o.phone=o.ip&&!o.rob?1:0;if(!o.rob&&(o.wait-=dt)<=0){newTarget(o);o.phone=0}}
  else{o.phone=0;mv=o.rob?(o.rob.st==='flee'?7.5:4.5):o.fear>0?6.5:1.7;o.x+=dx/d*mv*dt;o.z+=dz/d*mv*dt;o.h=lerpA(o.h,Math.atan2(dx,dz),Math.min(1,8*dt))}
  if(pushOut(o,.45)&&++o.stuck>25){newTarget(o);o.stuck=0}
  o.y=gh(o.x,o.z);animHuman(o,mv*1.6,dt);
}
function patrolWalk(o,dt){
  if(dist2(o,P)>150){const p=sidewalkPoint(P.x,P.z,60,110);o.x=p.x;o.z=p.z;newTarget(o)}
  const dx=o.tx-o.x,dz=o.tz-o.z,d=Math.hypot(dx,dz);let mv=0;
  if(d<1){if((o.wait-=dt)<=0)newTarget(o)}else{mv=1.7;o.x+=dx/d*mv*dt;o.z+=dz/d*mv*dt;o.h=lerpA(o.h,Math.atan2(dx,dz),Math.min(1,8*dt))}
  pushOut(o,.45);o.y=gh(o.x,o.z);o.armed=0;animHuman(o,mv*1.6,dt);
}
function updCop(o,dt){
  if(o.dead){if(ragStep(o,dt))return;o.dt+=dt;o.mesh.rotation.x=-1.5*Math.min(1,o.dt/.4);if(o.dt>8)removeEnt(cops,o);return}
  const tg=o.chase&&!o.chase.dead&&!o.chase.gone?o.chase:null;
  if(o.chase&&!tg){o.chase=null;o.patrol=1;o.tx=o.x;o.tz=o.z;o.wait=1}
  if(ragStep(o,dt))return;
  if(tg&&!S.wanted){
    const dx=tg.x-o.x,dz=tg.z-o.z,d=Math.hypot(dx,dz);o.h=lerpA(o.h,Math.atan2(dx,dz),Math.min(1,10*dt));let mv=0;
    if(d>6){mv=6.8;o.x+=dx/d*mv*dt;o.z+=dz/d*mv*dt}
    pushOut(o,.45);o.y=gh(o.x,o.z);o.armed=1;
    if(d<20&&(o.cd-=dt)<=0){o.cd=rnd(.9,1.5);tracer(o.x,1.4,o.z,{x:tg.x,y:1.2,z:tg.z});beep(220,.08,'square',.03);damage(tg,9,'cop')}
    animHuman(o,mv*1.6,dt);return;
  }
  if(!S.wanted){if(o.patrol){patrolWalk(o,dt);return}o.leave+=dt;if(o.leave>5||dist2(o,P)>70){removeEnt(cops,o);return}}
  const cp=chasePt(),tx=cp.x,tz=cp.z,dx=tx-o.x,dz=tz-o.z,d=Math.hypot(dx,dz);
  o.h=lerpA(o.h,Math.atan2(dx,dz),Math.min(1,10*dt));let mv=0;
  if(d>(S.wanted?7:3)){mv=S.wanted>3?7:5.5;o.x+=dx/d*mv*dt;o.z+=dz/d*mv*dt}
  pushOut(o,.45);o.y=gh(o.x,o.z);
  if(S.wanted&&!searching&&d<30&&(o.cd-=dt)<=0&&los(o,{x:tx,z:tz})&&recognized()){
    o.cd=rnd(.7,1.3);beep(220,.08,'square',.03);tracer(o.x,1.4,o.z,{x:tx,y:1.2,z:tz});
    if(Math.random()<.4)hurtPlayer(rnd(4,8)*(P.car?.6:1));
  }
  /* prisão: policial encostado e jogador parado */
  const spd=P.car?Math.abs(P.car.v):(Math.hypot(P.mx||0,P.mz||0)>.1?5:0);
  if(S.wanted&&!searching&&d<2.4&&spd<4)P.arrest+=dt/cops.length;
  o.armed=1;animHuman(o,mv*1.6,dt);
}

/* ---------- veículos ---------- */
function spawnCar(id,x,z,h,kind,col){
  const t=id==='police'?POLICE:CARS[id],c={isCar:1,id,t,mesh:makeCar(col||t.c,id==='police',id),x,z,y:0,h,v:0,hp:t.hp,kind,sp:0,stuck:0,r:1.9,ph:0};
  c.mesh.position.set(x,0,z);c.mesh.rotation.y=h;cars.push(c);return c;
}
function lane(c){const A=nodePos(c.a[0],c.a[1]),B=nodePos(c.b[0],c.b[1]),dx=Math.sign(B.x-A.x),dz=Math.sign(B.z-A.z),w=dx?RWZ[c.a[1]]:RWX[c.a[0]],off=Math.min(5,w/4),len=Math.abs(B.x-A.x)+Math.abs(B.z-A.z)||CELL;return{x:A.x+(B.x-A.x)*c.u-dz*off,z:A.z+(B.z-A.z)*c.u+dx*off,dx,dz,len}}
function nextNode(c){
  const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(d=>[c.b[0]+d[0],c.b[1]+d[1]]).filter(n=>n[0]>=0&&n[0]<=N&&n[1]>=0&&n[1]<=N&&!(n[0]===c.a[0]&&n[1]===c.a[1]));
  c.a=c.b;c.b=nb.length?pick(nb):c.a;
}
function placeTraffic(c,min,max){
  for(let k=0;k<30;k++){
    const i=Math.random()*(N+1)|0,j=Math.random()*(N+1)|0,p=nodePos(i,j),d=Math.hypot(p.x-P.x,p.z-P.z);
    if(d<min||d>max)continue;
    const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(q=>[i+q[0],j+q[1]]).filter(n=>n[0]>=0&&n[0]<=N&&n[1]>=0&&n[1]<=N);
    c.a=[i,j];c.b=pick(nb);c.u=Math.random()*.8;const l=lane(c);c.x=l.x;c.z=l.z;c.h=Math.atan2(l.dx,l.dz);return true;
  }
  return false;
}
function spawnTraffic(){
  const id=Math.random()<.12?'police':pick(['hatch','sedan','truck','hatch','sedan','sport']),pol=id==='police';
  const c=spawnCar(id,0,0,0,'traffic',pol?undefined:pick([0xe8e8e8,0x2a2a2a,0xc03030,0x3070c0,0xe0b030,0x40a060,0x888888]));
  if(pol){c.mesh.red.visible=c.mesh.blu.visible=false}
  if(!placeTraffic(c,40,160))removeCar(c);
}
function removeCar(c){c.gone=1;const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);scene.remove(c.mesh);if(P.car===c)P.car=null}
function hurt(c,a,src){
  if(c.dead)return;c.hp-=a;
  if(src==='player'&&c.kind!=='player'&&!c.fugitive){crime(c.kind==='police'?2:1,c.kind==='police'?'Ataque a viatura':'Tiros contra veículo')}else if(src==='player'&&c.fugitive)c.byPlayer=1;
  if(c.hp<=0){
    c.dead=1;c.dt=0;c.v=0;boom();c.mesh.traverse(m=>{if(m.isMesh)m.material=mat(0x1c1c1c)});
    if(c.kind==='police')crime(3,'Destruição de viatura');
    if(P.car===c){hurtPlayer(45);exitCar(true)}
    for(const o of peds)if(!o.dead&&dist2(o,c)<20){o.fear=6;o.fx=c.x;o.fz=c.z}
  }
}
function carMove(c,dt){
  const ox=c.x,oz=c.z;c.x+=Math.sin(c.h)*c.v*dt;c.z+=Math.cos(c.h)*c.v*dt;
  if(gh(c.x,c.z)<SEA+.15){c.x=ox;c.z=oz;c.v*=-.2}
  if(pushOut(c,1.8)){const i=Math.abs(c.v);if(c.t.moto&&c===P.car&&i>8){throwRider(c,i);return}if(i>7)hurt(c,i*.9,'wall');if(c===P.car&&i>7)hurtPlayer(i*.25);c.v*=-.25}
  c.x=clamp(c.x,-2600,2600);c.z=clamp(c.z,-2600,2600);
  c.y+=(gh(c.x,c.z)-c.y)*Math.min(1,14*dt);
  for(const o of cars){
    if(o===c||o.dead||c.kind==='traffic')continue;
    const dx=o.x-c.x,dz=o.z-c.z,d=Math.hypot(dx,dz),m=c.r+o.r;
    if(d<m&&d>.01){
      const ov=m-d,nx=dx/d,nz=dz/d,rel=Math.abs(c.v-o.v);if(c.t.moto&&c===P.car&&rel>8){throwRider(c,rel);return}
      c.x-=nx*ov*.6;c.z-=nz*ov*.6;o.x+=nx*ov*.4;o.z+=nz*ov*.4;
      if(rel>6){hurt(c,rel*.7,c===P.car?'wall':'');hurt(o,rel*.9,c===P.car?'player':'');if(c===P.car)hurtPlayer(rel*.15);crash()}
      const cr=Math.sin(c.h)*nz-Math.cos(c.h)*nx,sj=Math.min(rel,15)*.012;c.h+=cr*sj;if(o.kind!=='traffic')o.h-=cr*sj;else o.sp*=.5;
      o.v+=(c.v-o.v)*.35;c.v*=.6;
    }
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
    const tg=c.chase&&!c.chase.dead&&!c.chase.gone?c.chase:null,tp=tg||chasePt(),tx=tp.x,tz=tp.z,dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz);
    if(!S.wanted&&!tg){c.leave=(c.leave||0)+dt;if(c.leave>5||dist2(c,P)>70){removeCar(c);return}}
    if(c.rev>0){c.rev-=dt;c.v+=(-8-c.v)*Math.min(1,3*dt);c.h-=.9*dt}
    else{
      c.h=lerpA(c.h,Math.atan2(dx,dz),Math.min(1,2.2*dt));
      const tgt=tg?(d<6?3:27):((!P.car&&d<16)||d<5?0:16+S.wanted*4);c.v+=(tgt-c.v)*Math.min(1,1.6*dt);
      if(!P.car&&d<18&&cops.length<S.wanted*2&&(c.spawnCop=(c.spawnCop||0)-dt)<=0){c.spawnCop=3;spawnCop(c.x+Math.cos(c.h)*2.5,c.z-Math.sin(c.h)*2.5)}
    }
    const px=c.x,pz=c.z;carMove(c,dt);
    if(Math.hypot(c.x-px,c.z-pz)<Math.abs(c.v)*dt*.3&&c.v>3){if((c.stuck+=dt)>.7){c.rev=1.1;c.stuck=0}}else c.stuck=Math.max(0,c.stuck-dt);
    c.ph+=dt*8;if(c.mesh.red){c.mesh.red.visible=Math.sin(c.ph)>0;c.mesh.blu.visible=!c.mesh.red.visible}
    if(far)removeCar(c);
  }else{ /* trânsito */
    if(c.id==='police'&&S.wanted){c.kind='police';c.v=c.sp;return}
    if(far&&placeTraffic(c,70,150)){}
    const l=lane(c);let blk=0;
    if(!(c.ghost>0)){
      for(const o of cars){if(o===c||o.dead)continue;const rx=o.x-c.x,rz=o.z-c.z,f=rx*l.dx+rz*l.dz,s=-rx*l.dz+rz*l.dx;if(f>0&&f<9&&Math.abs(s)<2.4){blk=1;break}}
      if(!blk)for(const o of peds){if(o.dead)continue;const rx=o.x-c.x,rz=o.z-c.z,f=rx*l.dx+rz*l.dz,s=-rx*l.dz+rz*l.dx;if(f>0&&f<7&&Math.abs(s)<1.8){blk=1;break}}
      if(!blk&&!P.car){const rx=P.x-c.x,rz=P.z-c.z,f=rx*l.dx+rz*l.dz,s=-rx*l.dz+rz*l.dx;if(f>0&&f<7&&Math.abs(s)<1.8)blk=1}
    }else c.ghost-=dt;
    c.sp+=((blk?0:(c.fugitive?22:13))-c.sp)*Math.min(1,3*dt);
    if(blk&&c.sp<.5){if((c.stuck+=dt)>5){c.ghost=3;c.stuck=0}}else c.stuck=0;
    c.u+=c.sp*dt/l.len;if(c.u>=1){c.u-=1;nextNode(c)}
    const n=lane(c),k=Math.min(1,5*dt);c.x+=(n.x-c.x)*k;c.z+=(n.z-c.z)*k;c.h=lerpA(c.h,Math.atan2(n.dx,n.dz),Math.min(1,4*dt));c.v=c.sp;c.y+=(gh(c.x,c.z)-c.y)*Math.min(1,10*dt);
  }
  c.mesh.position.set(c.x,c.y,c.z);c.mesh.rotation.y=c.h;
  carHits(c);
  if(c.mesh.wheels){const r=c.v*dt/.42;for(const w of c.mesh.wheels)w.rotation.x+=r}
}
function enterCar(c){
  const was=c.kind;
  if(was==='traffic'){crime(c.id==='police'?2:1,'Roubo de veículo');ejectDriver(c)}else if(was==='police')crime(2,'Roubo de viatura');
  c.kind='player';c.v=c.sp||c.v||0;c.sp=0;P.car=c;P.mesh.visible=false;say(c.t.n);beep(300,.1,'triangle',.05);
}
function ejectDriver(c){const o=spawnPed();o.x=c.x+Math.cos(c.h)*2.4;o.z=c.z-Math.sin(c.h)*2.4;o.fx=c.x;o.fz=c.z;o.fear=8;o.mesh.visible=true}
function exitCar(forced){
  const c=P.car;if(!c)return;
  P.x=c.x+Math.cos(c.h)*2.5;P.z=c.z-Math.sin(c.h)*2.5;pushOut(P,.5);P.y=gh(P.x,P.z);P.vy=0;P.mesh.visible=true;
  if(!c.dead)c.kind='parked';P.car=null;
}

/* ---------- helicóptero da polícia (procurado >= 4) ---------- */
function makeHeli(){
  const g=new THREE.Group();mk(2.4,2,5,0x1f2a3a,0,0,0,g);mk(1.8,1.2,2,0x88aacc,0,.4,1.8,g);mk(.5,.5,4,0x1f2a3a,0,.3,-4,g);mk(.1,1.2,.1,0x1f2a3a,0,.9,0,g);mk(.2,.2,.2,0xff2020,0,.2,-6.1,g);
  g.rot=[mk(9,.08,.5,0x222222,0,1.5,0,g),mk(.5,.08,9,0x222222,0,1.5,0,g)];scene.add(g);return g;
}
function updHeli(dt){
  if(S.wanted>=4&&!heli){heli={mesh:makeHeli(),x:P.x+50,z:P.z,y:30,a:0,hp:250,cd:2,isHeli:1};speak('Aeronave em apoio. Suspeito à vista.')}
  if(!heli)return;
  if(S.wanted<4||heli.dead){heli.y+=(heli.dead?-14:10)*dt;heli.mesh.position.y=heli.y;if(heli.y>90||heli.y<2){if(heli.dead)boom();scene.remove(heli.mesh);heli=null}return}
  const t=P.car||P;heli.a+=dt*.5;const tx=t.x+Math.cos(heli.a)*24,tz=t.z+Math.sin(heli.a)*24;
  heli.x+=(tx-heli.x)*Math.min(1,dt*1.2);heli.z+=(tz-heli.z)*Math.min(1,dt*1.2);
  heli.mesh.position.set(heli.x,heli.y,heli.z);heli.mesh.rotation.y=Math.atan2(t.x-heli.x,t.z-heli.z);
  for(const r of heli.mesh.rot)r.rotation.y+=dt*30;
  if((heli.cd-=dt)<=0){heli.cd=rnd(1,1.8);tracer(heli.x,heli.y,heli.z,{x:t.x,y:1.2,z:t.z});beep(200,.06,'square',.03);if(Math.random()<.35)hurtPlayer(P.car?4:6)}
}

/* ---------- combate ---------- */
function alarm(x,z,r){for(const o of peds)if(!o.dead&&Math.hypot(o.x-x,o.z-z)<r){o.fear=6;o.fx=x;o.fz=z}}
function killEnt(e,src){
  e.dead=1;e.dt=0;
  if(e.isPed&&!e.target){pickups.push({x:e.x,z:e.z,v:e.rob?Math.round(rnd(150,400)):Math.round(rnd(10,70)),mesh:mk(.5,.2,.8,0x3ddc5a,e.x,.7,e.z,scene),t:0})}
  if(e.rob&&src==='player')say('Ladrão detido! A bolsa dele ficou no chão');
  else if(src==='player')crime(e.isCop?3:1,e.isCop?'Policial morto':'Homicídio');
}
function damage(e,amt,src){
  if(e.dead)return;
  if(e.isCam){window.hitCam&&hitCam(e,amt);return}
  if(e.isHeli){e.hp-=amt;if(e.hp<=0){e.dead=1;crime(5,'Abate de aeronave policial')}return}
  if(e.isCop&&src==='player')crime(2,'Agressão a policial');
  if(e.isCar){hurt(e,amt*.6,src);return}
  e.call=0;e.photo=0;e.phone=0;e.hp-=amt;e.fear=6;e.fx=P.x;e.fz=P.z;if(e.hp<=0)killEnt(e,src);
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
  S.ammo[S.cur]--;gunSnd(w);P.aim=1.5;
  const o=camera.position.clone();
  for(let k=0;k<(w.pellets||1);k++){
    const d=new THREE.Vector3();camera.getWorldDirection(d);
    d.x+=rnd(-1,1)*w.spread;d.y+=rnd(-1,1)*w.spread;d.z+=rnd(-1,1)*w.spread;d.normalize();
    let best=rayWorld(o,d,90),tgt=null;
    for(const e of[...peds,...cops,...cars,...(heli?[heli]:[]),...(window.EXTRA?EXTRA():[])]){
      if(e.dead||e===P.car)continue;
      const t=raySphere(o,d,e.isCar?{x:e.x,y:e.y+1,z:e.z,r:2.1}:e.isHeli?{x:e.x,y:e.y,z:e.z,r:3}:e.isCam?{x:e.x,y:e.y,z:e.z,r:.7}:{x:e.x,y:e.y+1,z:e.z,r:.6});
      if(t<best){best=t;tgt=e}
    }
    tracer(P.x,P.y+1.4,P.z,{x:o.x+d.x*best,y:o.y+d.y*best,z:o.z+d.z*best});
    if(tgt)damage(tgt,w.dmg,'player');
  }
  alarm(P.x,P.z,35);
}

/* ---------- missões ---------- */
const marker=new THREE.Mesh(new THREE.CylinderGeometry(3,3,40,14,1,true),new THREE.MeshBasicMaterial({color:0xffe030,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));
marker.visible=false;scene.add(marker);
const gpsM=new THREE.Mesh(marker.geometry,new THREE.MeshBasicMaterial({color:0x2de2ff,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false}));gpsM.visible=false;scene.add(gpsM);
let M=null;
const rndNode=()=>nodePos(Math.random()*(N+1)|0,Math.random()*(N+1)|0);
function makeMission(k){
  if(k==='entrega'){
    const A=rndNode();let B=rndNode(),n=0;while(Math.hypot(A.x-B.x,A.z-B.z)<150&&n++<30)B=rndNode();
    const L=Math.hypot(A.x-P.x,A.z-P.z)+Math.hypot(A.x-B.x,A.z-B.z);
    return{k,title:'Entrega',stages:[{p:A,t:'Pegue o pacote'},{p:B,t:'Entregue o pacote'}],i:0,time:L/8+35,reward:Math.round(250+L*1.6)};
  }
  if(k==='corrida'){
    const pts=[];let last=P,L=0;for(let i=0;i<5;i++){const n=rndNode();L+=Math.hypot(n.x-last.x,n.z-last.z);last=n;pts.push({p:n,t:`Checkpoint ${i+1}/5`})}
    return{k,title:'Corrida (use um veículo)',stages:pts,i:0,time:L/15+25,reward:Math.round(400+L*1.2),car:1};
  }
  const n=rndNode(),L=Math.hypot(n.x-P.x,n.z-P.z);
  return{k,title:'Eliminar alvo (vermelho)',n,i:0,time:L/6+45,reward:Math.round(600+L*1.2)};
}
function beginMission(m,cid){
  if(M)return;
  if(m.k==='alvo'){
    const t=spawnPed();t.x=m.n.x+8;t.z=m.n.z+8;t.tx=t.x;t.tz=t.z;t.hp=70;t.keep=1;t.target=1;
    scene.remove(t.mesh);t.mesh=makeHuman({shirt:0xaa0000,pants:0x220000,hat:2,glass:1});t.mesh.scale.setScalar(.88);
    m.stages=[{t:'Elimine o alvo',kill:t}];m.tg=t;
  }
  m.cid=cid;m.t0=m.time;M=m;say('Missão: '+M.title);
}
function endMission(ok){
  if(!M)return;
  if(ok){S.money+=M.reward;say(`Missão completa! +$${M.reward}`);beep(660,.25,'triangle',.08);save()}else say('Missão falhou');
  if(M.tg){M.tg.keep=0;if(!ok)M.tg.fear=0}
  const cid=M.cid,rw=M.reward;M=null;marker.visible=false;if(cid)setTimeout(()=>zapEnd(cid,ok,rw),2500);
}
function stagePos(){const s=M.stages[M.i];return s.kill?{x:s.kill.x,z:s.kill.z}:s.p}
function updMission(dt){
  if(!M)return;
  M.time-=dt;if(M.time<=0){endMission(false);return}
  if(M.cid&&!M.ping&&M.time<M.t0*.4){M.ping=1;zapPing(M)}
  const s=M.stages[M.i],p=stagePos();marker.visible=true;marker.position.set(p.x,20,p.z);
  if(s.kill){if(s.kill.dead){if(++M.i>=M.stages.length)endMission(true);else if(M.cid)zapStage(M)}}
  else if(Math.hypot(P.x-p.x,P.z-p.z)<(M.car?9:6)){
    if(M.car&&!P.car){say('Entre em um veículo!');return}
    beep(520,.12,'triangle',.07);if(++M.i>=M.stages.length)endMission(true);else if(M.cid)zapStage(M);
  }
}

/* ---------- lojas, inventário, painéis ---------- */
let paused=false,panel=null,started=false;
function money(a){return'$'+a.toLocaleString('pt-BR')}
function closePanel(){paused=false;panel=null;$('phone').classList.add('hidden');$('bigmap').classList.add('hidden');$('inv').classList.add('hidden');$('shop').classList.add('hidden');for(const k in once)once[k]=0;save()}
function openPanel(kind){
  panel=kind;paused=true;if(document.pointerLockElement)document.exitPointerLock();renderPanel();
}
const PTITLE={deal:'Concessionária',gun:'Loja de Armas',bank:'Banco',cloth:'Loja de Roupas',food:'Lanchonete'};
function renderPanel(){
  if(!panel)return;
  $('bigmap').classList.toggle('hidden',panel!=='map');if(panel==='map')return;
  $('phone').classList.toggle('hidden',panel!=='phone');if(panel==='phone'){renderPhone();return}
  const inv=panel==='inv',el=$(inv?'inv':'shop');$('inv').classList.toggle('hidden',!inv);$('shop').classList.toggle('hidden',inv);
  let h=`<h2>${inv?'Inventário':PTITLE[panel]} <small>${money(S.money)}</small></h2>`;
  if(inv){
    h+='<h3>Armas</h3>'+S.weapons.map(w=>`<button data-a="eq" data-v="${w}" class="${S.cur===w?'sel':''}">${WEAPONS[w].n}${WEAPONS[w].melee?'':' · '+S.ammo[w]}</button>`).join('');
    h+=`<h3>Itens</h3><div class="row"><span>Kit médico ×${S.med}</span><button data-a="med">Usar (H)</button></div><div class="row"><span>Guardado no banco</span><b>${money(S.bank)}</b></div>`;
    h+=(RAP?`<h3>Ficha policial</h3><div style="font-size:12px;opacity:.8">${describe(RAP)}. Expira em ${5-(Math.floor(tod/1440)-RAP.day)} dia(s).</div>`:'')+'<h3>Veículos</h3>'+(S.owned.length?S.owned.map(c=>`<div class="row"><span>${CARS[c].n}</span><button data-a="call" data-v="${c}">Chamar</button></div>`).join(''):'<div style="opacity:.6">Nenhum veículo comprado.</div>');
  }else if(panel==='deal'){
    h+=Object.entries(CARS).map(([k,c])=>`<div class="row"><span>${c.n} · ${Math.round(c.max*3.6)} km/h</span><button data-a="buycar" data-v="${k}">${S.owned.includes(k)?'Comprado':money(c.price)}</button></div>`).join('');
  }else if(panel==='gun'){
    h+=WLIST.map(w=>`<div class="row"><span>${WEAPONS[w].n}</span><button data-a="buywpn" data-v="${w}">${S.weapons.includes(w)?'Comprada':money(WEAPONS[w].price)}</button></div>`).join('');
    h+=WLIST.filter(w=>S.weapons.includes(w)).map(w=>`<div class="row"><span>Munição ${WEAPONS[w].n} +${WEAPONS[w].pack} (${S.ammo[w]})</span><button data-a="buyammo" data-v="${w}">$${WEAPONS[w].pack*8}</button></div>`).join('');
    h+=`<div class="row"><span>Kit médico (${S.med})</span><button data-a="buymed">$150</button></div>`;
  }else if(panel==='bank'){
    h+=`<div class="row"><span>Guardado no cofre</span><b>${money(S.bank)}</b></div><div style="opacity:.6;font-size:12px;margin:6px 0">O dinheiro guardado no banco não é perdido ao morrer ou ser preso.</div>`;
    h+='<h3>Depositar</h3>'+[100,500,'all'].map(v=>`<button data-a="dep" data-v="${v}">${v==='all'?'Tudo':money(v)}</button>`).join('');
    h+='<h3>Sacar</h3>'+[100,500,'all'].map(v=>`<button data-a="wd" data-v="${v}">${v==='all'?'Tudo':money(v)}</button>`).join('');
  }else if(panel==='food'){
    h+=[['Hambúrguer',25,25],['Refrigerante',10,10],['Combo completo',40,50]].map(([n,c,v])=>`<div class="row"><span>${n} · +${v} vida</span><button data-a="eat" data-v="${c}:${v}">$${c}</button></div>`).join('');
  }else{
    for(const[nm,key,cat,sw]of CATS)h+=`<h3>${nm}</h3>`+cat.map((q,i)=>`<button data-a="eqc" data-v="${key}:${i}" class="${S.outfit[key]===i?'sel':''}" ${sw?`style="border-left:14px solid ${hex(q[1])}"`:''}>${q[0]}${S.own[key].includes(i)?'':' · $'+q[2]}</button>`).join('');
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
  else if(a==='dep'||a==='wd'){const src=a==='dep'?S.money:S.bank,amt=Math.min(v==='all'?src:+v,src);if(amt>0){if(a==='dep'){S.money-=amt;S.bank+=amt}else{S.bank-=amt;S.money+=amt}beep(600,.08,'triangle',.05);save()}}
  else if(a==='eqc'){const[k,i]=v.split(':'),idx=+i,cat=CATS.find(c=>c[1]===k)[2];if(!S.own[k].includes(idx)){if(!pay(cat[idx][2]))return renderPanel();S.own[k].push(idx)}S.outfit[k]=idx;applyOutfit();save()}
  else if(a==='eat'){const[c,hp]=v.split(':');if(pay(+c)){S.hp=Math.min(100,S.hp+ +hp);say('+'+hp+' vida')}}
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
  if(['deal','gun','bank','cloth','food'].includes(pl.id))openPanel(pl.id);
  else if(pl.id==='hosp'){if(S.hp>=100)say('Você está saudável');else if(pay(50)){S.hp=100;say('Curado!')}}
  else if(pl.id==='pol'){if(!S.wanted)say('Você não é procurado');else{const c=400*S.wanted;if(pay(c)){S.wanted=0;say('Suborno aceito')}}}
  else offerMission(pl.contact);
}
function placeLabel(pl){
  return({deal:'Comprar veículos',gun:'Loja de armas',bank:'Banco',cloth:'Trocar de roupa',food:'Lanchonete (comer)',hosp:'Curar ($50)',pol:S.wanted?`Subornar ($${400*S.wanted})`:'Delegacia'})[pl.id]||(M?'Missão em andamento':'Aceitar missão');
}

/* ---------- jogador ---------- */
function updPlayer(dt){
  P.fireT-=dt;P.aim-=dt;
  const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-tv.y,s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+tv.x,click=hit('Mouse0');
  if(P.car){P.x=P.car.x;P.z=P.car.z;P.y=P.car.y;return}
  if(P.rag>0){P.rag-=dt;P.x+=P.kx*dt;P.z+=P.kz*dt;P.kx*=.92;P.kz*=.92;P.vy-=26*dt;P.y+=P.vy*dt;const g0=gh(P.x,P.z);if(P.y<g0){P.y=g0;P.vy=0}pushOut(P,.45);P.mesh.rotation.set(-1.3,P.h,0);P.mesh.position.set(P.x,P.y+.25,P.z);return}
  const run=keys.ShiftLeft||keys.ShiftRight,sp=gh(P.x,P.z)<SEA?(run?4.5:2.8):(run?9:5),sy=Math.sin(look.yaw),cy=Math.cos(look.yaw);
  let mx=-sy*f+cy*s,mz=-cy*f-sy*s;const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}
  P.mx=mx;P.mz=mz;P.x+=mx*sp*dt;P.z+=mz*sp*dt;
  if(P.aim>0||fp)P.h=lerpA(P.h,look.yaw+Math.PI,Math.min(1,14*dt));else if(ml>.1)P.h=lerpA(P.h,Math.atan2(mx,mz),Math.min(1,12*dt));
  const g=Math.max(gh(P.x,P.z),SEA-.8,roomAt(P.x,P.z)?Y0+.1:-9);
  if(hit('Space')&&P.y<=g+.05)P.vy=8.5;
  P.vy-=26*dt;P.y+=P.vy*dt;if(P.y<g){P.y=g;P.vy=0}
  pushOut(P,.45);P.x=clamp(P.x,-2600,2600);P.z=clamp(P.z,-2600,2600);
  const W=WEAPONS[S.cur];
  if((W.auto?keys.Mouse0:click)&&P.fireT<=0&&!paused){P.fireT=W.rate;shoot()}
  P.mesh.gun.visible=!W.melee;P.armed=!W.melee&&P.aim>0;
  animHuman(P,Math.min(1,ml)*(run?10:5),dt);
  if(ml>.1&&P.y<=g+.05&&(P.stepT=(P.stepT||0)-dt)<=0){P.stepT=run?.27:.42;nb(.05,.05,run?800:600,1.2)}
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
  const c=P.car;P.mesh.visible=!c&&!fp;
  if(fp){
    const h={x:c?c.x+Math.sin(c.h)*.3:P.x,y:c?c.y+1.35:P.y+1.65,z:c?c.z+Math.cos(c.h)*.3:P.z};
    if(c&&look.idle>1.5)look.yaw=lerpA(look.yaw,c.h+Math.PI,Math.min(1,3*dt));
    const cp=Math.cos(look.pitch);
    camera.position.set(h.x,h.y,h.z);camera.lookAt(h.x-Math.sin(look.yaw)*cp,h.y-Math.sin(look.pitch),h.z-Math.cos(look.yaw)*cp);return;
  }
  const t=c?{x:c.x,y:c.y+1.5,z:c.z}:{x:P.x,y:P.y+1.6,z:P.z};
  if(c&&look.idle>1.5)look.yaw=lerpA(look.yaw,c.h+Math.PI,Math.min(1,2.5*dt));
  const D=c?(c.t.plane?18:c.t.boat?13:c.t.moto?7.5:9.5):5.2,cp=Math.cos(look.pitch),dir={x:Math.sin(look.yaw)*cp,y:Math.sin(look.pitch),z:Math.cos(look.yaw)*cp};
  const d=Math.max(1.2,Math.min(D,rayWorld(t,dir,D+.5)-.6));
  camera.position.set(t.x+dir.x*d,Math.max(.6,t.y+dir.y*d),t.z+dir.z*d);camera.lookAt(t.x,t.y+.1,t.z);
}

/* ---------- HUD ---------- */
const mc=$('map').getContext('2d'),cache={};
function setT(id,v){if(cache[id]!==v){cache[id]=v;$(id).textContent=v}}
function setH(id,v){if(cache[id]!==v){cache[id]=v;$(id).innerHTML=v}}
const IC=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`;
let tod=S.tod||8*60,night=0;
function drawMap(){
  const R=80,Z=1.15,fx=-Math.sin(look.yaw),fz=-Math.cos(look.yaw),th=-Math.PI/2-Math.atan2(fz,fx),cs=Math.cos(th),sn=Math.sin(th);
  mc.clearRect(0,0,160,160);mc.save();mc.beginPath();mc.arc(R,R,R,0,7);mc.clip();
  mc.translate(R,R);mc.rotate(th);mc.scale(Z,Z);mc.translate(-(P.car||P).x,-(P.car||P).z);mc.drawImage(MB,-MAPR,-MAPR,MAPR*2,MAPR*2);mc.restore();
  mc.save();mc.beginPath();mc.arc(R,R,R,0,7);mc.clip();
  const q=P.car||P,scr=(x,z)=>{let dx=x-q.x,dz=z-q.z;const d=Math.hypot(dx,dz),m=R/Z-9;if(d>m){dx*=m/d;dz*=m/d}return[R+Z*(dx*cs-dz*sn),R+Z*(dx*sn+dz*cs)]};
  const dot=(x,z,c,r)=>{const[a,b]=scr(x,z);mc.fillStyle=c;mc.beginPath();mc.arc(a,b,r,0,7);mc.fill()};
  const ic=(t,x,z,c,sz)=>{const[a,b]=scr(x,z);drawIcon(mc,t,a,b,sz,c)};
  for(const p of places)ic(p.ic,p.x,p.z,hex(p.c),5.5);
  for(const c of cars)if(c.kind==='police'&&!c.dead)dot(c.x,c.z,(performance.now()/250|0)%2?'#f33':'#39f',4);
  for(const c of cops)if(!c.dead)dot(c.x,c.z,'#39f',3);
  if(M){const p=stagePos();dot(p.x,p.z,'#ffe030',6)}
  if(GPS)dot(GPS.x,GPS.z,'#2de2ff',5);
  if(heli)dot(heli.x,heli.z,'#f33',5);
  const ep=evPos();if(ep)ic(EV.type==='chase'?'siren':'alert',ep.x,ep.z,'#ff6a00',6.5);
  mc.restore();
  mc.fillStyle='#fff';mc.strokeStyle='#000';mc.beginPath();mc.moveTo(R,R-8);mc.lineTo(R+6,R+6);mc.lineTo(R,R+3);mc.lineTo(R-6,R+6);mc.closePath();mc.fill();mc.stroke();
}
function updHUD(){
  setT('money',money(S.money));
  const st='★'.repeat(S.wanted)+'☆'.repeat(5-S.wanted);setT('stars',st);$('stars').classList.toggle('blink',S.wanted>0&&cops.length+cars.filter(c=>c.kind==='police').length>0);
  const m=Math.floor(tod)%1440;setT('clock','Dia '+(Math.floor(tod/1440)+1)+' · '+String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0'));{const q=P.car||P;setT('street',streetAt(q.x,q.z))}setT('pbadge',(unread.gram+unread.zap)||'');$('pbadge').style.display=(unread.gram+unread.zap)?'block':'none';
  $('hp').style.width=clamp(S.hp,0,100)+'%';
  const W=WEAPONS[S.cur];setH('wpn',IC(W.melee?'fist':'gun')+W.n+(W.melee?'':' · '+S.ammo[S.cur]));
  const v=$('veh');if(P.car){v.style.display='block';setH('veh',IC('car')+Math.round(Math.abs(P.car.v)*3.6)+' km/h · Casco '+Math.max(0,Math.round(P.car.hp))+(P.car.t.plane?' · Alt '+Math.round(P.car.y-Math.max(0,gh(P.car.x,P.car.z)))+' m · Motor '+Math.round((P.car.thr||0)*100)+'%':''))}else v.style.display='none';
  $('cross').style.display=(fp||(!P.car&&!WEAPONS[S.cur].melee))?'block':'none';
  const me=$('mission');
  if(M){const p=stagePos(),s=M.stages[M.i];me.style.display='block';me.innerHTML=`<b>${M.title}</b><br>${s.t} · ${Math.round(Math.hypot(p.x-P.x,p.z-P.z))} m · ${Math.max(0,M.time|0)}s · $${M.reward}`}else me.style.display='none';
  setT('gps',GPS?'GPS · '+Math.round(Math.hypot(GPS.x-P.x,GPS.z-P.z))+' m':'');$('gps').style.display=GPS?'block':'none';
  {const ep=evPos();setT('ev',ep?'ALERTA · '+(EV.type==='chase'?'Perseguição policial':'Assalto a loja')+' · '+Math.round(Math.hypot(ep.x-P.x,ep.z-P.z))+' m':'');$('ev').style.display=ep?'block':'none'}
  if(msgT>0&&(msgT-=.016)<=0)$('msg').style.opacity=0;
  drawMap();
}

/* ---------- celular: Lowgram (fotos dos NPCs) e Lowzap (conversas) ---------- */
const HANDLES=['@maria_sp','@joaoo','@bia.lima','@carlinhos','@ana_ju','@ravi','@lu_costa','@pedrao','@fe.souza','@thaiis','@nando','@gabi_r'];
const POSTS=[],THREADS=[],unread={gram:0,zap:0};
const CONTACTS={dudu:{n:'Dudu',c:'#e0902a',k:'entrega'},mari:{n:'Mari',c:'#c050d0',k:'corrida'},tiao:{n:'Tião',c:'#d04040',k:'alvo'},rafa:{n:'Rafa',c:'#2fa8c0'}};
const CAPT=['GENTE!! tá rolando isso aqui na {s} 😱','Não acredito no que eu tô vendo...','Cidade tá perdida mesmo 🙄 #lowcity','Alguém chama a polícia!! {s}','Foi isso mesmo que eu vi?? 😳','Cuidado se estiver na {s}!!'];
const AMB=['Lindo dia na {s} ☀️','Trânsito parado na {s}...','Café da tarde aqui na {s} ☕','Noite tranquila na {s} 🌙','Quem vem pro rolê? {s}','Olha a vista da {s}!'];
let phoneApp=null,phoneChat=null,PM=null,PMT=0,ambT=40,rafaT=900,rafaCd=0,toastT=0;
const clockStr=()=>{const m=Math.floor(tod)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function toast(t){const e=$('toast');e.textContent=t;e.style.opacity=1;toastT=3.5}
const refreshPhone=()=>{if(panel==='phone')renderPhone()};
function thread(cid){let t=THREADS.find(x=>x.cid===cid);if(!t){t={cid,msgs:[],opts:null,unread:0,typing:0};THREADS.unshift(t)}return t}
function zapSay(cid,text,opts){
  const t=thread(cid);t.msgs.push({f:'n',t:text});t.opts=opts||null;
  if(!(panel==='phone'&&phoneApp==='zap'&&phoneChat===cid)){t.unread++;unread.zap++}
  toast('Lowzap · '+CONTACTS[cid].n+': '+text);beep(900,.1,'sine',.06);refreshPhone();
}
function zapReply(cid,i){
  const t=thread(cid);if(!t.opts||t.typing)return;const o=t.opts[i];
  t.msgs.push({f:'m',t:o.t});t.opts=null;t.typing=1;refreshPhone();
  setTimeout(()=>{t.typing=0;if(o.go)o.go();refreshPhone()},900+Math.random()*600);
}
/* conversa de missão: o contato manda msg, você escolhe como responder */
const INTRO={entrega:'Preciso de um favor. Tem um pacote que precisa atravessar a cidade, sem perguntas.',corrida:'O pessoal marcou um racha hoje. Cinco pontos, tempo contado. Tá afim?',alvo:'Tem um cara me devendo. Cartola, camisa vermelha. Preciso que ele suma. 😬'};
const GOMSG={entrega:'Boa! Te mandei o ponto no GPS. Vai nessa.',corrida:'Fechou! Checkpoints no seu GPS. Pé no fundo!',alvo:'Ele tá marcado no seu mapa. Sem testemunha, hein.'};
function offerMission(cid){
  if(M){say('Você já está em uma missão');return}
  if(PM){say('Responda a mensagem no Lowzap (tecla P)');return}
  PM=makeMission(CONTACTS[cid].k);PMT=150;say('Você recebeu uma mensagem no Lowzap (tecla P)');
  setTimeout(()=>zapSay(cid,'EAE Bro',[
    {t:'Opa irmão',go:()=>d1(cid)},{t:'Fala',go:()=>d1(cid)},
    {t:'Quem é?',go:()=>zapSay(cid,'Ô, é o '+CONTACTS[cid].n+'! Já esqueceu, mano? 😂',[{t:'Ah, fala!',go:()=>d1(cid)}])}]),1500);
}
function d1(cid){if(!PM)return;zapSay(cid,INTRO[PM.k],[{t:'Quanto paga?',go:()=>d2(cid)},{t:'Tô dentro',go:()=>d3(cid)},{t:'Não rola',go:()=>d4(cid)}])}
function d2(cid){if(!PM)return;zapSay(cid,'Uns $'+PM.reward+' fácil. Mas tem tempo, hein ('+Math.round(PM.time)+'s).',[{t:'Fechou',go:()=>d3(cid)},{t:'Deixa pra lá',go:()=>d4(cid)}])}
function d3(cid){if(!PM)return;zapSay(cid,GOMSG[PM.k]);beginMission(PM,cid);PM=null}
function d4(cid){zapSay(cid,'De boa, mano. Se mudar de ideia me chama. 👊');PM=null}
function zapStage(m){
  const c=m.cid;
  if(m.k==='entrega')zapSay(c,'Pegou? Agora leva pro destino, rápido!',[{t:'Tô indo',go:()=>zapSay(c,'Boa! Confio em você.')},{t:'Calma aí',go:()=>zapSay(c,'Não demora não!')}]);
  else if(m.k==='corrida'&&m.i===3)zapSay(c,'Tá voando! Faltam só dois pontos!',[{t:'Bora!',go:()=>{}}]);
}
function zapPing(m){const c=m.cid;zapSay(c,'E aí, cadê tu? O tempo tá acabando!',[{t:'Chegando',go:()=>zapSay(c,'Bora que dá tempo!')},{t:'Calma',go:()=>zapSay(c,'Calma nada, corre!')}])}
function zapEnd(cid,ok,rw){
  if(ok)zapSay(cid,'Valeu demais! Mandei $'+rw+' pra você. 💸',[{t:'De nada',go:()=>zapSay(cid,'Sempre bom contar contigo.')},{t:'Manda mais',go:()=>zapSay(cid,'Calma, fera. Passa lá de novo que sempre tem coisa.')}]);
  else zapSay(cid,'Pô mano, vacilou... 😒',[{t:'Foi mal',go:()=>zapSay(cid,'Acontece. Tenta de novo.')},{t:'Foi o trânsito',go:()=>zapSay(cid,'Sei... 🙄')}]);
}
function rafaHint(){
  if(rafaCd>0)return;rafaCd=1200;
  setTimeout(()=>zapSay('rafa','Mano!! A polícia tá no rádio atrás de você 😨',[
    {t:'Tô ligado',go:()=>zapSay('rafa','Troca de roupa na loja que eles perdem o rastro. Fica esperto.')},
    {t:'Quem te falou?',go:()=>zapSay('rafa','Tá todo mundo comentando no Lowgram.')}]),4000);
}
/* fotos: desenhadas na hora com a sua aparência atual */
function figure(g,x,y,look,armed){
  const sh=hex(SHIRTC[look.shirt][1]),pn=hex(PANTC[look.pants][1]),jk=JACK[look.jack][1];
  g.fillStyle=pn;g.fillRect(x-6,y-22,5,22);g.fillRect(x+1,y-22,5,22);
  g.fillStyle=jk?hex(jk):sh;g.fillRect(x-8,y-44,16,22);g.fillRect(x-12,y-43,4,16);g.fillRect(x+8,y-43,4,16);
  g.fillStyle='#e0b090';g.beginPath();g.arc(x,y-51,7,0,7);g.fill();
  g.fillStyle='#2a1a10';if(look.hair!==2)g.fillRect(x-7,y-59,14,5);
  if(look.hat===1){g.fillStyle='#2a6ad0';g.fillRect(x-8,y-60,16,4)}else if(look.hat===2){g.fillStyle='#111';g.fillRect(x-5,y-68,10,9);g.fillRect(x-9,y-60,18,2)}else if(look.hat===3){g.fillStyle='#d0a030';g.fillRect(x-7,y-61,14,6)}
  if(look.glass){g.fillStyle='#000';g.fillRect(x-6,y-53,12,3)}
  if(armed){g.fillStyle='#111';g.fillRect(x+9,y-36,13,4);g.fillRect(x+9,y-34,4,7)}
}
function drawPhoto(kind,s){
  try{
    const c=document.createElement('canvas');c.width=240;c.height=150;const g=c.getContext('2d'),n=night;
    const gr=g.createLinearGradient(0,0,0,110);gr.addColorStop(0,n>.5?'#0a1030':'#5aa8ee');gr.addColorStop(1,n>.5?'#2a2a50':'#d8e8f8');g.fillStyle=gr;g.fillRect(0,0,240,150);
    for(let x=0;x<240;){const w=rnd(20,40),h=rnd(30,80);g.fillStyle=n>.5?'#14162a':'#8a96a8';g.fillRect(x,110-h,w,h);if(n>.5){g.fillStyle='#ffd98a';for(let k=0;k<6;k++)g.fillRect(x+rnd(2,w-6),110-h+rnd(4,h-8),3,4)}x+=w+2}
    g.fillStyle='#3a3a40';g.fillRect(0,112,240,38);g.fillStyle='#8d8d92';g.fillRect(0,106,240,7);
    if(kind==='crime'){
      if(s.car){g.fillStyle=hex(s.carCol||0x3b6fd0);g.fillRect(70,92,70,16);g.fillStyle='#223';g.fillRect(84,84,40,10);g.fillStyle='#111';g.beginPath();g.arc(86,110,6,0,7);g.arc(124,110,6,0,7);g.fill()}
      figure(g,s.car?170:120,128,s.look,s.armed);
      if(s.cops){g.fillStyle='#1a2a5a';g.fillRect(40,92,12,28);g.fillStyle='#e0b090';g.beginPath();g.arc(46,88,6,0,7);g.fill()}
    }else{
      figure(g,rnd(60,180),128,{shirt:Math.random()*7|0,pants:Math.random()*4|0,hat:0,jack:0,glass:0,hair:Math.random()*4|0},false);
    }
    g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,134,240,16);g.fillStyle='#fff';g.font='bold 10px sans-serif';g.fillText('◉ '+s.street,6,145);
    g.textAlign='right';g.fillText('Lowgram',234,145);
    return c.toDataURL('image/jpeg',.7);
  }catch(e){return ''}
}
function addPost(user,cap,img,you,street){
  POSTS.unshift({user,cap,img,street,t:tod,likes:Math.round(rnd(3,40)),col:pick(['#e0902a','#c050d0','#2fa8c0','#3a9a5a','#d04040','#3a6ad0'])});
  if(POSTS.length>30)POSTS.pop();
  if(!(panel==='phone'&&phoneApp==='gram'))unread.gram++;
  toast('Lowgram · '+user+' postou uma foto');refreshPhone();
  if(you&&Math.random()<.7)setTimeout(()=>zapSay('rafa','Mano, tu tá no Lowgram fazendo isso aí... 😬',[{t:'Cadê?',go:()=>zapSay('rafa','Abre o app, tá bombando.')},{t:'Deleta isso',go:()=>zapSay('rafa','Não tenho como, mano.')}]),5000);
}
function publishPhoto(o){
  const s=o.shot;if(!s)return;
  addPost(pick(HANDLES),pick(CAPT).replace('{s}',s.street),drawPhoto('crime',s),true,s.street);
}
function updPhone(dt){
  if(toastT>0&&(toastT-=dt)<=0)$('toast').style.opacity=0;
  if(rafaCd>0)rafaCd-=dt;
  if(PM&&(PMT-=dt)<=0){PM=null}
  if((ambT-=dt)<=0){ambT=rnd(70,130);const q=P.car||P,st=streetAt(q.x+rnd(-80,80),q.z+rnd(-80,80));addPost(pick(HANDLES),pick(AMB).replace('{s}',st),drawPhoto('cena',{street:st}),false,st)}
  if((rafaT-=dt)<=0){rafaT=rnd(220,340);const t=thread('rafa');if(!t.opts)zapSay('rafa','E aí bro! Bora num rolê mais tarde?',[{t:'Bora',go:()=>zapSay('rafa','Fechou, te chamo.')},{t:'Hoje não',go:()=>zapSay('rafa','Tranquilo, fica pra próxima.')}])}
}
function openPhone(){if(panel==='phone'){closePanel();return}if(panel)return;phoneApp=null;phoneChat=null;openPanel('phone')}
function renderPhone(){
  let h=`<div class="ph-top"><span>${clockStr()}</span><span>Lowphone</span></div><div class="ph-body">`;
  if(!phoneApp){
    h+=`<div class="apps"><button data-p="gram" class="app"><i class="ai gram"><svg class="ic"><use href="#i-cam"/></svg></i><b>Lowgram</b>${unread.gram?`<em>${unread.gram}</em>`:''}</button><button data-p="zap" class="app"><i class="ai zap"><svg class="ic"><use href="#i-chat"/></svg></i><b>Lowzap</b>${unread.zap?`<em>${unread.zap}</em>`:''}</button></div>`;
  }else if(phoneApp==='gram'){
    h+='<h2 class="gr">Lowgram</h2>'+(POSTS.length?POSTS.map(p=>`<div class="post"><div class="ph"><span class="av" style="background:${p.col}">${p.user[1].toUpperCase()}</span><div><b>${p.user}</b><small>${p.street} · há ${Math.max(1,Math.round(tod-p.t))} min</small></div></div>${p.img?`<img src="${p.img}">`:'<div class="noimg">foto</div>'}<div class="cap"><span class="heart">♥ ${p.likes}</span> ${p.cap}</div></div>`).join(''):'<div class="empty">Nenhuma publicação ainda.</div>');
  }else if(!phoneChat){
    h+='<h2 class="zp">Lowzap</h2>'+(THREADS.length?THREADS.map(t=>{const c=CONTACTS[t.cid],l=t.msgs[t.msgs.length-1];return`<button class="thr" data-p="t:${t.cid}"><span class="av" style="background:${c.c}">${c.n[0]}</span><span><b>${c.n}</b><small>${l?l.t:''}</small></span>${t.unread?`<em>${t.unread}</em>`:''}</button>`}).join(''):'<div class="empty">Nenhuma conversa ainda. Fale com um contato de missão (!).</div>');
  }else{
    const t=thread(phoneChat),c=CONTACTS[phoneChat];
    h+=`<h2 class="zp">${c.n}</h2><div class="chat" id="chat">`+t.msgs.map(m=>`<div class="b ${m.f}">${m.t}</div>`).join('')+(t.typing?'<div class="b n typing">digitando…</div>':'')+'</div><div class="opts">'+(t.opts&&!t.typing?t.opts.map((o,i)=>`<button data-o="${i}">${o.t}</button>`).join(''):'')+'</div>';
  }
  h+='</div><div class="ph-nav"><button data-p="back">Voltar</button><button data-p="home">Início</button><button data-p="close">Fechar</button></div>';
  $('phone').innerHTML=h;const ch=$('chat');if(ch)ch.scrollTop=ch.scrollHeight;
}
$('phone').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const p=b.dataset.p,o=b.dataset.o;
  if(o!==undefined)zapReply(phoneChat,+o);
  else if(p==='gram'){phoneApp='gram';unread.gram=0}
  else if(p==='zap'){phoneApp='zap';phoneChat=null}
  else if(p&&p.startsWith('t:')){phoneChat=p.slice(2);const t=thread(phoneChat);unread.zap=Math.max(0,unread.zap-t.unread);t.unread=0}
  else if(p==='back'){if(phoneChat)phoneChat=null;else phoneApp=null}
  else if(p==='home'){phoneApp=null;phoneChat=null}
  else if(p==='close'){closePanel();return}
  renderPhone();
});
$('phonebtn').addEventListener('click',openPhone);

/* ---------- eventos aleatórios: perseguição policial e assalto a loja ---------- */
let EV=null,evT=25;
function evPos(){
  if(!EV)return null;
  if(EV.type==='chase')return EV.f.dead?null:{x:EV.f.x,z:EV.f.z};
  return EV.r.rob.st==='flee'||EV.r.dead?{x:EV.r.x,z:EV.r.z}:{x:EV.sh.x,z:EV.sh.z};
}
function startEvent(){
  if(Math.random()<.5){
    const list=shops.filter(q=>{const d=Math.hypot(q.x-P.x,q.z-P.z);return d>50&&d<230});
    if(!list.length){evT=8;return}
    const sh=pick(list),r=spawnPed();
    r.x=sh.x+sh.dx*(sh.w/2+4);r.z=sh.z+sh.dz*(sh.d/2+4);r.tx=sh.x;r.tz=sh.z;r.keep=1;r.hp=60;r.rob={st:'in',t:0,sh};r.fear=0;
    mk(.37,.13,.34,0x050505,0,2.04,0,r.mesh.body);
    EV={type:'rob',r,sh,t:0};say('ASSALTO em andamento! Veja o alerta no mapa');beep(700,.3,'square',.05);speak('Assalto em andamento em loja na '+streetAt(sh.x,sh.z)+'. Unidades próximas, compareçam.');
  }else{
    const f=spawnCar(pick(['sedan','sport','hatch']),0,0,0,'traffic',0xd02020);
    if(!placeTraffic(f,60,130)){removeCar(f);evT=8;return}
    f.fugitive=1;f.ghost=1e9;f.hp=160;
    for(let k=0;k<2;k++){const c=spawnCar('police',f.x-Math.sin(f.h)*(14+k*9),f.z-Math.cos(f.h)*(14+k*9),f.h,'police');c.v=22;c.chase=f;c.ev=1}
    EV={type:'chase',f,t:0};say('PERSEGUIÇÃO policial! Veja o alerta no mapa');beep(700,.3,'square',.05);speak('Perseguição em andamento na '+streetAt(f.x,f.z)+'. Veículo vermelho em fuga.');
  }
}
function updEvents(dt){
  if(!EV){if((evT-=dt)<=0){evT=rnd(50,100);startEvent()}return}
  EV.t+=dt;
  if(EV.type==='chase'){
    const f=EV.f;
    if(f.dead){if(f.byPlayer&&!EV.paid){EV.paid=1;S.money+=300;say('Fugitivo parado! +$300');beep(660,.2,'triangle',.08)}if((EV.end=(EV.end||0)+dt)>8)EV=null}
    else if(EV.t>100||dist2(f,P)>260){removeCar(f);EV=null}
    return;
  }
  const r=EV.r,rb=r.rob,sh=EV.sh;
  if(r.dead){if((EV.end=(EV.end||0)+dt)>8){r.keep=0;EV=null}return}
  if(rb.st==='in'){if(Math.hypot(r.x-sh.x,r.z-sh.z)<3){rb.st='steal';rb.t=0;nb(.4,.3,900,2);say('O ladrão está limpando o caixa!')}}
  else if(rb.st==='steal'){
    rb.t+=dt;
    if(rb.t>3){
      rb.st='flee';const q=sidewalkPoint(sh.x,sh.z,120,200);r.tx=q.x;r.tz=q.z;
      for(let k=0;k<2;k++){const c=spawnCop(sh.x+sh.dx*(sh.w/2+5+k*2),sh.z+sh.dz*(sh.d/2+5),0);c.chase=r}
      const pc=spawnCar('police',sh.x+sh.dx*(sh.w/2+25),sh.z+sh.dz*(sh.d/2+25),Math.atan2(-sh.dx,-sh.dz),'police');pc.v=15;pc.chase=r;pc.ev=1;
      say('O ladrão fugiu! Alcance-o antes da polícia');
    }
  }else{
    if(Math.hypot(r.x-r.tx,r.z-r.tz)<4){const q=sidewalkPoint(r.x,r.z,100,160);r.tx=q.x;r.tz=q.z}
    if(EV.t>90||dist2(r,P)>240){r.gone=1;removeEnt(peds,r);EV=null}
  }
}

/* ---------- mapa grande ---------- */
const bm=$('bm'),bctx=bm.getContext('2d');
function toggleMap(){if(panel==='map'){closePanel();return}if(panel)return;openPanel('map')}
function drawBig(){
  const k=bm.width/(MAPR*2),c=bctx;c.clearRect(0,0,bm.width,bm.height);c.drawImage(MB,0,0,bm.width,bm.height);
  const X=x=>(x+MAPR)*k,dot=(x,z,col,r)=>{c.fillStyle=col;c.beginPath();c.arc(X(x),X(z),r,0,7);c.fill()};
  c.font='bold 10px sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#000';
  for(const p of places){drawIcon(c,p.ic,X(p.x),X(p.z),p.id==='m'?4:6,hex(p.c));if(p.id==='hangar'||p.id==='marina'||p.id==='deal'){c.strokeText(p.n,X(p.x),X(p.z)+14);c.fillStyle='#fff';c.fillText(p.n,X(p.x),X(p.z)+14)}}
  for(const q of cars)if(q.kind==='police'&&!q.dead)dot(q.x,q.z,(performance.now()/250|0)%2?'#f33':'#39f',3);
  const ep=evPos();if(ep)drawIcon(c,EV.type==='chase'?'siren':'alert',X(ep.x),X(ep.z),8,'#ff6a00');
  if(M){const p=stagePos();dot(p.x,p.z,'#ffe030',6)}
  if(GPS){dot(GPS.x,GPS.z,'#2de2ff',7);c.strokeStyle='#2de2ff';c.lineWidth=2;c.beginPath();c.moveTo(X(P.x),X(P.z));c.lineTo(X(GPS.x),X(GPS.z));c.stroke()}
  const q=P.car||P,h=P.car?P.car.h:P.h;c.save();c.translate(X(q.x),X(q.z));c.rotate(Math.atan2(Math.sin(h),-Math.cos(h)));
  c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.moveTo(0,-11);c.lineTo(8,9);c.lineTo(0,5);c.lineTo(-8,9);c.closePath();c.fill();c.stroke();c.restore();
}
function setGPS(x,z){if(GPS&&Math.hypot(GPS.x-x,GPS.z-z)<14){GPS=null;gpsM.visible=false;return}GPS={x,z};gpsM.position.set(x,20,z);gpsM.visible=true;say('Destino marcado no GPS')}
$('bmclear').addEventListener('click',()=>{GPS=null;gpsM.visible=false});
$('bmclose').addEventListener('click',closePanel);
$('map').addEventListener('click',toggleMap);

/* ---------- laço principal ---------- */
const TRN=mobile?14:30,PEDN=mobile?22:48,PATN=mobile?4:8;
function init(){
  for(let i=0;i<TRN;i++)spawnTraffic();
  for(let i=0;i<PEDN;i++)spawnPed();
  for(const p of peds)newTarget(p);
  places.filter(p=>p.id==='m').forEach((p,i)=>p.contact=['dudu','mari','tiao'][i%3]);
  for(let i=0;i<PATN;i++){const q=sidewalkPoint(P.x,P.z,30,120);spawnCop(q.x,q.z,1)}
  for(const c of cashSpots)pickups.push({x:c.x,z:c.z,v:Math.round(rnd(60,250)),mesh:mk(.5,.2,.8,0x3ddc5a,c.x,.7,c.z,scene),t:0});
}
let spawnT=0,last=performance.now();
function update(dt){
  tod+=dt*1.2;updWorld(dt);night=setTime(tod,P.car?P.car.x:P.x,P.car?P.car.z:P.z);
  if(hit('Tab')||hit('KeyI')){openPanel('inv');return}
  if(hit('KeyQ'))cycleWeapon();if(hit('KeyH'))useMed();
  if(hit('KeyV')){fp=!fp;look.pitch=fp?0:.35}
  if(hit('KeyG')&&P.car)horn();
  for(let i=1;i<=5;i++)if(hit('Digit'+i)&&S.weapons[i-1])S.cur=S.weapons[i-1];
  updPlayer(dt);interactions();
  for(const c of cars.slice())updCar(c,dt);
  for(const o of peds.slice())updPed(o,dt);
  for(const o of cops.slice())updCop(o,dt);
  updHeli(dt);updEvents(dt);
  /* faróis do carro do jogador não usam luzes dinâmicas (otimização): janelas e fog fazem o clima noturno */
  for(const p of pickups.slice()){p.t+=dt;p.mesh.rotation.y+=dt*3;p.mesh.position.y=.7+Math.sin(p.t*3)*.1;if(Math.hypot(p.x-P.x,p.z-P.z)<2){S.money+=p.v;beep(880,.08,'triangle',.05);scene.remove(p.mesh);pickups.splice(pickups.indexOf(p),1)}}
  /* respawn de população e polícia */
  if(peds.length<PEDN)spawnPed();
  if(cops.filter(c=>c.patrol&&!c.dead).length<PATN){const q=sidewalkPoint(P.x,P.z,60,110);spawnCop(q.x,q.z,1)}
  while(cars.filter(c=>c.kind==='traffic').length<TRN)spawnTraffic();
  spawnT-=dt;const pc=cars.filter(c=>c.kind==='police'&&!c.dead).length;
  if(S.wanted&&pc<Math.min(1+S.wanted,6)&&spawnT<=0){
    spawnT=3.5;const c=spawnCar('police',0,0,0,'police');
    if(placeTraffic(c,70,140)){c.kind='police';c.v=10}else removeCar(c);
  }
  policeUpdate(dt);if(RAP&&Math.floor(tod/1440)-RAP.day>=5)RAP=null;updPhone(dt);photoCd-=dt;document.body.classList.toggle('incar',!!P.car);
  if(GPS&&Math.hypot(P.x-GPS.x,P.z-GPS.z)<12){GPS=null;gpsM.visible=false;say('Você chegou ao destino')}
  if(P.arrest>0)P.arrest-=dt*.5;
  if(P.arrest>1.5){deadMsg='PRESO';deadT=3.5;P.arrest=0;say('PRESO! Perdeu 10% do dinheiro')}
  updMission(dt);
  if(S.hp<=0&&deadT<=0){deadMsg='MORREU';deadT=3.5;say(window.deathCause||'VOCÊ MORREU');window.deathCause=null}
  if(deadT>0){deadT-=dt;if(deadT<=0)respawn(deadMsg==='PRESO'?'pol':'hosp')}
  for(const l of tracers)if(l.life>0&&(l.life-=dt)<=0)l.visible=false;
}
function loop(t){
  requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;
  if(started&&!paused)update(dt);if(started)audioUpd(dt);
  if(panel==='map')drawBig();updCam(dt);updHUD();renderer.render(scene,camera);
}

/* ---------- entrada ---------- */
addEventListener('keydown',e=>{
  if(['Space','Tab','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
  if(e.code==='Escape'&&panel){closePanel();return}
  if(e.code==='KeyM'&&started){e.preventDefault();toggleMap();return}
  if(e.code==='KeyP'&&started){e.preventDefault();openPhone();return}
  if((e.code==='Tab'||e.code==='KeyI')&&panel==='inv'){closePanel();return}
  keys[e.code]=1;if(!e.repeat)once[e.code]=1;
});
addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const cv=$('c');
cv.addEventListener('mousedown',e=>{if(e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents)return;if(e.button===0){keys.Mouse0=1;once.Mouse0=1}});
addEventListener('mouseup',e=>{if(e.button===0)keys.Mouse0=0});
cv.addEventListener('click',()=>{if(!mobile&&started&&!paused&&!document.pointerLockElement)cv.requestPointerLock()});
addEventListener('mousemove',e=>{if(document.pointerLockElement){look.yaw-=e.movementX*.0026;look.pitch=clamp(look.pitch+e.movementY*.0026,pmin(),pmax());look.idle=0}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
/* toque (Pointer Events): olhar com o dedo livre, joystick e botões */
const isTouch=e=>e.pointerType==='touch'||e.pointerType==='pen';
cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false}); /* evita mouse simulado/scroll */
let lookId=null,lx=0,ly=0;
cv.addEventListener('pointerdown',e=>{if(!isTouch(e)||lookId!==null)return;lookId=e.pointerId;lx=e.clientX;ly=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==lookId)return;look.yaw-=(e.clientX-lx)*.006;look.pitch=clamp(look.pitch+(e.clientY-ly)*.005,pmin(),pmax());lx=e.clientX;ly=e.clientY;look.idle=0});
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
  b.addEventListener('pointerdown',e=>{e.preventDefault();if(k==='KeyM'){toggleMap();return}if(k==='KeyP'){openPhone();return}if(k==='Tab'){if(panel==='inv')closePanel();else if(!panel)openPanel('inv');return}try{b.setPointerCapture(e.pointerId)}catch(_){}keys[k]=1;once[k]=1});
  const up=e=>{e.preventDefault();keys[k]=0};
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
  b.addEventListener('contextmenu',e=>e.preventDefault());
});
if(mobile||'ontouchstart' in window)document.body.classList.add('touch');

$('play').addEventListener('click',()=>{
  started=true;$('start').style.display='none';audioInit();
  if(!mobile&&cv.requestPointerLock)cv.requestPointerLock();
});
window.__boot=()=>{init();requestAnimationFrame(loop)};
addEventListener('beforeunload',save);
