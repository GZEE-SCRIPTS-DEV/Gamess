'use strict';
/* ---------- grade de colisão ---------- */
const GC=32,grid=new Map(),NONE=[];
for(const q of solids){const i0=Math.floor((q.x0-3)/GC),i1=Math.floor((q.x1+3)/GC),j0=Math.floor((q.z0-3)/GC),j1=Math.floor((q.z1+3)/GC);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=(i+80)*300+j+80;let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(q)}}
const solidsAt=(x,z)=>grid.get((Math.floor(x/GC)+80)*300+Math.floor(z/GC)+80)||NONE;
/* sala em que o ponto está (para piso interno) */
const RMG=new Map();for(const r of rooms){for(let i=Math.floor(r.x0/GC);i<=Math.floor(r.x1/GC);i++)for(let j=Math.floor(r.z0/GC);j<=Math.floor(r.z1/GC);j++){const k=(i+80)*300+j+80;let a=RMG.get(k);if(!a)RMG.set(k,a=[]);a.push(r)}}
const roomAt=(x,z)=>{const a=RMG.get((Math.floor(x/GC)+80)*300+Math.floor(z/GC)+80);if(a)for(const r of a)if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1)return r;return null};

/* ---------- céu ---------- */
const sunM=new THREE.Mesh(new THREE.SphereGeometry(14,12,8),new THREE.MeshBasicMaterial({color:0xfff2b0,fog:false})),moonM=new THREE.Mesh(new THREE.SphereGeometry(9,12,8),new THREE.MeshBasicMaterial({color:0xdfe8ff,fog:false}));
const starG=new THREE.BufferGeometry(),spv=[];
for(let i=0;i<500;i++){const a=rnd(0,6.283),b=Math.acos(rnd(.05,1));spv.push(270*Math.sin(b)*Math.cos(a),270*Math.cos(b),270*Math.sin(b)*Math.sin(a))}
starG.setAttribute('position',new THREE.Float32BufferAttribute(spv,3));
const stars=new THREE.Points(starG,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));
scene.add(sunM,moonM,stars);

/* ---------- mapa estático: ilha, montanhas, mar, ruas, diagonais, aeroporto ---------- */
const MAPR=2200,MS=.4,MB=document.createElement('canvas');MB.width=MB.height=MAPR*2*MS;
(function(){
  const g=MB.getContext('2d'),k=MS,o=MAPR;
  g.fillStyle='#14507a';g.fillRect(0,0,MB.width,MB.height);
  for(let x=-MAPR;x<MAPR;x+=10)for(let z=-MAPR;z<MAPR;z+=10){const h=terrainH(x+5,z+5);
    if(h<SEA-6)continue;g.fillStyle=h<SEA?'#2a7fb0':h<.9?'#d8c98a':h<46?'#3f8a45':h<125?'#7a7468':'#f0f0f5';g.fillRect((x+o)*k,(z+o)*k,10*k+.6,10*k+.6)}
  g.strokeStyle='#5a5a60';g.lineCap='butt';
  for(let i=0;i<=N;i++){g.lineWidth=RWX[i]*k;g.beginPath();g.moveTo((XS[i]+o)*k,(ZS[0]-8+o)*k);g.lineTo((XS[i]+o)*k,(ZS[N]+8+o)*k);g.stroke();g.lineWidth=RWZ[i]*k;g.beginPath();g.moveTo((XS[0]-8+o)*k,(ZS[i]+o)*k);g.lineTo((XS[N]+8+o)*k,(ZS[i]+o)*k);g.stroke()}
  g.strokeStyle='#6a6a72';for(const d of DIAGS){g.lineWidth=d.w*k;g.beginPath();g.moveTo((d.x0+o)*k,(d.z0+o)*k);g.lineTo((d.x1+o)*k,(d.z1+o)*k);g.stroke()}
  g.lineWidth=14*k;g.strokeStyle='#5a5a60';g.beginPath();g.moveTo((HWX+o)*k,(HALF+o)*k);g.lineTo((HWX+o)*k,(AP.z0+o)*k);g.stroke();
  g.strokeStyle='#5a5a60';g.lineWidth=12*k;g.beginPath();coastPath.forEach((p,i)=>i?g.lineTo((p.x+o)*k,(p.z+o)*k):g.moveTo((p.x+o)*k,(p.z+o)*k));g.stroke();g.fillStyle='#2b2b33';for(const p of coastBuildings)g.fillRect((p.x-6+o)*k,(p.z-5+o)*k,12*k,10*k);
  g.fillStyle='#2b2b33';for(const f of foots)g.fillRect((f.x-f.w/2+o)*k,(f.z-f.d/2+o)*k,f.w*k,f.d*k);
  g.fillStyle='#7a7c82';g.fillRect((AP.x0+o)*k,(AP.z0+o)*k,(AP.x1-AP.x0)*k,(AP.z1-AP.z0)*k);g.fillStyle='#2e2e33';g.fillRect((-400+o)*k,(760+o)*k,700*k,40*k);
})();
/* ---------- ciclo dia/noite ---------- */
const sky={d:new THREE.Color(0x8ec8ff),n:new THREE.Color(0x070b1c),o:new THREE.Color(0xff8a50),c:new THREE.Color(0x8ec8ff)};
scene.background=sky.c;
function setTime(min,px,pz){
  const a=(min/1440)*Math.PI*2-Math.PI/2,s=Math.sin(a),day=clamp((s+.15)/.4,0,1),night=1-day;
  sky.c.copy(sky.n).lerp(sky.d,day).lerp(sky.o,clamp(1-Math.abs(s)*5,0,1)*.55);scene.fog.color.copy(sky.c);
  const l=Math.hypot(Math.cos(a),s,.25),ux=Math.cos(a)/l,uy=s/l,uz=.25/l;
  sunM.position.set(px+ux*250,uy*250,pz+uz*250);moonM.position.set(px-ux*250,-uy*250,pz-uz*250);
  stars.position.set(px,0,pz);stars.material.opacity=clamp(night*1.2-.1,0,1);
  sun.position.set(px+ux*120,Math.max(uy,.15)*120,pz+uz*120);sun.target.position.set(px,0,pz);
  sun.intensity=day;hemi.intensity=.2+.5*day;wmat.emissive.setScalar(clamp(night*1.1,0,1));
  lampMat.color.lerpColors(lgray,lwarm,night);if(window.rwMat)window.rwMat.color.setRGB(.35+.65*night,.35+.6*night,.45+.4*night);
  return night;
}
