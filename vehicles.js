'use strict';
/* ===== VEÍCULOS: interior dos carros, moto (grau/queda), lancha, avião; mar, tubarão e afogamento ===== */
window.HOOKS=[];window.deathCause=null;
Object.assign(CARS.hatch,{shop:'used'});Object.assign(CARS.truck,{shop:'used'});Object.assign(CARS.sedan,{shop:'deal'});Object.assign(CARS.sport,{shop:'deal'});
Object.assign(CARS,{
  old:{n:'Sedan Antigo',c:0x8a6a4a,max:22,acc:11,hp:80,price:700,shop:'used'},
  van:{n:'Van',c:0xe8e8e8,max:24,acc:11,hp:150,price:1800,shop:'used'},
  moto:{n:'Moto Esportiva',c:0xd02030,max:48,acc:30,hp:70,price:4500,shop:'deal',moto:1},
  scooter:{n:'Scooter',c:0x3a7ad0,max:30,acc:18,hp:60,price:1800,shop:'deal',moto:1},
  boat:{n:'Lancha',c:0x2f8fff,max:30,acc:12,hp:120,price:9000,shop:'marina',boat:1},
  plane:{n:'Monomotor',c:0xe8e8f0,max:70,acc:14,hp:150,price:35000,shop:'hangar',plane:1}
});
const glassM=new THREE.MeshLambertMaterial({color:0x9fd0ee,transparent:true,opacity:.32,depthWrite:false});
function partM(list,parent,material,cast){const B=mkBuf();for(const q of list)addBox(B,q[4],q[5],q[6],q[0],q[1],q[2],q[3],4,4);const m=new THREE.Mesh(bufGeo(B),material);m.castShadow=!!cast&&!mobile;parent.add(m);return m}

/* ---------- carro com interior (bancos, painel, volante) e vidros translúcidos ---------- */
function makeCar2(c,police,id){
  const g=new THREE.Group(),K=[],GL=[],IN=[],sport=id==='sport',truck=id==='truck',hatch=id==='hatch',van=id==='van',old=id==='old';
  const L=van||truck?4.8:hatch?3.8:old?4.2:4.4,cab=van?3.3:truck?1.7:L*.44,cz=van?-.2:truck?L*.2:-L*.04;
  const body=police?0xf4f4f4:c,dark=police?0x15192a:body,A=(w,h,d,col,x,y,z)=>K.push([w,h,d,col,x,y,z]);
  const top=van?1.95:1.5,bot=.93,ch=top-bot,cy=(top+bot)/2,hw=.92;
  A(2,.5,L,body,0,.62,0);A(1.96,.2,L*.3,body,0,.95,L*.33);
  A(2.04,.2,.14,0x222428,0,.5,L/2);A(2.04,.2,.14,0x222428,0,.5,-L/2);
  A(.5,.2,.08,0xfff4c0,-.68,.74,L/2+.02);A(.5,.2,.08,0xfff4c0,.68,.74,L/2+.02);A(1,.14,.06,0x111111,0,.6,L/2+.03);
  A(.5,.16,.08,0xcc1111,-.7,.76,-L/2-.02);A(.5,.16,.08,0xcc1111,.7,.76,-L/2-.02);
  for(const sx of[-1,1])for(const sz of[-1,1])A(.1,ch,.1,dark,sx*hw,cy,cz+sz*cab/2);
  A(1.96,.1,cab+.1,dark,0,top+.03,cz);A(1.96,.14,cab,body,0,bot-.02,cz);
  A(.14,.12,.2,body,-1.07,1.2,cz+cab*.4);A(.14,.12,.2,body,1.07,1.2,cz+cab*.4);
  const gy=cy+.02,gh2=ch-.16;
  GL.push([1.74,gh2,.05,0xffffff,0,gy,cz+cab/2],[1.74,gh2,.05,0xffffff,0,gy,cz-cab/2],[.05,gh2,cab-.2,0xffffff,-hw,gy,cz],[.05,gh2,cab-.2,0xffffff,hw,gy,cz]);
  IN.push([1.7,.05,cab,0x22222a,0,.72,cz],[1.7,.24,.45,0x1c1c22,0,1.02,cz+cab/2-.3],[.2,.08,.04,0x111111,0,top-.1,cz+cab/2-.12]);
  for(const sx of[-.45,.45])IN.push([.5,.14,.5,0x2a2a32,sx,.78,cz-.05],[.5,.5,.1,0x2a2a32,sx,1.02,cz-.34]);
  if(!truck)IN.push([1.7,.14,.5,0x2a2a32,0,.78,cz-cab*.3],[1.7,.5,.1,0x2a2a32,0,1.02,cz-cab*.45]);
  if(truck){A(1.9,.12,2.4,0x2a2a2e,0,.92,-L*.3);A(.1,.4,2.4,body,-.95,1.1,-L*.3);A(.1,.4,2.4,body,.95,1.1,-L*.3);A(1.9,.4,.1,body,0,1.1,-L/2+.05)}
  if(sport){A(1.8,.08,.5,0x111111,0,1.25,-L/2+.2);A(.1,.3,.1,0x111111,-.7,1.1,-L/2+.2);A(.1,.3,.1,0x111111,.7,1.1,-L/2+.2);A(.4,.02,L,0xffffff,0,.89,0)}
  if(police)A(2.02,.28,L*.46,0x15192a,0,.65,0);
  partM(K,g,hmat,true);partM(IN,g,hmat);partM(GL,g,glassM);
  g.wheel=new THREE.Group();g.wheel.position.set(.45,1.12,cz+cab/2-.55);g.wheel.rotation.x=-.45;
  partM([[.34,.04,.04,0x222222,0,.15,0],[.34,.04,.04,0x222222,0,-.15,0],[.04,.3,.04,0x222222,-.15,0,0],[.04,.3,.04,0x222222,.15,0,0],[.1,.1,.06,0x333333,0,0,0]],g.wheel,hmat);g.add(g.wheel);
  g.seat={x:.45,y:.85,z:cz-.12};
  if(police){g.red=mk(.5,.2,.4,0xff2020,-.4,top+.15,cz,g);g.blu=mk(.5,.2,.4,0x2050ff,.4,top+.15,cz,g)}
  g.door=new THREE.Group();g.door.position.set(hw+.06,.78,cz+cab*.3);g.add(g.door);mk(.05,.5,1.1,body,0,0,-.55,g.door);mk(.04,.06,.2,0x222222,0,.1,-1.0,g.door);
  mk(.5,.14,.03,0xf4f4f4,0,.5,L/2+.09,g);mk(.5,.14,.03,0xf4f4f4,0,.5,-L/2-.09,g);mk(.1,.1,.35,0x555555,-.6,.32,-L/2-.1,g);
  g.wheels=[];
  for(const[x,z]of[[-1.05,L*.3],[1.05,L*.3],[-1.05,-L*.3],[1.05,-L*.3]]){const w=new THREE.Group();w.position.set(x,.42,z);w.add(new THREE.Mesh(WG,wm),new THREE.Mesh(RG,rimM));g.add(w);g.wheels.push(w)}
  scene.add(g);return g;
}
/* ---------- moto ---------- */
const MG=new THREE.CylinderGeometry(.38,.38,.16,12).rotateZ(Math.PI/2);
function makeMoto(c){
  const g=new THREE.Group(),piv=new THREE.Group(),bd=new THREE.Group();g.rotation.order='YXZ';g.add(piv);piv.position.set(0,0,-.75);piv.add(bd);bd.position.set(0,0,.75);
  partM([[.18,.2,1.2,0x222228,0,.6,0],[.3,.22,.55,c,0,.87,.15],[.26,.1,.62,0x15151a,0,.84,-.32],[.22,.15,.34,c,0,.9,-.72],[.3,.3,.4,0x555a62,0,.5,0],[.1,.1,.65,0x9a9aa2,.2,.4,-.4],[.14,.05,.5,c,0,.62,.75]],bd,hmat,true);
  g.bars=new THREE.Group();g.bars.position.set(0,.95,.62);bd.add(g.bars);
  partM([[.7,.05,.05,0x222222,0,.15,0],[.06,.06,.1,0x111111,-.35,.15,0],[.06,.06,.1,0x111111,.35,.15,0],[.2,.2,.12,0xfff4c0,0,0,.12],[.06,.6,.06,0x888888,0,-.35,.08]],g.bars,hmat);
  const fw=new THREE.Group();fw.position.set(0,-.57,.1);fw.add(new THREE.Mesh(MG,wm));g.bars.add(fw);
  const rw=new THREE.Group();rw.position.set(0,.38,-.75);rw.add(new THREE.Mesh(MG,wm));bd.add(rw);
  g.wheels=[fw,rw];g.pivot=piv;g.seat={x:0,y:.84,z:-.28};scene.add(g);return g;
}
/* ---------- lancha ---------- */
function makeBoat(c){
  const g=new THREE.Group();g.rotation.order='YXZ';
  partM([[1.9,.5,5.2,0xf2f2f2,0,.15,0],[1.4,.4,1.3,0xf2f2f2,0,.25,3],[.9,.35,1.1,c,0,.3,3.85],[1.7,.08,5.2,0x8a6a4a,0,.43,-.1],[.1,.3,5.2,c,-.97,.4,0],[.1,.3,5.2,c,.97,.4,0],[.3,.7,.3,0x222222,0,.35,-2.85],[1.1,.5,.4,0xdddddd,0,.75,1],[.5,.14,.5,0x2a2a32,0,.6,-.4],[.5,.5,.1,0x2a2a32,0,.85,-.7],[1.4,.14,.6,0x2a2a32,0,.6,-1.5]],g,hmat,true);
  partM([[1.2,.6,.05,0xffffff,0,1.05,.95]],g,glassM);
  g.wheel=new THREE.Group();g.wheel.position.set(0,.98,.62);g.wheel.rotation.x=-.5;partM([[.3,.04,.04,0x222222,0,.14,0],[.3,.04,.04,0x222222,0,-.14,0],[.04,.28,.04,0x222222,-.14,0,0],[.04,.28,.04,0x222222,.14,0,0]],g.wheel,hmat);g.add(g.wheel);
  g.seat={x:0,y:.62,z:-.35};scene.add(g);return g;
}
/* ---------- avião monomotor ---------- */
const PG=new THREE.CylinderGeometry(.3,.3,.18,10).rotateZ(Math.PI/2);
function makePlane(c){
  const g=new THREE.Group();g.rotation.order='YXZ';
  partM([[1.4,1.4,5,c,0,1.2,0],[1.1,1.1,1.3,c,0,1.2,3.1],[.9,.9,.5,0x333333,0,1.2,3.85],[.9,.9,2.4,c,0,1.3,-3.5],[.12,1.3,1.1,c,0,2.3,-4.3],[3.4,.1,.9,c,0,1.4,-4.3],[9.6,.14,1.6,c,0,.95,.2],[9.6,.15,.4,0xd02030,0,.96,.2],[.14,.5,.14,0x222222,-1.6,.55,.9],[.14,.5,.14,0x222222,1.6,.55,.9],[.1,.4,.1,0x222222,0,.55,3]],g,hmat,true);
  partM([[1.3,.6,1.6,0xffffff,0,1.85,.8]],g,glassM);
  partM([[.5,.14,.5,0x2a2a32,.4,1.02,.4],[.5,.5,.1,0x2a2a32,.4,1.25,.1],[.5,.14,.5,0x2a2a32,-.4,1.02,.4],[.5,.5,.1,0x2a2a32,-.4,1.25,.1],[1.2,.3,.2,0x222222,0,1.5,1.55],[.3,.08,.05,0x111111,.4,1.3,1.25]],g,hmat);
  g.wheels=[];for(const[x,z]of[[-1.6,.9],[1.6,.9],[0,3]]){const w=new THREE.Group();w.position.set(x,.3,z);w.add(new THREE.Mesh(PG,wm));g.add(w);g.wheels.push(w)}
  g.prop=new THREE.Group();g.prop.position.set(0,1.2,4.15);partM([[.15,2,.08,0x222222,0,0,0],[2,.15,.08,0x222222,0,0,0]],g.prop,hmat);g.add(g.prop);
  g.seat={x:.4,y:.95,z:.4};scene.add(g);return g;
}
makeCar=function(c,police,id){const t=CARS[id];if(t&&t.moto)return makeMoto(c);if(t&&t.boat)return makeBoat(c);if(t&&t.plane)return makePlane(c);return makeCar2(c,police,id)};

/* ---------- piloto sentado ---------- */
function sitPose(m){
  m.l1.rotation.x=m.l2.rotation.x=-1.35;m.l1.low.rotation.x=m.l2.low.rotation.x=1.45;
  m.a1.rotation.x=m.a2.rotation.x=-1.15;m.a1.low.rotation.x=m.a2.low.rotation.x=-.25;m.body.position.y=0;
}
const _updCam=updCam;
updCam=function(dt){
  const pp=camera.position.clone();
  _updCam(dt);
  const c=P.car;
  if(c&&!c.dead&&c.mesh.seat){
    const s=c.mesh.seat,h=c.h,co=Math.cos(h),si=Math.sin(h),wx=c.x+co*s.x+si*s.z,wz=c.z-si*s.x+co*s.z;
    if(fp){if(!paused)P.seatT=Math.min(1,P.seatT+dt/.55);if(c.mesh.door)c.mesh.door.rotation.y=0;const cp=Math.cos(look.pitch),ey=c.y+s.y+.72;camera.position.set(wx,ey,wz);camera.lookAt(wx-Math.sin(look.yaw)*cp,ey-Math.sin(look.pitch),wz-Math.cos(look.yaw)*cp)}
    else{
      P.mesh.visible=true;sitPose(P.mesh);
      const k=P.seatT<1?(P.seatT=Math.min(1,P.seatT+(paused?0:dt)/.55),P.seatT*P.seatT*(3-2*P.seatT)):1,F=P.seatFrom||{x:wx,y:c.y,z:wz};
      P.mesh.position.set(F.x+(wx-F.x)*k,F.y+(c.y+s.y-.68-F.y)*k,F.z+(wz-F.z)*k);
      const bend=Math.sin(k*Math.PI);
      if(k<1){const m=P.mesh;m.l1.rotation.x*=k;m.l2.rotation.x*=k;m.l1.low.rotation.x*=k;m.l2.low.rotation.x*=k;m.a1.rotation.x=-.65*bend-1.15*k;m.a2.rotation.x=-.65*bend-1.15*k;m.body.position.y=-.12*bend;}
      P.mesh.rotation.set(c.t.plane?-(c.pit||0):0,h,c.t.moto?(c.lean||0):(c.t.plane?(c.roll||0):0));
      if(c.mesh.door)c.mesh.door.rotation.y=P.seatT<1?-Math.sin(P.seatT*Math.PI)*1.15:0;
    }
    if(c.mesh.wheel)c.mesh.wheel.rotation.z=-(c.steer||0)*1.4;
  }
  if(P.camBlend>0){P.camBlend-=dt;camera.position.lerp(pp,clamp(P.camBlend/.5,0,1)*.85)}
};

/* ---------- moto: grau (Espaço) e queda em batida forte ---------- */
function throwRider(c,sp,back){
  const fx=Math.sin(c.h),fz=Math.cos(c.h);
  P.car=null;P.mesh.visible=true;P.x=c.x;P.z=c.z;P.y=c.y+1;P.vy=4+sp*.15;P.rag=1;P.kx=fx*sp*(back?-.3:.75);P.kz=fz*sp*(back?-.3:.75);
  hurtPlayer(Math.min(60,sp*1.6));c.kind='parked';c.v*=.2;c.fall=1;c.lean=1.45;nb(.3,.5,300,.7);say(back?'Você caiu da moto!':'Você foi arremessado!');
}
function updMoto(c,dt){
  tiltCalc(c,dt);
  const f=clamp((keys.KeyW?1:0)-(keys.KeyS?1:0)-tv.y,-1,1),s=c.steer,sp0=Math.abs(c.v);
  const want=keys.Space&&f>0&&c.v>7;c.wh=c.wh||0;c.wh+=((want?.75:0)-c.wh)*Math.min(1,3*dt);
  if(c.wh>.6){c.whT=(c.whT||0)+dt;if(c.whT>2.4){throwRider(c,6,true);return}}else c.whT=0;
  driveCar(c,dt,f,s*1.25,false,keys.ShiftLeft||keys.ShiftRight);if(P.car!==c)return;
  c.lean=(c.lean||0)+(clamp(-s*Math.min(sp0/18,1)*.6,-.6,.6)-(c.lean||0))*Math.min(1,6*dt);
  const m=c.mesh;m.position.set(c.x,c.y,c.z);m.rotation.set(-(c.pt||0),c.h,c.lean+(c.rl||0));m.pivot.rotation.x=-c.wh;m.bars.rotation.y=-s*.45;
  const r=c.v*dt/.38;for(const w of m.wheels)w.rotation.x+=r;
}
/* ---------- lancha ---------- */
function ejectWater(c,msg){if(P.car===c){P.car=null;P.mesh.visible=true;P.x=c.x+3;P.z=c.z;P.y=SEA-.8;P.vy=0;P.air=30}say(msg)}
function updBoat(c,dt){
  const m=c.mesh;
  if(c.sink){c.sink+=dt;c.y-=dt*1.2;m.rotation.z+=dt*.3;m.position.set(c.x,c.y,c.z);if(c.sink>6)removeCar(c);return}
  if(c.dead){c.dt=(c.dt||0)+dt;if(c.dt>6)removeCar(c);return}
  const pl=c.kind==='player',f=pl?clamp((keys.KeyW?1:0)-(keys.KeyS?1:0)-tv.y,-1,1):0,s=pl?c.steer:0,boost=pl&&(keys.ShiftLeft||keys.ShiftRight),mx=c.t.max*(boost?1.3:1);
  if(f>0)c.v+=f*c.t.acc*dt*(1-clamp(c.v/mx,0,1)*.8);else if(f<0)c.v+=f*c.t.acc*.7*dt;
  c.v-=c.v*(f?.15:.5)*dt;c.v=clamp(c.v,-6,mx);c.h-=s*dt*.9*clamp(c.v/6,-1,1);
  const ox=c.x,oz=c.z;c.x+=Math.sin(c.h)*c.v*dt;c.z+=Math.cos(c.h)*c.v*dt;
  if(gh(c.x,c.z)>SEA-.4){c.x=ox;c.z=oz;c.v*=-.25}
  c.y=SEA+.05+Math.sin(performance.now()/500+c.x)*.06;
  m.position.set(c.x,c.y,c.z);m.rotation.set(-clamp(c.v*.006,0,.15),c.h,-s*clamp(c.v*.012,0,.3));
  if(pl){
    const far=farSea(c.x,c.z);
    if(far>780&&!c.w1){c.w1=1;say('Você está se afastando demais da ilha!')}
    if(far>900){c.hp-=dt*12;if(!c.w2){c.w2=1;say('O motor está falhando! Volte para a ilha!')}
      if(c.hp<=0){c.sink=.01;c.dead=1;c.kind='parked';ejectWater(c,'O barco quebrou e está afundando!');if(window.onVehicleLost)onVehicleLost(c)}}
  }
}
/* ---------- avião ---------- */
function planeCrash(c,why){
  if(c.dead)return;c.dead=1;c.dt=0;boom();c.mesh.traverse(q=>{if(q.isMesh)q.material=mat(0x1c1c1c)});
  if(P.car===c){P.car=null;P.mesh.visible=true;P.x=c.x;P.z=c.z;P.y=c.y;hurtPlayer(200);window.deathCause=why||'Morreu em um acidente aéreo'}
  if(window.onVehicleLost)onVehicleLost(c);
}
window.PLANE_INV=false;
function updPlane(c,dt){
  const m=c.mesh;
  if(c.sink){c.sink+=dt;c.y-=dt*2.2;m.position.set(c.x,c.y,c.z);if(c.sink>8)removeCar(c);return}
  if(c.dead){c.dt=(c.dt||0)+dt;m.position.set(c.x,c.y,c.z);if(c.dt>8)removeCar(c);return}
  const pl=c.kind==='player';c.thr=c.thr||0;c.pit=c.pit||0;c.roll=c.roll||0;c.vy=c.vy||0;c.v=c.v||0;
  const g0=gh(c.x,c.z),gw=Math.max(g0,SEA),air=c.y>gw+.4;
  if(pl&&!c.fail)c.thr=clamp(c.thr+((keys.KeyW?1:0)-(keys.KeyS?1:0))*dt*.45,0,1);else if(!pl)c.thr=0;
  if(c.fail)c.thr=Math.max(0,c.thr-dt*.5);
  /* analógico: X = inclinar/virar, Y = subir/descer (inversão opcional) */
  const rIn=pl?clamp((keys.KeyD?1:0)-(keys.KeyA?1:0)+tv.x,-1,1):0;
  const pIn=pl?clamp(((keys.Space||keys.ArrowUp)?1:0)-((keys.ShiftLeft||keys.ShiftRight||keys.ArrowDown)?1:0)+(PLANE_INV?tv.y:-tv.y),-1,1):0;
  /* empuxo, arrasto quadrático e gravidade ao longo da trajetória */
  const thrust=c.thr*22,drag=.0045*c.v*c.v*(1+Math.abs(c.roll)*.35),grav=9.8*Math.sin(c.pit)*(air?1:.3);
  const brake=!air?((pl&&keys.KeyS&&c.thr<.02)?9:.6):0;
  c.v=Math.max(0,c.v+(thrust-drag-grav-brake)*dt);
  /* arfagem: resposta proporcional à pressão dinâmica; auto-nivela com o analógico solto */
  const q=clamp(c.v/42,0,1.2);
  if(air){c.pit+=(pIn*.95*q-(c.pit-.03)*(.3*(1-Math.abs(pIn))))*dt*1.5;if(c.v<27)c.pit-=dt*(27-c.v)*.04}
  else if(c.v>36&&pIn>0)c.pit+=(pIn*.5-c.pit)*Math.min(1,1.5*dt);else c.pit+=(0-c.pit)*Math.min(1,5*dt);
  c.pit=clamp(c.pit,-.7,.62);
  /* rolamento -> curva coordenada */
  c.roll+=(rIn*.95-c.roll)*Math.min(1,2.2*dt);
  if(air)c.h-=(9.8*Math.tan(c.roll)/Math.max(c.v,25))*dt;
  else if(c.v>2)c.h-=rIn*dt*.7*clamp(c.v/12,0,1)*(c.v<35?1:.35);
  /* sustentação: v² e inclinação lateral; estol abaixo de ~27 m/s */
  const lift=clamp(c.v*c.v/(46*46),0,1.3)*Math.cos(c.roll);
  c.vy=(air||(c.v>36&&c.pit>.05))?Math.sin(c.pit)*c.v+(lift-1)*6-(c.fail?5:0):0;
  const cp=Math.cos(c.pit);c.x+=Math.sin(c.h)*cp*c.v*dt;c.z+=Math.cos(c.h)*cp*c.v*dt;c.y+=c.vy*dt;
  if(pl){
    const far=farSea(c.x,c.z);
    if(far>1150&&!c.w1){c.w1=1;say('Combustível baixo! Você está longe demais da ilha!')}
    if(far>1300&&!c.fail){c.fail=1;say('O motor falhou! O avião está caindo!')}
    if(c.y<60)for(const q2 of solidsAt(c.x,c.z))if(c.x>q2.x0-2&&c.x<q2.x1+2&&c.z>q2.z0-2&&c.z<q2.z1+2&&c.y<q2.h+1){planeCrash(c);return}
  }
  if(c.y<=gw+.02){
    if(g0<SEA){c.y=SEA;c.sink=.01;c.dead=1;c.kind='parked';ejectWater(c,'O avião caiu no mar!');hurtPlayer(15);if(window.onVehicleLost)onVehicleLost(c);return}
    if(air&&(c.vy<-9||c.pit<-.4||Math.abs(c.roll)>.45)){planeCrash(c);return}
    c.y=gw;c.vy=0;
  }
  m.position.set(c.x,c.y,c.z);m.rotation.set(-c.pit,c.h,c.roll);m.prop.rotation.z+=dt*(8+c.thr*50);
  for(const w of m.wheels)w.rotation.x+=c.v*dt/.3;
}
const _updCar=updCar;
function tiltCalc(c,dt){
  const out=Math.abs(c.x)>HALF-8||Math.abs(c.z)>HALF-8,f=2.2,s=Math.sin(c.h),co=Math.cos(c.h);let pitch=0,roll=0;
  if(out&&!c.dead){
    const hf=gh(c.x+s*f,c.z+co*f),hb=gh(c.x-s*f,c.z-co*f),hl=gh(c.x+co,c.z-s),hr=gh(c.x-co,c.z+s);
    pitch=Math.atan2(hf-hb,2*f);roll=Math.atan2(hl-hr,2);
    if(c.kind==='player'){c.v-=9.8*Math.sin(pitch)*dt;if(pitch>.75&&c.v>0)c.v*=Math.max(0,1-6*dt)}
    else if(c.kind==='parked'&&Math.abs(pitch)>.5)c.v-=9.8*Math.sin(pitch)*dt;
  }
  c.pt=(c.pt||0)+(pitch-(c.pt||0))*Math.min(1,8*dt);c.rl=(c.rl||0)+(roll-(c.rl||0))*Math.min(1,8*dt);
}
P.seatT=1;P.exitT=1;P.camBlend=0;
updCar=function(c,dt){
  const t=c.t;
  if(c.kind==='player')c.steer=clamp((keys.KeyD?1:0)-(keys.KeyA?1:0)+tv.x,-1,1);
  const lock=c.kind==='player'&&P.seatT<.5;
  if(lock)c.kind='parked';
  if(t.boat)updBoat(c,dt);
  else if(t.plane)updPlane(c,dt);
  else if(t.moto&&c.kind==='player'&&!c.dead)updMoto(c,dt);
  else{
    _updCar(c,dt);
    if(c.kind!=='traffic'&&c.kind!=='police'){
      tiltCalc(c,dt);const m=c.mesh;m.rotation.order='YXZ';
      if(t.moto){m.rotation.x=-(c.pt||0);m.rotation.z=(c.lean||0)+(c.rl||0)}else{m.rotation.x=-c.pt;m.rotation.z=c.rl}
    }
  }
  if(lock)c.kind='player';
};
const _enter=enterCar;
enterCar=function(c){
  if(c.fall){c.fall=0;c.lean=0;c.mesh.rotation.z=0}
  if(P.exitCar&&P.exitCar.mesh.door)P.exitCar.mesh.door.rotation.y=0;P.exitT=1;
  const from={x:P.x,y:P.y,z:P.z};_enter(c);P.seatT=0;P.seatFrom=from;P.camBlend=.5;
};
const _exit=exitCar;
exitCar=function(f){
  const c=P.car;if(c&&c.t.plane&&!f&&c.y>gh(c.x,c.z)+2){say('Não dá para sair em pleno voo!');return}
  let from=null;if(c&&c.mesh.seat){const s=c.mesh.seat,co=Math.cos(c.h),si=Math.sin(c.h);from={x:c.x+co*s.x+si*s.z,y:c.y+s.y-.68,z:c.z-si*s.x+co*s.z}}
  _exit(f);if(c&&c.t.moto)c.lean=0;
  if(c&&c.mesh.door)c.mesh.door.rotation.y=0;
  if(from&&!f){P.exitT=0;P.exitFrom=from;P.exitCar=c;P.camBlend=.5}
};
const _up=updPlayer;
updPlayer=function(dt){
  _up(dt);
  if(P.exitT<1&&!P.car){
    P.exitT=Math.min(1,P.exitT+dt/.5);const k=P.exitT*P.exitT*(3-2*P.exitT),F=P.exitFrom;
    P.mesh.position.set(F.x+(P.x-F.x)*k,F.y+(P.y-F.y)*k,F.z+(P.z-F.z)*k);
    const m=P.mesh,bend=Math.sin(k*Math.PI);m.l1.rotation.x=-1.35*(1-k);m.l2.rotation.x=-1.35*(1-k);m.l1.low.rotation.x=1.45*(1-k);m.l2.low.rotation.x=1.45*(1-k);m.a1.rotation.x=-.7*bend;m.a2.rotation.x=-.7*bend;m.body.position.y=-.12*bend;
    const d=P.exitCar&&P.exitCar.mesh&&P.exitCar.mesh.door;if(d)d.rotation.y=-Math.sin(P.exitT*Math.PI)*1.15;
    if(P.exitT>=1&&d)d.rotation.y=0;
  }
};
/* ---------- veículos fixos: aviões na pista e lanchas na marina ---------- */
const FIXED=[];
function initFixed(){
  for(const p of AIRPORT.parking.slice(0,5))FIXED.push({id:'plane',x:p.x,z:p.z,h:p.h});
  if(window.MARINA)for(const b of MARINA.boats)FIXED.push({id:'boat',x:b.x,z:b.z,h:b.h});
}
let fixT=0;
HOOKS.push(dt=>{
  if((fixT-=dt)>0)return;fixT=3;
  for(const f of FIXED){
    if(dist2(f,P)<60||cars.some(c=>c.spot===f&&!c.dead&&!c.gone))continue;
    const c=spawnCar(f.id,f.x,f.z,f.h,'parked');c.spot=f;c.fixed=1;
  }
});
/* ---------- mar: afogamento e tubarão ---------- */
let shark=null;
const nearLand=()=>{for(let a=0;a<8;a++){const an=a*.785;for(const r of[35,70])if(gh(P.x+Math.cos(an)*r,P.z+Math.sin(an)*r)>SEA)return true}return false};
function makeShark(){const g=new THREE.Group();partM([[.9,.7,3.4,0x6a7a8a,0,0,0],[.6,.5,1,0x6a7a8a,0,0,2.1],[.25,.9,.6,0x556070,0,.5,-.1],[.16,1.1,.5,0x556070,0,.1,-1.9],[1.5,.1,.6,0x556070,0,-.2,.5]],g,hmat);scene.add(g);return g}
HOOKS.push(dt=>{
  const w=!P.car&&gh(P.x,P.z)<SEA,far=farSea(P.x,P.z),nl=w?nearLand():true;
  if(w&&!nl){P.air=(P.air??30)-dt;if(P.air<10&&!P.wa){P.wa=1;say('Você está se afogando! Volte para a ilha!')}if(P.air<=0){S.hp-=12*dt;window.deathCause='Morreu afogado'}}
  else{P.air=30;P.wa=0}
  if(w&&(far>650||(!nl&&far>380))&&!shark){shark={mesh:makeShark(),x:P.x+rnd(-45,45),z:P.z+rnd(-45,45),t:0,out:0};say('Algo está nadando em sua direção...')}
  if(shark){
    if(!w){if((shark.out+=dt)>6){scene.remove(shark.mesh);shark=null;return}}else shark.out=0;
    const dx=P.x-shark.x,dz=P.z-shark.z,d=Math.hypot(dx,dz)||1,sp=d>12?9:5;shark.t+=dt;
    shark.x+=dx/d*sp*dt;shark.z+=dz/d*sp*dt;shark.mesh.position.set(shark.x,SEA-.18+Math.sin(shark.t*3)*.05,shark.z);shark.mesh.rotation.y=Math.atan2(dx,dz);
    if(w&&d<2.4&&S.hp>0){S.hp=0;window.deathCause='Devorado por um tubarão';nb(.4,.6,200,.6)}
  }
  /* marolas ao nadar */
  rippleT-=dt;if(w&&!P.car&&rippleT<=0){rippleT=.45;makeRipple(P.x,P.z)}
  for(const r of ripples.slice()){r.t+=dt;const k=r.t/1.4;r.m.scale.setScalar(1+k*5);r.m.material.opacity=.5*(1-k);if(k>=1){scene.remove(r.m);ripples.splice(ripples.indexOf(r),1)}}
});

/* ---------- animação humana melhorada: andar, correr, pular, parado e nadar ---------- */
const ripples=[];let rippleT=0;
const rippleG=new THREE.RingGeometry(.35,.55,24).rotateX(-Math.PI/2);
function makeRipple(x,z){const m=new THREE.Mesh(rippleG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}));m.position.set(x,SEA+.04,z);scene.add(m);ripples.push({m,t:0})}
animHuman=function(o,mv,dt){
  const m=o.mesh,tt=performance.now()/1000,lg=(r,v)=>{r.x+=(v-r.x)*Math.min(1,dt*14)};
  o.swim=(o===P)&&!P.car&&gh(o.x,o.z)<SEA;
  if(o.swim){
    o.ph+=(mv>.5?4.4:1.3)*dt*2.2;const ph=o.ph;
    m.l1.rotation.x=Math.sin(ph*2)*.35;m.l2.rotation.x=-Math.sin(ph*2)*.35;m.l1.low.rotation.x=m.l2.low.rotation.x=.25;
    m.a1.rotation.x=ph;m.a2.rotation.x=ph+Math.PI;m.a1.low.rotation.x=m.a2.low.rotation.x=-.35;m.body.position.y=0;
    m.position.set(o.x,SEA-.5+Math.sin(tt*3)*.04,o.z);m.rotation.set(-1.3,o.h,Math.sin(ph)*.14);return;
  }
  const walk=clamp(mv/5,0,1),run=clamp((mv-5)/5,0,1);o.ph+=mv*dt*2.2*(1+run*.2);
  const amp=.55*walk+.5*run,s=Math.sin(o.ph)*amp,idle=1-walk,k=1.1+.5*run;
  lg(m.l1,s);lg(m.l2,-s);lg(m.l1.low,Math.max(0,s)*k);lg(m.l2.low,Math.max(0,-s)*k);
  lg(m.a1,-s*.9+Math.sin(tt*1.5)*.04*idle);lg(m.a2,o.armed?-1.5:s*.9-Math.sin(tt*1.5)*.04*idle);
  lg(m.a1.low,-.3-run*.9-Math.max(0,-s)*.5);lg(m.a2.low,o.armed?-.1:-.3-run*.9-Math.max(0,s)*.5);
  if(o===P&&!P.car&&P.y>gh(P.x,P.z)+.45){lg(m.l1,-.6);lg(m.l2,.15);lg(m.l1.low,.9);lg(m.a1,-2.4);if(!o.armed)lg(m.a2,-2.4)}
  if(o.phone){m.a2.rotation.x=o.phone===2?-1.5:-2.3;m.a2.low.rotation.x=o.phone===2?-.1:-1.3}
  m.body.rotation.x+=(run*.2-m.body.rotation.x)*Math.min(1,dt*8);m.body.rotation.y+=(Math.sin(o.ph)*.1*walk-m.body.rotation.y)*Math.min(1,dt*8);
  m.body.position.y=Math.abs(Math.sin(o.ph))*(.035+.05*run)*walk+Math.sin(tt*1.8)*.02*idle;
  m.position.set(o.x,o.y,o.z);m.rotation.set(0,o.h,0);
};
