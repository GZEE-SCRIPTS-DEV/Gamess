'use strict';
/* ---------- aeroporto isolado, com cerca e portão ---------- */
const AIRPORT={parking:[],cx:-70,runway:{x0:-400,x1:300,z:780}};
{
  const A=mkBuf(),AL=mkBuf();E=mkBuf();I=A;L=AL;SW=mkBuf();
  addBox(A,-70,.06,725,AP.x1-AP.x0-30,.1,250,0x6a6c70);   // grande pátio de concreto
  addBox(A,-50,.08,780,700,.12,40,0x2e2e33);                  // pista
  addBox(A,-50,.08,735,740,.12,14,0x45474c);                  // taxiway
  for(const x of[-340,-200,-60,80,220])addBox(A,x,.08,757,14,.12,46,0x45474c);   // conectores
  addBox(A,-90,.08,690,230,.12,60,0x8a8c92);                  // pátio de aeronaves
  addBox(A,-80,.07,616,150,.1,26,0x3a3a40);                   // estacionamento
  addBox(A,HWX,.05,(HALF+AP.z0)/2,14,.04,AP.z0-HALF+10,0x3a3a40);addBox(A,HWX,.05,AP.z0+10,24,.04,22,0x3a3a40);
  const rt=document.createElement('canvas');rt.width=1400;rt.height=80;{const g=rt.getContext('2d');g.fillStyle='#2e2e33';g.fillRect(0,0,1400,80);g.fillStyle='#fff';
    for(let x=140;x<1260;x+=60)g.fillRect(x,38,32,4);g.fillRect(0,3,1400,3);g.fillRect(0,74,1400,3);
    for(const x0 of[24,1352])for(let k=0;k<8;k++)g.fillRect(x0,10+k*8.4,24,4);
    g.font='bold 30px sans-serif';g.textAlign='center';g.save();g.translate(90,40);g.rotate(Math.PI/2);g.fillText('09',0,10);g.restore();g.save();g.translate(1310,40);g.rotate(-Math.PI/2);g.fillText('27',0,10);g.restore()}
  const rwm=new THREE.Mesh(new THREE.PlaneGeometry(700,40),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(rt)}));rwm.rotation.x=-Math.PI/2;rwm.position.set(-50,.16,780);scene.add(rwm);
  /* terminal */
  const tb=makeBuilding(-80,652,100,32,13,0xbfd4e8,3,'escritorio',{...PLACES.find(p=>false)||{c:0x8fb0ff,ic:'plane',n:'Aeroporto Internacional de Low City'}});
  const tp_={id:'hangar',ic:'plane',n:'Aeroporto Internacional de Low City',c:0x8fb0ff,x:-80,z:652,out:0,brand:'LMOT',bi:-1,bj:-1};places.push(tp_);pad(tp_,-80,652,.5);
  /* torre de controle */
  addBox(A,30,23,652,6,46,6,0xd8dce4);addBox(A,30,47,652,12,5,12,0x6ab0d8);addBox(A,30,50.5,652,13,1.2,13,0xd8dce4);solids.push({x0:27,x1:33,z0:649,z1:655,h:46});
  /* hangares abertos para a pista */
  for(const hx of[-330,-285,-240]){const z=692,hw=40,hd=36;
    addBox(A,hx,8,z-hd/2+.5,hw,16,1,0x8a96a6);addBox(A,hx-hw/2+.5,8,z,1,16,hd,0x8a96a6);addBox(A,hx+hw/2-.5,8,z,1,16,hd,0x8a96a6);addBox(A,hx,16.3,z,hw+1,.6,hd+1,0x6a7684);addBox(A,hx,.12,z,hw-1,.1,hd-1,0x7a7c82);
    solids.push({x0:hx-hw/2,x1:hx+hw/2,z0:z-hd/2,z1:z-hd/2+1,h:16},{x0:hx-hw/2,x1:hx-hw/2+1,z0:z-hd/2,z1:z+hd/2,h:16},{x0:hx+hw/2-1,x1:hx+hw/2,z0:z-hd/2,z1:z+hd/2,h:16});
    AIRPORT.parking.push({x:hx,z:700,h:0})}
  for(const px of[-150,-100,-50,0])AIRPORT.parking.push({x:px,z:700,h:0});
  /* cerca perimetral com portão */
  const fp=[],fr=[];const fx0=AP.x0+10,fx1=AP.x1-10,fz0=AP.z0+10,fz1=AP.z1-10;
  const side=(ax,az,bx,bz,gate)=>{const len=Math.hypot(bx-ax,bz-az),n=Math.floor(len/8),ux=(bx-ax)/len,uz=(bz-az)/len;
    for(let k=0;k<=n;k++){const x=ax+ux*k*8,z=az+uz*k*8;if(gate&&Math.abs(x-HWX)<11)continue;fp.push({p:[x,1.3,z],s:[.25,2.6,.25],c:0x666a72})}
    for(const y of[.6,1.4,2.2]){if(gate){const a=Math.min(ax,bx),b=Math.max(ax,bx);fr.push({p:[(a+HWX-11)/2,y,az],s:[HWX-11-a,.08,.12],c:0x9a9ea6},{p:[(HWX+11+b)/2,y,az],s:[b-HWX-11,.08,.12],c:0x9a9ea6})}
      else fr.push({p:[(ax+bx)/2,y,(az+bz)/2],s:[Math.abs(bx-ax)||.12,.08,Math.abs(bz-az)||.12],c:0x9a9ea6})}
    if(gate){solids.push({x0:fx0,x1:HWX-11,z0:az-.3,z1:az+.3,h:2.6},{x0:HWX+11,x1:fx1,z0:az-.3,z1:az+.3,h:2.6})}
    else solids.push({x0:Math.min(ax,bx)-.3,x1:Math.max(ax,bx)+.3,z0:Math.min(az,bz)-.3,z1:Math.max(az,bz)+.3,h:2.6})};
  side(fx0,fz0,fx1,fz0,true);side(fx0,fz1,fx1,fz1,false);side(fx0,fz0,fx0,fz1,false);side(fx1,fz0,fx1,fz1,false);
  inst(mat(0xffffff),fp,false);inst(mat(0xffffff),fr,false);
  /* luzes de pista, tanques, biruta */
  const rl=[];for(let x=-390;x<=290;x+=25)rl.push({p:[x,.3,760.5],s:[.5,.5,.5]},{p:[x,.3,799.5],s:[.5,.5,.5]});
  window.rwMat=new THREE.MeshBasicMaterial({color:0x777788});inst(window.rwMat,rl,false);
  for(const x of[180,205,230]){const t=new THREE.Mesh(CYL,mat(0xe8e8ee));t.scale.set(14,9,14);t.position.set(x,4.5,640);scene.add(t);solids.push({x0:x-7,x1:x+7,z0:633,z1:647,h:9})}
  addBox(A,150,4,720,.3,8,.3,0xdddddd);addBox(A,153,7.4,720,5,1.2,1.2,0xff7a2a);
  for(const [x,z] of[[-110,612],[-90,612],[-70,612],[-50,612]])addBox(A,x,.1,z,.3,.05,16,0xffffff);
  bufMesh(A,imat,true);bufMesh(AL,lmat,false);for(const c of [E,SW]){}
  /* a terminal usa buffers próprios do makeBuilding: já adicionados ao chunk temporário */
  bufMesh(E,wmat,true);
}
