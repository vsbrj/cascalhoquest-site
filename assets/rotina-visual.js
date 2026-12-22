(() => {
  'use strict';
  const {cards,scene,round,text,rect,pdf,name,ready,loadArt,character}=window.routineArt.visual;
  const $=key=>document.getElementById('rv-'+key);
  const panel=document.getElementById('rotina-visual');
  const presets=[
    [[13,14],[40,84],[80,85]],
    [[13,14,0,16],[1,30,40],[80,0,85]],
    [[12,18,14,0,17,16],[1,37,21,50],[81,0,82,85]],
    [[12,13,14,0,24,17],[97,29,28,92],[74,81,82,0,89]]
  ];
  const tips=[
    'Mostre uma figura de cada vez. Façam os dois passos com um adulto.',
    'Demonstre o primeiro passo e convide a criança a apontar o próximo.',
    'Deixe a criança conferir a sequência. Se houver passos demais, retire alguns.',
    'Decidam juntos a ordem e quais lembretes ainda são úteis.'
  ];
  const slots=['Agora','Depois','Feito'];
  const colors=['#096242','#244f9b','#774392'];
  const drafts=new Map();
  let state;
  const create=id=>({id,label:''});
  const caption=step=>step.label.trim()||cards[step.id].name;
  function select(){
    const age=Number($('age').value),time=Number($('period').value),key=age+'-'+time;
    if(!drafts.has(key))drafts.set(key,{steps:presets[age][time].map(create),position:0});
    state=drafts.get(key);
    $('tip').textContent=tips[age];
    edit();show();
  }
  function show(){
    const {steps,position:i}=state,done=i===steps.length;
    const focus=$('focus').checked;
    $('title').textContent=name()?'Rotina de '+name():'Minha rotina';
    panel.classList.toggle('rv-contrast',$('contrast').checked);
    $('cards').replaceChildren();
    [steps[i],steps[i+1],steps[i-1]].forEach((step,j)=>{
      if(focus&&j!==(done?2:0))return;
      const div=document.createElement('div'),heading=document.createElement('strong'),label=document.createElement('span');
      div.style.setProperty('--tone',colors[j]);
      heading.textContent=slots[j];div.append(heading);
      if(step){
        const img=document.createElement('canvas');
        img.width=img.height=216;img.setAttribute('aria-hidden','true');
        scene(img.getContext('2d'),step.id,0,0,216,character(),false);
        div.append(img);
      }
      label.textContent=step?caption(step):[ 'Tudo pronto!', 'Fim da sequência', 'Ainda nenhum passo' ][j];
      div.append(label);$('cards').append(div);
    });
    $('progress').textContent=done?'Você completou os '+i+' passos!':'Passo '+(i+1)+' de '+steps.length+' · '+caption(steps[i]);
    $('next').disabled=done;
    $('back').disabled=$('reset').disabled=!i;
  }
  function edit(){
    const {steps}=state,box=$('steps');
    box.replaceChildren();
    steps.forEach((step,i)=>{
      const li=document.createElement('li'),line=document.createElement('div'),actions=document.createElement('div');
      line.className='rv-line';actions.className='rv-tools';
      const choice=document.createElement('select'),field=document.createElement('input');
      for(const card of cards)choice.add(new Option(card.name,card.id,false,card.id===step.id));
      field.type='text';field.maxLength=32;field.autocomplete='off';field.value=step.label;field.placeholder=cards[step.id].name;
      for(const [title,el] of [['Cena',choice],['Legenda',field]]){
        const label=document.createElement('label');label.textContent=title+' do passo '+(i+1);label.append(el);line.append(label);
      }
      choice.addEventListener('change',()=>{
        step.id=Number(choice.value);field.placeholder=cards[step.id].name;
        state.position=Math.min(i,state.position);show();
      });
      field.addEventListener('input',()=>{step.label=field.value;show();});
      for(const [title,delta,disabled] of [['Subir',-1,!i],['Descer',1,i===steps.length-1],['Remover',0,steps.length===2]]){
        const btn=document.createElement('button');btn.type='button';btn.textContent=title;
        btn.setAttribute('aria-label',title+' passo '+(i+1));btn.disabled=disabled;
        btn.addEventListener('click',()=>{
          steps.splice(i,1);
          if(delta)steps.splice(i+delta,0,step);
          state.position=Math.min(state.position,i,i+delta);
          edit();show();
          box.children[Math.min(i+delta,steps.length-1)].querySelector('select').focus();
        });
        actions.append(btn);
      }
      li.append(line,actions);box.append(li);
    });
    $('add').disabled=steps.length>=6;
  }

  // Uma única geometria mantém o encaixe do cartão na folha de apoio.
  const w=524,h=444,left=i=>67+548*(i%3);
  function sheet(page,steps,child,cast,mono){
    const canvas=document.createElement('canvas');canvas.width=1754;canvas.height=1240;
    const c=canvas.getContext('2d'),ink=mono?'#111':'#123d34',green=mono?'#222':'#086146';
    rect(c,0,0,1754,1240,'#fff');
    text(c,'MISSÃO CRESCER',67,73,23,800,green);
    text(c,page?'Cartões para recortar':'Minha rotina visual',67,133,56,800,ink);
    c.textAlign='right';c.font='bold 40px Arial';c.fillText(child,1510,119,655);
    scene(c,page?96:99,1540,47,142,cast,mono);
    if(!page){
      text(c,'Mova o cartão quando terminar. Se precisar, peça ajuda.',67,220,32,500,ink);
      slots.forEach((label,i)=>{
        const x=left(i),tone=mono?ink:colors[i];
        round(c,x,289,w,97,20,mono?'#eee':tone);
        text(c,label,x+w/2,338,46,700,mono?ink:'#fff','center');
        rect(c,x,400,w,h,'#fff',tone);
        text(c,['O que vou fazer?','Qual é o próximo passo?','O que já fiz?'][i],x+w/2,624,30,600,tone,'center');
      });
      round(c,67,907,1620,194,22,mono?'#fff':'#edf7ef');
      ['Coloque o primeiro cartão em “Agora” e o seguinte em “Depois”.','Terminou? Passe o cartão para “Feito” e avance o próximo para “Agora”.','Para usar de novo, troque a ordem dos cartões ou desenhe novos passos.'].forEach((s,i)=>{
        text(c,String(i+1),116,955+50*i,30,800,green,'center');text(c,s,160,955+50*i,29,500,ink);
      });
    }else{
      text(c,'Peça a um adulto para recortar nas linhas tracejadas. Use os cartões em branco para desenhar.',67,199,26,500,ink);
      for(let i=0;i<6;i++){
        const x=left(i),y=i<3?238:706,step=steps[i];
        c.save();c.strokeStyle=ink;c.lineWidth=2;c.setLineDash([12,8]);c.strokeRect(x,y,w,h);c.restore();
        if(step){
          scene(c,step.id,x+103,y+10,318,cast,mono);
          round(c,x+10,y+335,w-20,98,18,mono?'#fff':'#e9f4ee');
          const words=caption(step).split(/\s+/);
          c.font='bold 34px Arial';
          let lines=[words.join(' ')];
          if(words.length>1 && c.measureText(lines[0]).width>476){
            let best=Infinity;
            for(let k=1;k<words.length;k++){
              const pair=[words.slice(0,k).join(' '),words.slice(k).join(' ')];
              const width=Math.max(...pair.map(v=>c.measureText(v).width));
              if(width<best){lines=pair;best=width;}
            }
          }
          c.fillStyle=ink;c.textAlign='center';
          lines.forEach((v,j)=>c.fillText(v,x+w/2,y+385+(j-(lines.length-1)/2)*40,476));
        }else rect(c,x+42,y+393,w-84,2,mono?'#444':'#75938a');
      }
    }
    text(c,'missaocrescer.com.br/quadro-de-rotina/',67,1181,21,600,green);
    text(c,'A4 horizontal  •  Tamanho real (100%)  •  '+(page+1)+' / 2',1687,1181,21,600,ink,'right');
    return canvas;
  }
  async function download(){
    const btn=$('pdf'),status=$('status');
    btn.disabled=true;status.textContent='Preparando as duas folhas…';
    const args=[state.steps.map(s=>({...s})),name(),character(),$('ink').checked];
    try{
      if(!await ready&&!await loadArt())throw Error();
      const images=[];
      for(const page of [0,1]){
        const canvas=sheet(page,...args);
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95));
        images.push(new Uint8Array(await blob.arrayBuffer()));
      }
      const link=document.createElement('a');
      link.href=URL.createObjectURL(pdf(images,true));link.download='missao-crescer-rotina-visual.pdf';
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      status.textContent='PDF pronto. Imprima as folhas em tamanho real.';
      window.cbEvent?.('kit_pdf_gerado');
    }catch{status.textContent='Falha ao gerar o PDF. Confira a conexão e tente de novo.';}
    finally{btn.disabled=false;}
  }
  function init(){
    if(!panel.open)return;
    if(!state)select();else show();
  }
  $('add').addEventListener('click',()=>{
    const unused=cards.find(card=>!state.steps.some(s=>s.id===card.id));
    state.steps.push(create(unused.id));edit();show();$('steps').lastElementChild.querySelector('select').focus();
  });
  $('next').addEventListener('click',()=>{state.position++;show();if($('next').disabled)$('reset').focus();});
  $('back').addEventListener('click',()=>{state.position--;show();if(!$('back').disabled)return;$('next').focus();});
  $('reset').addEventListener('click',()=>{state.position=0;show();$('next').focus();});
  $('pdf').addEventListener('click',download);
  for(const key of ['age','period'])$(key).addEventListener('change',select);
  for(const key of ['focus','contrast'])$(key).addEventListener('change',show);
  document.getElementById('kit-child').addEventListener('input',init);
  document.getElementById('kit-cast').addEventListener('change',init);
  panel.addEventListener('toggle',init);
  function openTarget(){if(location.hash==='#rotina-visual'){panel.open=true;init();}}
  window.addEventListener('hashchange',openTarget);
  $('interactive').hidden=false;
  if(new URLSearchParams(location.search).get("idade")==="3")$("age").value="0";
  openTarget();init();ready.then(init);
})();
