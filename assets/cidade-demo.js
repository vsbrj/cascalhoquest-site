(() => {
 const panel=document.querySelector('#construir');
 const lots=[...panel.querySelectorAll('[data-lote]')];
 const goods=[['Casa',60,'casa'],['Padaria',80,'loja'],['Bosque',30,'mata']];
 const buy=[...panel.querySelectorAll('[data-comprar]')];
 let selected=0, cash=100, rounds=0;
 const report=panel.querySelector('output');
 function show(msg){
  report.textContent=msg+' Saldo de '+cash+' moedas.';
  lots.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selected)));
  buy.forEach((el,i)=>el.disabled=selected<0||goods[i][1]>cash);
  panel.querySelector('[data-turno]').disabled=rounds===4;
 }
 lots.forEach((el,i)=>el.onclick=()=>{selected=i;show('Terreno '+(i+1)+' selecionado.');});
 buy.forEach((el,i)=>el.onclick=()=>{
  const [name,cost,style]=goods[i],lot=lots[selected];
  if(!lot||lot.disabled||cash<cost)return;
  lot.classList.add(style);lot.disabled=true;lot.textContent=name;cash-=cost;
  selected=lots.findIndex(x=>!x.disabled);
  show(name+' no mapa! Você usou '+cost+' moedas.'+(selected<0?' Cidade completa!':''));
 });
 panel.querySelector('[data-turno]').onclick=()=>{
  if(rounds>=4)return;
  rounds++;const income=panel.querySelectorAll('.loja').length*5;
  cash+=20+income;show('Rodada '+rounds+' de 4. Missão de exemplo aprovada, +20. Padarias, +'+income+'.');
 };
 panel.querySelector('[data-reset]').onclick=()=>{
  selected=rounds=0;cash=100;
  lots.forEach((el,i)=>{el.className='';el.disabled=false;el.textContent='Terreno '+(i+1);});
  show('Comece no terreno 1 ou escolha outro.');
 };
 panel.hidden=false;show('Terreno 1 selecionado.');
})();
