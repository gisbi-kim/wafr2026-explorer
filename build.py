"""Rebuild the WAFR programme index. Run with Python 3.10+, requests and bs4."""
from pathlib import Path
from urllib.parse import urljoin
import json
import re
import requests
from bs4 import BeautifulSoup

base = "https://algorithmic-robotics.org/"
http = requests.Session()


def main_page(path):
    r = http.get(urljoin(base, path), timeout=45)
    r.raise_for_status()
    return BeautifulSoup(r.content.decode("utf-8"), "html.parser").main


def tidy(s):
    return " ".join(s.split())


def extract():
    day = None
    for tr in main_page("program").select("tr"):
        match = re.search(r"June (\d+)", tr.get_text(strip=True))
        if match:
            day = "2026-06-" + match[1]
        a = tr.select_one('a[href^="/s"]')
        if not a or not re.fullmatch(r"/s\d+/", a["href"]):
            continue
        period = "–".join(t.strip().zfill(5) for t in tr.td.get_text().split("-"))
        session = main_page(a["href"])
        label = a.get_text(strip=True)
        assert session.h1.get_text(strip=True) == label and day
        for li in session.select(".post-content li"):
            paper = li.select_one('a[href^="/papers/"]')
            number = re.search(r"_(\d+)\.", paper["href"])[1]
            names = tidy(li.get_text(" ").split(paper.get_text())[0]).rstrip(",")
            yield dict(id=number, title=tidy(paper.get_text()),
                       authors=re.split(r", (?:and )?| and ", names),
                       session=label, date=day, time=period, url=urljoin(base, a["href"]))


if __name__ == "__main__":
    papers = list(extract())
    assert len({p["session"] for p in papers}) == 10
    assert len(papers) == len({p["id"] for p in papers}) == 42
    assert all(all(p["authors"]) and p["title"] for p in papers)
    Path(__file__).with_name("data.json").write_text(
        json.dumps(papers, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(len(papers), "papers")
