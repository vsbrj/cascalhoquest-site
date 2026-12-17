"""Diagnóstico público após o deploy. Não autentica robôs nem comprova indexação."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree
from time import sleep

base = 'https://vsbrj.github.io/cascalhoquest-site/'
urls = [el.text for el in ElementTree.parse(Path(__file__).resolve().parents[1]/'sitemap.xml').findall('.//{*}loc')]
assert all(url.startswith(base) for url in urls)


def fetch(url):
    with urlopen(url, timeout=12) as response:
        if response.headers.get('X-Robots-Tag'):
            print(url, response.headers.get('X-Robots-Tag'))
        return response.read().decode('utf-8')


def check(url):
    for delay in (0, 5, 15):
        sleep(delay)
        try:
            if f'rel="canonical" href="{url}"' in fetch(url):
                print('OK', url)
                return True
        except OSError as exc:
            print(url, exc)
    return False


rules = RobotFileParser()
try:
    rules.parse(fetch('https://vsbrj.github.io/robots.txt').splitlines())
except HTTPError as exc:
    if exc.code != 404:
        raise
    print('Sem robots.txt na raiz do host (404).')
    rules.allow_all = True
for bot in ['Googlebot', 'bingbot', 'OAI-SearchBot']:
    print(bot, 'URLs permitidas pelas regras da raiz', sum(rules.can_fetch(bot, u) for u in urls), '/', len(urls))
with ThreadPoolExecutor(max_workers=4) as pool:
    found = sum(pool.map(check, urls))
print('Páginas com canônica pública confirmada', found, '/', len(urls))
if found != len(urls):
    raise SystemExit('Verificar propagação do Pages')
