'use strict';
/* ===== SISTEMAS: armas e roda, colete, lanches, garagem/oficina/seguro/mecânico, bolsa, Life Invader, segredos ===== */
S.garage=S.garage||[];S.armor=S.armor||0;S.vests=S.vests||[];S.bag=S.bag||{};S.stocks=S.stocks||{};S.eggs=S.eggs||[];S.parts=S.parts||[];S.name=S.name||'Low';
for(const id of S.owned||[])S.garage.push({k:Math.random(),id,plate:'LOW-'+(1000+Math.random()*9000|0),tracker:0,ins:0,status:'ok'});S.owned=[];

/* ---------- armas: facas, modelos na mão e no modo primeira pessoa ---------- */
WEAPONS.knife={n:'Faca',dmg:34,rate:.32,melee:1,price:120};
WEAPONS.bat={n:'Taco',dmg:44,rate:.65,melee:1,price:80};
WLIST.unshift('knife','bat');
const WP={
  fist:[],
  knife:[[.02,.07,.3,0xdde4ea,0,0,.2],[.04,.05,.12,0x222222,0,-.01,.02]],
  bat:[[.07,.07,.85,0x9a6a3a,0,0,.3],[.1,.1,.2,0x9a6a3a,0,0,.7]],
  pistol:[[.07,.1,.32,0x2a2a30,0,0,.16],[.06,.16,.07,0x15151a,0,-.1,.04],[.03,.03,.06,0x888888,0,.06,.33]],
  smg:[[.08,.13,.42,0x2a2a30,0,0,.2],[.05,.22,.07,0x15151a,0,-.15,.18],[.04,.04,.3,0x333333,0,.01,.5],[.06,.08,.2,0x15151a,0,0,-.1]],
  shotgun:[[.06,.06,.75,0x333333,0,.02,.35],[.09,.07,.2,0x7a4a22,0,-.03,.3],[.07,.1,.35,0x7a4a22,0,-.02,-.1]],
  rifle:[[.08,.1,.62,0x2a2a30,0,0,.3],[.05,.07,.25,0x111111,0,.09,.3],[.05,.2,.08,0x15151a,0,-.14,.25],[.07,.1,.32,0x3a3a44,0,-.02,-.12],[.03,.03,.3,0x555555,0,0,.75]]
};
function holdWeapon(m,id){
  if(m.wmesh){m.wmesh.parent.remove(m.wmesh);m.wmesh.geometry.dispose();m.wmesh=null}
  m.wid=id;const L=WP[id];if(!L||!L.length)return;
  const w=partM(L,m.a2.low,hmat);w.position.set(0,-.4,.12);m.wmesh=w;
}
const _mh=makeHuman;makeHuman=function(o){const g=_mh(o);if(g.gun&&g.gun.parent)g.gun.parent.remove(g.gun);g.gun={visible:false};return g};
const _sc=spawnCop;spawnCop=function(x,z,p){const o=_sc(x,z,p);holdWeapon(o.mesh,'pistol');assignPerson(o,'Policial');return o};
const _sp=spawnPed;spawnPed=function(){const o=_sp();assignPerson(o);return o};
scene.add(camera);
const VM=new THREE.Group();camera.add(VM);VM.position.set(.26,-.24,-.55);VM.rotation.y=Math.PI;let vmId=null,recoil=0;
const _shoot=shoot;shoot=function(){_shoot();recoil=.09};
HOOKS.push(dt=>{
  if(P.mesh.wid!==S.cur)holdWeapon(P.mesh,S.cur);
  const show=fp&&!P.car&&WP[S.cur]&&WP[S.cur].length;VM.visible=!!show;
  if(show&&vmId!==S.cur){while(VM.children.length)VM.remove(VM.children[0]);partM(WP[S.cur],VM,hmat);vmId=S.cur}
  recoil=Math.max(0,recoil-dt*.5);VM.position.z=-.55+recoil*2;
});

/* ---------- colete (máx. 5 na mochila, 4 níveis) e lanches para recuperar vida ---------- */
const VESTS=[['Colete Fraco',25,300],['Colete Médio',50,700],['Colete Forte',75,1400],['Colete Militar',100,2600]];
const SNACKS=[['burger','Hambúrguer',30,25],['water','Água',10,5],['soda','Low Soda',15,8],['strite','Low Strite',20,10],['sandw','Sanduíche',25,18]];
function useSnack(){
  if(S.hp>=100){say('Vida cheia');return}
  const need=100-S.hp,have=SNACKS.filter(s=>S.bag[s[0]]>0);if(!have.length){say('Sem lanches. Compre na lojinha 24h');return}
  const fit=have.filter(s=>s[2]<=need).sort((a,b)=>b[2]-a[2]);const s=fit[0]||have.sort((a,b)=>a[2]-b[2])[0];
  S.bag[s[0]]--;S.hp=Math.min(100,S.hp+s[2]);say(s[1]+' · +'+s[2]+' vida');beep(500,.12,'triangle',.06);
}
useMed=function(){useSnack()};
function equipVest(i){
  if(!S.vests.length){say('Sem coletes. Compre na loja de armas');return}
  if(i==null)i=S.vests.indexOf(Math.max(...S.vests));
  const lv=S.vests.splice(i,1)[0];S.armor=VESTS[lv][1];say(VESTS[lv][0]+' equipado');beep(300,.15,'triangle',.06);save();
}
const _hp=hurtPlayer;hurtPlayer=function(a){if(S.armor>0){const ab=Math.min(S.armor,a*.65);S.armor-=ab;a-=ab}_hp(a)};
HOOKS.push(dt=>{if(hit('KeyB'))equipVest();$('ar').style.width=clamp(S.armor,0,100)+'%'});

/* ---------- roda de armas (segure Q) ---------- */
const WHEEL=['fist','knife','bat','pistol','smg','shotgun','rifle'];
let wheelOpen=false,wsel=0,wcx=0,wcy=0;
const wheelList=()=>WHEEL.filter(w=>S.weapons.includes(w));
function icon2(g,id,cx,cy,s,col){
  const L=WP[id];g.save();g.translate(cx,cy);
  if(!L||!L.length){g.fillStyle=col;g.beginPath();g.arc(0,0,s*.4,0,7);g.fill();g.fillRect(-s*.1,-s*.5,s*.2,s*.5);g.restore();return}
  let z0=1e9,z1=-1e9;for(const q of L){z0=Math.min(z0,q[6]-q[2]/2);z1=Math.max(z1,q[6]+q[2]/2)}
  const k=s*1.8/(z1-z0),mid=(z0+z1)/2;
  for(const q of L){g.fillStyle=hex(q[3]);if(q[3]<0x303030)g.fillStyle='#bfc6d4';g.fillRect((q[6]-mid-q[2]/2)*k,-(q[5]+q[1]/2)*k+s*.1,q[2]*k,q[1]*k)}
  g.restore();
}
function drawWheel(){
  const c=$('wc').getContext('2d'),L=wheelList(),n=L.length,R=200,r=84;c.clearRect(0,0,460,460);c.save();c.translate(230,230);
  for(let i=0;i<n;i++){
    const a0=-Math.PI/2+(i-.5)*2*Math.PI/n+.02,a1=a0+2*Math.PI/n-.04;
    c.beginPath();c.arc(0,0,R,a0,a1);c.arc(0,0,r,a1,a0,true);c.closePath();c.fillStyle=i===wsel?'rgba(255,210,63,.85)':'rgba(20,26,44,.8)';c.fill();c.strokeStyle='rgba(255,255,255,.25)';c.stroke();
    const am=(a0+a1)/2,x=Math.cos(am)*(R+r)/2,y=Math.sin(am)*(R+r)/2;
    icon2(c,L[i],x,y,26,i===wsel?'#111':'#fff');
    c.fillStyle=i===wsel?'#111':'#fff';c.font='bold 11px sans-serif';c.textAlign='center';c.fillText(WEAPONS[L[i]].n,x,y+30);
  }
  const w=L[wsel];c.fillStyle='#fff';c.font='bold 18px sans-serif';c.textAlign='center';c.fillText(w?WEAPONS[w].n:'',0,-4);
  c.font='14px sans-serif';c.fillStyle='#ffd23f';c.fillText(w&&!WEAPONS[w].melee?S.ammo[w]+' munições':'corpo a corpo',0,18);
  c.fillStyle='#fff8';c.beginPath();c.arc(wcx*.5,wcy*.5,4,0,7);c.fill();c.restore();
}
function pickWheel(){const n=wheelList().length;if(Math.hypot(wcx,wcy)>30){wsel=Math.round(((Math.atan2(wcy,wcx)+Math.PI/2)/(2*Math.PI/n)+n)%n)%n}}
function openWheel(){if(panel||wheelOpen||P.car||!started)return;wheelOpen=true;wcx=wcy=0;wsel=Math.max(0,wheelList().indexOf(S.cur));$('wheel').classList.remove('hidden');drawWheel()}
function closeWheel(apply){if(!wheelOpen)return;wheelOpen=false;$('wheel').classList.add('hidden');if(apply){S.cur=wheelList()[wsel]||S.cur}}
addEventListener('keydown',e=>{if(e.code==='KeyQ'&&!e.repeat&&started){e.stopImmediatePropagation();e.preventDefault();openWheel()}},true);
addEventListener('keyup',e=>{if(e.code==='KeyQ'&&wheelOpen){e.stopImmediatePropagation();closeWheel(true)}},true);
addEventListener('mousemove',e=>{if(!wheelOpen)return;e.stopImmediatePropagation();wcx+=e.movementX;wcy+=e.movementY;const l=Math.hypot(wcx,wcy);if(l>120){wcx*=120/l;wcy*=120/l}pickWheel();drawWheel()},true);
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest&&e.target.closest('[data-k=KeyQ]');
  if(b){e.stopImmediatePropagation();e.preventDefault();wheelOpen?closeWheel(false):openWheel();return}
  if(wheelOpen&&e.target.id==='wc'){const r=e.target.getBoundingClientRect();wcx=(e.clientX-r.left)/r.width*460-230;wcy=(e.clientY-r.top)/r.height*460-230;pickWheel();closeWheel(true)}
},true);

/* ---------- pessoas registradas (Life Invader) ---------- */
const FN=['Ana','Bruno','Carla','Diego','Elisa','Fábio','Gabi','Hugo','Ivone','João','Karen','Lucas','Marta','Nando','Olga','Paulo','Quésia','Rafa','Sônia','Tiago','Ursula','Vítor','Wanda','Xavier','Yara','Zeca','Bia','Caio','Dani','Eduardo'];
const LN=['Silva','Souza','Costa','Lima','Pereira','Alves','Rocha','Dias','Moura','Nunes','Teixeira','Barros','Gomes','Cardoso','Ramos','Freitas','Melo','Campos','Pinto','Araújo'];
const JOBS=['Padeiro','Professora','Motorista','Engenheiro','Barista','Médica','Vendedor','Músico','Advogada','Pedreiro','Estudante','Desenvolvedor','Cozinheira','Segurança','Fotógrafa','Mecânico','Enfermeiro','Designer','Dono de loja','Entregador'];
const BIOS=['Amo café e a cidade ☕','Aqui pelo rolê.','Vida real > redes.','Sempre no corre.','Mãe/pai de pet.','Fã de motos e estrada.','Praia aos domingos.','Música é vida.','Trabalho duro, descanso melhor.','Explorando Low City.'];
const RELS=['Solteiro(a)','Namorando','Casado(a)','Enrolado(a)'];
const ROSTER=[],NAMES=new Set();
function mkPerson(name,job){
  const id=ROSTER.length;let nm=name;
  if(!nm){do nm=pick(FN)+' '+pick(LN);while(NAMES.has(nm)&&NAMES.size<500);}
  NAMES.add(nm);
  const p={id,name:nm,age:18+(Math.random()*47|0),job:job||pick(JOBS),bio:pick(BIOS),rel:pick(RELS),handle:'@'+nm.toLowerCase().replace(/[^a-z]+/g,'_'),skin:pick(SKIN),hair:pick([0x2a1a10,0x5a3a1a,0xc8a050,0x111111,0x884422]),hs:Math.random()*4|0,shirt:pick(SHIRTS),friends:[],ped:null};
  ROSTER.push(p);return p;
}
mkPerson(S.name,'Desconhecido(a)');ROSTER[0].isYou=1;
for(const k in CONTACTS)mkPerson(CONTACTS[k].n+' '+pick(LN),k==='dudu'?'Entregador':k==='mari'?'Piloto de racha':k==='tiao'?'Agiota':'Amigo');
while(ROSTER.length<420)mkPerson();
for(const p of ROSTER)for(let i=0;i<3;i++)p.friends.push(Math.random()*ROSTER.length|0);
let pptr=5;
function assignPerson(o,job){
  if(!o||o.pid!=null)return;
  for(let i=0;i<ROSTER.length;i++){pptr=pptr%ROSTER.length+1>=ROSTER.length?5:pptr+1;const p=ROSTER[pptr];if(p.dead||p.ped&&!p.ped.gone&&peds.includes(p.ped))continue;
    p.ped=o;o.pid=pptr;if(job)p.job=job;return}
}
const _kill=killEnt;
killEnt=function(e,src){
  _kill(e,src);
  if(e.pid!=null){const p=ROSTER[e.pid];p.dead=1;p.day=Math.floor(tod/1440)+1;p.where=streetAt(e.x,e.z);
    p.cause=src==='player'?'Morto por um criminoso':src==='cop'?'Baleado em ação policial':src==='car'?'Atropelado':'Morte violenta'}
};
function personLive(p){return p.isYou?'Você está aqui':p.dead?null:(p.ped&&!p.ped.gone&&!p.ped.dead&&(peds.includes(p.ped)||cops.includes(p.ped)))?'Visto agora na '+streetAt(p.ped.x,p.ped.z):'Visto recentemente em Low City'}
function searchPeople(q){
  q=q.trim().toLowerCase();if(!q)return ROSTER.slice(0,8);
  return ROSTER.filter(p=>p.name.toLowerCase().includes(q)||p.job.toLowerCase().includes(q)||p.handle.includes(q)).slice(0,40);
}

/* ---------- bolsa de valores ---------- */
const STK=[['LSOD','Low Soda',50,'FIZZ'],['FIZZ','Fizz Corp',48,'LSOD'],['STRT','Low Strite',30,'CRCH'],['CRCH','Crunchy Foods',28,'STRT'],['BRGR','Burger Low',65,'GRLK'],['GRLK','Grill King',60,'BRGR'],['LMOT','Low Motors',120,'SPDW'],['SPDW','Speedwell Autos',115,'LMOT'],['BLOW','Banco Low',90,'CRBK'],['CRBK','CredBank',85,'BLOW'],['AMMO','Ammu-Low',40,'GNLD'],['GNLD','Gunlord',42,'AMMO']];
const STOCKS=STK.map(([id,n,p,rv],i)=>({id,n,p,base:p,rv,h:[p],col:'hsl('+(i*47%360)+',60%,45%)'}));
const stk=id=>STOCKS.find(s=>s.id===id),NEWS=[];
function news(t){NEWS.unshift({t,day:Math.floor(tod/1440)+1,h:clockStr()});if(NEWS.length>12)NEWS.pop();toast('Bolsa: '+t)}
function stockHit(id,pct,why){const s=stk(id),r=stk(s.rv);s.p=Math.max(5,s.p*(1+pct));r.p=Math.max(5,r.p*(1-pct*.7));news(why||`${s.n} ${pct<0?'cai':'sobe'} ${Math.abs(Math.round(pct*100))}%; ${r.n} ${pct<0?'sobe':'cai'}`)}
let stkT=0;
HOOKS.push(dt=>{
  if((stkT-=dt)>0)return;stkT=5;
  for(const s of STOCKS){s.p=Math.max(5,s.p*(1+rnd(-.012,.012)+(s.base-s.p)/s.base*.01));s.h.push(s.p);if(s.h.length>50)s.h.shift()}
  if(Math.random()<.04){const s=pick(STOCKS),up=Math.random()<.5;stockHit(s.id,up?.05:-.05,up?s.n+' anuncia lucros recordes':s.n+' é alvo de investigação')}
  if(EV&&EV.type==='rob'&&EV.sh){const sh=EV.sh;sh.brand=sh.brand||pick(STOCKS).id;
    if(EV.r.rob.st==='flee'&&!EV.hit){EV.hit=1;stockHit(sh.brand,-.04,'Assalto abala investidores da '+stk(sh.brand).n)}
    if(EV.r.dead&&!EV.fix){EV.fix=1;stockHit(sh.brand,.02,'Ladrão detido: '+stk(sh.brand).n+' se recupera')}}
});
function buyStock(id,n){const s=stk(id),c=s.p*n;if(!pay(Math.round(c)))return;S.stocks[id]=(S.stocks[id]||0)+n;save()}
function sellStock(id,n){const s=stk(id);n=Math.min(n,S.stocks[id]||0);if(!n)return;S.stocks[id]-=n;S.money+=Math.round(s.p*n);save()}
/* vans de empresas no trânsito: destruí-las derruba a ação */
function addBrandSign(m,s){
  const cv=document.createElement('canvas');cv.width=128;cv.height=48;const g=cv.getContext('2d');g.fillStyle=s.col;g.fillRect(0,0,128,48);g.fillStyle='#fff';g.font='bold 18px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s.n,64,24);
  const t=new THREE.CanvasTexture(cv);for(const sx of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.9),new THREE.MeshBasicMaterial({map:t}));q.position.set(sx*1.02,1.35,-.2);q.rotation.y=sx*Math.PI/2;m.add(q)}
}
function spawnBrandVan(){const s=pick(STOCKS),c=spawnCar('van',0,0,0,'traffic',0xf0f0f0);if(!placeTraffic(c,40,170)){removeCar(c);return}c.brand=s.id;c.hp=70;addBrandSign(c.mesh,s)}
HOOKS.push(dt=>{if(cars.filter(c=>c.brand&&!c.dead&&!c.gone).length<4&&Math.random()<dt*.3)spawnBrandVan()});
/* missão de sabotagem (Tião) */
INTRO.sabotagem='A concorrência tá me engolindo. Preciso que umas vans de entrega sumam do mapa... 😈';
GOMSG.sabotagem='Três vans marcadas no seu GPS. Quanto mais barulho, melhor pra mim.';
const _mm=makeMission;makeMission=function(k){
  if(k==='alvo'&&Math.random()<.5)k='sabotagem';if(k!=='sabotagem')return _mm(k);
  const s=pick(STOCKS);return{k,title:'Sabotagem: vans da '+s.n,brand:s.id,i:0,time:240,reward:1100};
};
const _bm=beginMission;beginMission=function(m,cid){
  if(M)return;
  if(m.k==='sabotagem'){m.stages=[];for(let i=0;i<3;i++){const n=rndNode(),c=spawnCar('van',n.x+3.5,n.z,rnd(0,6),'parked',0xf0f0f0);c.brand=m.brand;c.hp=60;c.own='mission';addBrandSign(c.mesh,stk(m.brand));m.stages.push({t:`Destrua a van ${i+1}/3`,kill:c})}}
  _bm(m,cid);
};
const _em=endMission;endMission=function(ok){const m=M;_em(ok);if(m&&m.k==='sabotagem')for(const c of cars.slice())if(c.own==='mission'&&c.brand===m.brand)removeCar(c)};
const _hurt=hurt;hurt=function(c,a,src){const was=c.dead;_hurt(c,a,src);if(!was&&c.dead){if(c.gk)onVehicleLost(c);if(c.brand)stockHit(c.brand,-.07)}};

/* ---------- garagem, oficina (rastreador/seguro), mecânico e Low Motors Seguros ---------- */
const ge=c=>S.garage.find(e=>e.k===c.gk);
function newEntry(id){const e={k:Math.random(),id,plate:'LOW-'+(1000+Math.random()*9000|0),tracker:0,ins:0,status:'ok'};S.garage.push(e);return e}
function spawnOwned(e,x,z,h){const c=spawnCar(e.id,x,z,h,'parked',e.paint);c.own=e.id;c.gk=e.k;e.live=c;return c}
function onVehicleLost(c){const e=c.gk&&ge(c);if(!e||e.status!=='ok')return;e.status=e.ins?'wreck':'lost';toast(e.ins?'Seu '+CARS[e.id].n+' foi destruído. Acione a Low Motors Seguros.':'Você perdeu seu '+CARS[e.id].n+' (sem seguro).')}
const placeOf=id=>places.find(p=>p.id===id);
function shopSpot(kind,pl){
  if(kind==='marina'&&window.MARINA)return{x:MARINA.boats[0].x,z:MARINA.boats[0].z,h:MARINA.boats[0].h};
  if(kind==='hangar')return{...AIRPORT.parking[4]};
  const q=pl||placeOf(kind)||P;return{x:q.sx!==undefined?q.sx:q.x-17.5,z:q.sz!==undefined?q.sz:q.z,h:0};
}
function deliverPos(id){
  const t=CARS[id];
  if(t.plane)return shopSpot('hangar');
  if(t.boat){for(let k=0;k<60;k++){const a=rnd(0,6.283),r=rnd(40,120),x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;if(gh(x,z)<SEA-1.5)return{x,z,h:a}}return shopSpot('marina')}
  for(let k=0;k<80;k++){const a=rnd(0,6.283),r=rnd(18,50),x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r,g=gh(x,z);
    const inCity=Math.abs(P.x)<HALF&&Math.abs(P.z)<HALF;
    if(inCity?(g===0&&Math.abs(x)<HALF&&Math.abs(z)<HALF&&!inSolid(x,z)):(g>SEA+1.2&&!inSolid(x,z)))return{x,z,h:Math.atan2(P.x-x,P.z-z)}}
  return{x:P.x+6,z:P.z+6,h:0};
}
function deliverNear(e){
  if(e.live&&!e.live.gone&&!e.live.dead)removeCar(e.live);
  const p=deliverPos(e.id);spawnOwned(e,p.x,p.z,p.h);toast('Seu '+CARS[e.id].n+' chegou!');beep(700,.2,'triangle',.07);
}
function callMechanic(e){
  if(!e.tracker){say('Sem rastreador o mecânico não encontra o veículo');return}
  if(e.status!=='ok'){say(e.status==='wreck'?'Veículo destruído. Acione o seguro.':'Veículo perdido');return}
  if(e.calling){say('O mecânico já está a caminho');return}
  if(!pay(150))return;e.calling=1;toast('O mecânico está levando seu '+CARS[e.id].n+' até você...');
  setTimeout(()=>{e.calling=0;deliverNear(e)},12000);
}
const claimFee=e=>Math.max(300,Math.round(CARS[e.id].price*.15));
function claim(e){
  if(e.status!=='wreck'){say('Nada para recuperar');return}
  if(!pay(claimFee(e)))return;e.status='ok';e.live=null;const sp=shopSpot(CARS[e.id].boat?'marina':CARS[e.id].plane?'hangar':'seg');
  spawnOwned(e,sp.x,sp.z,sp.h);toast('Low Motors recuperou seu '+CARS[e.id].n+'. Ele está na seguradora/estacionamento.');save();
}
function workTarget(){
  if(P.car)return P.car;
  let b=null,bd=16;for(const c of cars)if(!c.dead&&c.kind!=='traffic'&&c.kind!=='police'&&!c.t.plane&&!c.t.boat){const d=dist2(c,P);if(d<bd){bd=d;b=c}}return b;
}
const PAINTS=[['Vermelho',0xd02030],['Azul',0x2f6fd0],['Preto',0x1c1c22],['Branco',0xf0f0f0],['Verde',0x2f9a50],['Amarelo',0xe8c030]];
function repaint(c,col){const m=c.mesh,p=m.position.clone(),r=m.rotation.y;scene.remove(m);c.mesh=makeCar(col,false,c.id);c.mesh.position.copy(p);c.mesh.rotation.y=r}
let curPlace=null;

/* ---------- painéis das novas lojas ---------- */
const NEWP=['deal','used','marina','hangar','gun','conv','work','seg'];
const PT2={deal:'Concessionária',used:'Loja de Carros',marina:'Marina',hangar:'Aeroporto',gun:'Loja de Armas',conv:'Lojinha 24h',work:'Oficina',seg:'Low Motors Seguros'};
const row=(l,b)=>`<div class="row"><span>${l}</span>${b}</div>`,btn=(a,v,t,cls)=>`<button data-a="${a}" data-v="${v}" class="${cls||''}">${t}</button>`;
function garageRows(){
  return S.garage.length?S.garage.map(e=>{
    const t=CARS[e.id],st=e.status==='ok'?'ok':e.status==='wreck'?'destruído':'perdido';
    return row(`${t.n} · ${e.plate}<br><small>${e.tracker?'rastreador ✓':'sem rastreador'} · ${e.ins?'seguro ✓':'sem seguro'} · ${st}</small>`,
      e.status==='wreck'?btn('claim',e.k,'Recuperar '+money(claimFee(e))):e.status==='ok'&&!e.ins?btn('insg',e.k,'Seguro '+money(Math.round(t.price*.08+200))):'');
  }).join(''):'<div style="opacity:.6">Você ainda não tem veículos registrados.</div>';
}
function shopHTML(kind){
  let h=`<h2>${PT2[kind]} <small>${money(S.money)}</small></h2>`;
  if(['deal','used','marina','hangar'].includes(kind)){
    h+=Object.entries(CARS).filter(([k,c])=>c.shop===kind).map(([k,c])=>row(`${c.n} · ${Math.round(c.max*3.6)} km/h`,btn('buyveh',k,money(c.price)))).join('');
    h+='<div style="opacity:.6;font-size:12px;margin-top:8px">Veículos comprados ficam na sua garagem. Instale rastreador e seguro na oficina para chamar o mecânico pelo celular.</div>';
  }else if(kind==='gun'){
    h+='<h3>Armas</h3>'+WLIST.map(w=>row(WEAPONS[w].n,btn('buyw',w,S.weapons.includes(w)?'Comprada':money(WEAPONS[w].price)))).join('');
    h+='<h3>Munição</h3>'+WLIST.filter(w=>S.weapons.includes(w)&&!WEAPONS[w].melee).map(w=>row(`${WEAPONS[w].n} +${WEAPONS[w].pack} (${S.ammo[w]})`,btn('buyammo',w,'$'+WEAPONS[w].pack*8))).join('');
    h+='<h3>Coletes</h3>'+VESTS.map((v,i)=>row(`${v[0]} (+${v[1]})`,btn('buyvest',i,money(v[2])))).join('');
    h+=`<div style="opacity:.6;font-size:12px;margin-top:6px">Você carrega ${S.vests.length}/5 coletes. Tecla B veste o melhor.</div>`;
  }else if(kind==='conv'){
    h+=SNACKS.map(s=>row(`${s[1]} · +${s[2]} vida (você tem ${S.bag[s[0]]||0})`,btn('buysnack',s[0],'$'+s[3]))).join('');
    h+='<div style="opacity:.6;font-size:12px;margin-top:6px">Tecla H come o lanche mais adequado para sua vida.</div>';
  }else if(kind==='work'){
    const c=workTarget(),e=c&&c.gk?ge(c):null;
    h+=row('Chave mestre ('+(S.keysN||0)+')',btn('buykey',0,'$120'));
    if(!c)h+='<div style="opacity:.7">Aproxime-se de um veículo (ou entre nele) para atendê-lo.</div>';
    else{
      h+=row(`${c.t.n}${e?' · '+e.plate:' (não registrado)'}<br><small>casco ${Math.round(c.hp)}/${c.t.hp}</small>`,'');
      if(!e)h+=row('Registrar veículo (documentação)',btn('reg',0,'$400'));
      else{h+=row('Rastreador',e.tracker?'<b>instalado</b>':btn('trk',0,'$350'));h+=row('Seguro Low Motors',e.ins?'<b>ativo</b>':btn('insw',0,money(Math.round(c.t.price*.08+200))))}
      h+=row('Reparar casco',btn('rep',0,'$'+Math.round((c.t.hp-c.hp)*3)));
      if(!c.t.moto&&!c.t.boat&&!c.t.plane)h+='<h3>Pintura ($150)</h3>'+PAINTS.map((p,i)=>`<button data-a="paint" data-v="${i}" style="border-left:14px solid ${hex(p[1])}">${p[0]}</button>`).join('');
    }
  }else if(kind==='seg'){
    h+='<div style="opacity:.7;font-size:12px;margin-bottom:6px">Seguro de veículos registrados. Se o carro for destruído, pague a taxa e recupere.</div>'+garageRows();
  }
  return h+'<button data-a="close" style="margin-top:12px;width:100%">Fechar</button>';
}
const _renderPanel=renderPanel;
renderPanel=function(){
  if(!panel||!NEWP.includes(panel))return _renderPanel();
  $('bigmap').classList.add('hidden');$('phone').classList.add('hidden');$('inv').classList.add('hidden');$('shop').classList.remove('hidden');$('shop').innerHTML=shopHTML(panel);
};
const NEWACT={
  buyveh(k){const t=CARS[k];if(!pay(t.price))return;const e=newEntry(k),sp=shopSpot(panel,curPlace);spawnOwned(e,sp.x,sp.z,sp.h);say(t.n+' comprado! Ele está na rua ao lado.');save()},
  buyw(w){if(S.weapons.includes(w))return;if(!pay(WEAPONS[w].price))return;S.weapons.push(w);if(!WEAPONS[w].melee)S.ammo[w]+=WEAPONS[w].pack;S.cur=w;save()},
  buyammo(w){if(pay(WEAPONS[w].pack*8))S.ammo[w]+=WEAPONS[w].pack},
  buyvest(i){if(S.vests.length>=5){say('Mochila cheia (máx. 5 coletes)');return}if(pay(VESTS[+i][2]))S.vests.push(+i);save()},
  buysnack(id){const s=SNACKS.find(x=>x[0]===id);if(pay(s[3])){S.bag[id]=(S.bag[id]||0)+1;save()}},
  reg(){const c=workTarget();if(!c||c.gk||!pay(400))return;const e=newEntry(c.id);c.gk=e.k;c.own=c.id;e.live=c;if(c.kind==='traffic'||c.kind==='police')c.kind='parked';say('Veículo registrado em seu nome');save()},
  trk(){const c=workTarget(),e=c&&ge(c);if(e&&!e.tracker&&pay(350)){e.tracker=1;say('Rastreador instalado');save()}},
  insw(){const c=workTarget(),e=c&&ge(c);if(e&&!e.ins&&pay(Math.round(c.t.price*.08+200))){e.ins=1;say('Seguro Low Motors ativado');save()}},
  insg(k){const e=S.garage.find(x=>String(x.k)===String(k));if(e&&!e.ins&&pay(Math.round(CARS[e.id].price*.08+200))){e.ins=1;say('Seguro ativado');save()}},
  claim(k){const e=S.garage.find(x=>String(x.k)===String(k));if(e)claim(e)},
  rep(){const c=workTarget();if(!c)return;const cost=Math.round((c.t.hp-c.hp)*3);if(cost>0&&pay(cost)){c.hp=c.t.hp;say('Casco reparado')}},
  buykey(){if(pay(120)){S.keysN=(S.keysN||0)+1;say('Chave mestre comprada');save()}},
  paint(i){const c=workTarget();if(!c||!pay(150))return;const col=PAINTS[+i][1];repaint(c,col);const e=ge(c);if(e)e.paint=col;save()}
};
const _panelAct=panelAct;panelAct=function(a,v){if(NEWACT[a]){NEWACT[a](v);renderPanel();return}_panelAct(a,v)};
const _interact=interact;interact=function(pl){curPlace=pl;if(NEWP.includes(pl.id)){openPanel(pl.id);return}if(pl.id==='hangar'||pl.id==='marina'){openPanel(pl.id);return}_interact(pl)};
NEWP.push('hangar','marina');
const _label=placeLabel;placeLabel=function(pl){return({used:'Loja de carros',conv:'Comprar lanches',work:'Oficina',seg:'Seguro de veículos',marina:'Comprar lanchas',hangar:'Comprar aviões'})[pl.id]||_label(pl)};

/* ---------- segredos estilo GTA: nave, OVNI, Pé-Grande, fantasma, tesouro, mural, Kifflom ---------- */
const EGGS={ufo:'OVNI',mural:'Mural do Pico',bigfoot:'Pé-Grande',ghost:'Fantasma do Cemitério',treasure:'Tesouro Afundado',kif:'Kifflom'};
function egg(id){if(S.eggs.includes(id))return;S.eggs.push(id);S.money+=500;const n=S.eggs.length;say('Segredo descoberto: '+EGGS[id]+' ('+n+'/6)');beep(880,.3,'triangle',.1);if(n===6){S.money+=5000;toast('Todos os segredos encontrados! +$5000')}save()}
let PK={x:0,z:0,h:0};
for(let x=-1100;x<=1100;x+=25)for(let z=-1100;z<=1100;z+=25){const h=terrainH(x,z);if(h>PK.h)PK={x,z,h}}
for(let x=PK.x-25;x<=PK.x+25;x+=3)for(let z=PK.z-25;z<=PK.z+25;z+=3){const h=terrainH(x,z);if(h>PK.h)PK={x,z,h}}
const hourNow=()=>(Math.floor(tod)%1440)/60;
const here=(o,r)=>Math.hypot(P.x-o.x,P.z-o.z)<r;
/* mural + OVNI */
const mural=new THREE.Group();mural.position.set(PK.x,PK.h,PK.z);mural.rotation.y=Math.atan2(-PK.x,-PK.z);
{const cv=document.createElement('canvas');cv.width=256;cv.height=128;const g=cv.getContext('2d');g.fillStyle='#1b2a4a';g.fillRect(0,0,256,128);g.fillStyle='#ffd23f';g.beginPath();g.arc(40,40,16,0,7);g.fill();
  g.fillStyle='#9fe39f';g.beginPath();g.ellipse(128,50,34,10,0,0,7);g.fill();g.fillStyle='#cfe';g.beginPath();g.arc(128,42,12,Math.PI,0);g.fill();
  g.fillStyle='#e8e0c0';g.beginPath();g.ellipse(210,76,16,22,0,0,7);g.fill();g.fillStyle='#f0f0f0';g.font='bold 14px sans-serif';g.textAlign='center';g.fillText('MONTE LOWLIAD',128,112);
  mural.add(new THREE.Mesh(BOX,mat(0x555a66)));mural.children[0].scale.set(9,5,.4);mural.children[0].position.set(0,3.5,0);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(8.4,4.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));pl.position.set(0,3.5,.25);mural.add(pl);scene.add(mural)}
const ufo=new THREE.Group();
{const d=new THREE.Mesh(new THREE.CylinderGeometry(9,12,2.4,16),new THREE.MeshLambertMaterial({color:0x8a94a8}));ufo.add(d);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(5,12,8,0,6.283,0,1.57),new THREE.MeshBasicMaterial({color:0x7dffb0,transparent:true,opacity:.6}));dome.position.y=1.2;ufo.add(dome);
  const beam=new THREE.Mesh(new THREE.ConeGeometry(9,60,14,1,true),new THREE.MeshBasicMaterial({color:0x7dffb0,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}));beam.position.y=-31;ufo.add(beam);
  ufo.position.set(PK.x,PK.h+75,PK.z);ufo.visible=false;scene.add(ufo)}
/* Pé-Grande */
const bf=_mh({shirt:0x4a3a2a,pants:0x4a3a2a,skin:0x4a3a2a,hair:0x3a2a1a,hairStyle:1});bf.scale.setScalar(1.7);scene.add(bf);bf.visible=false;
const BF={x:PK.x+(PK.x<0?70:-70),z:PK.z+(PK.z<0?70:-70),a:0};BF.x+=rnd(-20,20);BF.z+=rnd(-20,20);BF.y=terrainH(BF.x,BF.z);
/* fantasma no cemitério */
let GS=null;
for(let t=0;t<3000&&!GS;t++){const x=rnd(-700,-300),z=rnd(-700,-300),h=terrainH(x,z);if(h>6&&h<18&&Math.max(Math.abs(x),Math.abs(z))>PLAT+40)GS={x,z,h}}
if(!GS)GS={x:-620,z:-620,h:terrainH(-620,-620)};
const ghostMat=new THREE.MeshBasicMaterial({color:0xcfe8ff,transparent:true,opacity:.45,depthWrite:false});
const ghost=_mh({shirt:0xffffff,pants:0xffffff,skin:0xffffff});ghost.traverse(q=>{if(q.isMesh)q.material=ghostMat});ghost.visible=false;scene.add(ghost);
{const G=[];for(let i=0;i<9;i++){const x=GS.x+(i%3)*4-4,z=GS.z+((i/3)|0)*4-4;G.push({p:[x,terrainH(x,z)+.6,z],s:[.7,1.2,.2],c:0x8a8f98})}inst(mat(0xffffff),G,false)}
/* tesouro afundado */
let TS_=null;
for(let t=0;t<4000&&!TS_;t++){const x=rnd(300,900),z=rnd(300,900),h=terrainH(x,z);if(h<-1.8&&h>-3.2)TS_={x,z,h}}
if(!TS_)TS_={x:600,z:600,h:-2.5};
{const ch=new THREE.Group();ch.position.set(TS_.x,TS_.h+.3,TS_.z);const b=new THREE.Mesh(BOX,mat(0x6a4a22));b.scale.set(1.2,.7,.8);ch.add(b);const l=new THREE.Mesh(BOX,mat(0xe0c040));l.scale.set(1.25,.15,.85);l.position.y=.4;ch.add(l);scene.add(ch)}
/* Kifflom */
{const n=nodePos(9,9),cv=document.createElement('canvas');cv.width=128;cv.height=64;const g=cv.getContext('2d');g.fillStyle='#1a1a2a';g.fillRect(0,0,128,64);g.fillStyle='#ffd23f';g.font='bold 20px sans-serif';g.textAlign='center';g.fillText('KIFFLOM!',64,30);g.font='10px sans-serif';g.fillText('o fim está próximo',64,50);
  const q=new THREE.Mesh(new THREE.PlaneGeometry(3,1.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));q.position.set(n.x+14,3,n.z+8);scene.add(q);window.KIF={x:n.x+14,z:n.z+8}}
/* peças da nave espacial (8) */
const PARTS=[];
{let sr=7;const r=()=>(sr=(sr*16807)%2147483647)/2147483647;
  for(let i=0;i<8;i++){let x,z;for(let t=0;t<4000;t++){x=(r()-.5)*2200;z=(r()-.5)*2200;const h=terrainH(x,z),m=Math.max(Math.abs(x),Math.abs(z));
      const ok=i<3?(h>25&&h<110&&m>PLAT):i<6?(h>.6&&h<1.4&&m>PLAT+20):(m<HALF-30&&gh(x,z)===.25&&!inSolid(x,z));if(ok)break}
    const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.7),new THREE.MeshBasicMaterial({color:0x7dffb0}));mesh.position.set(x,(gh(x,z)||0)+1.6,z);if(!S.parts.includes(i))scene.add(mesh);PARTS.push({x,z,mesh,i})}}
HOOKS.push(dt=>{
  const hr=hourNow(),t=performance.now()/1000;
  const night=hr>=21||hr<5,ufoOn=hr>=1&&hr<4;
  ufo.visible=ufoOn;if(ufoOn){ufo.rotation.y+=dt*.8;ufo.position.y=PK.h+75+Math.sin(t)*2;if(here(PK,260))egg('ufo')}
  if(here(PK,9))egg('mural');
  /* Pé-Grande */
  bf.visible=night;if(night){const d=Math.hypot(P.x-BF.x,P.z-BF.z);if(d<45){const a=Math.atan2(BF.x-P.x,BF.z-P.z);BF.x+=Math.sin(a)*6*dt;BF.z+=Math.cos(a)*6*dt;BF.y=terrainH(BF.x,BF.z);bf.rotation.set(0,a,0);bf.position.set(BF.x,BF.y,BF.z);if(d<40)egg('bigfoot')}else{bf.rotation.set(0,Math.atan2(P.x-BF.x,P.z-BF.z),0);bf.position.set(BF.x,BF.y,BF.z)}}
  /* fantasma */
  const gOn=hr<1.5||hr>=23.5;ghost.visible=gOn;if(gOn){ghost.position.set(GS.x,GS.h+1.6+Math.sin(t*1.5)*.4,GS.z);ghost.rotation.y=t*.5;if(here(GS,30))egg('ghost')}
  if(here({x:TS_.x,z:TS_.z},5)&&P.y<SEA)egg('treasure');
  if(window.KIF&&here(KIF,7))egg('kif');
  for(const p of PARTS){if(S.parts.includes(p.i))continue;p.mesh.rotation.y+=dt*2;if(here(p,3.5)&&Math.abs((P.y||0)-(p.mesh.position.y-1.6))<4){S.parts.push(p.i);scene.remove(p.mesh);S.money+=300;say('Peça da nave '+S.parts.length+'/8');beep(990,.2,'triangle',.08);if(S.parts.length===8){S.money+=10000;toast('Nave reconstruída! +$10000')}save()}}
});

/* ---------- caixas eletrônicos, câmeras de segurança e minigame de arrombamento ---------- */
S.keysN=S.keysN||0;
const camMat=new THREE.MeshLambertMaterial({color:0x2a2e36}),ledOn=new THREE.MeshBasicMaterial({color:0xff2020}),ledOff=new THREE.MeshBasicMaterial({color:0x331111});
const CAMOBJS=[],ATMOBJS=[];
for(const c of CAMS){
  const g=new THREE.Group();g.position.set(c.x,c.y,c.z);g.rotation.y=Math.atan2(c.tx-c.x,c.tz-c.z);
  const b=new THREE.Mesh(BOX,camMat);b.scale.set(.28,.2,.42);g.add(b);
  const l=new THREE.Mesh(BOX,mat(0x111111));l.scale.set(.14,.14,.12);l.position.set(0,0,.26);g.add(l);
  const led=new THREE.Mesh(BOX,ledOn);led.scale.set(.05,.05,.05);led.position.set(.1,.12,0);g.add(led);
  scene.add(g);CAMOBJS.push({isCam:1,x:c.x,y:c.y,z:c.z,hp:20,mesh:g,led,bid:c.bid,tx:c.tx,tz:c.tz,dead:false});
}
for(const a of ATMS)ATMOBJS.push({...a,cash:Math.round(rnd(400,1200)),cd:0});
window.EXTRA=()=>CAMOBJS.filter(c=>!c.dead);
window.hitCam=(c,amt)=>{c.hp-=amt;if(c.hp<=0&&!c.dead){c.dead=true;c.led.material=ledOff;c.mesh.rotation.x=.7;nb(.2,.4,3000,2);beep(1200,.1,'square',.06);say('Câmera de segurança destruída')}};
window.camSees=()=>{
  const t=P.car||P;
  const pr=roomAt(t.x,t.z);for(const c of CAMOBJS){if(c.dead)continue;if(Math.abs(c.x-t.x)>24||Math.abs(c.z-t.z)>24)continue;const cr=roomAt(c.x,c.z);if(pr&&cr===pr)return true;if(dist2(c,t)<24&&los({x:c.x,z:c.z},{x:t.x,z:t.z}))return true}
  return false;
};
HOOKS.push(dt=>{const on=Math.floor(performance.now()/500)%2;for(const c of CAMOBJS)if(!c.dead&&dist2(c,P)<80)c.led.material=on?ledOn:ledOff});
function nearATM(){if(P.car)return null;for(const a of ATMOBJS)if(Math.hypot(P.x-(a.x+a.fx*1.1),P.z-(a.z+a.fz*1.1))<1.7)return a;return null}
const _ia=interactions;
interactions=function(){
  const a=nearATM();if(a&&panel!=='lock'&&hit('KeyF'))startLock(a);
  _ia();
  if(a&&panel!=='lock'){const pr=$('prompt');pr.style.display='block';pr.textContent=a.cd>0?'Caixa eletrônico vazio':'[F] Arrombar caixa eletrônico · chave mestre: '+S.keysN}
};
let LK=null;
function startLock(a){
  if(a.cd>0){say('Este caixa já foi esvaziado');return}
  if(S.keysN<1){say('Você precisa de uma chave mestre (compre na oficina)');return}
  LK={a,pin:0,miss:0,t:0,zone:rnd(.2,.75),w:.22,done:false};openPanel('lock');
}
function lockDraw(){
  const c=$('lkc').getContext('2d'),W=360,H=120;c.clearRect(0,0,W,H);
  c.fillStyle='#1a1f2e';c.fillRect(0,0,W,H);
  for(let i=0;i<3;i++){c.fillStyle=i<LK.pin?'#3be07a':i===LK.pin?'#ffd23f':'#4a5068';c.fillRect(20+i*40,10,28,12)}
  c.fillStyle='#ff6a6a';for(let i=0;i<3;i++)if(i<LK.miss)c.fillRect(250+i*28,10,20,12);else{c.fillStyle='#4a5068';c.fillRect(250+i*28,10,20,12);c.fillStyle='#ff6a6a'}
  c.fillStyle='#2a3350';c.fillRect(20,50,320,36);
  c.fillStyle='rgba(59,224,122,.55)';c.fillRect(20+LK.zone*320,50,LK.w*320,36);
  const x=20+LK.pos*320;c.fillStyle='#fff';c.fillRect(x-3,44,6,48);
}
let lkRaf=0;
function lockLoop(t0){
  if(panel!=='lock'||!LK)return;
  const sp=1.1+LK.pin*.45;LK.t+=1/60*sp;LK.pos=.5+.5*Math.sin(LK.t*2.2);lockDraw();lkRaf=requestAnimationFrame(lockLoop);
}
function lockPress(){
  if(!LK||LK.done)return;
  if(LK.pos>=LK.zone&&LK.pos<=LK.zone+LK.w){LK.pin++;beep(700+LK.pin*120,.1,'triangle',.07);LK.zone=rnd(.15,.75);LK.w=Math.max(.1,.22-LK.pin*.05);
    if(LK.pin>=3){LK.done=true;const a=LK.a;a.cd=1;S.money+=a.cash;crime(2,'Arrombamento de caixa eletrônico');
      const brand=(placeOf2(a)||{}).brand;if(brand)stockHit(brand,-.03,'Roubo em caixa eletrônico abala '+stk(brand).n);
      toast('Caixa aberto! +'+money(a.cash));setTimeout(()=>{if(panel==='lock')closePanel()},350);save()}}
  else{LK.miss++;nb(.15,.3,500,1);if(LK.miss>=3){LK.done=true;S.keysN=Math.max(0,S.keysN-1);crime(1,'Tentativa de arrombamento');say('A chave mestre quebrou! O alarme disparou');for(let i=0;i<4;i++)setTimeout(()=>beep(900,.12,'square',.05),i*200);setTimeout(()=>{if(panel==='lock')closePanel()},500)}}
}
function placeOf2(a){let b=null,bd=30;for(const p of places){const d=Math.hypot(p.x-a.x,p.z-a.z);if(d<bd){bd=d;b=p}}return b}
$('lkb').addEventListener('click',lockPress);$('lkx').addEventListener('click',()=>{if(LK&&!LK.done&&LK.pin===0){/* desistiu sem gastar */}closePanel()});
addEventListener('keydown',e=>{if(panel==='lock'&&(e.code==='Space'||e.code==='KeyF'||e.code==='Enter')){e.preventDefault();e.stopImmediatePropagation();lockPress()}},true);
const _rp3=renderPanel;
renderPanel=function(){
  if(panel==='lock'){$('bigmap').classList.add('hidden');$('phone').classList.add('hidden');$('inv').classList.add('hidden');$('shop').classList.add('hidden');$('lock').classList.remove('hidden');cancelAnimationFrame(lkRaf);lockLoop();return}
  $('lock').classList.add('hidden');_rp3();
};
const _cp=closePanel;closePanel=function(){$('lock').classList.add('hidden');cancelAnimationFrame(lkRaf);LK=null;_cp()};
