(() => {
  const panel = document.querySelector('#acordo');
  const date = document.querySelector('#prazo');
  const title = document.querySelector('#ideia');
  const update = () => {
    document.querySelector('#frase').textContent = date.value + ' vamos reservar um momento para ' +
      title.textContent.toLowerCase() + '.';
  };
  date.addEventListener('change', update);
  document.querySelector('#imprimir').onclick = () => window.print();
  document.querySelectorAll('.ideas li').forEach(item => {
    const button = document.createElement('button');
    button.textContent = item.textContent;
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => {
      document.querySelector('.ideas [aria-pressed=true]')?.setAttribute('aria-pressed','false');
      button.setAttribute('aria-pressed','true');
      title.textContent = button.textContent;
      panel.hidden = false;
      update();
      panel.querySelector('h2').focus({preventScroll:true});
      panel.scrollIntoView({block:'center'});
      window.cbEvent?.('recompensa_escolhida');
    };
    item.replaceChildren(button);
  });
})();
