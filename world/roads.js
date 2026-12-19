'use strict';
/* ---------- vias: asfalto, faixas, faixas de pedestre, diagonais, rotatórias ---------- */
const RD=mkBuf(),dashes=[],zebra=[],ZW=XS[N]-XS[0]+RWX[N]+4;
for(let i=0;i<=N;i++){addBox(RD,XS[i],.03,0,RWX[i],.04,ZS[N]-ZS[0]+RWZ[N]+8,0xffffff,8,8);addBox(RD,0,.03,ZS[i],ZW,.04,RWZ[i],0xffffff,8,8)}
const inCross=(arr,w,v)=>{for(let k=0;k<=N;k++)if(Math.abs(v-arr[k])<w[k]/2+3)return true;return false};
for(let i=0;i<=N;i++)for(let s=ZS[0]-8;s<ZS[N]+8;s+=9)if(!inCross(ZS,RWZ,s))dashes.push({p:[XS[i],.07,s],s:[.25,.02,3.2]});
for(let j=0;j<=N;j++)for(let s=XS[0]-8;s<XS[N]+8;s+=9)if(!inCross(XS,RWX,s))dashes.push({p:[s,.07,ZS[j]],s:[3.2,.02,.25]});
const zs=mobile?3:2;
for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
  const wx=RWX[i],wz=RWZ[j];
  for(const sx of[-1,1]){const px=XS[i]+sx*(wx/2+2.4);for(let k=-wz/2+1;k<wz/2-.5;k+=zs)zebra.push({p:[px,.07,ZS[j]+k],s:[2.6,.02,.8]})}
  for(const sz of[-1,1]){const pz=ZS[j]+sz*(wz/2+2.4);for(let k=-wx/2+1;k<wx/2-.5;k+=zs)zebra.push({p:[XS[i]+k,.07,pz],s:[.8,.02,2.6]})}
}
bufMesh(RD,rmat,false);
inst(new THREE.MeshBasicMaterial({color:0xe8e8e8}),dashes,false);inst(new THREE.MeshBasicMaterial({color:0xf2f2f2}),zebra,false);
for(const d of DIAGS){
  const t=asphT.clone();t.needsUpdate=true;t.repeat.set(d.len/8,d.w/8);
  const m=new THREE.Mesh(BOX,new THREE.MeshLambertMaterial({map:t}));m.scale.set(d.len,.3,d.w);m.position.set((d.x0+d.x1)/2,.16,(d.z0+d.z1)/2);m.rotation.y=-d.ang;m.receiveShadow=true;scene.add(m);
  const dl=[],cb=[];for(let s=6;s<d.len-6;s+=10)dl.push({p:[d.x0+d.ux*s,.33,d.z0+d.uz*s],s:[4,.02,.3],r:-d.ang});
  for(const sg of[-1,1])cb.push({p:[(d.x0+d.x1)/2-d.uz*sg*(d.w/2+.6),.3,(d.z0+d.z1)/2+d.ux*sg*(d.w/2+.6)],s:[d.len,.2,1.2],r:-d.ang,c:0xb8b8be});
  inst(new THREE.MeshBasicMaterial({color:0xeeeeee}),dl,false);inst(mat(0xffffff),cb,false);
}

