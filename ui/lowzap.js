'use strict';
/* ---------- Lowzap: contatos de serviço (seguradora e mecânico) ---------- */
CONTACTS.seguro={n:'Low Motors Seguros',c:'#2f8fff'};CONTACTS.mec={n:'Mecânico Zé',c:'#9aa0aa'};
function svcMenu(cid){
  const t=thread(cid),o=[];
  if(cid==='seguro'){
    for(const e of S.garage)if(e.status==='wreck')o.push({t:`Recuperar ${CARS[e.id].n} (${money(claimFee(e))})`,go:()=>zapSay('seguro',`A taxa para recuperar seu ${CARS[e.id].n} é ${money(claimFee(e))}. Confirma?`,[{t:'Confirmar',go:()=>{if(S.money<claimFee(e)){zapSay('seguro','Saldo insuficiente.');svcMenu('seguro');return}claim(e);zapSay('seguro','Pronto! Seu veículo foi recuperado e está no pátio da seguradora.');svcMenu('seguro')}},{t:'Cancelar',go:()=>svcMenu('seguro')}])});
    for(const e of S.garage)if(e.status==='ok'&&!e.ins)o.push({t:`Contratar seguro: ${CARS[e.id].n}`,go:()=>{const pr=Math.round(CARS[e.id].price*.08+200);zapSay('seguro',`O seguro do ${CARS[e.id].n} custa ${money(pr)}. Fechamos?`,[{t:'Fechar',go:()=>{if(pay(pr)){e.ins=1;save();zapSay('seguro','Seguro ativado!')}else zapSay('seguro','Saldo insuficiente.');svcMenu('seguro')}},{t:'Agora não',go:()=>svcMenu('seguro')}])}});
    o.push({t:'Quais são os planos?',go:()=>{zapSay('seguro','Cobrimos colisão, explosão e afundamento. Recuperação: 15% do valor do veículo.');svcMenu('seguro')}});
  }else{
    for(const e of S.garage){if(e.status!=='ok')continue;o.push({t:e.tracker?`Trazer ${CARS[e.id].n} até mim ($150)`:`${CARS[e.id].n}: sem rastreador`,go:()=>{if(!e.tracker)zapSay('mec','Sem rastreador eu não acho o carro. Instale na oficina!');else{zapSay('mec','Beleza, levo até você.');callMechanic(e)}svcMenu('mec')}})}
    o.push({t:'Quanto custa o serviço?',go:()=>{zapSay('mec','Entrega: $150. Rastreador: $350 na oficina.');svcMenu('mec')}});
  }
  t.opts=o;refreshPhone();
}
function svcInit(){for(const cid of['seguro','mec']){const t=thread(cid);if(!t.msgs.length)t.msgs.push({f:'n',t:cid==='seguro'?'Olá! Aqui é a Low Motors Seguros. Como posso ajudar?':'E aí, aqui é o Zé da oficina. Precisa de entrega do seu veículo?'});svcMenu(cid)}}

