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
  const download = byId('download');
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

  function suggestions(moment) {
    return models[goal.value][moment][age.value].map((text, slot) => ({
      text, moment, slot, checks: new Set()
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

  function preview() {
    const active = moments.filter(input => input.checked);
    const single = active.length === 1 && items.every(item => item.moment === active[0].value);
    byId('name').textContent = single ? active[0].parentElement.textContent.trim() : 'Nossa rotina';
    const week = days.slice(0, byId('weekend').checked ? 7 : 5);
    const head = document.createElement('tr');
    cell(head, 'th', 'Combinado', 'col');
    week.forEach(day => cell(head, 'th', day.slice(0, 3), 'col'));
    byId('days').replaceChildren(head);

    const rows = items.map(item => {
      const row = document.createElement('tr');
      const text = item.text.trim() || 'Novo combinado';
      const heading = cell(row, 'th', text, 'row');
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
          markReady();
        });
        cell(row, 'td', '').append(mark);
      });
      return row;
    });
    byId('body').replaceChildren(...rows);
    print.disabled = !items.length;
    if (download) download.disabled = !items.length;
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
    items.push({ text: '', checks: new Set() });
    render();
    list.lastElementChild.querySelector('input').focus();
  });

  byId('weekend').addEventListener('change', preview);
  print.addEventListener('click', () => {
    const empty = items.findIndex(item => !item.text.trim());
    if (empty !== -1) {
      say('Preencha ou remova o combinado em branco antes de imprimir.');
      list.children[empty].querySelector('input').focus();
      return;
    }
    markReady();
    window.cbEvent?.('impressao_solicitada');
    window.print();
  });

  // A folha é desenhada localmente; o PDF contém uma imagem A4 de alta resolução.
  // O modo de impressão original continua disponível para texto selecionável.
  function pdfFromJpeg(jpeg, width, height) {
    const parts = [];
    let offset = 0;
    const starts = [0];
    const addPart = part => { parts.push(part); offset += typeof part === 'string' ? part.length : part.byteLength; };
    const object = (id, body) => { starts[id] = offset; addPart(id + ' 0 obj\n' + body + '\nendobj\n'); };
    addPart('%PDF-1.4\n');
    object(1, '<< /Type /Catalog /Pages 2 0 R >>');
    object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    object(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    starts[4] = offset;
    addPart('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + width + ' /Height ' + height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpeg.byteLength + ' >>\nstream\n');
    addPart(jpeg); addPart('\nendstream\nendobj\n');
    const draw = 'q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n';
    object(5, '<< /Length ' + draw.length + ' >>\nstream\n' + draw + 'endstream');
    const xref = offset;
    addPart('xref\n0 6\n0000000000 65535 f \n' + starts.slice(1).map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') +
      'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(parts, { type: 'application/pdf' });
  }

  function buildPdf() {
    const canvas = document.createElement('canvas');
    canvas.width = 1190; canvas.height = 1684;
    const c = canvas.getContext('2d');
    if (!c) throw new Error('Canvas indisponível');
    const ink = '#113d36', green = '#086a4c', soft = '#e6f5eb';
    c.fillStyle = '#fff'; c.fillRect(0, 0, 1190, 1684);
    const text = (value, x, y, size = 28, bold = false, color = ink) => {
      c.font = (bold ? '700 ' : '400 ') + size + 'px Arial, sans-serif';
      c.fillStyle = color; c.textBaseline = 'top'; c.fillText(value, x, y);
    };
    const wrapped = (value, x, y, maxWidth, size, lineHeight) => {
      c.font = '700 ' + size + 'px Arial, sans-serif';
      let line = '', baseline = y;
      for (const char of value) {
        if (line && c.measureText(line + char).width > maxWidth) {
          text(line.trimEnd(), x, baseline, size, true); baseline += lineHeight; line = '';
        }
        line += char;
      }
      if (line) text(line.trimEnd(), x, baseline, size, true);
    };
    const border = (x, y, w, h) => { c.strokeStyle = '#9dbcb0'; c.lineWidth = 2; c.strokeRect(x, y, w, h); };
    c.fillStyle = green; c.fillRect(60, 58, 1070, 22);
    text('MISSÃO CRESCER', 64, 102, 24, true, green);
    text(byId('name').textContent, 64, 151, 51, true);
    text('Semana de ____ / ____ a ____ / ____', 64, 228, 28);
    const week = days.slice(0, byId('weekend').checked ? 7 : 5);
    const x = 64, y = 300, total = 1062, first = 460, col = (total - first) / week.length;
    const header = 70, rowH = 120;
    c.fillStyle = soft; c.fillRect(x, y, total, header);
    border(x, y, first, header); text('Combinado', x + 16, y + 22, 27, true);
    week.forEach((day, j) => {
      const left = x + first + j * col;
      border(left, y, col, header); text(day.slice(0, 3), left + 10, y + 22, 25, true);
    });
    items.forEach((item, i) => {
      const top = y + header + i * rowH;
      if (i % 2 === 1) { c.fillStyle = '#f8fbf8'; c.fillRect(x, top, total, rowH); }
      border(x, top, first, rowH);
      wrapped(item.text.trim(), x + 16, top + 16, first - 32, 25, 30);
      week.forEach((day, j) => {
        const left = x + first + j * col, bx = left + (col - 36) / 2, by = top + (rowH - 36) / 2;
        border(left, top, col, rowH); border(bx, by, 36, 36);
        if (item.checks.has(day)) {
          c.strokeStyle = green; c.lineWidth = 5; c.beginPath();
          c.moveTo(bx + 6, by + 19); c.lineTo(bx + 15, by + 28); c.lineTo(bx + 31, by + 8); c.stroke();
        }
      });
    });
    let bottom = y + header + items.length * rowH + 36;
    text('Um dia em branco pode ser folga ou mudança de planos.', 64, bottom, 25);
    bottom += 60; text('No fim da semana, conversem:', 64, bottom, 34, true, green);
    for (const question of ['O que ficou mais fácil de lembrar?', 'Em que parte ainda precisamos de ajuda?', 'Qual combinado vamos manter ou mudar?']) {
      bottom += 70; text(question, 64, bottom, 26); c.strokeStyle = '#9dbcb0'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(64, bottom + 42); c.lineTo(1126, bottom + 42); c.stroke();
    }
    text('missaocrescer.com.br • ferramentas gratuitas para famílias', 64, 1600, 23, false, green);
    const data = canvas.toDataURL('image/jpeg', .94).split(',')[1];
    if (!data) throw new Error('Não foi possível criar a folha');
    const jpeg = Uint8Array.from(atob(data), char => char.charCodeAt(0));
    return pdfFromJpeg(jpeg, canvas.width, canvas.height);
  }

  download?.addEventListener('click', () => {
    const status = byId('download-status');
    const empty = items.findIndex(item => !item.text.trim());
    if (!items.length || empty !== -1) {
      status.textContent = 'Preencha ou remova os combinados em branco antes de baixar.';
      if (empty !== -1) list.children[empty].querySelector('input').focus();
      return;
    }
    try {
      const url = URL.createObjectURL(buildPdf());
      const link = document.createElement('a');
      link.href = url; link.download = 'missao-crescer-quadro-de-rotina.pdf';
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      markReady();
      status.textContent = 'PDF gerado. Confira os downloads do seu navegador.';
    } catch (error) {
      status.textContent = 'Não foi possível gerar o PDF neste aparelho. Use a opção Imprimir.';
    }
  });

  render();
  for (const id of ['editor', 'tools', 'actions']) byId(id).hidden = false;
})();
