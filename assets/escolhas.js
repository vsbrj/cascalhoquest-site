(() => {
  const game = document.getElementById('escolhas');
  const offers = [['uma pipa',10],['um jogo de blocos',20],['um passeio de barco',15],['um livro de aventuras',10]];
  const output = game.querySelector('output');
  const [spend,save,restart] = game.querySelectorAll('button');
  let turn=0, balance=0;
  function render() {
    const over=turn===offers.length;
    spend.hidden=save.hidden=over;
    restart.hidden=!over;
    if(over) {
      const difference=balance-60;
      output.textContent='Saldo final de '+balance+' moedas. '+(difference>=0?'Você pode construir a casa e ficar com '+difference+' moedas.':'Faltam '+(-difference)+' moedas para a casa.')+' Qual escolha você manteria?';
      restart.focus();
      return;
    }
    balance+=20;
    const [item,cost]=offers[turn];
    output.textContent='Rodada '+(turn+1)+' de 4. Você recebeu 20 moedas e tem '+balance+'. Quer comprar '+item+' por '+cost+' moedas ou guardar tudo?';
    spend.textContent='Gastar '+cost+' moedas';
  }
  spend.onclick=()=>{balance-=offers[turn][1];turn++;render();};
  save.onclick=()=>{turn++;render();};
  restart.onclick=()=>{turn=balance=0;render();save.focus();};
  game.hidden=false;
  render();
})();
