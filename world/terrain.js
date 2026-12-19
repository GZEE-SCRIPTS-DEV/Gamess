'use strict';
/* ---------- relevo: ilha de forma natural, montanhas a noroeste, praias, mar ---------- */
const SEA=-1.2,PLAT=HALF+34,AP={x0:-470,x1:330,z0:600,z1:850},HWX=-120;
const hash=(i,j)=>{const t=Math.sin(i*127.1+j*311.7)*43758.5453;return t-Math.floor(t)};
function vnoise(x,y){const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return hash(i,j)*(1-u)*(1-v)+hash(i+1,j)*u*(1-v)+hash(i,j+1)*(1-u)*v+hash(i+1,j+1)*u*v}
function fbm(x,y){let a=.5,t=0,f=1;for(let k=0;k<4;k++){t+=a*vnoise(x*f,y*f);f*=2;a*=.5}return t/.9375}
const sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const islandR=a=>1060+110*(vnoise(a*1.7+3,7)-.5)*2+60*Math.sin(a*3+1);
function flatW(x,z){
  const dx=Math.max(AP.x0-x,0,x-AP.x1),dz=Math.max(AP.z0-z,0,z-AP.z1);let w=1-sstep(0,80,Math.hypot(dx,dz));
  if(z>HALF-20&&z<AP.z0+20)w=Math.max(w,1-sstep(10,40,Math.abs(x-HWX)));
  return w;
}
function terrainH(x,z){
  if(x>504&&x<790){const t=clamp((x-504)/230,0,1),cz=ZS[9]+95*Math.sin(t*Math.PI/2);if(Math.abs(z-cz)<45&&x<755)return 0;}
  const nd=Math.hypot(x-1750,z+1200);if(nd<180)return 2+5*(1-sstep(125,180,nd));
  const m=Math.max(Math.abs(x),Math.abs(z)),d=m-PLAT;if(d<=0)return 0;
  const r=Math.hypot(x,z),ang=Math.atan2(z,x),R=islandR(ang),coast=1-sstep(R-170,R,r);
  const rr=sstep(0,160,d),sec=Math.pow(.5+.5*Math.cos(ang+2.3),2);
  const M=Math.pow(fbm(x*.0045+11,z*.0045-7),1.7)*340*rr*sec+(fbm(x*.02+3,z*.02)-.5)*8*rr;
  let h=(M+.3*sstep(0,50,d))*coast-9*(1-coast);
  const fw=flatW(x,z);if(fw>0)h*=1-fw;
  return h;
}
const farSea=(x,z)=>Math.max(Math.abs(x),Math.abs(z))-PLAT;
const BOX=new THREE.BoxGeometry(1,1,1),CONE=new THREE.ConeGeometry(.5,1,6),CYL=new THREE.CylinderGeometry(.5,.5,1,14);
const _m={};const mat=c=>_m[c]||(_m[c]=new THREE.MeshLambertMaterial({color:c}));
const solids=[],places=[],rooms=[],cashSpots=[],foots=[],shops=[],ATMS=[],CAMS=[];
/* altura do chão: calçadas .25, avenidas diagonais .31 */
const gh=(x,z)=>{
  if(x<=-HALF||x>=HALF||z<=-HALF||z>=HALF)return terrainH(x,z);
  if(onDiag(x,z))return .31;
  return BXI[((x+HALF)/U)|0]>=0&&BZI[((z+HALF)/U)|0]>=0?.25:0;
};
function inst(material,list,shadow,geo){
  if(!list.length)return null;
  const im=new THREE.InstancedMesh(geo||BOX,material,list.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),col=new THREE.Color(),Y=new THREE.Vector3(0,1,0),v=new THREE.Vector3(),s=new THREE.Vector3();
  list.forEach((o,i)=>{q.setFromAxisAngle(Y,o.r||0);m.compose(v.set(...o.p),q,s.set(...o.s));im.setMatrixAt(i,m);if(o.c!=null)im.setColorAt(i,col.set(o.c))});
  im.castShadow=im.receiveShadow=!!shadow;im.frustumCulled=false;scene.add(im);return im;
}

/* ---------- texturas procedurais ---------- */
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
function noise(g,w,h,base,amp,n){g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=(Math.random()*2-1)*amp;g.fillStyle=v>0?'rgba(255,255,255,'+v+')':'rgba(0,0,0,'+(-v)+')';g.fillRect(Math.random()*w,Math.random()*h,2,2)}}
const asphT=ctex(128,128,(g,w,h)=>noise(g,w,h,'#3b3b40',.1,3000));
const swT=ctex(128,128,(g,w,h)=>{noise(g,w,h,'#a2a2a8',.08,1500);g.strokeStyle='#7d7d84';g.lineWidth=2;for(const x of[0,64])for(const y of[0,64])g.strokeRect(x,y,64,64)});
function facade(lit){
  return ctex(256,256,g=>{
    g.fillStyle=lit?'#000':'#e6e2da';g.fillRect(0,0,256,256);
    let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
    if(!lit){g.fillStyle='#cfc9bd';for(let y=0;y<8;y++)g.fillRect(0,y*32+28,256,4)}
    for(let y=0;y<8;y++)for(let x=0;x<8;x++){
      const on=r()<.4,px=x*32+7,py=y*32+6;
      if(lit){if(on){g.fillStyle='#ffd98a';g.fillRect(px,py,18,18)}}
      else{g.fillStyle='#5c4a3a';g.fillRect(px-2,py-2,22,22);g.fillStyle=on?'#e8cf8a':'#3b5068';g.fillRect(px,py,18,18);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(px,py,18,5);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(px,py+16,18,2)}
    }
  });
}
const wmat=new THREE.MeshLambertMaterial({map:facade(0),emissiveMap:facade(1),emissive:0x000000,vertexColors:true});
const imat=new THREE.MeshLambertMaterial({vertexColors:true}),lmat=new THREE.MeshBasicMaterial({vertexColors:true});
const smat=new THREE.MeshLambertMaterial({map:swT,vertexColors:true}),rmat=new THREE.MeshLambertMaterial({map:asphT,vertexColors:true});

/* ---------- geometria mesclada ---------- */
const US=24,VS=28,mkBuf=()=>({p:[],n:[],u:[],c:[],i:[]});
function addBox(B,x,y,z,w,h,d,col,us=US,vs=VS){
  const c=new THREE.Color(col),hx=w/2,hy=h/2,hz=d/2;
  const F=[
    [[1,0,0],[[hx,-hy,hz],[hx,-hy,-hz],[hx,hy,-hz],[hx,hy,hz]],d,h],[[-1,0,0],[[-hx,-hy,-hz],[-hx,-hy,hz],[-hx,hy,hz],[-hx,hy,-hz]],d,h],
    [[0,1,0],[[-hx,hy,hz],[hx,hy,hz],[hx,hy,-hz],[-hx,hy,-hz]],w,d],[[0,-1,0],[[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz]],w,d],
    [[0,0,1],[[-hx,-hy,hz],[hx,-hy,hz],[hx,hy,hz],[-hx,hy,hz]],w,h],[[0,0,-1],[[hx,-hy,-hz],[-hx,-hy,-hz],[-hx,hy,-hz],[hx,hy,-hz]],w,h]];
  for(const[n,cs,uw,uh]of F){
    const b=B.p.length/3;
    for(let k=0;k<4;k++){B.p.push(x+cs[k][0],y+cs[k][1],z+cs[k][2]);B.n.push(n[0],n[1],n[2]);B.c.push(c.r,c.g,c.b)}
    for(const q of[[0,0],[1,0],[1,1],[0,1]])B.u.push(q[0]*uw/us,q[1]*uh/vs);
    B.i.push(b,b+1,b+2,b,b+2,b+3);
  }
}
function bufGeo(B){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));g.setIndex(B.i);return g}
function bufMesh(B,material,cast){if(!B.p.length)return null;const m=new THREE.Mesh(bufGeo(B),material);m.castShadow=cast&&!mobile;m.receiveShadow=true;scene.add(m);return m}

/* ---------- terreno e mar ---------- */
const TR=1450,TS=320,tp=[],tc=[],ti=[];
for(let j=0;j<=TS;j++)for(let i=0;i<=TS;i++){
  const x=-TR+i*(2*TR/TS),z=-TR+j*(2*TR/TS),h=terrainH(x,z),n=vnoise(x*.05,z*.05)*.12;let c;
  if(h<SEA)c=[.5-n,.47-n,.38];else if(h<.9)c=[.86-n,.79-n,.54];
  else if(h<46)c=Math.max(Math.abs(x),Math.abs(z))<PLAT?[.3,.54,.28]:[.22+n,.5-n,.24];
  else if(h<125)c=[.5+n,.47+n,.42+n];else c=[.95,.95,.98];
  tp.push(x,h,z);tc.push(c[0],c[1],c[2]);
}
for(let j=0;j<TS;j++)for(let i=0;i<TS;i++){const a=j*(TS+1)+i,b=a+1,c=a+TS+1,d=c+1;ti.push(a,c,b,b,c,d)}
const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(tp,3));tg.setAttribute('color',new THREE.Float32BufferAttribute(tc,3));tg.setIndex(ti);tg.computeVertexNormals();
const ground=new THREE.Mesh(tg,new THREE.MeshLambertMaterial({vertexColors:true}));ground.receiveShadow=true;scene.add(ground);
const waveT=ctex(128,128,(g,w,h)=>{g.fillStyle='#1f78b4';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle='rgba(255,255,255,'+Math.random()*.12+')';g.fillRect(Math.random()*w,Math.random()*h,rnd(2,10),1)}});
waveT.repeat.set(500,500);
const water=new THREE.Mesh(new THREE.PlaneGeometry(12000,12000),new THREE.MeshLambertMaterial({map:waveT,color:0x9fd0f0,transparent:true,opacity:.88}));
water.rotation.x=-Math.PI/2;water.position.y=SEA;scene.add(water);
function updWorld(dt){waveT.offset.x+=dt*.004;waveT.offset.y+=dt*.003}

/* ---------- ícones desenhados (mapa e placas) ---------- */
function drawIcon(g,type,x,y,s,col){
  g.save();g.translate(x,y);g.fillStyle=col;g.strokeStyle='#000';g.lineWidth=Math.max(1,s*.14);
  g.beginPath();g.arc(0,0,s*1.3,0,7);g.fill();g.stroke();
  g.fillStyle='#fff';const u=s/10,poly=a=>{g.beginPath();a.forEach((q,i)=>i?g.lineTo(q[0]*u,q[1]*u):g.moveTo(q[0]*u,q[1]*u));g.closePath();g.fill()};
  switch(type){
    case 'bank':poly([[-9,-2],[0,-9],[9,-2]]);for(const cx of[-6,0,6])g.fillRect((cx-1.4)*u,-1*u,2.8*u,7*u);g.fillRect(-9*u,7*u,18*u,2.4*u);break;
    case 'cloth':poly([[-3,-8],[-9,-4],[-6,0],[-4,-2],[-4,8],[4,8],[4,-2],[6,0],[9,-4],[3,-8],[0,-5]]);break;
    case 'gun':poly([[-9,-4],[7,-4],[9,-2],[9,1],[3,1],[2,8],[-3,8],[-2,1],[-9,1]]);break;
    case 'car':poly([[-9,2],[-7,-3],[-4,-6],[4,-6],[7,-3],[9,2],[9,5],[-9,5]]);g.fillStyle=col;g.fillRect(-5*u,-4.5*u,4*u,3*u);g.fillRect(1*u,-4.5*u,4*u,3*u);break;
    case 'hosp':g.fillRect(-2.5*u,-8*u,5*u,16*u);g.fillRect(-8*u,-2.5*u,16*u,5*u);break;
    case 'pol':poly([[0,-9],[8,-6],[7,2],[0,9],[-7,2],[-8,-6]]);g.fillStyle=col;g.beginPath();g.arc(0,-1*u,2.6*u,0,7);g.fill();break;
    case 'food':g.beginPath();g.arc(0,-1*u,8*u,Math.PI,0);g.fill();g.fillStyle=col;g.fillRect(-8*u,0,16*u,2.4*u);g.fillStyle='#fff';g.fillRect(-7*u,3*u,14*u,4*u);break;
    case 'star':g.fillRect(-1.6*u,-8*u,3.2*u,10*u);g.beginPath();g.arc(0,6*u,2*u,0,7);g.fill();break;
    case 'alert':poly([[0,-9],[9,7],[-9,7]]);g.fillStyle=col;g.fillRect(-1*u,-3*u,2*u,6*u);g.fillRect(-1*u,4*u,2*u,2*u);break;
    case 'wrench':g.save();g.rotate(-.8);g.fillRect(-1.5*u,-6*u,3*u,13*u);g.beginPath();g.arc(0,-6*u,4*u,0,7);g.fill();g.fillStyle=col;g.fillRect(-1.2*u,-10*u,2.4*u,5*u);g.restore();break;
    case 'shield':poly([[0,-9],[8,-6],[7,2],[0,9],[-7,2],[-8,-6]]);g.strokeStyle=col;g.lineWidth=2.2*u;g.beginPath();g.moveTo(-3.5*u,0);g.lineTo(-1*u,3*u);g.lineTo(4*u,-3.5*u);g.stroke();break;
    case 'plane':poly([[0,-9],[2,-3],[9,2],[9,4],[2,2],[1.5,7],[4,8.5],[4,9.5],[-4,9.5],[-4,8.5],[-1.5,7],[-2,2],[-9,4],[-9,2],[-2,-3]]);break;
    case 'boat':poly([[-9,1],[9,1],[6,7],[-6,7]]);g.fillRect(-.8*u,-8*u,1.6*u,9*u);poly([[1.5,-8],[8,-1],[1.5,-1]]);break;
    case 'bag':poly([[-7,-3],[7,-3],[8,8],[-8,8]]);g.strokeStyle='#fff';g.lineWidth=1.8*u;g.beginPath();g.arc(0,-3*u,3.5*u,Math.PI,0);g.stroke();break;
    case 'siren':g.beginPath();g.arc(0,2*u,6*u,Math.PI,0);g.fill();g.fillRect(-8*u,2*u,16*u,3*u);g.fillRect(-1*u,-9*u,2*u,3*u);g.fillRect(-9*u,-5*u,3*u,2*u);g.fillRect(6*u,-5*u,3*u,2*u);break;
  }
  g.restore();
}
function signTex(pl){
  const c=document.createElement('canvas');c.width=320;c.height=120;const g=c.getContext('2d'),col='#'+pl.c.toString(16).padStart(6,'0');
  g.fillStyle='#14161c';g.fillRect(0,0,320,120);g.fillStyle=col;g.fillRect(0,0,320,10);g.fillRect(0,110,320,10);
  drawIcon(g,pl.ic,58,60,34,col);g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';
  const w=pl.n.split(' ');let l1=pl.n,l2='';if(w.length>2||pl.n.length>13){const h=Math.ceil(w.length/2);l1=w.slice(0,h).join(' ');l2=w.slice(h).join(' ')}
  let fs=30;g.font='bold '+fs+'px sans-serif';const mw=Math.max(g.measureText(l1).width,g.measureText(l2).width);if(mw>190){fs=Math.floor(30*190/mw);g.font='bold '+fs+'px sans-serif'}
  g.fillText(l1,108,l2?44:60);if(l2)g.fillText(l2,108,80);
  return new THREE.CanvasTexture(c);
}

/* ---------- nomes de ruas (38 únicos) + placas corrigidas ---------- */
const BASES=['das Flores','XV de Novembro','Paulista','Sete de Setembro','da Paz','Getúlio Vargas','Santos Dumont','das Palmeiras','Independência','Tiradentes','do Comércio','Dom Pedro II','Augusta','Atlântica','Bela Vista','dos Andradas','São João','Marechal Deodoro','das Acácias','Rio Branco','Santa Luzia','Barão de Mauá','Pedro Álvares Cabral','Copacabana','Alvorada','das Orquídeas','Castro Alves','Machado de Assis','Anita Garibaldi','dos Ipês','Brasil','Presidente Vargas','Carlos Gomes','da Liberdade','Visconde de Mauá','das Hortênsias','Ouro Preto','Primavera'];
const PRE=['Rua','Av.','Rua','Travessa','Rua','Av.'];
const NS=[],EW=[];
for(let i=0;i<=N;i++){NS.push((i%4===1||i===0||i===N?'Av.':'Rua')+' '+BASES[i]);EW.push((i%4===2||i===0||i===N?'Av.':PRE[i%PRE.length])+' '+BASES[i+19])}
function streetAt(x,z){
  if(Math.abs(x)>HALF+40||Math.abs(z)>HALF+40){
    if(x>AP.x0&&x<AP.x1&&z>AP.z0&&z<AP.z1)return'Aeroporto de Low City';
    if(z>HALF&&z<AP.z0&&Math.abs(x-HWX)<30)return'Rodovia do Aeroporto';
    const h=terrainH(x,z);if(h<SEA)return'Mar aberto';if(h>30)return'Serra Lowliad';if(h<1)return'Orla de Low City';return'Estrada da Ilha';
  }
  let best=1e9,name='Low City';
  for(const d of DIAGS){const q=diagDist(x,z,d);if(q<best){best=q;name=d.n}}
  let bi=0,bd=1e9,bj=0,bz=1e9;
  for(let i=0;i<=N;i++){const q=Math.abs(x-XS[i]);if(q<bd){bd=q;bi=i}}
  for(let j=0;j<=N;j++){const q=Math.abs(z-ZS[j]);if(q<bz){bz=q;bj=j}}
  if(bd<best){best=bd;name=NS[bi]}if(bz<best){name=EW[bj]}
  return name;
}

