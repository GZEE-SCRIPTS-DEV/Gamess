'use strict';
const storyCast=[['Juan Santos',0],['Matheus Ferreira',1],['Davi Felipe',4],['Pedro Santiago',2]];
let activeCast=0;try{activeCast=clamp(Number(localStorage.getItem('lpc.cast'))||0,0,3)|0}catch(_){}
const castButton=document.createElement('button');castButton.id='castSwitch';castButton.hidden=true;document.body.append(castButton);
function castRefresh(){castButton.hidden=!storyActive;castButton.textContent=storyCast[activeCast][0]+' · Trocar (J)';}
function switchCast(){if(!storyActive||P.car||paused)return;const count=chapter>=4?4:chapter>=2?3:chapter>=1?2:1;if(count===1){say('Outros personagens serão liberados na história');return}activeCast=(activeCast+1)%count;S.outfit.shirt=storyCast[activeCast][1];if(!S.own.shirt.includes(S.outfit.shirt))S.own.shirt.push(S.outfit.shirt);applyOutfit();try{localStorage.setItem('lpc.cast',String(activeCast))}catch(_){}save();castRefresh();say(storyCast[activeCast][0]);}
castButton.addEventListener('click',switchCast);addEventListener('keydown',e=>{if(e.code==='KeyJ'&&!e.repeat)switchCast()});$('play').addEventListener('click',castRefresh);
