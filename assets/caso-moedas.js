(() => {
  const start = document.querySelector('#iniciar');
  if (!start) return;
  const panel = document.querySelector('#dossie');
  const first = document.querySelector('#contradicao');
  const second = document.querySelector('#segunda-etapa');
  const final = document.querySelector('#palpite');
  const end = document.querySelector('#fim');
  const restart = document.querySelector('#recomecar');
  function reset() {
    first.reset(); final.reset();
    panel.querySelectorAll('details').forEach(item => item.open = false);
    panel.querySelectorAll('[role=status]').forEach(item => item.textContent = '');
    panel.hidden = second.hidden = end.hidden = true;
    first.hidden = final.hidden = start.hidden = restart.hidden = false;
  }
  reset();
  start.addEventListener('click', () => {
    start.hidden = true; panel.hidden = false;
    panel.querySelector('h2').focus();
    window.cbEvent?.('iniciar_caso_moedas');
  });
  function verify(form, status, onSuccess) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const wrong = [...form.querySelectorAll('select')].find(field => field.value !== field.dataset.answer);
      if (wrong) {
        status.textContent = 'Ainda falta uma pista. ' + wrong.dataset.hint;
        wrong.focus();
        return;
      }
      status.textContent = '';
      form.hidden = true; onSuccess();
    });
  }
  verify(first, document.querySelector('#retorno-contradicao'), () => {
    second.hidden = false;
    second.querySelector('h2').focus();
  });
  verify(final, document.querySelector('#retorno'), () => {
    end.hidden = false;
    end.querySelector('h2').focus();
    window.cbEvent?.('concluir_caso_moedas');
  });
  restart.addEventListener('click', () => { reset(); start.focus(); });
})();