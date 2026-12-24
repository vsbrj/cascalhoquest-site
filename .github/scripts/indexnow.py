"""Notify IndexNow after public deployment. No credentials or user data."""
import argparse
import json
from pathlib import Path
import subprocess
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit, unquote, quote
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

def git(*args):
    return subprocess.check_output(["git", *args], text=True)

def sitemap(text, host):
    urls = {}
    for item in ET.fromstring(text).findall("{*}url"):
        url = item.findtext("{*}loc")
        if not url or urlsplit(url).netloc != host or urlsplit(url).scheme != "https":
            raise ValueError("Unrecognized sitemap URL")
        urls[url] = item.findtext("{*}lastmod") or ""
    return urls

def source(url):
    path = unquote(urlsplit(url).path).lstrip("/")
    return path + "index.html" if not path or path.endswith("/") else path

def selection(current, previous, changed, initial):
    if initial:
        return sorted(current)
    urls = set(current) ^ set(previous)
    for url in set(current) & set(previous):
        if current[url] != previous[url] or source(url) in changed:
            urls.add(url)
    if any(p.startswith("assets/") or Path(p).suffix.lower() in {".css", ".js", ".png", ".jpg", ".jpeg", ".webp", ".svg", ".pdf", ".woff2"} for p in changed if not p.startswith((".", "docs/", "scripts/"))):
        urls.update(current)
    return sorted(urls)

def get(url):
    req = Request(url, headers={"User-Agent": "IndexNow-site-check/1.0", "Cache-Control": "no-cache"})
    with urlopen(req, timeout=12) as response:
        if response.status != 200 or urlsplit(response.geturl()).netloc != urlsplit(url).netloc:
            raise ValueError("Unexpected public response: " + url)
        return response.read()

def wait_public(base, key, current, paths, verify_content):
    for attempt in range(12):
        try:
            if get(base + key + ".txt").decode().strip() != key:
                raise ValueError("Key file not yet published")
            if sitemap(get(base + "sitemap.xml"), urlsplit(base).netloc) != current:
                raise ValueError("Sitemap not yet published")
            if verify_content:
                for url in paths:
                    p = Path(source(url))
                    if p.is_file() and get(url).strip() != p.read_bytes().strip():
                        raise ValueError("Page still differs from repository: " + url)
            return
        except (OSError, ValueError) as exc:
            print("Waiting for production:", exc, flush=True)
            if attempt == 11:
                raise
            time.sleep(15)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--host", required=True)
    parser.add_argument("--key-file", required=True)
    parser.add_argument("--before", default="")
    parser.add_argument("--verify-content", action="store_true")
    args = parser.parse_args()
    key = Path(args.key_file).read_text().strip()
    if args.key_file != key + ".txt" or not (8 <= len(key) <= 128) or not all(c.isascii() and (c.isalnum() or c == "-") for c in key):
        raise ValueError("Invalid key file")
    current = sitemap(Path("sitemap.xml").read_bytes(), args.host)
    initial = not args.before or set(args.before) == {"0"}
    previous, changed = {}, set()
    if not initial:
        try:
            previous = sitemap(git("show", args.before + ":sitemap.xml"), args.host)
            changed = set(git("diff", "--name-only", args.before, "HEAD").splitlines())
            initial = bool(changed & {args.key_file, ".github/scripts/indexnow.py", ".github/workflows/indexnow.yml", ".github/workflows/publish.yml"})
        except subprocess.CalledProcessError:
            initial = True
    urls = selection(current, previous, changed, initial)
    if not urls:
        print("No indexable changes; no IndexNow request.")
        return
    base = "https://" + args.host + "/"
    verify = [url for url in urls if url in current and (initial or source(url) in changed)]
    wait_public(base, key, current, verify, args.verify_content)
    for offset in range(0, len(urls), 10000):
        payload = {"host": args.host, "key": key, "keyLocation": base + args.key_file, "urlList": urls[offset:offset + 10000]}
        req = Request("https://api.indexnow.org/indexnow", data=json.dumps(payload).encode(), headers={"Content-Type": "application/json; charset=utf-8"}, method="POST")
        with urlopen(req, timeout=30) as response:
            if response.status not in (200, 202):
                raise ValueError("Unexpected IndexNow response")
            print(f"IndexNow HTTP {response.status}: {len(payload['urlList'])} URLs submitted (202 = validation pending).")

if __name__ == "__main__":
    main()
