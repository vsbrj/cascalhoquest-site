"""Verifica a migração da marca, metadados e links no domínio canônico."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree
import json
import re

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://missaocrescer.com.br/"
BRAND = "Missão Crescer"
OLD_BRAND = "Crescer Brincando"
OLD_URL = "https://vsbrj.github.io/cascalhoquest-site/"


class SiteParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []
        self.ids = set()
        self.references = []
        self.meta = {}
        self.canonical = None
        self.schemas = []
        self.in_schema = False

    def handle_starttag(self, tag, attrs):
        self.tags.append(tag)
        values = dict(attrs)
        if "id" in values:
            assert values["id"] not in self.ids, f"ID duplicado {values['id']}"
            self.ids.add(values["id"])
        if tag == "img":
            assert "alt" in values and "width" in values and "height" in values, values
        if tag == "meta":
            self.meta[values.get("property") or values.get("name")] = values.get("content")
        if tag == "link" and values.get("rel") == "canonical":
            self.canonical = values["href"]
        if tag == "script" and values.get("type") == "application/ld+json":
            self.in_schema = True
        for attr in ("src", "href", "srcset"):
            if values.get(attr):
                self.references.append(values[attr])

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_schema = False

    def handle_data(self, data):
        if self.in_schema:
            self.schemas.append(json.loads(data))


pages = {}
for page in [ROOT / "index.html", *ROOT.glob("*/index.html"), ROOT / "assets/estudio.html"]:
    if page.parent.name == "site" and page.parent != ROOT:
        continue
    parser = SiteParser()
    content = page.read_text(encoding="utf-8")
    parser.feed(content)
    parser.close()
    path = page.relative_to(ROOT).as_posix()
    pages[path] = parser
    assert {"html", "head", "title", "body"} <= set(parser.tags), path
    assert not re.search(r"CascalhoQuest|CascalhoPlay|crescerbrincando\.com\.br|vsbrj\.github\.io|crescer-brincando-avatar", content, re.I), path
    assert OLD_BRAND.casefold() not in content.casefold() and "Crescer <b>Brincando</b>" not in content, path
    if path == "assets/estudio.html":
        assert parser.meta["robots"] == "noindex"
        assert BRAND in content and parser.canonical is None
        continue
    expected = BASE + path.removesuffix("index.html")
    assert parser.tags.count("h1") == 1, path
    assert parser.meta["description"] and BRAND in parser.meta["og:title"], path
    assert parser.meta["application-name"] == parser.meta["og:site_name"] == BRAND, path
    assert "Missão <b>Crescer</b>" in content, path
    for attr in ("title", "description", "image", "image:alt"):
        assert parser.meta["twitter:" + attr] == parser.meta["og:" + attr], (path, attr)
    assert parser.meta["twitter:card"] == "summary_large_image", path
    assert parser.meta["og:image"].startswith(BASE), path
    assert parser.canonical == parser.meta["og:url"] == expected, path
    assert parser.schemas[0]["@graph"][1]["url"] == expected, path
    parser.references.append(parser.meta["og:image"])

for path, parser in pages.items():
    for ref in parser.references:
        address = urljoin(BASE + path, ref)
        if not address.startswith(BASE):
            assert ref.startswith("https://"), (path, ref)
            continue
        url = urlsplit(address[len(BASE):])
        target = url.path + ("index.html" if not url.path or url.path.endswith("/") else "")
        assert (ROOT / target).is_file(), f"Arquivo local ausente {path} {ref}"
        if url.fragment:
            assert url.fragment in pages[target].ids, f"Âncora ausente {path} {ref}"

for css in (ROOT / "assets").glob("*.css"):
    for ref in re.findall(r'url\([\'"]?([^\'")]+)', css.read_text(encoding="utf-8")):
        assert (css.parent / ref).is_file(), (css, ref)

locations = [n.text for n in ElementTree.parse(ROOT/"sitemap.xml").findall(".//{*}loc")]
assert sorted(locations) == sorted(p.canonical for p in pages.values() if p.canonical)
assert len(locations) == 17 and len(set(locations)) == 17, locations
assert all(url.startswith(BASE) for url in locations)
assert (ROOT/"robots.txt").read_text().strip() == "User-agent: *\nAllow: /\nSitemap: " + BASE + "sitemap.xml"
assert OLD_URL not in (ROOT/"sitemap.xml").read_text()
print(f"{len(locations)} páginas, estúdio, arquivos locais, âncoras, metadados e sitemap validados.")

# O conteúdo público precisa ser descoberto por links HTML sem execução de scripts.
reachable = {"index.html"}
todo = ["index.html"]
while todo:
    path = todo.pop()
    for ref in pages[path].references:
        url = urljoin(BASE + path, ref)
        if not url.startswith(BASE):
            continue
        target = urlsplit(url[len(BASE):]).path
        if not target or target.endswith("/"):
            target += "index.html"
        if target in pages and target not in reachable:
            reachable.add(target)
            todo.append(target)
assert set(pages) == reachable, set(pages) - reachable
for path, parser in pages.items():
    if not parser.canonical:
        continue
    graph = parser.schemas[0]["@graph"]
    assert graph[0]["@type"] == "Organization" and graph[2]["@type"] == "WebSite"
    for node in (graph[0], graph[2]):
        assert node["name"] == BRAND, path
        assert node["url"] == BASE and node["@id"].startswith(BASE + "#"), path
    assert graph[0]["logo"].startswith(BASE), path
    assert graph[1]["publisher"]["@id"] == graph[0]["@id"], path
    assert graph[1]["@id"] == parser.canonical + "#conteudo", path
    if graph[1]["@type"] == "Article":
        assert graph[1]["author"]["@id"] == graph[0]["@id"] and graph[1]["datePublished"] == "2026-12-17", path
    assert graph[1]["image"] == parser.meta["og:image"], path
    assert graph[1]["isPartOf"]["@id"] == graph[2]["@id"]
    if path != "index.html":
        trail = graph[3]["itemListElement"]
        assert trail[-1]["item"] == parser.canonical
        assert all(item["item"] in locations for item in trail)
print("Todas as páginas têm links internos e dados estruturados coerentes.")

# O catálogo llms.txt deve apontar apenas para URLs canônicas publicadas.
llms = (ROOT / "llms.txt").read_text(encoding="utf-8")
assert sorted(re.findall(r"\]\((https://[^)]+)\)", llms)) == sorted(locations)
assert "em desenvolvimento" in llms and "dados fictícios" in llms
for path in ("index.html", "quadro-de-rotina/index.html"):
    content = (ROOT / path).read_text(encoding="utf-8")
    assert "grátis grátis" not in content
    assert not re.search(r'"@type"\s*:\s*"(?:SoftwareApplication|WebApplication)"', content)
print("Catálogo llms.txt e marcações de demonstração validados.")
