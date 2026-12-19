'use strict';
// Trânsito local, com limite de veículos e retorno em baixa velocidade.
const coastLength=[0];
for(let i=1;i<coastPath.length;i++)coastLength.push(coastLength[i-1]+dist2(coastPath[i],coastPath[i-1]));
const coastTotal=coastLength[coastLength.length-1];
function coastLane(s,dir){
 s=clamp(s,0,coastTotal);let i=1;while(i<coastLength.length-1&&coastLength[i]<s)i++;
 const a=coastPath[i-1],b=coastPath[i],l=coastLength[i]-coastLength[i-1],t=(s-coastLength[i-1])/l,dx=(b.x-a.x)/l*dir,dz=(b.z-a.z)/l*dir;
 return {x:a.x+(b.x-a.x)*t-dz*3,z:a.z+(b.z-a.z)*t+dx*3,h:Math.atan2(dx,dz),dx,dz};
}
const coastOldUpdate=updCar;
updCar=function(c,dt){
 if(c.kind!=='traffic'||!c.coast||c.dead){coastOldUpdate(c,dt);return;}
 if(dist2(c,P)>190){removeCar(c);return;}
 const q=c.coast,old=coastLane(q.s,q.dir);let blocked=false;
 for(const o of [...cars,...peds,P]){if(o===c||o.dead||o===P&&P.car)continue;const x=o.x-c.x,z=o.z-c.z,f=x*old.dx+z*old.dz;if(f>0&&f<10&&Math.abs(-x*old.dz+z*old.dx)<2.6){blocked=true;break;}}
 const remaining=q.dir>0?coastTotal-q.s:q.s;
 c.sp+=( (blocked?0:Math.min(11,3+remaining*.5))-c.sp)*Math.min(1,3*dt);
 q.s=clamp(q.s+q.dir*c.sp*dt,0,coastTotal);
 if(remaining<.15&&!blocked){q.dir*=-1;c.sp=2;}
 const n=coastLane(q.s,q.dir),k=Math.min(1,5*dt);c.x+=(n.x-c.x)*k;c.z+=(n.z-c.z)*k;c.h=lerpA(c.h,n.h,Math.min(1,3*dt));c.y=gh(c.x,c.z);c.v=c.sp;
 c.mesh.visible=dist2(c,P)<140;c.mesh.position.set(c.x,c.y,c.z);c.mesh.rotation.y=c.h;carHits(c);
 if(c.mesh.wheels)for(const w of c.mesh.wheels)w.rotation.x+=c.v*dt/.42;
};
let coastSpawnTimer=0;
HOOKS.push(dt=>{
 if((coastSpawnTimer-=dt)>0)return;coastSpawnTimer=3;
 if(!coastPath.some(p=>dist2(p,P)<115)||cars.filter(c=>c.coast&&c.kind==='traffic'&&!c.dead).length>=4)return;
 const s=10+Math.random()*(coastTotal-20),dir=Math.random()<.5?1:-1,p=coastLane(s,dir);
 if(dist2(p,P)<35||dist2(p,P)>135||cars.some(c=>dist2(c,p)<18))return;
 const c=spawnCar(pick(['hatch','sedan','sport']),p.x,p.z,p.h,'traffic');c.coast={s,dir};c.y=gh(p.x,p.z);c.mesh.position.set(c.x,c.y,c.z);
});
