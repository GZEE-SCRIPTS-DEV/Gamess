'use strict';
// Campanha independente do sistema de missões livres.
const chapters=[
 ['Prólogo — Northvale','Juan Santos: Encontre Matheus perto da estação de Northvale.',3,3],
 ['Reencontro','Matheus Ferreira: Davi está esperando por nós.',6,4],
 ['Novos caminhos','Davi Felipe: Encontre Tião no centro.',9,9],
 ['O contato','Tião: Pedro chegou à cidade. Vá encontrá-lo.',12,11],
 ['Um novo começo','Pedro Santiago: Agora temos uma nova oportunidade.',15,14],
 ['Memórias de Northvale','Juan Santos: Vamos conversar sobre o que aconteceu na ilha.',14,12],
 ['A verdade','Davi Felipe: Encontrei informações sobre nossa antiga equipe.',10,12],
 ['Reconciliação','Matheus Ferreira: Precisamos decidir nosso futuro juntos.',8,8],
 ['Horizonte aberto','Pedro Santiago: A cidade é nossa nova casa.',5,7]
];
let chapter=0;try{chapter=Math.max(0,Math.min(chapters.length,Number(localStorage.getItem('lpc.story'))|0))}catch(_){}
function storyGPS(){if(chapter>=chapters.length)return;const t=storyTarget();if(!GPS||Math.hypot(GPS.x-t.x,GPS.z-t.z)>=14)setGPS(t.x,t.z)}
function storyTarget(){const c=chapters[chapter];return chapter===0?{x:NV.x-25,z:NV.z-23}:{x:XS[c[2]],z:ZS[c[3]]}}
const storyDialogues=[['Juan: Matheus, finalmente!','Matheus: Vamos sair daqui.'],['Matheus: Davi conhece a cidade.','Juan: Então vamos encontrá-lo.'],['Davi: Tião pode nos ajudar.','Juan: Vou conversar com ele.'],['Tião: Pedro está esperando vocês.','Davi: Obrigado pela informação.'],['Pedro: Precisamos entender nosso passado.','Juan: Vamos conversar.'],['Juan: Nunca esqueci Northvale.','Matheus: Nem eu.'],['Davi: Nem tudo aconteceu como imaginávamos.','Juan: Precisamos ouvir todos.'],['Matheus: Podemos começar de novo.','Davi: Concordo.'],['Pedro: Temos um futuro pela frente.','Juan: Um novo começo.']];
let checkpoint=null;try{checkpoint=JSON.parse(localStorage.getItem('lpc.checkpoint')||'null')}catch(_){}
function recordCheckpoint(){checkpoint={chapter,x:P.x,z:P.z};try{localStorage.setItem('lpc.checkpoint',JSON.stringify(checkpoint))}catch(_){}}
let sceneLines=[];let cinematic=0;const cinematicText=document.createElement('div');cinematicText.id='cinematicText';cinematicText.hidden=true;document.body.append(cinematicText);
const oldStoryCam=updCam;updCam=function(dt){if(cinematic>0){cinematic=Math.max(0,cinematic-dt);cinematicText.textContent=sceneLines[Math.min(sceneLines.length-1,Math.floor((sceneLines.length*3-cinematic)/3))]||"";const a=cinematic*.12;if(typeof dialogueActor!=="undefined"&&dialogueActor){const side=Math.floor((sceneLines.length*3-cinematic)/3)%2;camera.position.set(P.x+4.5,P.y+2.8,P.z+(side?4:-4));camera.lookAt(P.x+1.2,P.y+1.3,P.z+.5);}else{camera.position.set(P.x+Math.cos(a)*28,P.y+15,P.z+Math.sin(a)*28);camera.lookAt(P.x,P.y+2,P.z);}cinematicText.hidden=cinematic===0;return}oldStoryCam(dt)};
function storyScene(text){sceneLines=Array.isArray(text)?text:[text];cinematic=sceneLines.length*3;cinematicText.textContent=sceneLines[0];cinematicText.hidden=false;}
const storyHUD=document.createElement('div');storyHUD.id='storyHUD';storyHUD.hidden=true;document.body.append(storyHUD);
const storyMarker=new THREE.Mesh(new THREE.CylinderGeometry(2,2,.25,24),new THREE.MeshBasicMaterial({color:0x45d9ff,transparent:true,opacity:.7}));scene.add(storyMarker);storyMarker.visible=false;
let storyActive=false;
function storyRefresh(){storyHUD.hidden=!storyActive;storyMarker.visible=storyActive&&chapter<chapters.length;if(!storyActive)return;if(chapter===chapters.length){storyHUD.textContent='Campanha concluída — exploração livre';return}const c=chapters[chapter],{x,z}=storyTarget();storyMarker.position.set(x,gh(x,z)+.4,z);storyHUD.textContent=c[0]+' — '+c[1]+' • Siga o marcador azul';}
$('play').addEventListener('click',()=>{storyActive=true;if(chapter>0&&checkpoint&&checkpoint.chapter===chapter&&Number.isFinite(checkpoint.x)&&Number.isFinite(checkpoint.z)&&!Number.isFinite(S.px)){P.x=checkpoint.x;P.z=checkpoint.z;P.y=gh(P.x,P.z)}if(chapter===0){P.x=NV.x;P.z=NV.z+45;P.y=gh(P.x,P.z);P.vy=0;storyScene(["NORTHVALE — Inverno • Juan Santos","Juan: A estação deve estar logo adiante.","Juan: Matheus está esperando por mim."]);}storyRefresh();if(chapter<chapters.length){const c=chapters[chapter];storyGPS()}});
HOOKS.push(dt=>{if(!storyActive||chapter>=chapters.length||cinematic>0)return;const c=chapters[chapter],{x,z}=storyTarget();storyMarker.material.opacity=.55+.2*Math.sin(performance.now()/250);if(!P.car&&Math.hypot(P.x-x,P.z-z)<9){const completed=chapter;chapter++;if(chapter===1){P.x=XS[6];P.z=ZS[4]+25;P.y=gh(P.x,P.z);P.vy=0;storyScene([...storyDialogues[completed],"Algum tempo depois — Matheus Ferreira"]);}else{storyScene(storyDialogues[completed]);}prepareDialogueActor(completed);recordCheckpoint();try{localStorage.setItem('lpc.story',String(chapter))}catch(_){}storyRefresh();save();if(chapter<chapters.length){const n=chapters[chapter];storyGPS()}}});
