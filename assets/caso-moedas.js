(() => {
  const start = document.querySelector('#iniciar');
  if (!start) return;
  const panel = document.querySelector('#dossie');
  panel.hidden = true;
  start.hidden = false;
  start.addEventListener('click', () => {
    start.hidden = true;
    panel.hidden = false;
    panel.querySelector('h2').focus();
    window.cbEvent?.('iniciar_caso_moedas');
  });
  const form = document.querySelector('#palpite');
  const status = document.querySelector('#retorno');
  const end = document.querySelector('#fim');
  form.hidden = false;
  end.hidden = true;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const notes = ['Confira os cartões B e C. Que número abriu o cofre?', 'Compare os horários dos recibos com a abertura do cofre.', 'Qual estande recebeu moedas douradas?'];
    const errors = [...form.querySelectorAll('select')].map((field,i) =>
      field.value === field.dataset.answer ? '' : notes[i]).filter(Boolean);
    if (errors.length) {
      status.textContent = 'Ainda falta uma pista. ' + errors[0];
      return;
    }
    status.textContent = '';
    form.hidden = true;
    end.hidden = false;
    end.querySelector('details').open = true;
    end.querySelector('h2').focus();
    window.cbEvent?.('concluir_caso_moedas');
  });
  document.querySelector('#recomecar').addEventListener('click', () => {
    form.reset();
    panel.querySelectorAll('details').forEach(item => item.open = false);
    panel.hidden = end.hidden = true;
    form.hidden = start.hidden = false;
    start.focus();
  });
})();