'use strict';
/* ===== MUNDO: renderer, cidade procedural, luz e ciclo dia/noite ===== */
const CELL=56,N=8,ROAD=14,HALF=CELL*N/2;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerpA=(a,b,t)=>{const d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*t};
const mobile=matchMedia('(pointer:coarse)').matches;

const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:!mobile,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));
renderer.shadowMap.enabled=!mobile;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x88aacc,70,270);
const camera=new THREE.PerspectiveCamera(65,1,.1,300);
const resize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};
addEventListener('resize',resize);resize();

const hemi=new THREE.HemisphereLight(0xffffff,0x556655,.6);
const sun=new THREE.DirectionalLight(0xffffff,1);
sun.castShadow=!mobile;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0008;
Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:300});
scene.add(hemi,sun,sun.target);

const BOX=new THREE.BoxGeometry(1,1,1);
const _m={};const mat=c=>_m[c]||(_m[c]=new THREE.MeshLambertMaterial({color:c}));
const solids=[],places=[];
const nodePos=(i,j)=>({x:-HALF+i*CELL,z:-HALF+j*CELL});
/* altura do chão: calçadas ficam 0.25 acima da rua */
const gh=(x,z)=>{if(Math.abs(x)>=HALF||Math.abs(z)>=HALF)return 0;const a=(x+HALF)%CELL,b=(z+HALF)%CELL;return(a>ROAD/2&&a<CELL-ROAD/2&&b>ROAD/2&&b<CELL-ROAD/2)?.25:0};

function inst(material,list,shadow){
  const im=new THREE.InstancedMesh(BOX,material,list.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),col=new THREE.Color();
  list.forEach((o,i)=>{m.compose(new THREE.Vector3(...o.p),q,new THREE.Vector3(...o.s));im.setMatrixAt(i,m);if(o.c!=null)im.setColorAt(i,col.set(o.c))});
  im.castShadow=im.receiveShadow=!!shadow;im.frustumCulled=false;scene.add(im);return im;
}

/* chão e ruas */
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),mat(0x4f8a4a));
ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
for(let i=0;i<=N;i++)for(const ax of[0,1]){
  const r=new THREE.Mesh(BOX,mat(0x3a3a3e)),L=CELL*N+ROAD;
  r.scale.set(ax?L:ROAD,.04,ax?ROAD:L);r.position.set(ax?0:-HALF+i*CELL,.03,ax?-HALF+i*CELL:0);r.receiveShadow=true;scene.add(r);
}
/* faixas tracejadas */
const dashes=[];
for(let i=0;i<=N;i++)for(let s=-HALF;s<HALF;s+=8){
  const m=(s+HALF)%CELL;if(m<ROAD/2+2||m>CELL-ROAD/2-2)continue;
  dashes.push({p:[-HALF+i*CELL,.07,s+2],s:[.25,.02,3]},{p:[s+2,.07,-HALF+i*CELL],s:[3,.02,.25]});
}
inst(new THREE.MeshBasicMaterial({color:0xe8e8e8}),dashes,false);

/* quarteirões (calçadas) */
const walks=[];
for(let bx=0;bx<N;bx++)for(let bz=0;bz<N;bz++)walks.push({p:[-HALF+(bx+.5)*CELL,.125,-HALF+(bz+.5)*CELL],s:[CELL-ROAD,.25,CELL-ROAD],c:0x8d8d92});
inst(mat(0xffffff),walks,false);

/* texturas de janelas (cor + emissiva para a noite) */
function winTex(lit){
  const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');
  g.fillStyle=lit?'#000':'#d8d8d8';g.fillRect(0,0,64,128);
  let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let y=0;y<16;y++)for(let x=0;x<8;x++){const on=r()<.45;g.fillStyle=lit?(on?'#ffd777':'#000'):(on?'#e8d28a':'#41566e');g.fillRect(x*8+1.5,y*8+2,5,4)}
  const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;return t;
}
const wmat=new THREE.MeshLambertMaterial({map:winTex(0),emissiveMap:winTex(1),emissive:0x000000});

/* locais especiais (um por quarteirão, no lote do canto) */
const PLACES=[
  {id:'deal',n:'Concessionária',c:0x2f8fff,bx:3,bz:3,ch:'V'},{id:'gun',n:'Loja de Armas',c:0xff9030,bx:5,bz:2,ch:'A'},
  {id:'hosp',n:'Hospital',c:0xffffff,bx:1,bz:1,ch:'+'},{id:'pol',n:'Delegacia',c:0x4060ff,bx:6,bz:5,ch:'P'},
  {id:'m',n:'Missões',c:0xffd400,bx:1,bz:5,ch:'!'},{id:'m',n:'Missões',c:0xffd400,bx:4,bz:6,ch:'!'},{id:'m',n:'Missões',c:0xffd400,bx:6,bz:1,ch:'!'}
];
const blds=[],trunks=[],crowns=[],palette=[0xc9b99a,0x9fb4c7,0xd7c7c0,0xb7c4a8,0xe0d4a8,0x9aa0b0,0xc98a7a];
for(let bx=0;bx<N;bx++)for(let bz=0;bz<N;bz++){
  const cx=-HALF+(bx+.5)*CELL,cz=-HALF+(bz+.5)*CELL;
  for(const lx of[-1,1])for(const lz of[-1,1]){
    const px=cx+lx*10.5,pz=cz+lz*10.5;
    const pl=PLACES.find(p=>p.bx===bx&&p.bz===bz);
    if(pl&&lx<0&&lz<0){
      places.push({...pl,x:px,z:pz});
      const pad=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.4,.3,16),mat(pl.c));pad.position.set(px,.35,pz);pad.receiveShadow=true;scene.add(pad);
      const pil=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,16,12,1,true),new THREE.MeshBasicMaterial({color:pl.c,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}));
      pil.position.set(px,8,pz);scene.add(pil);continue;
    }
    if(Math.random()<.14){ /* parque */
      for(let k=0;k<3;k++){const tx=px+rnd(-5,5),tz=pz+rnd(-5,5);
        trunks.push({p:[tx,1.5,tz],s:[.7,2.6,.7],c:0x6b4a2b});crowns.push({p:[tx,4.2,tz],s:[3.2,3.2,3.2],c:pick([0x2f7a3a,0x3a8a44,0x2a6e35])});
        solids.push({x0:tx-.5,x1:tx+.5,z0:tz-.5,z1:tz+.5,h:6});}
      continue;
    }
    const w=rnd(11,16.5),d=rnd(11,16.5),dist=Math.hypot(bx-3.5,bz-3.5),h=rnd(8,20)+Math.max(0,4-dist)*7;
    blds.push({p:[px,h/2+.25,pz],s:[w,h,d],c:pick(palette)});
    solids.push({x0:px-w/2,x1:px+w/2,z0:pz-d/2,z1:pz+d/2,h:h+.25});
  }
}
inst(wmat,blds,true);inst(mat(0xffffff),trunks,true);inst(mat(0xffffff),crowns,true);

/* minimapa estático (pré-renderizado) */
const MB=document.createElement('canvas');MB.width=MB.height=Math.ceil(HALF*2+80);
(function(){
  const g=MB.getContext('2d'),o=HALF+40;
  g.fillStyle='#2e5a32';g.fillRect(0,0,MB.width,MB.height);
  g.strokeStyle='#5a5a60';g.lineWidth=ROAD;
  for(let i=0;i<=N;i++){const p=o-HALF+i*CELL;g.beginPath();g.moveTo(p,o-HALF-7);g.lineTo(p,o+HALF+7);g.moveTo(o-HALF-7,p);g.lineTo(o+HALF+7,p);g.stroke()}
  g.fillStyle='#2b2b33';for(const s of solids)if(s.h>7)g.fillRect(s.x0+o,s.z0+o,s.x1-s.x0,s.z1-s.z0);
  g.font='bold 15px sans-serif';g.textAlign='center';g.textBaseline='middle';
  for(const p of places){g.fillStyle='#'+p.c.toString(16).padStart(6,'0');g.beginPath();g.arc(p.x+o,p.z+o,9,0,7);g.fill();g.fillStyle='#000';g.fillText(p.ch,p.x+o,p.z+o+1)}
})();

/* ciclo dia/noite: min = minutos do dia (0..1440) */
const sky={d:new THREE.Color(0x8ec8ff),n:new THREE.Color(0x070b1c),o:new THREE.Color(0xff8a50),c:new THREE.Color(0x8ec8ff)};
scene.background=sky.c;
function setTime(min,px,pz){
  const a=(min/1440)*Math.PI*2-Math.PI/2,s=Math.sin(a),day=clamp((s+.15)/.4,0,1);
  sky.c.copy(sky.n).lerp(sky.d,day).lerp(sky.o,clamp(1-Math.abs(s)*5,0,1)*.55);
  scene.fog.color.copy(sky.c);
  sun.position.set(px+Math.cos(a)*90,40+s*110,pz+30);sun.target.position.set(px,0,pz);
  sun.intensity=day;hemi.intensity=.2+.5*day;
  wmat.emissive.setScalar(clamp((1-day)*1.1,0,1));
  return 1-day;
}
