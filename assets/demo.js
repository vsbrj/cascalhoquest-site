(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const screen = byId('screen');
  const routines = {
    escola: {
      title: 'Antes da escola',
      tasks: ['Preparar a mochila', 'Separar o uniforme', 'Encher a garrafinha'],
      hints: ['Olhe o horário de hoje. Quais cadernos vão na mochila?', 'Junte a roupa e os dois pés da meia.', 'Pegue a garrafinha e confira a tampa.'],
      advice: 'O que vocês podem deixar pronto na noite anterior?'
    },
    tela: {
      title: 'Hora de desligar',
      tasks: ['Combinar a última rodada', 'Salvar e fechar o jogo', 'Escolher uma brincadeira'],
      hints: ['Mostre onde termina a partida.', 'Procure a opção de salvar antes de sair.', 'Que tal uma rodada de mímica?'],
      advice: 'Em que momento foi mais fácil parar a partida?'
    }
  };
  let mode = new URLSearchParams(location.search).get('rotina') === 'tela' ? 'tela' : 'escola';
  let selected, coins, done, approved, help;
  const current = () => routines[mode];
  const board = () => 'quadro-de-rotina/?rotina=' + mode + '&itens=' + selected.map(Number).join('');
  const count = () => selected.filter(Boolean).length;
  const checked = value => value ? 'checked' : '';
  const row = (attr, index, value, name) =>
    '<label class="task"><input type="checkbox" ' + attr + '="' + index + '" ' + checked(value) + '><span>' + name + '</span></label>';
  const list = build => current().tasks.map((task, i) => selected[i] ? build(task, i) : '').join('');
  function view(title, html, focus = true) {
    // Apenas textos fixos e números da simulação, sem interpolar entradas do visitante.
    screen.innerHTML = '<h3 tabindex="-1">' + title + '</h3>' + html;
    if (focus) {
      const heading = screen.querySelector('h3');
      heading.focus({preventScroll:true});
      if (heading.getBoundingClientRect().top < 0 || heading.getBoundingClientRect().bottom > innerHeight) {
        byId('demo').scrollIntoView({block:'start'});
      }
    }
  }
  function reset(focus = true) {
    selected = [true,true,true];
    done = [false,false,false];
    coins = true;
    approved = false;
    help = '';
    byId('cenarios').querySelectorAll('button').forEach(btn => {
      btn.setAttribute('aria-pressed', String(mode === btn.dataset.mode));
    });
    choose(focus);
  }
  function choose(focus) {
    view(current().title,
      '<p>Como responsável, selecione uma ou mais missões.</p>' +
      current().tasks.map((name,i) => row('data-task', i, selected[i], name)).join('') +
      '<label class="check-line"><input id="coins" type="checkbox" ' + checked(coins) + '> Usar 2 moedas virtuais por missão aprovada</label>' +
      '<button class="btn" id="next">Ver como criança →</button>', focus);
    const refresh = () => {
      byId('next').disabled = !count();
      byId('levar').href = count() ? board() : 'quadro-de-rotina/?rotina=' + mode;
      byId('notice').textContent = count() ? '' : 'Selecione pelo menos uma missão.';
    };
    screen.querySelectorAll('[data-task]').forEach(input => {
      input.onchange = () => { selected[Number(input.dataset.task)] = input.checked; refresh(); };
    });
    refresh();
    byId('next').onclick = () => {
      coins = byId('coins').checked;
      window.cbEvent('inicio_demo_' + mode);
      child();
    };
  }
  function child(retry = false) {
    view('Minhas missões',
      '<p>' + (retry ? 'Vamos tentar de novo? Confira o que ficou faltando.' : 'Agora faça o papel da criança. Marque o que já fez.') + '</p>' +
      list((name, i) => row('data-done', i, done[i], name)) +
      '<details class="hint"><summary>Quero uma pista</summary>' + list((name, i) => '<p>' + current().hints[i] + '</p>') + '</details>' +
      '<button id="next" class="btn">Conferir com o responsável →</button>');
    const next = byId('next');
    function update() {
      const left = count() - done.filter(Boolean).length;
      next.disabled = left > 0;
      next.textContent = left === 0 ? 'Conferir com o responsável →' :
        left === 1 ? 'Falta 1 missão' : 'Faltam ' + left + ' missões';
      byId('notice').textContent = next.textContent;
    }
    screen.querySelectorAll('[data-done]').forEach(input => {
      input.onchange = () => { done[Number(input.dataset.done)] = input.checked; update(); };
    });
    update();
    next.onclick = review;
  }
  function review() {
    view('Tudo pronto para aprovar?',
      '<p>De volta ao papel de responsável, confira cada missão. Para pedir outra tentativa, desmarque o que faltou.</p>' +
      list((name, i) => row('data-review', i, true, name)) +
      '<label class="how">Como foi a primeira missão? (opcional)<select id="help"><option value="">Sem registro</option><option>Sem ajuda</option><option>Com um lembrete</option><option>Com ajuda</option></select></label>' +
      '<button class="btn" id="approve"></button>');
    const button = byId('approve');
    function update() {
      const retry = done.filter(Boolean).length !== count();
      button.textContent = retry ? 'Pedir nova tentativa' : coins ? 'Aprovar e liberar ' + (2*count()) + ' moedas' : 'Aprovar e ver o resumo';
    }
    screen.querySelectorAll('[data-review]').forEach(input => {
      input.onchange = () => { done[Number(input.dataset.review)] = input.checked; update(); };
    });
    update();
    button.onclick = () => {
      if (done.filter(Boolean).length !== count()) return child(true);
      if (approved) return;
      approved = true;
      help = byId('help').value;
      window.cbEvent('aprovacao_demo');
      if (coins) decide();
      else finish('');
    };
  }
  function decide() {
    const credit = count() * 2;
    view('O que fazer com 30 moedas?',
      '<p>O saldo era de ' + (30-credit) + ' moedas virtuais. Com as ' + credit + ' que você liberou, chegou a 30. Deixe a criança escolher.</p>' +
      '<button class="option" id="spend">Escolher o filme de sábado <small>Usar 30 moedas agora</small></button>' +
      '<button class="option" id="save-coins">Piquenique na sala <small>Guardar para a meta de 50 moedas</small></button>');
    byId('spend').onclick = () => finish('Vocês combinaram o filme de sábado. Saldo de 0 moedas. Para o piquenique, faltam 50.');
    byId('save-coins').onclick = () => finish('Vocês guardaram 30 de 50 moedas para o piquenique. Faltam 20, o equivalente a mais 10 missões de 2 moedas.');
  }
  function finish(outcome) {
    view('O que repetir amanhã?',
      '<p id="result">' + (outcome || 'Missões aprovadas sem moedas. Vocês podem comemorar o que deu certo juntos.') + '</p>' +
      '<div class="recap"><b>Hoje · ' + count() + (count() === 1 ? ' aprovação' : ' aprovações') + '</b>' +
      (help ? '<p>' + current().tasks[selected.indexOf(true)] + ' · ' + help + '</p>' : '') +
      '<p>' + current().advice + '</p></div>' +
      '<a class="btn" href="' + board() + '">Criar meu quadro grátis →</a>' +
      '<a class="textlink" href="#familias">Ver exemplo de resumo semanal ↓</a><p>Quer experimentar outro jeito de usar as moedas? A cidade começa com um novo saldo fictício de 100 moedas.</p><a class="btn alt" href="cidade-virtual/#construir">Construir na cidade →</a><a class="textlink" href="materiais-gratuitos/#avaliar">Dar minha opinião como responsável</a>');
    window.cbEvent('conclusao_demo');
  }
  byId('cenarios').hidden = false;
  byId('reset').hidden = false;
  byId('reset').onclick = () => reset();
  byId('cenarios').querySelectorAll('button').forEach(btn => {
    btn.onclick = () => {
      if (mode === btn.dataset.mode) return;
      mode = btn.dataset.mode;
      reset(false);
      byId('notice').textContent = 'Rotina selecionada. ' + current().title;
    };
  });
  reset(false);
})();
