(() => {
  'use strict';
  const $ = id => document.getElementById('kit-' + id);
  // A ordem de cada grupo corresponde à sua folha de ilustrações (5 × 2).
  const groups = [
    ['Higiene','Escovar os dentes|Lavar as mãos|Tomar banho|Pentear o cabelo|Lavar o rosto|Usar o banheiro|Passar protetor solar com adulto|Cortar as unhas com adulto|Usar fio dental com ajuda|Guardar a toalha'],
    ['Manhã','Acordar|Abrir a janela com adulto|Arrumar a cama|Vestir a roupa|Tomar café da manhã|Calçar os sapatos|Preparar a mochila|Encher a garrafinha|Conferir o uniforme|Sair de casa'],
    ['Escola','Ir à escola|Fazer o dever de casa|Ler um livro|Organizar o estojo|Revisar o material|Anotar os combinados|Praticar escrita|Praticar matemática|Estudar para uma prova|Fazer uma pausa nos estudos'],
    ['Alimentação','Comer uma fruta|Beber água|Preparar um lanche com adulto|Almoçar|Jantar|Ajudar a pôr a mesa|Levar o copo à pia|Guardar o lanche|Escolher o lanche de amanhã|Experimentar um alimento'],
    ['Casa','Guardar os brinquedos|Guardar os livros|Separar roupa para lavar|Dobrar uma toalha|Organizar o quarto|Regar as plantas com adulto|Recolher a mesa|Varrer com ajuda|Guardar os jogos|Separar materiais para reciclagem'],
    ['Brincadeira','Brincar ao ar livre|Jogar bola|Pular corda|Desenhar|Montar blocos|Fazer um quebra-cabeça|Brincar de faz de conta|Jogar um jogo de mesa|Ouvir música|Dançar'],
    ['Convivência','Ajudar alguém|Cumprimentar a família|Agradecer|Pedir ajuda|Conversar sobre o dia|Esperar a sua vez|Compartilhar um brinquedo|Combinar uma brincadeira|Guardar algo emprestado|Fazer uma gentileza'],
    ['Fim de tela','Combinar o tempo de tela|Salvar o jogo|Desligar a televisão|Guardar o controle|Deixar o celular de lado|Escolher um jogo sem tela|Fazer uma pausa da tela|Combinar a última rodada|Organizar os acessórios|Iniciar outra atividade'],
    ['Noite','Vestir o pijama|Separar a roupa de amanhã|Preparar o material de amanhã|Guardar os sapatos|Escolher uma história|Ler antes de dormir|Diminuir as luzes|Arrumar o travesseiro|Conversar sobre uma conquista|Dormir no horário combinado'],
    ['Autonomia','Escolher uma pequena meta|Marcar uma tarefa feita|Organizar o próprio espaço|Escolher uma recompensa em família|Guardar moedas de brincadeira|Rever a semana|Escolher a próxima missão|Preparar a agenda|Planejar uma atividade|Celebrar o esforço']
  ];
  const cards = groups.flatMap(([group, words], g) => words.split('|').map((name, i) => ({id:g*10+i,group,name})));
  const themes = {
    forest:{ ink:'#163f35', main:'#176c51', accent:'#efb52d', light:'#e8f4e7', sky:'#d1e7e3' },
    galaxy:{ ink:'#26395a', main:'#355899', accent:'#edb63c', light:'#eaf0ff', sky:'#cdddf7' },
    ink:{ ink:'#222222', main:'#333333', accent:'#999999', light:'#ffffff', sky:'#ffffff' }
  };
  const source=document.currentScript.src;
  const sheets=groups.map(()=>new Image());
  function loadArt(){
    return Promise.all(sheets.map((img,i)=>new Promise((resolve,reject)=>{
      if(img.naturalWidth===1120 && img.naturalHeight===448)return resolve();
      img.onload=()=>img.naturalWidth===1120 && img.naturalHeight===448 ? resolve() : reject();
      img.onerror=reject;
      img.src=new URL('rotina-3d-'+i+'.webp',source).href;
    }))).then(()=>true,()=>false);
  }
  const ready=loadArt();
  const colors=['#087a92','#ad570c','#395fbc','#b54125','#237149','#8542aa','#bb3759','#4456a5','#523f99','#167053'];
  function scene(c,id,x,y,size){
    const sheet=sheets[Math.floor(id/10)];
    if(!sheet.naturalWidth)return;
    c.save();
    c.imageSmoothingQuality='high';
    c.drawImage(sheet,id%5*224,Math.floor(id%10/5)*224,224,224,x,y,size,size);
    if(mode==='ink'){
      const frame=c.getImageData(x,y,size,size),d=frame.data;
      for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=.299*d[i]+.587*d[i+1]+.114*d[i+2];
      c.putImageData(frame,x,y);
    }
    c.restore();
  }
  function round(c,x,y,w,h,r,fill){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  }
  const start = [0,1,10,12,14,16,20,21,31,40,50,60,71,73,80,85,90,91];
  const chosen = new Set(start);
  let mode = 'forest';
  const W=1240,H=1754, margin=70, gap=14, cardW=357, cardH=245;
  const dayNames=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
  const ctxs = {preview:$('preview').getContext('2d')};
  const text = (c,t,x,y,size=34,weight=700,color='#163f35',align='left') => {
    c.font=weight+' '+size+'px Arial, sans-serif'; c.fillStyle=color; c.textAlign=align; c.textBaseline='middle'; c.fillText(t,x,y);
  };
  const rect=(c,x,y,w,h,fill,stroke)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=3;c.strokeRect(x,y,w,h);}};
  function wrap(c,t,x,y,width,size,p){
    c.font='700 '+size+'px Arial, sans-serif';
    const lines=[];let line='';
    for(const word of t.split(' ')){const next=line?line+' '+word:word;if(c.measureText(next).width>width&&line){lines.push(line);line=word;}else line=next;}
    if(line)lines.push(line);
    lines.forEach((s,i)=>text(c,s,x,y+(i-(lines.length-1)/2)*size*1.12,size,700,p.ink,'center'));
  }
  function base(c,heading,sub,page){
    const p=themes[mode];
    rect(c,0,0,W,H,'#fff');
    round(c,margin,margin,W-2*margin,148,24,p.light);
    round(c,margin+14,margin+14,10,120,5,p.accent);
    round(c,W-margin-174,margin,174,148,22,'#fff');
    scene(c,[96,95,99][page-1]??91,W-margin-162,margin,148);
    text(c,'MISSÃO CRESCER',margin+44,margin+30,23,800,p.main);
    text(c,heading,margin+44,margin+80,48,800,p.ink);
    text(c,sub,margin,margin+183,25,400,p.ink);
    text(c,'Pequenas missões. Grandes mundos.',margin,H-62,22,700,p.main);
    text(c,'missaocrescer.com.br/quadro-de-rotina/  •  '+page,W-margin,H-62,19,400,p.ink,'right');
    return p;
  }
  const dashed=(c,x,y,w,h,p)=>{c.save();c.strokeStyle=p.main;c.lineWidth=2;c.setLineDash([12,9]);c.strokeRect(x,y,w,h);c.restore();};
  function taskCard(c,item,x,y,p){
    rect(c,x,y,cardW,cardH,'#fff');dashed(c,x,y,cardW,cardH,p);
    const tone=mode==='ink'?p.ink:colors[Math.floor(item.id/10)];
    scene(c,item.id,x+95,y+7,166);
    round(c,x+9,y+9,7,34,3,tone);
    c.save();c.translate(x+34,y+160);c.rotate(-Math.PI/2);text(c,item.group,0,0,18,700,tone);c.restore();
    round(c,x+8,y+175,cardW-16,62,14,p.light);
    wrap(c,item.name,x+cardW/2,y+206,cardW-30,26,p);
  }
  function panel(c,page){
    const p=base(c,'Meu mapa do dia','Escolha até quatro missões por momento. Encaixe os cartões recortados.',page);
    const moments=[['Manhã',10],['Tarde',50],['Noite',89]];
    moments.forEach(([label,icon],i)=>{
      const x=margin+i*(cardW+gap);
      round(c,x,290,cardW,98,16,p.light);scene(c,icon,x,290,98);
      text(c,label,x+cardW/2+40,339,38,800,p.ink,'center');
      for(let j=0;j<4;j++){
        const y=400+j*(cardH+gap);
        dashed(c,x,y,cardW,cardH,p);
        text(c,'Encaixe uma missão',x+cardW/2,y+cardH/2,27,400,p.main,'center');
      }
    });
    text(c,'Dia escolhido: _____________________',margin,1510,31,700,p.ink);
    text(c,'Combinado da família: ___________________________________________',margin,1583,28,400,p.ink);
  }
  function week(c,page){
    const p=base(c,'Minha aventura semanal','Escreva as missões, marque o que fez e conversem sobre o progresso.',page);
    const x=margin,y=320,side=317,dw=111,rh=118;
    rect(c,x,y,side,76,p.light,p.main);text(c,'Missão da semana',x+17,y+38,28,700,p.ink);
    dayNames.forEach((d,i)=>{rect(c,x+side+i*dw,y,dw,76,p.light,p.main);text(c,d.slice(0,3),x+side+i*dw+dw/2,y+38,28,700,p.ink,'center');});
    for(let j=0;j<8;j++){const yy=y+76+j*rh;rect(c,x,yy,side,rh,'#fff',p.main);for(let i=0;i<7;i++){rect(c,x+side+i*dw,yy,dw,rh,'#fff',p.main);rect(c,x+side+i*dw+38,yy+41,35,35,'#fff',p.main);}}
    text(c,'Nossa meta: _______________________________________________',margin,1405,29,700,p.ink);
    text(c,'O que ficou mais fácil? ______________________________________',margin,1487,29,700,p.ink);
    text(c,'Recompensa combinada: ______________________________________',margin,1569,29,700,p.ink);
  }
  function tags(c,page){
    const p=base(c,'Dias e pequenas conquistas','Recorte as etiquetas. Use os espaços em branco para criar suas próprias missões.',page);
    dayNames.forEach((d,i)=>{const x=margin+(i%3)*(cardW+gap),y=300+Math.floor(i/3)*115;dashed(c,x,y,cardW,100,p);text(c,d,x+cardW/2,y+50,35,700,p.ink,'center');});
    ['Minha meta','Esforço','Conquista','Combinado','Recompensa','Preciso de ajuda'].forEach((d,i)=>{const x=margin+(i%3)*(cardW+gap),y=680+Math.floor(i/3)*115;dashed(c,x,y,cardW,100,p);scene(c,[90,59,99,25,93,63][i],x+6,y+10,80);text(c,d,x+cardW/2+40,y+50,24,700,p.ink,'center');});
    for(let i=0;i<6;i++){const x=margin+(i%3)*(cardW+gap),y=940+Math.floor(i/3)*(cardH+gap);dashed(c,x,y,cardW,cardH,p);text(c,'Minha missão',x+cardW/2,y+35,25,700,p.main,'center');}
  }
  const ordered=()=>cards.filter(a=>chosen.has(a.id));
  const countPages=()=>3+Math.ceil(chosen.size/15);
  function draw(c,num){
    if(num===0)return panel(c,1);
    if(num===1)return week(c,2);
    if(num===2)return tags(c,3);
    const list=ordered().slice((num-3)*15,(num-2)*15);
    const p=base(c,'Cartões de missões','Recorte as linhas tracejadas. Escolha as atividades adequadas à sua família.',num+1);
    list.forEach((a,i)=>taskCard(c,a,margin+(i%3)*(cardW+gap),295+Math.floor(i/3)*(cardH+gap),p));
  }
  let page=0;
  function preview(){
    page=Math.min(page,countPages()-1);
    draw(ctxs.preview,page);
    $('page').textContent='Página '+(page+1)+' de '+countPages();
    $('prev').disabled=page===0;$('next').disabled=page===countPages()-1;
    $('count').textContent=chosen.size+' de '+cards.length+' cartões selecionados • '+countPages()+' páginas A4';
  }
  function render(){
    const group=$('category').value, query=$('search').value.trim().toLocaleLowerCase('pt-BR');
    const list=cards.filter(a=>(!group||a.group===group)&&a.name.toLocaleLowerCase('pt-BR').includes(query));
    const nodes=list.map(a=>{
      const label=document.createElement('label');label.className='kit-card';
      const inp=document.createElement('input');inp.type='checkbox';inp.checked=chosen.has(a.id);inp.dataset.card=a.id;
      const canvas=document.createElement('canvas');canvas.width=192;canvas.height=192;canvas.setAttribute('aria-hidden','true');
      scene(canvas.getContext('2d'),a.id,0,0,192);
      const span=document.createElement('span');span.textContent=a.name;
      inp.addEventListener('change',()=>{inp.checked?chosen.add(a.id):chosen.delete(a.id);preview();});
      label.append(inp,canvas,span);return label;
    });
    $('cards').replaceChildren(...nodes);
    $('empty').hidden=!!nodes.length;
    $('all-filtered').disabled=!list.length;
    $('all-filtered').onclick=()=>{list.forEach(a=>chosen.add(a.id));render();};
    preview();
  }
  // PDF A4 sem dependência de servidor: imagens JPEG próprias, offsets calculados em bytes.
  function pdf(jpegs){
    const encoder=new TextEncoder(),parts=[],offsets=[0];let length=0;
    const add=b=>{if(typeof b==='string')b=encoder.encode(b);parts.push(b);length+=b.byteLength;};
    const obj=(n,fn)=>{offsets[n]=length;add(n+' 0 obj\n');fn();add('\nendobj\n');};
    add('%PDF-1.4\n');
    obj(1,()=>add('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2,()=>add('<< /Type /Pages /Count '+jpegs.length+' /Kids ['+jpegs.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>'));
    jpegs.forEach((bytes,i)=>{
      const p=3+i*3,im=p+1,co=p+2;
      obj(p,()=>add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im '+im+' 0 R >> >> /Contents '+co+' 0 R >>'));
      obj(im,()=>{add('<< /Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');add(bytes);add('\nendstream');});
      const stream='q 595.28 0 0 841.89 0 0 cm /Im Do Q\n';
      obj(co,()=>add('<< /Length '+encoder.encode(stream).length+' >>\nstream\n'+stream+'endstream'));
    });
    const xref=length;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    offsets.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n \n'));
    add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(parts,{type:'application/pdf'});
  }
  async function download(){
    const btn=$('download');btn.disabled=true;$('status').textContent='Preparando seu PDF…';
    try{
      const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
      const c=canvas.getContext('2d'),images=[];
      const total=countPages();
      // Trava as escolhas enquanto gera para manter todas as folhas consistentes.
      $('controls').disabled=true;$('cards').inert=true;
      if(!await ready){
        if(!await loadArt()){
          $('status').textContent='Faltam ilustrações. Confira a conexão e tente baixar novamente.';
          return;
        }
        render();
      }
      for(let n=0;n<total;n++){
        draw(c,n);
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94));
        if(!blob)throw Error('imagem indisponível');
        images.push(new Uint8Array(await blob.arrayBuffer()));
      }
      const url=URL.createObjectURL(pdf(images));const a=document.createElement('a');
      a.href=url;a.download='missao-crescer-kit-rotina-'+mode+'.pdf';document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      $('status').textContent='PDF preparado. Confira os downloads do navegador.';
      window.cbEvent?.('kit_pdf_gerado');
    }catch(e){$('status').textContent='Não foi possível preparar o PDF. Tente novamente ou selecione menos cartões.';}
    finally{btn.disabled=false;$('controls').disabled=false;$('cards').inert=false;}
  }
  groups.forEach(([group])=>{const opt=document.createElement('option');opt.value=group;opt.textContent=group;$('category').append(opt);});
  $('theme').addEventListener('change',()=>{mode=$('theme').value;render();});
  $('category').addEventListener('change',render);$('search').addEventListener('input',render);
  $('all').addEventListener('click',()=>{cards.forEach(a=>chosen.add(a.id));render();});
  $('starter').addEventListener('click',()=>{chosen.clear();start.forEach(id=>chosen.add(id));render();});
  $('none').addEventListener('click',()=>{chosen.clear();render();});
  $('prev').addEventListener('click',()=>{page--;preview();});$('next').addEventListener('click',()=>{page++;preview();});
  $('download').addEventListener('click',download);
  $('app').hidden=false;
  render();
  ready.then(ok=>{
    for(const el of $('cards').children){
      const [input,canvas]=el.children;
      scene(canvas.getContext('2d'),Number(input.dataset.card),0,0,192);
    }
    preview();
    if(!ok)$('status').textContent='Algumas ilustrações não carregaram. Ao baixar, vamos tentar novamente.';
  });
})();
