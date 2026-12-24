"""Verificação pública pós-deploy: URLs, redirecionamentos e rastreabilidade.

Não autentica rastreadores, não confirma indexação e não altera DNS ou Pages.
"""
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from time import sleep
from urllib.request import HTTPRedirectHandler, Request, build_opener, urlopen
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

BASE = "https://missaocrescer.com.br/"
LEGACY = "https://vsbrj.github.io/cascalhoquest-site/"
WWW = "https://www.missaocrescer.com.br/"
ROOT = Path(__file__).resolve().parents[1]
BOTS = ("Googlebot", "bingbot", "OAI-SearchBot")


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = None
        self.og_url = None
        self.robots = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical = a.get("href")
        if tag == "meta":
            if a.get("property") == "og:url":
                self.og_url = a.get("content")
            if a.get("name", "").lower() in ("robots", *(b.lower() for b in BOTS)):
                self.robots.append(a.get("content", ""))


class PermanentRedirects(HTTPRedirectHandler):
    """Exigir 301/308 e destinos no host esperado, sem redirecionar para a home."""
    def __init__(self, target):
        super().__init__()
        self.target = target
        self.hops = []

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        assert code in (301, 308), f"{req.full_url}: redirect temporário {code}"
        assert newurl == self.target, f"{req.full_url}: redirect incorreto {newurl}"
        self.hops.append((code, newurl))
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def request(url):
    return Request(url, headers={"User-Agent": "MissaoCrescer-Discovery/1.0"})


def fetch(url):
    with urlopen(request(url), timeout=12) as response:
        assert response.status == 200 and response.geturl() == url, (url, response.geturl())
        assert not blocked(response.headers.get("X-Robots-Tag", "")), (url, "X-Robots-Tag")
        return response.read().decode("utf-8")


def blocked(value):
    return any(token in value.lower() for token in ("noindex", "none", "nofollow"))


def check_redirect(old, new):
    handler = PermanentRedirects(new)
    opener = build_opener(handler)
    with opener.open(request(old), timeout=12) as response:
        assert handler.hops and response.status == 200 and response.geturl() == new, (old, new, response.geturl())


def verify_page(url):
    path = url.removeprefix(BASE)
    head = Head()
    head.feed(fetch(url))
    assert head.canonical == head.og_url == url, (url, head.canonical, head.og_url)
    assert not any(blocked(v) for v in head.robots), (url, head.robots)
    check_redirect(LEGACY + path, url)
    check_redirect(WWW + path, url)
    print("OK: canônica e redirects permanentes", url)
    return True


def retry(fn, *args):
    for delay in (0, 5, 15):
        sleep(delay)
        try:
            return fn(*args)
        except (OSError, AssertionError) as exc:
            print(f"{args}: {exc}")
    return False


def locations(xml):
    return [el.text for el in ElementTree.fromstring(xml).findall(".//{*}loc")]


def verify_root(urls):
    robots = fetch(BASE + "robots.txt")
    assert "Sitemap: " + BASE + "sitemap.xml" in robots
    assert sorted(locations(fetch(BASE + "sitemap.xml"))) == sorted(urls)
    rules = RobotFileParser()
    rules.parse(robots.splitlines())
    for bot in BOTS:
        assert all(rules.can_fetch(bot, url) for url in urls), f"{bot}: bloqueado"
    print("OK: sitemap publicado e robots na raiz")
    return True


def verify_query():
    path = "quadro-de-rotina/?rotina=tela&itens=101&utm_source=instagram"
    for origin in (LEGACY, WWW):
        check_redirect(origin + path, BASE + path)
    print("OK: parâmetros de rotina e UTM preservados")
    return True


def main():
    urls = locations((ROOT / "sitemap.xml").read_text(encoding="utf-8"))
    assert len(urls) == len(set(urls)) == 23 and all(url.startswith(BASE) for url in urls)
    with ThreadPoolExecutor(max_workers=6) as pool:
        found = sum(pool.map(lambda u: retry(verify_page, u), urls))
        root_ok = retry(verify_root, urls)
        query_ok = retry(verify_query)
    print(f"Páginas e redirects confirmados: {found}/{len(urls)}")
    if found != len(urls) or not root_ok or not query_ok:
        raise SystemExit("Migração pública incompleta. Não anunciar nem enviar sitemap até corrigir.")


if __name__ == "__main__":
    main()

# Somente commits que solicitam explicitamente a prova sintética.
if __name__ == "__main__":
    import os
    import subprocess
    if os.environ.get("GITHUB_ACTIONS") == "true" and "[teste-lista]" in subprocess.check_output(["git","log","-1","--format=%s"],text=True):
        subprocess.run(["node", "scripts/check-launch.cjs"], check=True, timeout=60)
