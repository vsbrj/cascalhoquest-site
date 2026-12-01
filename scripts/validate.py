from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

class SiteParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = set()
        self.ids = set()
        self.references = []

    def handle_starttag(self, tag, attrs):
        self.tags.add(tag)
        values = dict(attrs)
        if values.get("id"):
            self.ids.add(values["id"])
        for attribute in ("src", "href"):
            if values.get(attribute):
                self.references.append(values[attribute])

root = Path(__file__).resolve().parent.parent
page = root / "index.html"
parser = SiteParser()
parser.feed(page.read_text(encoding="utf-8"))
assert {"html", "head", "title", "body"} <= parser.tags, "Estrutura HTML incompleta"
for ref in parser.references:
    url = urlsplit(ref)
    if url.scheme or url.netloc:
        continue
    if url.path:
        target = root / url.path.removeprefix("/")
        assert target.exists(), f"Arquivo local ausente: {ref}"
    elif url.fragment:
        assert url.fragment in parser.ids, f"Âncora ausente: {ref}"
print("Validação HTML concluída.")
