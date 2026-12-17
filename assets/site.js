(() => {
  'use strict';
  // Sinais locais para testes do percurso. Sem rede, identificadores ou texto livre.
  const source = new URLSearchParams(location.search).get('utm_source');
  const channel = ['instagram','whatsapp','google','youtube','pinterest','tiktok','facebook'].includes(source)
    ? source : 'outro';
  window.cbEvent = name => document.dispatchEvent(new CustomEvent('cb:acao', {
    detail: { name, channel }
  }));

  const menu = document.getElementById('menu');
  const toggle = document.getElementById('toggle');
  toggle.hidden = false;
  document.querySelector('.bar').classList.add('interactive');
  function showMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.classList.toggle('open', open);
  }
  toggle.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    showMenu(open);
    if (open) menu.querySelector('a').focus();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      showMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target)) showMenu(false);
    if (e.target.closest('a[href*="#demonstracao"]')) window.cbEvent('clique_demonstracao');
    if (e.target.closest('a[href*="quadro-de-rotina/"]')) window.cbEvent('clique_quadro');
  });
  document.querySelector('.bar').addEventListener('focusout', e => {
    if (!e.currentTarget.contains(e.relatedTarget)) showMenu(false);
  });
  function revealAnswer() {
    if (location.hash === '#privacidade') document.querySelector('#privacidade')?.setAttribute('open','');
  }
  window.addEventListener('hashchange', revealAnswer);
  revealAnswer();

  for (const btn of document.querySelectorAll('.share')) {
    btn.hidden = false;
    btn.addEventListener('click', async () => {
      const status = btn.nextElementSibling;
      const url = document.querySelector('link[rel="canonical"]').href;
      status.textContent = '';
      try {
        if (navigator.share) {
          await navigator.share({title: document.title, url});
        } else {
          await navigator.clipboard.writeText(url);
          status.textContent = 'Link copiado!';
        }
      } catch (err) {
        if (err.name !== 'AbortError') status.textContent = 'Copie o link público ' + url;
      }
    });
  }
  const simulator = document.querySelector('#simulador');
  if (simulator) {
    const fields = simulator.elements;
    function recalculate() {
      const perWeek = Number(fields.missoes.value) * Number(fields.moedas.value);
      const left = Math.max(0, Number(fields.meta.value) - Number(fields.saldo.value));
      const weeks = Math.ceil(left / perWeek);
      simulator.querySelector('output').textContent = left === 0
        ? 'O saldo já cobre a meta. Sobram ' + (Number(fields.saldo.value) - Number(fields.meta.value)) + ' moedas.'
        : 'Faltam ' + left + ' moedas. Guardando ' + perWeek + ' por semana, vocês chegam lá em ' +
          weeks + (weeks === 1 ? ' semana.' : ' semanas.');
    }
    simulator.addEventListener('input', recalculate);
    recalculate();
  }
})();
