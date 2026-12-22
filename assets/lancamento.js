(() => {
 const form=document.getElementById('aviso');
 if(!form)return;
 const storage='mc.launch.code.v1';
 const anon='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNlZ3pmcmZ2bGxsanF0a2duaXFsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2NzgwMzcsImV4cCI6MjExMTI1NDAzN30.RlQnck1AjXMsG3x5C4KkB3laoM1k2_GOQU0vd82NdVk';
 const status=form.querySelector('output'),cancel=form.querySelector('[data-cancel]');
 const send=form.querySelector('[type=submit]');
 let token='';
 try{token=localStorage.getItem(storage)||'';}catch{}
 const fragment=location.hash.match(/^#cancelar-([0-9a-f-]{36})$/);
 if(fragment){token=fragment[1];history.replaceState(null,'','#aviso');form.scrollIntoView();}
 function refresh(){
  cancel.hidden=!token;
  send.hidden=!!token;
  form.querySelectorAll('label').forEach(x=>x.hidden=!!token);
  const link=form.querySelector('[data-link]');
  link.hidden=!token;
  if(token)link.href='./#cancelar-'+token;
  else link.removeAttribute('href');
 }
 refresh();
 if(token)status.textContent='Há um pedido de inscrição neste navegador. Use o botão abaixo para cancelar.';
 async function run(remove){
  if(send.disabled||(!remove&&token))return;
  send.disabled=cancel.disabled=true;
  status.textContent='Aguarde…';
  const code=remove?token:crypto.randomUUID();
  try{
   const response=await fetch('https://cegzfrfvllljqtkgniql.supabase.co/functions/v1/mc-lancamento',{
    method:'POST',headers:{'Content-Type':'application/json',apikey:anon,Authorization:'Bearer '+anon},
    body:JSON.stringify(remove?{action:'cancel',token:code}:{action:'join',email:form.elements.email.value,consent:form.elements.adulto.checked,website:form.elements.website.value,token:code})
   });
   if(response.status!==204)throw Error();
   if(!remove)window.cbEvent?.('pedido_aviso');
   token=remove?'':code;
   try{if(remove)localStorage.removeItem(storage);else localStorage.setItem(storage,token);}catch{}
   form.reset();refresh();
   status.textContent=remove?'Pedido de cancelamento processado.':'Pedido recebido. Se for uma nova inscrição, guarde o link de cancelamento abaixo.';

  }catch{status.textContent='Não foi possível confirmar seu pedido. Tente novamente mais tarde.';}
  finally{send.disabled=cancel.disabled=false;}
 }
 form.onsubmit=e=>{e.preventDefault();run(false);};
 cancel.onclick=()=>run(true);
 form.hidden=false;
})();
