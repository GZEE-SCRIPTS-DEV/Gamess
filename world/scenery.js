'use strict';
/* ---------- marina na costa leste ---------- */
{
  const a=-.28,cs=Math.cos(a),sn=Math.sin(a);let r=700;while(r<1450&&terrainH(cs*r,sn*r)>SEA+.5)r+=4;
  const sx=cs*r,sz=sn*r,px=-sn,pz=cs;
  const mp={id:'marina',ic:'boat',n:'Marina Porto Azul',c:0x40a0d0,x:cs*(r-16),z:sn*(r-16),out:1};places.push(mp);pad(mp,mp.x,mp.z,terrainH(mp.x,mp.z)+.25);
  inst(mat(0xffffff),[{p:[cs*(r+14),.5,sn*(r+14)],s:[70,.4,8],r:-a,c:0x8a6a4a},{p:[cs*(r-30),terrainH(cs*(r-30),sn*(r-30))+2,sn*(r-30)],s:[10,4,8],r:-a,c:0xd8d2c4}],true);
  window.MARINA={x:sx,z:sz,ang:a,boats:[{x:sx+cs*28+px*9,z:sz+sn*28+pz*9,h:Math.PI/2-a},{x:sx+cs*28-px*9,z:sz+sn*28-pz*9,h:Math.PI/2-a}]};
}
inst(mat(0xffffff),trunks,true);inst(mat(0xffffff),crowns,true);
/* floresta nas montanhas */
{const FT=[],FC=[],cap=mobile?700:1700;let tr=0;
  while(FT.length<cap&&tr++<16000){const x=rnd(-1400,1400),z=rnd(-1400,1400);if(Math.max(Math.abs(x),Math.abs(z))<PLAT+10||(x>AP.x0-30&&x<AP.x1+30&&z>AP.z0-30&&z<AP.z1+30))continue;const h=terrainH(x,z);if(h<1.5||h>95||fbm(x*.02,z*.02)<.38)continue;
    const t=rnd(2.4,4.2);FT.push({p:[x,h+t*.6,z],s:[.7,t*1.2,.7],c:0x5a3a22});FC.push({p:[x,h+t*1.9,z],s:[t*1.5,t*1.8,t*1.5],c:pick([0x2a6a34,0x1f5a2a,0x34763a])})}
  inst(mat(0xffffff),FT,false);inst(mat(0xffffff),FC,false,CONE)}
/* postes, árvores de rua e placas */
const poles=[],heads=[],stT=[],stC=[],brk=[];
for(let bi=0;bi<N;bi++)for(let bj=0;bj<N;bj++){
  const x0=BX0[bi],x1=BX1[bi],z0=BZ0[bj],z1=BZ1[bj];
  for(let x=x0+14;x<x1-8;x+=34)for(const z of[z0+1.1,z1-1.1]){
    if(!mobile||(x|0)%2===0){poles.push({p:[x,3.5,z],s:[.25,7,.25],c:0x444a50});heads.push({p:[x,7.1,z],s:[.9,.3,.9]})}
    const tx=x+17;if(tx<x1-6){stT.push({p:[tx,1.4,z],s:[.5,2.8,.5],c:0x5a3a22});stC.push({p:[tx,3.8,z],s:[2.8,3,2.8],c:lp([0x3a8a44,0x2f7a3a,0x4a9a3a])})}}
  for(let z=z0+14;z<z1-8;z+=34)for(const x of[x0+1.1,x1-1.1]){poles.push({p:[x,3.5,z],s:[.25,7,.25],c:0x444a50});heads.push({p:[x,7.1,z],s:[.9,.3,.9]});const tz=z+17;if(tz<z1-6){stT.push({p:[x,1.4,tz],s:[.5,2.8,.5],c:0x5a3a22});stC.push({p:[x,3.8,tz],s:[2.8,3,2.8],c:lp([0x3a8a44,0x2f7a3a])})}}
}
/* placas de rua: duas faces legíveis (sem espelhar) em cada cruzamento */
const sgn={p:[],u:[],i:[]};
{const W=512,H=1024,cw=256,ch=32,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  g.textBaseline='middle';g.textAlign='center';g.font='bold 15px sans-serif';
  for(let r=0;r<=N;r++)for(let k=0;k<2;k++){g.fillStyle='#0b6a3a';g.fillRect(k*cw,r*ch,cw,ch);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(k*cw+2,r*ch+2,cw-4,ch-4);g.fillStyle='#fff';g.fillText((k?EW:NS)[r],k*cw+cw/2,r*ch+ch/2+1)}
  const quad=(c,k,r)=>{const b=sgn.p.length/3,u0=k*cw/W,u1=(k+1)*cw/W,vt=1-r*ch/H,vb=1-(r+1)*ch/H;for(const q of c)sgn.p.push(q[0],q[1],q[2]);sgn.u.push(u0,vb,u1,vb,u1,vt,u0,vt);sgn.i.push(b,b+1,b+2,b,b+2,b+3)};
  const hw=1.7,y0=5.35,y1=5.8,y2=5.9,y3=6.35;
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
    const x=XS[i]+RWX[i]/2+1.2,z=ZS[j]+RWZ[j]/2+1.2;
    /* placa A: normal ±z, mostra a rua que cruza (EW[j]); frente +z e verso -z */
    quad([[x-hw,y2,z+.07],[x+hw,y2,z+.07],[x+hw,y3,z+.07],[x-hw,y3,z+.07]],1,j);
    quad([[x+hw,y2,z-.07],[x-hw,y2,z-.07],[x-hw,y3,z-.07],[x+hw,y3,z-.07]],1,j);
    /* placa B: normal ±x, mostra NS[i]; frente +x e verso -x */
    quad([[x+.07,y0,z+hw],[x+.07,y0,z-hw],[x+.07,y1,z-hw],[x+.07,y1,z+hw]],0,i);
    quad([[x-.07,y0,z-hw],[x-.07,y0,z+hw],[x-.07,y1,z+hw],[x-.07,y1,z-hw]],0,i);
    brk.push({p:[x,6.1,z],s:[.08,.5,.08],c:0x333333},{p:[x,5.6,z],s:[.08,.5,.08],c:0x333333});
    poles.push({p:[x,3.3,z],s:[.055,6.6,.055],c:0x3a4048});
    const sx=XS[i]-RWX[i]/2-1.2,sz=ZS[j]-RWZ[j]/2-1.2;poles.push({p:[sx,3.5,sz],s:[.25,7,.25],c:0x444a50});heads.push({p:[sx,7.1,sz],s:[.9,.3,.9]});
  }
  const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.Float32BufferAttribute(sgn.p,3));gm.setAttribute('uv',new THREE.Float32BufferAttribute(sgn.u,2));gm.setIndex(sgn.i);
  scene.add(new THREE.Mesh(gm,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)})));}
inst(mat(0xffffff),poles,false);inst(mat(0xffffff),brk,false);inst(mat(0xffffff),stT,false);inst(mat(0xffffff),stC,false,CONE);
const lampMat=new THREE.MeshBasicMaterial({color:0x777777});inst(lampMat,heads,false);
const lgray=new THREE.Color(0x777777),lwarm=new THREE.Color(0xffe6a0);

