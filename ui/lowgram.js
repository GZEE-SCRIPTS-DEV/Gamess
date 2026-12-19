'use strict';
/* ---------- Lowgram melhorado: fotos com profundidade e vídeos 2D ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const KINDS=['paisagem','selfie','comida','carro','pet','meme','evento'];
const AMBK={
  paisagem:['Olha a vista da {s}!','Que pôr do sol hoje 😍','Montanha linda ⛰️','Mar calmo hoje 🌊'],
  selfie:['Bom dia, Low City!','Nova roupa 😎','Selfie na {s}','Bora que bora'],
  comida:['Almoço tá pago 🍔','Low Soda gelada 🥤','Combo do dia!','Lanchinho da tarde'],
  carro:['Meu novo carro 🚗','Rolê de moto hoje 🏍️','Olha essa máquina!','Estacionei na {s}'],
  pet:['Meu cachorro é a estrela 🐶','Passeio na {s}','Amor da minha vida'],
  meme:['Segunda-feira de novo...','Quando o saldo chega no fim do mês','Eu tentando acordar cedo'],
  evento:['Acidente na {s}! Cuidado','Trânsito parado por causa de batida','Gente, que susto!']
};
const CMTS=['Que foto linda!','kkkkk','Chamem a polícia','Onde é isso?','😱😱','Primeiro!','Fala sério','Marcou errado, hein','Que isso??'];
const MEMES=['Segunda-feira\nde novo...','Meu saldo\nno fim do mês','Eu tentando\nacordar cedo','Low City:\nnunca dorme'];
drawPhoto=function(kind,s){
  s=s||{};const k=kind==='crime'?'crime':(s.kind||pick(KINDS));
  return Object.assign({},s,{kind:k,seed:Math.random()*1e9|0,night:night>.5?1:0,cam:rnd(-10,10),video:Math.random()<(k==='crime'?.55:.35),text:pick(MEMES),street:s.street||'Low City'});
};
addPost=function(user,cap,spec,you,street){
  POSTS.unshift({user,cap,spec,street,t:tod,likes:Math.round(rnd(3,60)),rate:rnd(.1,.8),comments:Array.from({length:Math.random()*3|0},()=>pick(CMTS)),col:pick(['#e0902a','#c050d0','#2fa8c0','#3a9a5a','#d04040','#3a6ad0']),video:spec&&spec.video,you,ver:Math.random()<.2});
  if(POSTS.length>14)POSTS.pop();
  if(you){if(!(panel==='phone'&&phoneApp==='gram'))unread.gram++;toast('Lowgram · '+user+' postou algo sobre você');refreshPhone()}
  else{refreshPhone()}
  if(you&&Math.random()<.7)setTimeout(()=>zapSay('rafa','Mano, tu tá no Lowgram fazendo isso aí... 😬',[{t:'Cadê?',go:()=>zapSay('rafa','Abre o app, tá bombando.')},{t:'Deleta isso',go:()=>zapSay('rafa','Não tenho como, mano.')}]),5000);
};
updPhone=function(dt){
  if(toastT>0&&(toastT-=dt)<=0)$('toast').style.opacity=0;
  if(rafaCd>0)rafaCd-=dt;
  if(PM&&(PMT-=dt)<=0)PM=null;
  if((ambT-=dt)<=0){ambT=rnd(220,380);const q=P.car||P,st=streetAt(q.x+rnd(-80,80),q.z+rnd(-80,80)),k=pick(KINDS);
    addPost(pick(HANDLES),pick(AMBK[k]).replace('{s}',st),drawPhoto('cena',{street:st,kind:k}),false,st)}
  if((rafaT-=dt)<=0){rafaT=rnd(900,1500);const t=thread('rafa');if(!t.opts)zapSay('rafa','E aí bro! Bora num rolê mais tarde?',[{t:'Bora',go:()=>zapSay('rafa','Fechou, te chamo.')},{t:'Hoje não',go:()=>zapSay('rafa','Tranquilo, fica pra próxima.')}])}
};
function drawScene(g,w,h,sp,t){
  const r=rng(sp.seed),n=sp.night,vid=sp.video,cam=sp.cam+(vid?Math.sin(t*1.1)*16:0),bl=px=>{try{g.filter=px>0?'blur('+px+'px)':'none'}catch(e){}};
  const hz=h*.62,dof=sp.kind==='selfie'||sp.kind==='comida'?3:1.3,cols=['#b9a98e','#9fb4c7','#c9b7ad'];
  const sky=g.createLinearGradient(0,0,0,hz);sky.addColorStop(0,n?'#070b22':'#4f9be8');sky.addColorStop(1,n?'#2a2650':'#cfe4f8');g.fillStyle=sky;g.fillRect(0,0,w,h);
  if(n){g.fillStyle='#fff';for(let i=0;i<40;i++)g.fillRect(r()*w+cam*.02,r()*hz*.8,1,1)}
  g.fillStyle=n?'#e8eeff':'#fff3b0';g.beginPath();g.arc(w*(.2+r()*.6)+cam*.05,hz*.35,n?9:14,0,7);g.fill();
  bl(dof);
  for(let L=0;L<2;L++){g.fillStyle=n?(L?'#10152e':'#171c38'):(L?'#6f8fb0':'#8aa6c4');g.beginPath();g.moveTo(-20,hz);let x=-20;while(x<w+40){g.lineTo(x+cam*(.08+L*.05),hz-(25+r()*45)*(L?.7:1));x+=24+r()*30;g.lineTo(x-10+cam*(.08+L*.05),hz-8)}g.lineTo(w+40,hz);g.fill()}
  for(let x=-10;x<w+20;){const bw=14+r()*22,bh=16+r()*40;g.fillStyle=n?'#14162a':'#8d99ab';g.fillRect(x+cam*.22,hz-bh,bw,bh);if(n){g.fillStyle='#ffd98a';for(let k=0;k<4;k++)g.fillRect(x+cam*.22+r()*(bw-3),hz-bh+r()*(bh-3),2,2)}x+=bw+2}
  const hg=g.createLinearGradient(0,hz-30,0,hz);hg.addColorStop(0,'rgba(255,255,255,0)');hg.addColorStop(1,n?'rgba(60,60,110,.4)':'rgba(220,235,250,.55)');g.fillStyle=hg;g.fillRect(0,hz-30,w,30);
  bl(dof*.5);
  for(let x=-10;x<w+30;){const bw=18+r()*26,bh=24+r()*30,tree=r()<.35,cx=x+cam*.5;
    if(tree){g.fillStyle=n?'#0f2a18':'#2f7a3a';g.beginPath();g.arc(cx+8,hz-bh*.4,10+r()*6,0,7);g.fill();g.fillStyle='#4a3020';g.fillRect(cx+7,hz-bh*.4,3,bh*.4)}
    else{g.fillStyle=n?'#1c2036':cols[(r()*3)|0];g.fillRect(cx,hz-bh,bw,bh);g.fillStyle=n?'#ffd98a':'#5a6a80';for(let k=0;k<5;k++)g.fillRect(cx+3+r()*(bw-8),hz-bh+3+r()*(bh-8),3,3)}
    x+=bw+4}
  bl(0);
  g.fillStyle=n?'#26262e':'#55555c';g.fillRect(0,hz,w,h-hz);g.fillStyle=n?'#3a3a44':'#9a9aa2';g.fillRect(0,hz,w,6);
  g.fillStyle=n?'#888':'#ddd';for(let x=-40;x<w+40;x+=40)g.fillRect(x+((vid?-t*60:0)%40)+cam*.9,hz+(h-hz)*.55,22,3);
  const gy=hz+(h-hz)*.78,k=sp.kind;
  const skin='#e0b090';
  if(k==='selfie'){const cx=w/2+cam*1.2,cy=h*.52;g.fillStyle='#2a1a10';g.beginPath();g.arc(cx,cy-6,52,Math.PI,0);g.fill();g.fillStyle=skin;g.beginPath();g.arc(cx,cy,46,0,7);g.fill();g.fillStyle='#fff';g.fillRect(cx-24,cy-12,14,9);g.fillRect(cx+10,cy-12,14,9);g.fillStyle='#222';g.fillRect(cx-19,cy-10,6,6);g.fillRect(cx+15,cy-10,6,6);g.strokeStyle='#8a3a3a';g.lineWidth=3;g.beginPath();g.arc(cx,cy+12,16,.15,Math.PI-.15);g.stroke();g.fillStyle='#3a6ad0';g.fillRect(cx-60,cy+44,120,40)}
  else if(k==='comida'){g.fillStyle='#6a4a2a';g.fillRect(0,h*.5,w,h*.5);g.fillStyle='#eee';g.beginPath();g.ellipse(w/2,h*.72,70,22,0,0,7);g.fill();g.fillStyle='#d9a45a';g.beginPath();g.ellipse(w/2,h*.62,40,16,0,Math.PI,0);g.fill();g.fillStyle='#4aa040';g.fillRect(w/2-42,h*.63,84,5);g.fillStyle='#6a3a20';g.fillRect(w/2-40,h*.67,80,8);g.fillStyle='#d9a45a';g.fillRect(w/2-40,h*.74,80,8);g.fillStyle='#c33';g.fillRect(w-70,h*.55,24,40);g.fillStyle='#fff';g.fillRect(w-72,h*.53,28,5)}
  else if(k==='carro'||k==='evento'||k==='crime'){
    const cx=w/2+cam*.9,col=hex(sp.carCol||[0xd02030,0x2f6fd0,0xe8c030,0x2f9a50][sp.seed%4]);
    const car=(x,rot)=>{g.save();g.translate(x,gy);g.rotate(rot);g.fillStyle=col;g.fillRect(-46,-26,92,18);g.fillRect(-26,-40,52,16);g.fillStyle='#9fd0ee';g.fillRect(-22,-37,20,11);g.fillRect(2,-37,20,11);g.fillStyle='#111';for(const wx of[-28,28]){g.beginPath();g.arc(wx,-6,9,0,7);g.fill();g.strokeStyle='#999';g.lineWidth=1.5;g.beginPath();const a=vid?t*10:0;g.moveTo(wx+Math.cos(a)*7,-6+Math.sin(a)*7);g.lineTo(wx-Math.cos(a)*7,-6-Math.sin(a)*7);g.stroke()}g.restore()};
    if(k==='carro'){car(cx,0);if(vid){g.strokeStyle='rgba(255,255,255,.5)';for(let i=0;i<6;i++){g.beginPath();g.moveTo(10+i*9,gy-30+i*5);g.lineTo(60+i*9,gy-30+i*5);g.stroke()}}}
    else if(k==='evento'){car(cx-34,-.12);car(cx+38,.16);const sm=vid?t:0;for(let i=0;i<8;i++){g.fillStyle='rgba(60,60,60,'+(.5-i*.05)+')';g.beginPath();g.arc(cx+Math.sin(i+sm*2)*10,gy-50-i*14-((sm*30)%14),8+i*2,0,7);g.fill()}}
    else{if(sp.car)car(cx-40,0);figure(g,sp.car?cx+50:cx,gy+8,sp.look,sp.armed);if(sp.cops){g.fillStyle='#1a2a5a';g.fillRect(34,gy-34,12,34);g.fillStyle=skin;g.beginPath();g.arc(40,gy-40,6,0,7);g.fill()}
      if(vid&&Math.floor(t*4)%2){g.fillStyle='rgba(60,80,255,.18)';g.fillRect(0,0,w/2,h)}else if(vid){g.fillStyle='rgba(255,50,50,.18)';g.fillRect(w/2,0,w/2,h)}}
  }
  else if(k==='pet'){const cx=w/2+cam;g.fillStyle='#b07a3a';g.beginPath();g.ellipse(cx,gy-24,34,18,0,0,7);g.fill();g.beginPath();g.arc(cx+34,gy-42,14,0,7);g.fill();g.fillStyle='#7a4a1a';g.fillRect(cx+38,gy-56,6,12);g.fillStyle='#b07a3a';for(const lx of[-22,-8,10,24])g.fillRect(cx+lx,gy-12,7,14);g.save();g.translate(cx-34,gy-30);g.rotate(Math.sin(vid?t*9:1)*.6-.5);g.fillRect(-18,-3,20,6);g.restore();g.fillStyle='#111';g.fillRect(cx+40,gy-45,3,3)}
  else if(k==='meme'){g.fillStyle='#14182a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 24px sans-serif';g.textAlign='center';(sp.text||'').split('\n').forEach((l,i)=>g.fillText(l,w/2,h*.42+i*30))}
  /* primeiro plano desfocado (bokeh) */
  bl(3);g.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<5;i++){g.beginPath();g.arc(r()*w+cam*1.4,h*.9-r()*30,14+r()*18,0,7);g.fill()}bl(0);
  {const f=sp.seed%4;if(f===1){g.fillStyle='rgba(255,170,60,.12)';g.fillRect(0,0,w,h)}else if(f===2){g.fillStyle='rgba(60,120,255,.12)';g.fillRect(0,0,w,h)}else if(f===3){g.fillStyle='rgba(120,90,40,.18)';g.fillRect(0,0,w,h)}
   const sh=g.createRadialGradient(w*.5,gy+6,2,w*.5,gy+6,60);sh.addColorStop(0,'rgba(0,0,0,.22)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.fillRect(0,gy-10,w,40)}
  const vg=g.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,h*.85);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=vg;g.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){g.fillStyle='rgba(255,255,255,'+r()*.07+')';g.fillRect(r()*w,r()*h,1,1)}
  g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,h-16,w,16);g.fillStyle='#fff';g.font='bold 10px sans-serif';g.textAlign='left';g.fillText('◉ '+sp.street,6,h-5);g.textAlign='right';g.fillText('Lowgram',w-6,h-5);
  if(vid){g.fillStyle='#e22';g.beginPath();g.arc(14,14,5,0,7);g.fill();g.fillStyle='#fff';g.textAlign='left';g.fillText('0:'+String(Math.floor(t)%60).padStart(2,'0'),24,18)}
}
let vidRaf=0;
function paintFeed(){
  cancelAnimationFrame(vidRaf);
  const cs=[...document.querySelectorAll('#phone canvas.ph')];
  cs.forEach(c=>{const p=POSTS[+c.dataset.i];if(p)drawScene(c.getContext('2d'),c.width,c.height,p.spec,0)});
  const vs=cs.filter(c=>c.dataset.v==='1').slice(0,3);if(!vs.length)return;
  let last=-Infinity;
  const loop=t=>{if(panel!=='phone'||phoneApp!=='gram')return;if(t-last<1000/15||document.hidden){vidRaf=requestAnimationFrame(loop);return}last=t;vs.forEach(c=>{const p=POSTS[+c.dataset.i];if(p)drawScene(c.getContext('2d'),c.width,c.height,p.spec,t/1000)});vidRaf=requestAnimationFrame(loop)};
  vidRaf=requestAnimationFrame(loop);
}
