"""Static checks for the public site. Run with python3 -m unittest discover -s tests."""

import json
import os
import re
import xml.etree.ElementTree as ET
import unittest
from pathlib import Path

SOURCE = Path(__file__).resolve().parents[1]
ROOT = Path(os.environ.get("SITE_OUTPUT", SOURCE / "dist"))
HOME = (ROOT / "index.html").read_text()


def note_links(html):
    return re.findall(r'<a href="([^"]+)" class="note-item">', html)


class SiteTest(unittest.TestCase):
    def test_published_pages_share_navigation_and_theme(self):
        # Inspect the deployed files. Keep navigation usable without JS.
        header = HOME[HOME.index('<header class="site-header">'):HOME.index("</header>") + 9]
        pages = [ROOT / "index.html"]
        for directory in ("apps", "notes", "projects", "research", "start-here", "new-to-ai-fde", "token"):
            pages.extend((ROOT / directory).rglob("index.html"))
        for path in pages:
            with self.subTest(page=path.relative_to(ROOT)):
                html = path.read_text()
                if 'http-equiv="refresh"' in html:
                    continue
                self.assertIn(header, html)
                for asset in ("styles/site.css", "styles/tokens.css", "styles/footer.css",
                              "scripts/site.js", "scripts/footer.js"):
                    self.assertIn(f'"/{asset}"', html)
                    self.assertTrue((ROOT / asset).is_file())

    def test_observatory_is_home_only(self):
        for asset in ("styles/observatory.css", "scripts/observatory.js"):
            self.assertTrue((ROOT / asset).is_file())
            self.assertEqual(HOME.count(f'"/{asset}"'), 1)
            self.assertNotIn(asset, (ROOT / "notes/index.html").read_text())
        self.assertIn('<canvas class="observatory" aria-hidden="true" hidden', HOME)
        self.assertIn('<button class="hero-motion" type="button" hidden', HOME)

    def test_latest_notes_follow_the_archive(self):
        archive = note_links((ROOT / "notes/index.html").read_text())
        self.assertGreater(len(archive), 5)
        self.assertEqual(len(set(archive)), len(archive))
        self.assertEqual(note_links(HOME), archive[:4])
        for url in archive:
            self.assertTrue((ROOT / url.lstrip("/") / "index.html").is_file(), url)

    def test_reading_catalog(self):
        archive = (ROOT / "notes/index.html").read_text()
        entries = re.findall(r'<a href="([^"]+)" class="note-item">(.*?)</a>', archive, re.S)
        self.assertEqual(len(entries), len(note_links(archive)))
        topics = set()
        for url, body in entries:
            with self.subTest(url=url):
                self.assertRegex(url, r"^/notes/[a-z0-9-]+/$")
                meta = re.search(r'class="note-meta" data-topic="(\w+)">([^<]+)', body)
                self.assertIsNotNone(meta)
                topics.add(meta[1])
                self.assertRegex(meta[2], r"• \d+(?:[–-]\d+)? min read$")
                for field in ("note-title", "note-desc"):
                    self.assertIn(f'class="{field}"', body)
        self.assertEqual(topics, {"agents", "verify", "knowledge"})

    def test_program_links_have_destinations(self):
        programs = re.findall(r'class="program [^"]+" href="/research/#([^"]+)"', HOME)
        self.assertEqual(len(set(programs)), 3)
        research = (ROOT / "research/index.html").read_text()
        for fragment in programs:
            self.assertIn(f'id="{fragment}"', research)

    def test_existing_routes_and_published_notes(self):
        for url in json.loads((SOURCE / "tests/routes.json").read_text()):
            self.assertTrue((ROOT / url.lstrip("/") / "index.html").is_file(), url)
        sitemap = {element.text for element in ET.parse(ROOT / "sitemap.xml").findall(".//{*}loc")}
        urls = note_links((ROOT / "notes/index.html").read_text())
        feed = ET.parse(ROOT / "rss.xml")
        self.assertEqual([item.text for item in feed.findall("./channel/item/link")],
                         ["https://rmax.ai" + url for url in urls])
        self.assertIn("/notes/one-browser-at-a-time-on-a-small-arm64-host/", urls)
        for url in urls:
            self.assertIn("https://rmax.ai" + url, sitemap)
        for md in ["index.md", "notes/index.md"]:
            text = (ROOT / md).read_text()
            for url in urls:
                self.assertIn(f"]({url})", text)
        self.assertFalse((ROOT / "processed").exists())
        self.assertFalse((ROOT / "inbox").exists())

    def test_article_sources_and_media(self):
        # The former HTML editions must never become an alternative input.
        for folder in ("notes", "src", "public"):
            self.assertFalse(list((SOURCE / folder).rglob("*.html")))
        archive = note_links((ROOT / "notes/index.html").read_text())
        for url in archive:
            with self.subTest(article=url):
                slug = url.strip("/").split("/")[-1]
                page = ROOT / url.lstrip("/")
                candidates = [SOURCE / "notes" / name for name in
                              (slug + ".md", slug + ".mdx", slug + "/index.md", slug + "/index.mdx")]
                sources = [file for file in candidates if file.is_file()]
                self.assertEqual(len(sources), 1)
                self.assertEqual((page / "index.md").read_bytes(), sources[0].read_bytes())
                html = (page / "index.html").read_text()
                self.assertEqual(len(re.findall(r"<h1\b", html)), 1)
                self.assertIn(f'href="https://rmax.ai{url}"', html)
                self.assertIn("window.footerThoughts", html)

        totals = dict(mermaid=0, audio=0, video=0, figure=0)
        for file in ROOT.rglob("index.html"):
            html = file.read_text()
            totals["mermaid"] += html.count('class="mermaid"')
            for tag in ("audio", "video", "figure"):
                totals[tag] += len(re.findall(fr"<{tag}\b", html))
            for src in re.findall(r'<(?:source|img|video|audio)\b[^>]*?\s(?:src|srcset)="([^"]+)"', html):
                if src.startswith(("https://", "http://", "data:", "//")):
                    continue
                for candidate in src.split(","):
                    path = candidate.split()[0].split("?")[0].split("#")[0]
                    self.assertTrue(((ROOT if path.startswith("/") else file.parent)
                                     / path.lstrip("/")).is_file(), (file, path))
        for kind, count in dict(mermaid=186, audio=8, video=2, figure=45).items():
            self.assertGreaterEqual(totals[kind], count, kind)
