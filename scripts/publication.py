"""Publicar com URLs da origem realmente associada ao projeto no Pages."""
from pathlib import Path
import sys
from shutil import copytree
from urllib.request import urlopen

BASE = "https://missaocrescer.com.br/"
LEGACY = "https://vsbrj.github.io/cascalhoquest-site/"


def prepare(host, folder):
    # Incluir conteúdo e downloads na pasta temporária do Pages.
    for section in ("materiais-gratuitos", "aplicativo", "cidade-virtual", "mesada-infantil", "cofrinho-infantil", "jogos-de-educacao-financeira", "atividades-educacao-financeira-infantil", "educadores", "rotina-diaria-infantil", "cartoes-de-rotina", "caca-ao-tesouro-para-imprimir", "enigmas-para-criancas", "jogo-de-detetive-para-imprimir"):
        copytree(Path(__file__).resolve().parents[1] / section, folder / section, dirs_exist_ok=True)
    from discovery import locations
    for url in locations((folder / "sitemap.xml").read_text()):
        path = url.removeprefix(BASE)
        assert (folder / path / "index.html").is_file(), f"Página ausente no artefato: {url}"
    for slug in ("caca-ao-tesouro-para-imprimir", "enigmas-para-criancas", "jogo-de-detetive-para-imprimir"):
        assert (folder / "materiais-gratuitos" / "pdfs" / f"missao-crescer-{slug}.pdf").is_file(), slug
    if host == "missaocrescer.com.br":
        with urlopen(BASE, timeout=15) as response:
            if response.status != 200 or response.geturl() != BASE or b'id="demonstracao"' not in response.read():
                raise RuntimeError("Verifique o site e HTTPS antes de publicar")
        return
    if host:
        raise ValueError("Domínio inesperado no Pages")
    print("Pages sem domínio próprio. Manter URLs do projeto até a associação.")
    for path in [*folder.rglob("index.html"), folder/"robots.txt", folder/"sitemap.xml", folder/"llms.txt"]:
        path.write_text(path.read_text().replace(BASE, LEGACY))


def verify_legacy():
    from discovery import fetch, locations, Head
    urls = locations(Path("sitemap.xml").read_text())
    expected = [url.replace(BASE, LEGACY) for url in urls]
    assert locations(fetch(LEGACY+"sitemap.xml")) == expected
    assert LEGACY+"sitemap.xml" in fetch(LEGACY+"robots.txt")
    for url in expected:
        parser = Head()
        page = fetch(url)
        parser.feed(page)
        assert parser.canonical == parser.og_url == url and "Missão Crescer" in page
        print("OK", url)
    return True


if __name__ == "__main__":
    if sys.argv[1] == "prepare":
        prepare(sys.argv[2], Path("site"))
    elif sys.argv[1] == "verify-legacy":
        from discovery import retry
        if not retry(verify_legacy):
            sys.exit("Verifique a publicação temporária no Pages")
    else:
        sys.exit("Operação desconhecida")
