// Teste de integração isolado. Executar depois da publicação em produção.
const assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const origin='https://missaocrescer.com.br';
(async()=>{
 const home=await (await fetch(origin)).text();
 const src=home.match(/src="([^"]*assets\/lancamento.js[^"]*)"/)[1];
 const url=new URL(src,origin);
 assert.equal(url.origin,origin);
 const js=await (await fetch(url)).text();
 assert.equal(js.trim(),require('node:fs').readFileSync('assets/lancamento.js','utf8').trim());
 const els={},email='qa-p2-'+crypto.randomUUID()+'@example.com',token=crypto.randomUUID();
 const form={elements:{email:{value:email},adulto:{checked:true},website:{value:''}},reset(){},querySelectorAll(){return []},querySelector(s){return els[s]??={removeAttribute(){}}}};
 const endpoint='https://cegzfrfvllljqtkgniql.supabase.co/functions/v1/mc-lancamento';
 let pending,headers;
 const context={window:{},crypto:{randomUUID:()=>token},document:{getElementById:()=>form},location:{hash:''},fetch:(u,o)=>{
   assert.equal(u,endpoint);
   headers={...o.headers,Origin:origin};
   return pending=fetch(u,{...o,headers,redirect:'error',signal:AbortSignal.timeout(12000)});
 }};
 vm.runInNewContext(js,context);
 try{
   form.onsubmit({preventDefault(){}});
   assert.equal((await pending).status,204);
   await new Promise(resolve=>setImmediate(resolve));
   assert(els['[data-link]'].href.endsWith(token));
   console.log('OK inclusão sintética');
   await els['[data-cancel]'].onclick();
   assert.equal((await pending).status,204);
   assert(els['[data-cancel]'].hidden);
   console.log('OK cancelamento');
 }finally{
   if(headers)assert.equal((await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({action:'cancel',token})})).status,204);
 }
})().catch(e=>{console.error(e.message);process.exitCode=1});
