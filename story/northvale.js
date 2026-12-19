'use strict';
// Região independente, fora da ilha principal.
const NV={x:1750,z:-1200,r:180};
function northHeight(x,z){const d=Math.hypot(x-NV.x,z-NV.z);return d<NV.r?2+5*(1-sstep(125,180,d)):null}
const nvGroup=new THREE.Group();scene.add(nvGroup);
function nvMesh(geo,color,x,y,z){const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);nvGroup.add(m);return m}
const nvGround=new THREE.PlaneGeometry(360,360,64,64);nvGround.rotateX(-Math.PI/2);const nvPos=nvGround.attributes.position;for(let i=0;i<nvPos.count;i++){const x=nvPos.getX(i),z=nvPos.getZ(i);nvPos.setY(i,northHeight(NV.x+x,NV.z+z)??-3)}nvGround.computeVertexNormals();nvMesh(nvGround,0xe1edf4,NV.x,0,NV.z);
// Plano superior acompanha exatamente a altura de caminhada na área central.
nvMesh(new THREE.BoxGeometry(12,.12,115),0x687783,NV.x,7.06,NV.z);
const nvRandom=mulberry(710);for(let i=0;i<65;i++){const a=nvRandom()*Math.PI*2,r=45+nvRandom()*105,x=NV.x+Math.cos(a)*r,z=NV.z+Math.sin(a)*r;if(Math.abs(x-NV.x)<12)continue;const y=northHeight(x,z);nvMesh(new THREE.CylinderGeometry(.3,.45,3,5),0x655747,x,y+1.5,z);nvMesh(new THREE.ConeGeometry(2.7,7,6),0x496c68,x,y+5,z);nvMesh(new THREE.ConeGeometry(2,4,6),0xe7f2f8,x,y+6.5,z)}
for(let i=0;i<5;i++){const x=NV.x+22,z=NV.z-45+i*22;nvMesh(new THREE.BoxGeometry(10,6,12),0x8b9eac,x,10,z);nvMesh(new THREE.ConeGeometry(8,4,4),0xf4f8fa,x,15,z).rotation.y=Math.PI/4;solids.push({x0:x-5,x1:x+5,z0:z-6,z1:z+6,h:16})}
const nvSnowGeo=new THREE.BufferGeometry(),nvSnow=new Float32Array(180*3);for(let i=0;i<nvSnow.length;i+=3){nvSnow[i]=NV.x+(nvRandom()-.5)*220;nvSnow[i+1]=8+nvRandom()*40;nvSnow[i+2]=NV.z+(nvRandom()-.5)*220}nvSnowGeo.setAttribute('position',new THREE.BufferAttribute(nvSnow,3));const nvFlakes=new THREE.Points(nvSnowGeo,new THREE.PointsMaterial({color:0xffffff,size:.35}));nvGroup.add(nvFlakes);
HOOKS.push(dt=>{if(Math.hypot(P.x-NV.x,P.z-NV.z)>220)return;for(let i=1;i<nvSnow.length;i+=3){nvSnow[i]-=dt*3;if(nvSnow[i]<8)nvSnow[i]=48}nvSnowGeo.attributes.position.needsUpdate=true});

// Atualiza a grade espacial com os edifícios criados após a inicialização.
for(const q of solids.slice(-5))for(let i=Math.floor((q.x0-3)/GC);i<=Math.floor((q.x1+3)/GC);i++)for(let j=Math.floor((q.z0-3)/GC);j<=Math.floor((q.z1+3)/GC);j++){const k=(i+80)*300+j+80;let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(q)}
// Cartografia da ilha, compartilhada entre mapa e minimapa.
{const g=MB.getContext('2d'),x=(NV.x+MAPR)*MS,z=(NV.z+MAPR)*MS;g.fillStyle='#e1edf4';g.beginPath();g.arc(x,z,NV.r*MS,0,Math.PI*2);g.fill();g.fillStyle='#687783';g.fillRect(x-6*MS,z-57.5*MS,12*MS,115*MS);g.fillStyle='#647889';for(let i=0;i<5;i++)g.fillRect(x+17*MS,z+(-51+i*22)*MS,10*MS,12*MS);g.font='bold 12px sans-serif';g.textAlign='center';g.fillStyle='#263c50';g.fillText('Northvale',x,z-65*MS)}

// Estação de Northvale: abrigo aberto e praça de chegada.
{
 const x=NV.x-25,z=NV.z-35;
 const start=solids.length;
 const block=(w,h,d,dx,dy,dz,c)=>nvMesh(new THREE.BoxGeometry(w,h,d),c,x+dx,7+dy,z+dz);
 block(18,.12,16,0,.06,0,0x8999a4);
 block(18,4,.5,0,2,-7.5,0x536674);
 for(const dx of [-8.5,8.5]){block(.5,4,15,dx,2,0,0x536674);solids.push({x0:x+dx-.25,x1:x+dx+.25,z0:z-7.5,z1:z+7.5,h:11});}
 solids.push({x0:x-9,x1:x+9,z0:z-7.75,z1:z-7.25,h:11});
 block(19,.5,17,0,4.25,0,0xeaf4fa);
 for(const dx of [-5,5]){block(4,.25,1.2,dx,.65,-5,0x856c50);block(4,.9,.2,dx,1,-5.5,0x856c50);solids.push({x0:x+dx-2,x1:x+dx+2,z0:z-5.7,z1:z-4.4,h:8.5});}
 for(const q of solids.slice(start))for(let i=Math.floor((q.x0-3)/GC);i<=Math.floor((q.x1+3)/GC);i++)for(let j=Math.floor((q.z0-3)/GC);j<=Math.floor((q.z1+3)/GC);j++){const k=(i+80)*300+j+80;let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(q)}
 for(let i=0;i<5;i++){const zz=NV.z-50+i*23;nvMesh(new THREE.CylinderGeometry(.15,.2,4,6),0x47545e,NV.x-8,9,zz);nvMesh(new THREE.BoxGeometry(.9,.3,.9),0xffe5a3,NV.x-8,11,zz);}
 const g=MB.getContext('2d');g.fillStyle='#536674';g.fillRect((x-9+MAPR)*MS,(z-8+MAPR)*MS,18*MS,16*MS);
}
