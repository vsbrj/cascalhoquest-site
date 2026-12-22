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
  const sheets=Array.from({length:21},()=>new Image());
  let cast='mix';
  const name=()=>$('child').value.trim();
  // As primeiras dez folhas contêm a turma original. As próximas dez
  // complementam cenas individuais. A última traz os grupos de meninos.
  const girlSwap=new Set([0,4,9,10,13,15,18,19,21,24,26,28,30,32,34,35,37,39,41,43,45,47,49,50,52,54,56,59,60,62,64,68,72,74,76,79,81,83,85,87,89,91,93,94,95,97]);
  const both=[57,66,77,99,65,67];
  const objects=[2,5,7,8,17,23,71];
  function indexFor(id,character){
    if(character==='mix'||objects.includes(id))return id;
    if(both.includes(id))return character==='boy'?200+both.indexOf(id):100+id;
    return girlSwap.has(id)===(character==='girl')?100+id:id;
  }
  function loadArt(){
    return Promise.all(sheets.map((img,i)=>new Promise((resolve,reject)=>{
      if(img.naturalWidth===1120 && img.naturalHeight===448)return resolve();
      img.onload=()=>img.naturalWidth===1120 && img.naturalHeight===448 ? resolve() : reject();
      img.onerror=reject;
      img.src=new URL((i<10?'rotina-3d-'+i:'par-'+(i-10))+'.webp',source).href;
    }))).then(()=>true,()=>false);
  }
  const ready=loadArt();
  const backdrop=new Image();
  backdrop.onload=()=>preview();
  if(!backdrop.naturalWidth)backdrop.src=new URL("aventura.webp",source).href;
  const colors=['#087a92','#ad570c','#395fbc','#b54125','#237149','#8542aa','#bb3759','#4456a5','#523f99','#167053'];
  function scene(c,id,x,y,size,character=cast,gray=mode==='ink'){
    id=indexFor(id,character);
    const sheet=sheets[Math.floor(id/10)];
    if(!sheet.naturalWidth)return;
    c.save();
    c.imageSmoothingQuality='high';
    c.drawImage(sheet,id%5*224,Math.floor(id%10/5)*224,224,224,x,y,size,size);
    if(gray){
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
  const params=new URLSearchParams(location.search);
  const preset=params.get('kit');
  const chosen = new Set(preset==='casa'?[40,42,35]:preset==='manha'?[13,0,16]:start);
  let mode = 'forest';
  const W=1240,H=1754, margin=70, gap=14, cardW=357, cardH=245;
  const dayNames=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
  const ctxs = {preview:$('preview').getContext('2d')};
  const text = (c,t,x,y,size=34,weight=700,color='#163f35',align='left') => {
    c.font=weight+' '+size+'px Arial, sans-serif'; c.fillStyle=color; c.textAlign=align; c.textBaseline='middle'; c.fillText(t,x,y);
  };
  const rect=(c,x,y,w,h,fill,stroke)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=3;c.strokeRect(x,y,w,h);}};
  function wrap(c,t,x,y,width,size,p){
    c.font="700 "+size+"px Arial, sans-serif";
    t=t.split(" ").map(word=>{let out="",part="";for(const ch of word){if(c.measureText(part+ch).width>width){out+=part+" ";part="";}part+=ch;}return out+part;}).join(" ");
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
    c.textAlign='right';c.fillText(name(),W-margin-199,margin+30,548);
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
    if(name()){
      c.save();c.translate(x+cardW-28,y+88);c.rotate(-Math.PI/2);
      c.font='bold 17px Arial';c.textAlign='center';c.fillStyle=p.main;
      c.fillText(name(),0,0,150);c.restore();
    }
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
  function star(c,x,y,on,p){
    c.beginPath();
    for(let i=0;i<10;i++){
      const angle=i*Math.PI/5-Math.PI/2,r=i%2?14:29;
      c.lineTo(x+Math.cos(angle)*r,y+Math.sin(angle)*r);
    }
    c.closePath();c.lineWidth=3;c.lineJoin='round';
    c.fillStyle=on?(mode==='ink'?p.ink:p.accent):'#fff';
    c.fill();c.strokeStyle=on?p.ink:'#8d9c97';c.stroke();
  }
  function week(c,page){
    const {rows,week,dates,target,prize,stars}=window.weeklyRoutine();
    const p=base(c,'Minha aventura semanal',dates,page);
    const landscape=backdrop;
    if(mode!=='ink' && landscape.naturalWidth){
      c.save();
      round(c,margin,margin,1100,195,22,p.main);c.clip();
      c.drawImage(landscape,0,60,1200,213,margin,margin,1100,195);
      const shade=c.createLinearGradient(70,0,790,0);
      shade.addColorStop(0,mode==='forest'?'#06382cbf':'#132c66ee');
      shade.addColorStop(.72,mode==='forest'?'#06382c91':'#132c66b0');
      shade.addColorStop(1,'transparent');
      rect(c,margin,margin,1100,195,shade);
      text(c,'MISSÃO CRESCER',110,110,22,700,'#ffdd66');
      c.font='bold 44px Arial';c.fillStyle='#fff';
      c.fillText(name()?'Semana de '+name():'Minha aventura semanal',110,168,550);
      text(c,dates,110,223,24,600,'#fff');
      c.restore();
    }
    if(mode==="ink"||!landscape.naturalWidth)text(c,stars+(stars===1?' estrela conquistada':' estrelas conquistadas'),W-margin,253,25,700,p.main,'right');
    const side=448,dw=(1100-side)/week.length;
    round(c,margin,300,1100,78,18,mode==='ink'?'#fff':p.main);
    const head=mode==='ink'?p.main:'#fff';
    text(c,'Minhas missões',margin+24,339,32,700,head);
    week.forEach((d,i)=>text(c,d.slice(0,3),margin+side+(i+.5)*dw,339,26,700,head,'center'));
    for(let n=0;n<6;n++){
      const y=391+n*146,row=rows[n];
      round(c,margin,y,1100,136,18,n%2?'#fff':p.light);
      if(row?.text){
        scene(c,row.art,margin+10,y+7,122);
        const label=row.text;
        wrap(c,label,margin+287,y+68,286,22,p);
      }else rect(c,margin+20,y+95,400,2,'#b5c9bf');
      week.forEach((d,i)=>star(c,margin+side+(i+.5)*dw,y+68,row?.marks[i],p));
    }
    [[90,'Nossa meta',target],[93,'Recompensa combinada',prize]].forEach(([id,title,body],i)=>{
      const x=margin+559*i;
      round(c,x,1290,541,190,22,p.light);
      scene(c,id,x+12,1325,118);
      text(c,title,x+146,1334,26,700,p.main);
      if(body)wrap(c,body,x+334,1412,365,23,p);
      else rect(c,x+148,1435,360,2,p.main);
    });
    scene(c,99,margin,1502,136);
    text(c,(stars===1?'1 estrela':stars+' estrelas')+' • Qual conquista vamos celebrar?',margin+160,1542,29,700,p.ink);
    rect(c,margin+160,1612,925,2,p.main);
  }
  function tags(c,page){
    const p=base(c,'Dias e pequenas conquistas','Recorte as etiquetas. Use os espaços em branco para criar suas próprias missões.',page);
    dayNames.forEach((d,i)=>{const x=margin+(i%3)*(cardW+gap),y=300+Math.floor(i/3)*115;dashed(c,x,y,cardW,100,p);text(c,d,x+cardW/2,y+50,35,700,p.ink,'center');});
    ['Minha meta','Esforço','Conquista','Combinado','Recompensa','Preciso de ajuda'].forEach((d,i)=>{const x=margin+(i%3)*(cardW+gap),y=680+Math.floor(i/3)*115;dashed(c,x,y,cardW,100,p);scene(c,[90,59,99,25,93,63][i],x+6,y+10,80);text(c,d,x+cardW/2+40,y+50,24,700,p.ink,'center');});
    for(let i=0;i<6;i++){const x=margin+(i%3)*(cardW+gap),y=940+Math.floor(i/3)*(cardH+gap);dashed(c,x,y,cardW,cardH,p);text(c,'Minha missão',x+cardW/2,y+35,25,700,p.main,'center');}
  }
  const ordered=()=>Array.from(chosen,id=>cards[id]);
  const countPages=()=>3+Math.ceil(chosen.size/15);
  function draw(c,num){
    if(num===0)return panel(c,1);
    if(num===1)return week(c,2);
    if(num===2)return tags(c,3);
    const list=ordered().slice((num-3)*15,(num-2)*15);
    const p=base(c,'Cartões de missões','Recorte as linhas tracejadas. Escolha as atividades adequadas à sua família.',num+1);
    list.forEach((a,i)=>taskCard(c,a,margin+(i%3)*(cardW+gap),295+Math.floor(i/3)*(cardH+gap),p));
  }
  let page=preset==='casa'||preset==='manha'?3:0;
  function preview(){
    page=Math.min(page,countPages()-1);
    draw(ctxs.preview,page);
    $('page').textContent='Página '+(page+1)+' de '+countPages();
    $('prev').disabled=page===0;$('next').disabled=page===countPages()-1;
    $('count').textContent=(preset==='casa'||preset==='manha'?'Seleção do guia • ':'')+chosen.size+' de '+cards.length+' cartões selecionados • '+countPages()+' páginas A4';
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
  function pdf(jpegs,wide=false){
    const [pw,ph]=wide?[841.89,595.28]:[595.28,841.89];
    const [iw,ih]=wide?[H,W]:[W,H];
    const encoder=new TextEncoder(),parts=[],offsets=[0];let length=0;
    const add=b=>{if(typeof b==='string')b=encoder.encode(b);parts.push(b);length+=b.byteLength;};
    const obj=(n,fn)=>{offsets[n]=length;add(n+' 0 obj\n');fn();add('\nendobj\n');};
    add('%PDF-1.4\n');
    obj(1,()=>add('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2,()=>add('<< /Type /Pages /Count '+jpegs.length+' /Kids ['+jpegs.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>'));
    jpegs.forEach((bytes,i)=>{
      const p=3+i*3,im=p+1,co=p+2;
      obj(p,()=>add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Im '+im+' 0 R >> >> /Contents '+co+' 0 R >>'));
      obj(im,()=>{add('<< /Type /XObject /Subtype /Image /Width '+iw+' /Height '+ih+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');add(bytes);add('\nendstream');});
      const stream='q '+pw+' 0 0 '+ph+' 0 0 cm /Im Do Q\n';
      obj(co,()=>add('<< /Length '+encoder.encode(stream).length+' >>\nstream\n'+stream+'endstream'));
    });
    const xref=length;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    offsets.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n \n'));
    add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(parts,{type:'application/pdf'});
  }
  async function download(onlyWeek=false){
    const status=$(onlyWeek?'week-status':'status');
    const locks=[document.getElementById('personalizar'),document.querySelector('.q-columns'),$('app')];
    locks.forEach(el=>el.inert=true);
    const btn=$('download');btn.disabled=true;status.textContent='Preparando seu PDF…';
    try{
      const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
      const c=canvas.getContext('2d'),images=[];
      const total=onlyWeek?1:countPages();
      // Trava as escolhas enquanto gera para manter todas as folhas consistentes.
      $('controls').disabled=true;$('cards').inert=true;
      if(!await ready){
        if(!await loadArt()){
          status.textContent='Faltam ilustrações. Confira a conexão e tente baixar novamente.';
          return;
        }
        render();
      }
      for(let n=0;n<total;n++){
        if(onlyWeek)week(c,1);else draw(c,n);
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94));
        if(!blob)throw Error('imagem indisponível');
        images.push(new Uint8Array(await blob.arrayBuffer()));
      }
      const url=URL.createObjectURL(pdf(images));const a=document.createElement('a');
      a.href=url;a.download=onlyWeek?'missao-crescer-semana.pdf':'missao-crescer-kit-rotina-'+mode+'.pdf';document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      status.textContent='PDF preparado. Confira os downloads do navegador.';
      window.cbEvent?.('kit_pdf_gerado');
    }catch(e){status.textContent='Não foi possível preparar o PDF. Tente novamente ou selecione menos cartões.';}
    finally{locks.forEach(el=>el.inert=false);btn.disabled=false;$('controls').disabled=false;$('cards').inert=false;}
  }
  groups.forEach(([group])=>{const opt=document.createElement('option');opt.value=group;opt.textContent=group;$('category').append(opt);});
  $('theme').addEventListener('change',()=>{mode=$('theme').value;render();refresh();});
  $('category').addEventListener('change',render);$('search').addEventListener('input',render);
  $('all').addEventListener('click',()=>{cards.forEach(a=>chosen.add(a.id));render();});
  $('starter').addEventListener('click',()=>{chosen.clear();start.forEach(id=>chosen.add(id));render();});
  $('none').addEventListener('click',()=>{chosen.clear();render();});
  $('prev').addEventListener('click',()=>{page--;preview();});$('next').addEventListener('click',()=>{page++;preview();});
  $('download').addEventListener('click',()=>download());
  // As folhas horizontais têm rascunhos separados do quadro interativo.
  const layouts={
    pequenos:['Meu dia em pequenos passos',[10,4,13,14,0,16,40,34,2,80,0,85],['Acordar e dar bom dia','Lavar o rosto','Vestir a roupa com ajuda','Tomar café da manhã','Escovar os dentes com ajuda','Pegar a mochila','Guardar os brinquedos','Jantar em família','Tomar banho com ajuda','Vestir o pijama','Escovar os dentes com ajuda','Ouvir uma história']],
    escola:['Meu dia de escola',[12,18,14,0,17,16,42,34,2,0,82,85]],
    autonomia:['Organizo o meu dia',[12,13,14,0,24,17,74,34,97,81,0,89]],
    rotina:['Minha rotina semanal',[12,14,0,16,33,21,50,40,34,80,85,89]],
    conquistas:['Minhas conquistas',[40,60,62,63,65,66,69,64,91,99]],
    estudos:['Minha aventura escolar',[97,21,22,27,26,28,16],['Conferir a agenda','Fazer o dever de casa','Ler por 15 minutos','Praticar matemática','Treinar a escrita','Revisar a matéria','Preparar a mochila']]
  };
  for(const spec of Object.values(layouts))spec[2]??=spec[1].map(id=>cards[id].name);
  const layout=$('layout'),land=$('land'),models=document.getElementById('modelos');
  if(Object.hasOwn(layouts,params.get('modelo')))layout.value=params.get('modelo');
  const daily=()=>['pequenos','escola','autonomia'].includes(layout.value);
  function drawLand(){
    const [title,ids,labels]=layouts[layout.value];
    const c=land.getContext('2d'),p=themes[mode],ink=mode==='ink';
    const palette=['#aa4139','#a14c13','#896308','#147450','#00727b','#305fa5','#6e4497'];
    const band=(x,y,w,h,color,label,size=24)=>{
      round(c,x,y,w,h,14,ink?'#eee':color);
      text(c,label,x+w/2,y+h/2,size,700,ink?p.ink:'#fff','center');
    };
    const write=(v,x,y,max,size=27)=>{
      text(c,'',x,y,size,700,p.ink);
      if(v.trim())c.fillText(v,x,y,max);
      else rect(c,x,y+15,max,2,'#a8bcb4');
    };
    rect(c,0,0,H,W,'#fff');
    round(c,60,55,1634,145,26,p.light);
    scene(c,layout.value==='estudos'?22:99,78,61,132);
    text(c,'MISSÃO CRESCER',234,96,23,700,p.main);
    text(c,title,234,150,47,700,p.ink);
    write(name()||'Nome  ____________________',1110,104,550,32);
    text(c,daily()?'Dia  ____ / ____':'Semana de  ____ / ____  a  ____ / ____',1110,157,26,600,p.main);
    if(daily()){
      ['Manhã','Noite'].forEach((period,col)=>{
        const x=60+col*830,tone=ink?p.main:palette[col?5:1];
        band(x,225,804,72,tone,period,33);
        for(let j=0;j<6;j++){
          const y=310+j*140,i=col*6+j;
          round(c,x,y,804,130,18,j%2?'#fff':p.light);
          text(c,String(j+1),x+35,y+65,32,700,tone,'center');
          scene(c,ids[i],x+72,y+7,116);
          write(labels[i],x+210,y+65,480,30);
          round(c,x+724,y+40,51,51,12,tone);round(c,x+728,y+44,43,43,9,'white');
        }
      });
    }else{
      const study=layout.value==='estudos',days=study?5:7,step=study?144:152;
      const y0=study?366:300,rh=study?89:Math.floor(765/ids.length);
      band(60,221,436,62,p.main,study?'Missões de estudo':'Minhas missões');
      for(let d=0;d<days;d++)band(504+d*step,221,step-7,62,palette[d],dayNames[d].slice(0,3).toUpperCase());
      if(study){
        write('Matéria do dia',82,328,360);
        for(let d=0;d<5;d++)rect(c,515+d*step,345,112,2,p.main);
      }else band(1570,221,124,62,p.ink,'Total');
      labels.forEach((label,i)=>{
        const y=y0+i*rh;
        const period=layout.value==='rotina'?Math.floor(i/4):-1;
        round(c,period>=0?105:60,y,study?1155:period>=0?1589:1634,rh-4,11,i%2?'#fff':p.light);
        if(period>=0){
          const color=ink?p.main:palette[[1,3,5][period]];
          round(c,60,y,10,rh-5,4,color);
          if(i%4===0){
            c.save();c.translate(89,y+2*rh);c.rotate(-Math.PI/2);
            text(c,['Manhã','Tarde','Noite'][period],0,0,20,700,color,'center');c.restore();
          }
        }
        scene(c,ids[i],110,y+2,rh-8);
        write(label,110+rh,y+rh/2,375-rh,24);
        for(let d=0;d<days;d++){
          const x=504+d*step;
          rect(c,x,y+4,2,rh-10,'#ccdcd4');
          star(c,x+step/2,y+rh/2,false,p);
        }
        if(!study)text(c,'___ / 7',1630,y+rh/2,22,700,p.ink,'center');
      });
      if(study){
        for(const [y,label] of [[221,'Provas e trabalhos'],[680,'Livros que li']]){
          band(1240,y,454,62,y===221?palette[0]:p.main,label);
          for(let i=0;i<4;i++)rect(c,1250,y+145+i*89,433,2,'#92ada4');
        }
        text(c,'Como me senti?',80,1065,27,700,p.ink);
        for(let d=0;d<5;d++)rect(c,515+d*step,1086,112,2,p.main);
      }else{
        band(60,1082,525,65,p.main,'Minha meta  ______ estrelas');
        band(600,1082,1094,65,p.ink,'Recompensa combinada  ________________________________________');
      }
    }
    text(c,daily()?'Marque cada passo. Amanhã você pode começar de novo.':layout.value==='rotina'?'Quatro missões por período. Escolha as que fazem sentido hoje.':'Pinte as estrelas e comemore o que conseguiu.',60,1177,21,600,p.main);
    text(c,'missaocrescer.com.br/quadro-de-rotina/',1694,1177,20,700,p.main,'right');
  }
  function editLayout(){
    const [,ids,labels]=layouts[layout.value],box=$('edit-lines');
    box.replaceChildren();
    labels.forEach((value,i)=>{
      if((daily()&&i%6===0)||(layout.value==='rotina'&&i%4===0)){
        const title=document.createElement('strong');
        title.textContent=daily()?(i?'Noite':'Manhã'):['Manhã','Tarde','Noite'][i/4];
        box.append(title);
      }
      const label=document.createElement('label'),input=document.createElement('input');
      const icon=document.createElement('canvas');
      icon.width=icon.height=84;icon.dataset.scene=ids[i];icon.setAttribute('aria-hidden','true');
      input.type='text';input.value=value;input.maxLength=36;input.autocomplete='off';
      input.setAttribute('aria-label','Texto da missão '+(i+1));
      input.addEventListener('input',()=>{labels[i]=input.value;drawLand();});
      label.append(icon,input);box.append(label);
    });
    refresh();
  }
  layout.addEventListener('change',editLayout);
  models.addEventListener('toggle',()=>{if(models.open&&!$('edit-lines').childElementCount)editLayout();});
  if(location.hash==='#modelos'||params.has('modelo'))models.open=true;
  document.querySelector('.kit-jump a[href="#modelos"]').addEventListener('click',()=>{models.open=true;});
  $('land-pdf').addEventListener('click',async()=>{
    const button=$('land-pdf'),status=$('land-status');
    button.disabled=true;
    try{
      if(!await ready&&!await loadArt())throw Error();
      drawLand();
      const file=layout.value;
      const jpg=await new Promise(resolve=>land.toBlob(resolve,'image/jpeg',.95));
      const link=document.createElement('a');
      link.href=URL.createObjectURL(pdf([new Uint8Array(await jpg.arrayBuffer())],true));
      link.download='missao-crescer-'+file+'.pdf';
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      status.textContent='PDF pronto. Imprima em A4 horizontal.';
      window.cbEvent?.('kit_pdf_gerado');
    }catch{status.textContent='Confira a conexão e tente baixar novamente.';}
    finally{button.disabled=false;}
  });
  function refresh(){
    if(models.open)drawLand();
    for(const el of document.querySelectorAll('canvas[data-scene]')){
      const ctx=el.getContext('2d');
      ctx.clearRect(0,0,el.width,el.height);
      scene(ctx,Number(el.dataset.scene),0,0,el.width);
    }
    preview();
  }
  window.routineArt={
    refresh,download:()=>download(true),
    visual:{cards,scene,round,text,rect,pdf,name,ready,loadArt,character:()=>cast},
    options(select,id){
      for(const card of cards)select.add(new Option("Cena · "+card.name,card.id,false,card.id===id));
    }
  };
  document.getElementById('personalizar').hidden=false;
  $('cast').addEventListener('change',e=>{cast=e.target.value;render();refresh();});
  const links=[...document.querySelectorAll(".kit-jump a")];
  function indicate(){
    const current=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<135).pop()||links[0];
    for(const link of links)if(link===current)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");
  }
  window.addEventListener("scroll",indicate,{passive:true});indicate();
  document.dispatchEvent(new Event('routine-ready'));
  $('app').hidden=false;
  render();
  ready.then(ok=>{
    for(const el of $('cards').children){
      const [input,canvas]=el.children;
      scene(canvas.getContext('2d'),Number(input.dataset.card),0,0,192);
    }
    $('cast').querySelectorAll('canvas').forEach((el,i)=>scene(el.getContext('2d'),[99,59,59][i],0,0,128,['mix','boy','girl'][i]));
    refresh();
    if(!ok)$('status').textContent='Algumas ilustrações não carregaram. Ao baixar, vamos tentar novamente.';
  });
})();
