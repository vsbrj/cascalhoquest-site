"""Percorre a cópia local do site na raiz ou subpasta anterior com o Chrome do runner, sem instalar pacotes."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from threading import Thread
from time import sleep
from urllib.parse import urlsplit
import re
import sys


ROOT = Path(__file__).resolve().parents[1]
PREFIX = "/cascalhoquest-site/" if "--legacy" in sys.argv else "/"
TEST = r"""<!doctype html><meta charset="utf-8"><body><output>Pendente</output>
<script>
const output = document.querySelector('output');
const prefix = '__SITE_PREFIX__';
const base = 'https://missaocrescer.com.br/';
const pages = ['','caca-ao-tesouro-para-imprimir/','enigmas-para-criancas/','jogo-de-detetive-para-imprimir/','educadores/','rotina-diaria-infantil/','cartoes-de-rotina/','mesada-infantil/','cofrinho-infantil/','jogos-de-educacao-financeira/','atividades-educacao-financeira-infantil/','materiais-gratuitos/', 'cidade-virtual/', 'aplicativo/', '?utm_source=instagram', 'quadro-de-rotina/?rotina=tela&itens=101', 'rotina-antes-da-escola/',
               'tempo-de-tela/', 'educacao-financeira-infantil/', 'avatar/', 'guias/', 'tarefas-infantis-por-idade/',
               'recompensas-para-criancas/', 'aplicativo-de-tarefas-infantis/',
               'quadro-de-rotina/?rotina=noite&faixa=0&objetivo=casa'];

function check(condition, message) {
  if (!condition) throw new Error(message);
}

async function exercise(frame) {
  const doc = frame.contentDocument;
  const all = selector => doc.querySelectorAll(selector);
  const get = selector => {
    const element = doc.querySelector(selector);
    check(element, 'Elemento ausente: ' + selector);
    return element;
  };
  const click = selector => {
    const element = get(selector);
    check(!element.disabled, 'Controle desativado: ' + selector);
    element.click();
  };
  const fits = () => {
    const {scrollWidth, clientWidth} = doc.documentElement;
    check(scrollWidth <= clientWidth + 1, 'Rolagem horizontal: ' + scrollWidth + ' > ' + clientWidth);
  };

  get('h1');
  check(get('.brand').textContent.trim() === 'Missão Crescer', 'Marca incorreta');
  check(get('link[rel=canonical]').href.startsWith(base), 'Canônica antiga');
  fits();
  if (frame.dataset.page === '') {
    if (frame.width === '360') {
      click('#toggle');
      get('#toggle[aria-expanded=true]');
      fits();
      click('#toggle');
    }
    click('#cenarios [data-mode="tela"]');
    check(all('#screen [data-task]:checked').length === 3, 'Rotina inicial incompleta');
    all('#screen [data-task]')[1].click();
    click('#screen #next');
    check(all('#screen [data-done]').length === 2, 'Seleção de missões incorreta');
    // Reconsultar após cada clique porque a tela pode ser redesenhada.
    all('#screen [data-done]')[0].click();
    all('#screen [data-done]')[1].click();
    click('#screen #next');
    click('[data-review]');
    click('#approve');
    check(get('#next').disabled && !all('#spend').length, 'Uma pendência liberou a recompensa');
    click('[data-done]:not(:checked)');
    click('#next');
    click('#approve');
    fits();
    get('#spend');
    click('#save-coins');
    get('#result');
    const board = new URL(get('#levar').href);
    check(board.pathname === prefix + 'quadro-de-rotina/' &&
          board.searchParams.get('rotina') === 'tela' && board.searchParams.get('itens') === '101',
          'O quadro perdeu a seleção da demonstração');
    click('#cenarios [data-mode="escola"]');
    click('#coins');
    click('#next');
    for (const task of all('[data-done]')) task.click();
    click('#next');
    click('#approve');
    get('#result');
    check(!all('#spend').length, 'Oferta de gasto com moedas desativadas');
  } else if (frame.dataset.page === '?utm_source=instagram') {
    let detail;
    doc.addEventListener('cb:acao', e => { detail = e.detail; });
    frame.contentWindow.cbEvent('inicio_demo_escola');
    check(detail.name === 'inicio_demo_escola' && detail.channel === 'instagram', 'Canal UTM alterado');
    let shared;
    Object.defineProperty(frame.contentWindow.navigator, 'share', {
      value: payload => { shared = payload; return Promise.resolve(); }, configurable: true
    });
    click('.share');
    check(shared.url === base && shared.title.includes('Missão Crescer'), 'Link compartilhado incorreto');
  } else if (frame.dataset.page.includes('rotina=noite')) {
    check(get('#q-age').value === '0' && get('#q-goal').value === 'casa' &&
          get('#q-times [value=noite]').checked, 'Modelo incorreto');
  } else if (frame.dataset.page === 'recompensas-para-criancas/') {
    let prints = 0;
    frame.contentWindow.print = () => prints++;
    check(all('.ideas button').length === 18, 'Faltam ideias');
    click('.ideas button');
    get('#prazo').value = 'Amanhã';
    get('#prazo').dispatchEvent(new Event('change'));
    check(get('#frase').textContent.startsWith('Amanhã'), 'Data incorreta');
    click('#imprimir');
    check(prints === 1, 'Falha na impressão do acordo');
  } else if (frame.dataset.page === 'tarefas-infantis-por-idade/') {
    check(all('.kits li').length === 72 && all('.kits a').length === 24, 'Modelos incompletos');
  } else if (frame.dataset.page.startsWith('quadro-de-rotina/')) {
    let prints = 0;
    frame.contentWindow.print = () => { prints++; };
    check(all('#q-body tr').length === 2 && get('#q-times [value=tela]').checked,
          'O quadro ignorou a rotina recebida');
    const field = get('#q-list input');
    field.value = 'Escolher o próximo jogo';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    check(get('#q-body th').textContent === field.value, 'A prévia não reflete a edição');
    click('#q-body button');
    click('#q-list [data-action=down]');
    click('#q-weekend');
    check(all('#q-days th').length === 8, 'Faltam dias na semana completa');
    get('#q-body tr:nth-child(2) [aria-pressed=true]');
    click('#q-add');
    click('#q-print');
    check(prints === 0, 'Impressão liberada com item vazio');
    click('#q-list li:last-child [data-action=remove]');
    click('#q-print');
    check(prints === 1, 'A impressão não foi solicitada uma única vez');
    check(all('#kit-cards input').length === 100, 'Catálogo visual incompleto');
    const artwork = Array.from(all('#kit-cards canvas'));
    check(artwork.length === 100 && artwork.every(el => el.width >= 180 && el.getContext('2d').getImageData(90,90,1,1).data[3] === 255), 'Faltam cenas nos cartões');
    check(new Set(artwork.map(el => el.toDataURL('image/jpeg',0.5))).size === 100, 'Cenas repetidas');
    check(all('#kit-cards input:checked').length === 18, 'Kit inicial incorreto');
    const child = get('#kit-child');
    child.value = 'Ana Luísa';
    child.dispatchEvent(new Event('input'));
    check(get('#q-name').textContent.includes(child.value), 'Nome ausente');
    const sceneHashes = () => Array.from(all('#kit-cards canvas'), el=>el.toDataURL('image/jpeg',.45));
    click('#kit-cast [value=girl]');
    const girls=sceneHashes();
    click('#kit-cast [value=boy]');
    const boys=sceneHashes();
    check(new Set(girls).size===100 && new Set(boys).size===100, 'Cenas personalizadas repetidas');
    check(girls.filter((img,i)=>img!==boys[i]).length===93,'Troca de personagem incompleta');
    check(all('#kit-cards input:checked').length===18 && get('#q-progress').value===1,'Escolhas perdidas');
    const picker=get('#q-list select');
    picker.value='54';
    picker.dispatchEvent(new Event('change'));
    check(get('#q-body canvas').dataset.scene==='54','Ilustração do quadro não mudou');
    for(const id of ['#kit-visual','#quadro-semanal']){
      click('.kit-jump a[href="'+id+'"]');
      check(get('#kit-app').offsetWidth && get('.q-columns').offsetWidth,'Editor oculto');
    }
    click('#kit-all');
    check(all('#kit-cards input:checked').length === 100, 'Seleção completa falhou');
    check(get('#kit-page').textContent.includes('de 10'), 'Número de páginas do PDF incorreto');
    const category = get('#kit-category');
    category.selectedIndex = 1;
    category.dispatchEvent(new Event('change'));
    check(all('#kit-cards input').length === 10, 'Filtro de categoria incorreto');
    click('#kit-none');
    check(all('#kit-cards input:checked').length === 0, 'Limpar seleção falhou');
    click('#kit-all-filtered');
    check(all('#kit-cards input:checked').length === 10, 'Seleção filtrada falhou');
    click('#kit-next');
    check(get('#kit-page').textContent.includes('2 de 4'), 'Navegação da prévia falhou');
    let saved;
    const win = frame.contentWindow;
    const original = win.URL.createObjectURL;
    win.URL.createObjectURL = blob => { saved = blob; return 'blob:test-kit'; };
    doc.addEventListener('click', event => { if (event.target.matches('a[download]')) event.preventDefault(); });
    const visual=get('#rotina-visual');
    visual.open=true;
    visual.dispatchEvent(new Event('toggle'));
    const age=get('#rv-age'),period=get('#rv-period');
    for(const a of ['0','1','2','3'])for(const t of ['0','1','2']){
      age.value=a;period.value=t;
      age.dispatchEvent(new Event('change'));
      const n=all('#rv-steps select').length;
      check(n>=2 && n<=6 && all('#rv-cards canvas').length===2,'Sequência visual inválida');
    }
    age.value='0';period.value='1';period.dispatchEvent(new Event('change'));
    get('#rv-edit').open=true;
    click('#rv-add');
    const custom=get('#rv-steps li:last-child input');
    custom.value='Escolher o livro';custom.dispatchEvent(new Event('input'));
    click('#rv-steps li:last-child button');
    check(get('#rv-steps li:nth-child(2) input').value==='Escolher o livro','Ordem incorreta');
    click('#rv-steps li:last-child button:last-child');
    check(all('#rv-steps li').length===2,'Remoção incorreta');
    click('#rv-focus');click('#rv-contrast');
    check(all('#rv-cards canvas').length===1 && visual.classList.contains('rv-contrast'),'Foco ou contraste incorreto');
    click('#rv-next');click('#rv-next');
    check(get('#rv-next').disabled && doc.activeElement===get('#rv-reset'),'Foco final perdido');
    click('#rv-back');click('#rv-reset');
    check(doc.activeElement===get('#rv-next') && get('#rv-back').disabled,'Reinício incorreto');
    fits();
    click('#rv-ink');click('#rv-pdf');
    for(let i=0;i<400 && !saved;i++)await fetch('/wait-pdf',{cache:'no-store'});
    check(saved && new TextDecoder().decode(await saved.arrayBuffer()).includes('/Count 2 /Kids'),'PDF do painel inválido');
    saved=undefined;
    visual.open=false;
    const models=get('#modelos'),layout=get('#kit-layout');
    models.open=true;
    for(const id of ['pequenos','escola','autonomia','rotina','conquistas','estudos']){
      layout.value=id;
      layout.dispatchEvent(new Event('change'));
      check(all('#kit-edit-lines input').length===(id==='estudos'?7:id==='conquistas'?10:12),'Modelo A4 incompleto');
      fits();
    }
    const first=get('#kit-edit-lines input');
    first.value='Revisar o caderno';
    first.dispatchEvent(new Event('input'));
    click('#kit-land-pdf');
    for(let i=0;i<400 && !saved;i++)await fetch('/wait-pdf',{cache:'no-store'});
    check(saved && new TextDecoder().decode(await saved.arrayBuffer()).includes('/MediaBox [0 0 841.89 595.28]'),'PDF horizontal inválido');
    saved=undefined;
    models.open=false;
    click('#kit-week-pdf');
    for(let i=0;i<400 && !saved;i++)await fetch('/wait-pdf',{cache:'no-store'});
    check(saved && new TextDecoder().decode(await saved.arrayBuffer()).includes('/Count 1 /Kids'),'PDF semanal inválido');
    saved=undefined;
    click('#kit-download');
    // Uma requisição local mantém o relógio virtual do Chrome em espera durante canvas.toBlob.
    for (let i=0; i<400 && !saved; i++) await fetch('/wait-pdf', {cache:'no-store'});
    win.URL.createObjectURL = original;
    check(saved && saved.type === 'application/pdf', 'PDF gratuito não gerado');
    const bytes = new Uint8Array(await saved.arrayBuffer());
    check(new TextDecoder().decode(bytes.slice(0,8)) === '%PDF-1.4', 'Cabeçalho PDF inválido');
    check(new TextDecoder().decode(bytes).includes('/Count 4 /Kids'), 'PDF sem quatro folhas');

  } else if (frame.dataset.page === 'jogo-de-detetive-para-imprimir/') {
    check(get('#dossie').hidden && get('#segunda-etapa').hidden && get('#fim').hidden, 'Caso liberado antes do início');
    click('#iniciar');
    check(!get('#dossie').hidden && get('#segunda-etapa').hidden, 'Prova F liberada cedo demais');
    const answers = (selector, values) => {
      const fields = all(selector + ' select');
      values.forEach((value, i) => fields[i].value = value);
      click(selector + ' button[type=submit]');
    };
    for (const who of ['tom','lia','ivo']) for (const evidence of ['ae','bc','cd']) {
      if (who === 'lia' && evidence === 'bc') continue;
      answers('#contradicao', [who,evidence]);
      check(get('#segunda-etapa').hidden && !get('#contradicao').hidden, 'Combinação incorreta liberou F');
    }
    answers('#contradicao',['lia','bc']);
    check(!get('#segunda-etapa').hidden && get('#contradicao').hidden && get('#fim').hidden, 'Dedução correta não liberou F');
    fits();
    for (const dest of ['livros','jogos','luz']) for (const receipt of ['14','34','24']) {
      if (dest === 'luz' && receipt === '24') continue;
      answers('#palpite',[dest,receipt]);
      check(get('#fim').hidden, 'Combinação incorreta concluiu caso');
    }
    answers('#palpite',['luz','24']);
    check(!get('#fim').hidden && get('#palpite').hidden, 'Gabarito não liberado');
    click('#recomecar'); 
    check(get('#dossie').hidden && get('#segunda-etapa').hidden && get('#fim').hidden && all('#contradicao select')[0].value === '', 'Reinício incompleto');
    const pdf = await fetch(get('a[download]').href);
    check(pdf.ok && (await pdf.text()).startsWith('%PDF-'), 'PDF do caso ausente');
  } else if (['caca-ao-tesouro-para-imprimir/','enigmas-para-criancas/'].includes(frame.dataset.page)) {
    const pdf = await fetch(get('a[download]').href);
    check(pdf.ok && (await pdf.text()).startsWith('%PDF-'), 'PDF da aventura ausente');
  } else if (frame.dataset.page === 'cidade-virtual/') {
    click('[data-comprar]:nth-child(2)');
    click('[data-turno]');
    check(get('#construir output').textContent.includes('Saldo de 45'), 'Caixa da cidade incorreto');
    click('[data-reset]');
    check(get('#construir output').textContent.includes('100 moedas'), 'Falha ao recomeçar');
  } else if (frame.dataset.page === 'materiais-gratuitos/') {
    check(all('#avaliar select').length===7 && get('[data-whats]').href.includes('whatsapp'), 'Avaliação ou compartilhamento ausente');
    check(all('a[download]').length===19, 'Faltam PDFs');
    check(all('a[href*="plano="]').length===10, 'Faltam modelos');
  } else if (frame.dataset.page.startsWith('educacao-financeira')) {
    const select = get('[name=saldo]');
    select.value = '0';
    select.dispatchEvent(new Event('input', {bubbles:true}));
    check(get('output').textContent.includes('5 semanas'), 'Prazo incorreto para saldo zero');
    select.value = '50';
    select.dispatchEvent(new Event('input', {bubbles:true}));
    check(get('output').textContent.includes('já cobre'), 'Meta atingida não reconhecida');
  } else if (frame.dataset.page === 'avatar/') {
    const studio = get('#estudio').contentDocument;
    const girl = studio.querySelector('#model-menina');
    girl.click();
    check(girl.getAttribute('aria-pressed') === 'true', 'O avatar não mudou');
  }
  fits();
}

for (const width of [360, 1280]) {
  for (const page of pages) {
    const frame = document.createElement('iframe');
    frame.width = width;
    frame.height = 800;
    frame.dataset.page = page;
    frame.src = prefix + page;
    document.body.append(frame);
  }
}
window.addEventListener('load', async () => {
  for (const frame of document.querySelectorAll('iframe')) {
    try {
      output.textContent = 'Verificando ' + frame.width + 'px ' + frame.dataset.page;
      await frame.contentDocument.fonts.ready;
      await exercise(frame);
    } catch (error) {
      output.textContent = frame.width + 'px ' + frame.src + ' — ' + error.message;
      return;
    }
  }
  output.textContent = 'OK';
});
</script>""".replace("__SITE_PREFIX__", PREFIX).encode()


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/wait-pdf":
            sleep(0.025)
            self.send_response(204)
            self.end_headers()
            return
        if path == "/test":
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(TEST)))
            self.end_headers()
            self.wfile.write(TEST)
        elif path == PREFIX + "quadro-de-rotina/imprimir":
            page = (ROOT / "quadro-de-rotina/index.html").read_bytes()
            setup = b"""<script>
            window.addEventListener('load', () => {
              document.querySelector('#q-weekend').click();
              document.querySelector('#q-times [value=noite]').click();
              document.querySelectorAll('#q-list input').forEach(el => {
                el.value = 'W'.repeat(48);
                el.dispatchEvent(new Event('input', {bubbles: true}));
              });
            });
            </script>"""
            page = page.replace(b"</body>", setup + b"</body>")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(page)))
            self.end_headers()
            self.wfile.write(page)
        elif path.startswith(PREFIX):
            self.path = "/" + path[len(PREFIX):]
            super().do_GET()
        else:
            self.send_error(404)

    def log_message(self, *args):
        pass


def main():
    chrome = which("google-chrome") or which("chromium")
    if not chrome:
        raise SystemExit("Chrome ou Chromium não encontrado")
    handler = partial(Handler, directory=ROOT)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, TemporaryDirectory() as profile:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            result = run([
                chrome, "--headless", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
                f"--user-data-dir={profile}", "--virtual-time-budget=30000", "--dump-dom",
                f"http://127.0.0.1:{server.server_port}/test",
            ], capture_output=True, text=True, timeout=90, cwd=ROOT)
            status = re.search(r"<output>(.*?)</output>", result.stdout, re.S)
            if result.returncode or not status or status[1] != "OK":
                raise SystemExit(status[1] if status else result.stderr[-1500:] or "Chrome sem resposta")
            print("Chrome: dez páginas, funil, UTM, compartilhamento e quadro verificados em 360 e 1280 px.")
            pdf = Path(profile) / "quadro.pdf"
            run([
                chrome, "--headless", "--disable-gpu", "--no-first-run", "--no-pdf-header-footer",
                f"--user-data-dir={profile}", f"--print-to-pdf={pdf}", "--virtual-time-budget=2000",
                f"http://127.0.0.1:{server.server_port}{PREFIX}quadro-de-rotina/imprimir",
            ], capture_output=True, check=True, timeout=45, cwd=ROOT)
            data = pdf.read_bytes()
            pages = len(re.findall(rb"/Type\s*/Page\b", data))
            if which("pdfinfo"):
                info = run(["pdfinfo", pdf], capture_output=True, text=True, check=True).stdout
                pages = int(re.search(r"Pages:\s+(\d+)", info)[1])
                print(next(line for line in info.splitlines() if line.startswith("Page size:")))
            if pages != 1:
                raise SystemExit(f"Esperava uma página para seis itens. PDF com {pages} páginas e {len(data)} bytes.")
            print("Quadro com seis itens e sete dias impresso em uma página.")
        finally:
            server.shutdown()



if __name__ == "__main__":
    main()
