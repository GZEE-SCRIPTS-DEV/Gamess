'use strict';
/* ===== MUNDO v3: ilha orgânica, montanhas, mar, cidade irregular com diagonais, aeroporto isolado, marina ===== */
const N=18,HALF=504,CELL=56,ROAD=14;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerpA=(a,b,t)=>{const d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*t};
const mobile=matchMedia('(pointer:coarse)').matches;
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:!mobile,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));renderer.shadowMap.enabled=!mobile;
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x88aacc,120,1000);
const camera=new THREE.PerspectiveCamera(65,1,.1,1900);
const resize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};
addEventListener('resize',resize);resize();
const hemi=new THREE.HemisphereLight(0xffffff,0x556655,.6),sun=new THREE.DirectionalLight(0xffffff,1);
sun.castShadow=!mobile;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0008;
Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:300});scene.add(hemi,sun,sun.target);

/* ---------- gerador determinístico (a cidade é sempre a mesma) ---------- */
function mulberry(a){return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const LR=mulberry(20261217),lr=(a,b)=>a+LR()*(b-a),lp=a=>a[LR()*a.length|0];

/* ---------- malha viária irregular: espaçamentos e larguras variáveis ---------- */
const XS=[],ZS=[],RWX=[],RWZ=[];
for(const[PS,W]of[[XS,RWX],[ZS,RWZ]]){
  const sp=[];let sum=0;for(let i=0;i<N;i++){const v=lr(.72,1.32);sp.push(v);sum+=v}
  let x=-HALF;PS.push(x);for(let i=0;i<N;i++){x+=sp[i]/sum*HALF*2;PS.push(x)}
  for(let i=0;i<=N;i++)W.push(i===0||i===N||i%6===3?20:(LR()<.3?15:11));
}
const BX0=[],BX1=[],BZ0=[],BZ1=[];
for(let i=0;i<N;i++){BX0.push(XS[i]+RWX[i]/2);BX1.push(XS[i+1]-RWX[i+1]/2);BZ0.push(ZS[i]+RWZ[i]/2);BZ1.push(ZS[i+1]-RWZ[i+1]/2)}
const U=2,LM=HALF*2/U+3,BXI=new Int16Array(LM),BZI=new Int16Array(LM);
for(let k=0;k<LM;k++){const v=-HALF+k*U;BXI[k]=-1;BZI[k]=-1;for(let i=0;i<N;i++){if(v>=BX0[i]&&v<BX1[i])BXI[k]=i;if(v>=BZ0[i]&&v<BZ1[i])BZI[k]=i}}
const nodePos=(i,j)=>({x:XS[i],z:ZS[j]});
function blockAt(x,z){const a=BXI[((x+HALF)/U)|0],b=BZI[((z+HALF)/U)|0];return a>=0&&b>=0?{i:a,j:b,x0:BX0[a],x1:BX1[a],z0:BZ0[b],z1:BZ1[b]}:null}
/* avenidas diagonais (cortam a cidade) */
const DIAGS=[{x0:-HALF-6,z0:-HALF*.62,x1:HALF+6,z1:HALF*.3,w:18,n:'Av. Diagonal Norte'},{x0:-HALF*.4,z0:-HALF-6,x1:HALF*.7,z1:HALF+6,w:18,n:'Av. Diagonal Sul'}];
for(const d of DIAGS){d.dx=d.x1-d.x0;d.dz=d.z1-d.z0;d.len=Math.hypot(d.dx,d.dz);d.ux=d.dx/d.len;d.uz=d.dz/d.len;d.ang=Math.atan2(d.dz,d.dx)}
function diagDist(x,z,d){const px=x-d.x0,pz=z-d.z0,t=px*d.ux+pz*d.uz;if(t<-4||t>d.len+4)return 999;return Math.abs(px*d.uz-pz*d.ux)}
const onDiag=(x,z)=>{for(const d of DIAGS)if(diagDist(x,z,d)<d.w/2)return true;return false};

