'use strict';
// Elenco de cena reutilizado, independente dos pedestres comuns.
const sceneActors=[0x355e91,0x62794a,0x914b45,0x75618d,0x8b7049].map(shirt=>{const mesh=makeHuman({shirt});mesh.visible=false;return mesh});
const missionCast=[0,1,4,3,3,1,2,1,3];
let actorChapter=-1,dialogueActor=null;
function placeActor(mesh,x,z,h){mesh.position.set(x,gh(x,z),z);mesh.rotation.set(0,h,0);mesh.visible=true;}
function sceneActorUpdate(dt){
 if(!storyActive){sceneActors.forEach(m=>m.visible=false);return;}
 if(cinematic>0&&dialogueActor){const m=dialogueActor;const t=performance.now()/1000;const speaking=Math.floor((sceneLines.length*3-cinematic)/3)%2===1;m.a1.rotation.x=-.15+(speaking?Math.sin(t*4)*.24:0);m.a2.rotation.x=-.2+(speaking?Math.sin(t*3)*.3:0);m.body.rotation.z=Math.sin(t*2)*.025;return;}
 if(actorChapter!==chapter||dialogueActor){sceneActors.forEach(m=>m.visible=false);dialogueActor=null;actorChapter=chapter;}
 if(chapter>=chapters.length)return;
 const target=storyTarget(),m=sceneActors[missionCast[chapter]];const x=target.x+2,z=target.z+2;placeActor(m,x,z,Math.atan2(P.x-x,P.z-z));m.visible=Math.hypot(P.x-x,P.z-z)<130;m.body.position.y=Math.sin(performance.now()/650)*.015;
}
function prepareDialogueActor(completed){sceneActors.forEach(m=>m.visible=false);dialogueActor=sceneActors[missionCast[completed]];placeActor(dialogueActor,P.x+2.5,P.z+1,Math.atan2(-2.5,-1));}
HOOKS.push(sceneActorUpdate);
