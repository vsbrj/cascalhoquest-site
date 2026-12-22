(() => {
  'use strict';

  // Para cada momento, as três linhas correspondem às faixas etárias do editor.
  const models = {
    rotina: {
      escola: [
        ['Escolher uma roupa com ajuda', 'Pôr o lanche na mochila', 'Pegar a garrafinha'],
        ['Preparar a mochila', 'Separar o uniforme', 'Encher a garrafinha'],
        ['Conferir o material pelo horário', 'Organizar o lanche', 'Revisar a hora de sair']
      ],
      tarde: [
        ['Guardar a mochila', 'Lavar as mãos', 'Escolher um livro'],
        ['Guardar o material', 'Separar a roupa para lavar', 'Anotar o dever de casa'],
        ['Conferir os prazos da semana', 'Reservar uma pausa', 'Preparar o espaço de estudo']
      ],
      tela: [
        ['Combinar a hora de parar', 'Desligar com ajuda', 'Escolher um brinquedo'],
        ['Combinar a última rodada', 'Salvar e fechar o jogo', 'Escolher uma brincadeira'],
        ['Definir o fim da partida', 'Salvar e sair no horário', 'Começar a atividade combinada']
      ],
      noite: [
        ['Guardar os brinquedos', 'Vestir o pijama', 'Escolher uma história'],
        ['Separar a roupa de amanhã', 'Escovar os dentes', 'Ler antes de dormir'],
        ['Rever a agenda de amanhã', 'Deixar o celular de lado', 'Preparar o despertador']
      ]
    },
    casa: {
      escola: [
        ['Pôr o guardanapo na mesa', 'Guardar o pijama', 'Levar o copo até a pia'],
        ['Ajudar a pôr a mesa', 'Arrumar a cama', 'Recolher os pratos do café'],
        ['Preparar a mesa do café', 'Guardar os alimentos', 'Limpar a mesa']
      ],
      tarde: [
        ['Juntar os brinquedos', 'Guardar os livros', 'Formar pares de meias'],
        ['Recolher a roupa do quarto', 'Dobrar as toalhas', 'Guardar os jogos da família'],
        ['Separar as roupas para lavar', 'Organizar o espaço comum', 'Varrer o quarto']
      ],
      tela: [
        ['Guardar o controle com ajuda', 'Juntar as almofadas', 'Chamar alguém para brincar'],
        ['Devolver o controle ao lugar', 'Organizar o sofá', 'Preparar um jogo de mesa'],
        ['Guardar os acessórios', 'Deixar a sala em ordem', 'Combinar uma atividade em grupo']
      ],
      noite: [
        ['Pôr a roupa no cesto', 'Guardar os lápis', 'Arrumar a almofada'],
        ['Recolher os copos', 'Guardar os livros da sala', 'Separar os guardanapos de amanhã'],
        ['Ajudar a recolher a mesa', 'Lavar a louça combinada', 'Revisar a lista de compras']
      ]
    }
  };

  const byId = id => document.getElementById('q-' + id);
  const moments = [...byId('times').querySelectorAll('input')];
  const age = byId('age');
  const goal = byId('goal');
  const list = byId('list');
  const add = byId('add');
  const print = byId('print');
  const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
  const limit = 6;
  let items = [];
  let ready = false;
  const say = message => { byId('status').textContent = message; };

  function markReady() {
    if (!ready && items.length && items.every(item => item.text.trim())) {
      ready = true;
      window.cbEvent?.('quadro_pronto');
    }
  }

  // Índices das ilustrações correspondentes a cada modelo e faixa etária.
  const illustrations={
    rotina:{escola:[13,37,17,16,18,17,24,37,19],tarde:[16,1,84,24,42,25,95,29,92],tela:[70,72,40,77,71,67,70,71,79],noite:[40,80,84,81,0,85,97,74,89]},
    casa:{escola:[35,80,36,35,12,46,35,37,46],tarde:[40,41,42,42,43,48,42,44,47],tela:[73,87,67,73,87,57,78,44,67],noite:[42,23,87,36,41,35,46,36,25]}
  };
  function suggestions(moment) {
    return models[goal.value][moment][age.value].map((text, slot) => ({
      text, moment, slot, art:illustrations[goal.value][moment][age.value*3+slot], checks: new Set()
    }));
  }

  const hasChanges = item => item.edited || item.checks.size > 0;

  function cell(row, type, text, scope) {
    const el = document.createElement(type);
    if (scope) el.scope = scope;
    el.textContent = text;
    row.append(el);
    return el;
  }

  function dateRange(){
    const d=byId('start').valueAsDate;
    if(!d)return 'Semana de ____ / ____ a ____ / ____';
    d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
    const format=()=>d.toISOString().slice(5,10).split('-').reverse().join('/');
    const from=format();
    d.setUTCDate(d.getUTCDate()+(byId('weekend').checked?6:4));
    return 'Semana de '+from+' a '+format();
  }
  function state(){
    const week=days.slice(0,byId('weekend').checked?7:5);
    const rows=items.map(item=>({text:item.text.trim(),art:item.art,marks:week.map(day=>item.checks.has(day))}));
    return {rows,week,dates:dateRange(),target:byId('target').value.trim(),prize:byId('prize').value.trim(),stars:rows.reduce((n,row)=>n+row.marks.filter(Boolean).length,0)};
  }
  window.weeklyRoutine=state;
  function progress(){
    const {rows,week,stars}=state();
    byId('score').textContent=stars===1?'1 estrela conquistada':stars+' estrelas conquistadas';
    byId('progress').max=rows.length*week.length||1;
    byId('progress').value=stars;
    window.routineArt?.refresh();
  }
  function preview() {
    const active = moments.filter(input => input.checked);
    const single = active.length === 1 && items.every(item => item.moment === active[0].value);
    const data=state();
    byId('dates').textContent=data.dates;
    for(const key of ['target','prize'])byId(key+'-view').textContent=data[key]||'________________';
    const child=document.getElementById('kit-child').value.trim();
    byId('name').textContent = child?'Semana de '+child:single ? active[0].parentElement.textContent.trim() : 'Nossa rotina';
    const week = days.slice(0, byId('weekend').checked ? 7 : 5);
    const head = document.createElement('tr');
    cell(head, 'th', 'Combinado', 'col');
    week.forEach(day => cell(head, 'th', day.slice(0, 3), 'col'));
    byId('days').replaceChildren(head);

    const rows = items.map(item => {
      const row = document.createElement('tr');
      const text = item.text.trim() || 'Novo combinado';
      const heading = cell(row, 'th', text, 'row');
      const icon=document.createElement('canvas');
      icon.width=icon.height=136;icon.dataset.scene=item.art;icon.setAttribute('aria-hidden','true');
      heading.prepend(icon);
      if (!single && item.moment) {
        const moment = active.find(input => input.value === item.moment);
        cell(heading, 'small', moment.parentElement.textContent.trim());
      }
      week.forEach(day => {
        const mark = document.createElement('button');
        mark.type = 'button';
        mark.setAttribute('aria-label', day + ', ' + text);
        mark.setAttribute('aria-pressed', item.checks.has(day));
        mark.addEventListener('click', () => {
          if (item.checks.has(day)) item.checks.delete(day);
          else item.checks.add(day);
          mark.setAttribute('aria-pressed', item.checks.has(day));
          markReady();progress();
        });
        cell(row, 'td', '').append(mark);
      });
      return row;
    });
    byId('body').replaceChildren(...rows);
    print.disabled = !items.length;
    document.getElementById('kit-week-pdf').disabled=!items.length;
    progress();
  }

  function render(message = '') {
    moments.forEach(input => {
      input.checked = items.some(item => item.moment === input.value);
    });
    byId('count').textContent = items.length + ' de ' + limit;
    list.replaceChildren();
    items.forEach((item, index) => {
      const row = byId('row').content.firstElementChild.cloneNode(true);
      const field = row.querySelector('input');
      field.value = item.text;
      const art=row.querySelector('canvas'),picker=row.querySelector('select');
      art.dataset.scene=item.art;
      picker.setAttribute('aria-label','Ilustração do combinado '+(index+1));
      window.routineArt?.options(picker,item.art);
      picker.addEventListener('change',()=>{
        item.art=Number(picker.value);item.edited=true;art.dataset.scene=item.art;
        if(!item.text.trim())field.value=item.text=picker.selectedOptions[0].textContent.slice(7);
        preview();
      });
      field.setAttribute('aria-label', 'Combinado ' + (index + 1));
      field.addEventListener('input', () => {
        item.edited = true;
        item.text = field.value;
        say('');
        preview();
      });
      row.querySelectorAll('button').forEach(button => {
        const action = button.dataset.action;
        button.setAttribute('aria-label', button.title + ', combinado ' + (index + 1));
        button.disabled = (action === 'up' && index === 0) ||
          (action === 'down' && index === items.length - 1);
        button.addEventListener('click', () => {
          if (action === 'remove' && hasChanges(item) && !window.confirm('Remover este combinado e suas marcações?')) return;
          const position = action === 'up' ? index - 1 : index + 1;
          items.splice(index, 1);
          if (action !== 'remove') items.splice(position, 0, item);
          render(action === 'remove' ? 'Combinado removido.' : 'Movido para a posição ' + (position + 1) + '.');
          const focusRow = list.children[action === 'remove' ? Math.min(index, items.length - 1) : position];
          const buttons = [...(focusRow?.querySelectorAll('button') || [])];
          const same = buttons.find(button => button.dataset.action === action && !button.disabled);
          (same || buttons.find(button => !button.disabled) || add).focus();
        });
      });
      list.append(row);
    });
    add.disabled = items.length >= limit;
    say(!items.length ? 'Escolha um momento ou adicione um combinado.' : message);
    preview();
  }

  const params = new URLSearchParams(location.search);
  const requested = params.get('rotina');
  const routine = moments.some(input => input.value === requested) ? requested : 'escola';
  if (/^[012]$/.test(params.get('faixa'))) age.value = params.get('faixa');
  if (params.get('objetivo') === 'casa') goal.value = 'casa';
  const mask = params.get('itens');
  items = suggestions(routine);
  if (/^[01]{3}$/.test(mask) && mask !== '000') {
    items = items.filter((item, index) => mask[index] === '1');
  }

  const presets={
 "rotina-infantil-3-a-4-anos": [
  [
   0,
   "Escovar os dentes com ajuda"
  ],
  [
   13,
   "Vestir a roupa com ajuda"
  ],
  [
   40,
   "Guardar os brinquedos"
  ],
  [
   2,
   "Tomar banho com ajuda"
  ],
  [
   84,
   "Escolher uma história"
  ]
 ],
 "rotina-infantil-5-a-7-anos": [
  [
   0,
   "Escovar os dentes"
  ],
  [
   14,
   "Tomar café da manhã"
  ],
  [
   16,
   "Preparar a mochila com ajuda"
  ],
  [
   40,
   "Guardar os brinquedos"
  ],
  [
   80,
   "Vestir o pijama"
  ],
  [
   84,
   "Escolher uma história"
  ]
 ],
 "rotina-infantil-8-a-11-anos": [
  [
   12,
   "Arrumar a cama"
  ],
  [
   16,
   "Conferir a mochila"
  ],
  [
   21,
   "Fazer o dever de casa"
  ],
  [
   44,
   "Organizar meu quarto"
  ],
  [
   81,
   "Separar a roupa de amanhã"
  ],
  [
   85,
   "Ler antes de dormir"
  ]
 ],
 "rotina-infantil-12-anos-ou-mais": [
  [
   97,
   "Rever a agenda do dia"
  ],
  [
   24,
   "Conferir o material"
  ],
  [
   29,
   "Fazer uma pausa nos estudos"
  ],
  [
   46,
   "Ajudar a recolher a mesa"
  ],
  [
   74,
   "Deixar o celular de lado"
  ],
  [
   82,
   "Preparar o material de amanhã"
  ]
 ],
 "rotina-matinal-infantil": [
  [
   10,
   "Acordar"
  ],
  [
   5,
   "Usar o banheiro"
  ],
  [
   13,
   "Vestir a roupa"
  ],
  [
   14,
   "Tomar café da manhã"
  ],
  [
   0,
   "Escovar os dentes"
  ],
  [
   16,
   "Conferir a mochila"
  ]
 ],
 "rotina-noturna-infantil": [
  [
   40,
   "Guardar os brinquedos"
  ],
  [
   2,
   "Tomar banho"
  ],
  [
   80,
   "Vestir o pijama"
  ],
  [
   0,
   "Escovar os dentes"
  ],
  [
   84,
   "Escolher uma história"
  ],
  [
   89,
   "Dormir no horário combinado"
  ]
 ],
 "rotina-infantil-de-ferias": [
  [
   0,
   "Escovar os dentes"
  ],
  [
   50,
   "Brincar ao ar livre"
  ],
  [
   53,
   "Ler ou desenhar"
  ],
  [
   60,
   "Ajudar em casa"
  ],
  [
   76,
   "Fazer uma pausa tranquila"
  ],
  [
   89,
   "Dormir no horário combinado"
  ]
 ],
 "quadro-semanal-infantil-em-branco": [
  [
   96,
   ""
  ],
  [
   96,
   ""
  ],
  [
   96,
   ""
  ],
  [
   96,
   ""
  ],
  [
   96,
   ""
  ],
  [
   96,
   ""
  ]
 ],
 "quadro-diario-infantil-em-branco": [
  [
   96,
   ""
  ],
  [
   96,
   ""
  ],
  [
   96,
   ""
  ],
  [
   96,
   ""
  ],
  [
   96,
   ""
  ],
  [
   96,
   ""
  ]
 ],
 "quadro-semanal-economia-de-tinta": [
  [
   96,
   ""
  ],
  [
   96,
   ""
  ],
  [
   96,
   ""
  ],
  [
   96,
   ""
  ],
  [
   96,
   ""
  ],
  [
   96,
   ""
  ]
 ]
};
  const presetField=byId('preset');
  function selectPlan(key) {
    presetField.value=key;
    const index=Object.keys(presets).indexOf(key);
    byId('weekend').checked=index>=0;
    if(index>0 && index<4) age.value=String(index-1);
    items=index<0?suggestions(routine):presets[key].map(([art,text])=>({art,text,checks:new Set()}));
    const theme=document.getElementById('kit-theme');
    if(index===9 || theme.value==='ink') {
      theme.value=index===9?'ink':'forest';theme.dispatchEvent(new Event('change'));
    }
    render(index<0?'Sugestões restauradas.':'Modelo carregado. Edite as missões ou volte às sugestões para trocar idade e horário.');
    for(const el of [age,goal,...moments])el.disabled=index>=0;
  }
  let activePlan=params.get('plano');
  if(!Object.hasOwn(presets,activePlan))activePlan='';
  presetField.onchange=()=>{
    if(items.some(hasChanges)&&!confirm('Substituir as missões editadas e as marcações pelo modelo escolhido?')){presetField.value=activePlan;return;}
    activePlan=presetField.value;selectPlan(activePlan);
  };
  if(activePlan)document.addEventListener('DOMContentLoaded',()=>selectPlan(activePlan),{once:true});
  for (const filter of [age, goal]) {
    let previous = filter.value;
    filter.addEventListener('change', () => {
      if (items.some(item => item.moment && hasChanges(item)) &&
          !window.confirm('Trocar o modelo substitui as sugestões editadas e suas marcações. Continuar?')) {
        filter.value = previous;
        return;
      }
      previous = filter.value;
      if (items.some(item => item.moment)) {
        // Mantém a ordem, os itens personalizados e as escolhas vindas da demonstração.
        items = items.map(item => item.moment ? suggestions(item.moment)[item.slot] : item);
        render('Sugestões atualizadas.');
      }
    });
  }

  moments.forEach(input => input.addEventListener('change', () => {
    if (input.checked) {
      const space = limit - items.length;
      if (!space) {
        input.checked = false;
        say('A folha está cheia. Remova um combinado antes de incluir outro momento.');
        return;
      }
      items.push(...suggestions(input.value).slice(0, space));
      render(space < 3 ? 'Incluímos apenas as sugestões que cabem nesta folha.' : 'Três sugestões adicionadas.');
    } else {
      if (items.some(item => item.moment === input.value && hasChanges(item)) &&
          !window.confirm('Remover os combinados e as marcações deste momento?')) {
        input.checked = true;
        return;
      }
      items = items.filter(item => item.moment !== input.value);
      render('Momento removido.');
    }
  }));

  add.addEventListener('click', () => {
    items.push({ text: '', art:96, checks: new Set() });
    render();
    list.lastElementChild.querySelector('input').focus();
  });

  byId('weekend').addEventListener('change', preview);
  for(const id of ['target','prize'])byId(id).addEventListener('input',preview);
  byId('start').addEventListener('change',()=>{
    const d=byId('start').valueAsDate;
    if(d){d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);byId('start').valueAsDate=d;}
    preview();
  });
  document.getElementById('kit-child').addEventListener('input',preview);
  document.addEventListener('routine-ready',()=>render());
  function valid(){
    const empty = items.findIndex(item => !item.text.trim());
    if (empty !== -1) {
      say('Preencha ou remova o combinado em branco antes de imprimir.');
      list.children[empty].querySelector('input').focus();
      return false;
    }
    markReady();return true;
  }
  document.getElementById('kit-week-pdf').addEventListener('click',()=>{if(valid())window.routineArt.download();});
  print.addEventListener('click', () => {
    if(!valid())return;
    window.cbEvent?.('impressao_solicitada');
    window.print();
  });

  render();
  for (const id of ['editor', 'tools', 'actions']) byId(id).hidden = false;
})();
