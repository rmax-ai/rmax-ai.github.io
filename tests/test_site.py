"""Static checks for the public site. Run with python3 -m unittest discover -s tests."""

import re
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOME = (ROOT / "index.html").read_text()


def note_links(html):
    return re.findall(r'<a href="([^"]+)" class="note-item">', html)


class SiteTest(unittest.TestCase):
    def test_published_pages_share_navigation_and_theme(self):
        # Pages are served directly from Git. Keep navigation usable without JS.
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

    def test_latest_notes_follow_the_archive(self):
        archive = note_links((ROOT / "notes/index.html").read_text())
        self.assertGreater(len(archive), 5)
        self.assertEqual(len(set(archive)), len(archive))
        self.assertEqual(note_links(HOME), archive[:4])
        for url in archive:
            self.assertTrue((ROOT / url.lstrip("/") / "index.html").is_file(), url)

    def test_published_catalog_and_sitemap_agree(self):
        published = set()
        for path in (ROOT / 'notes').glob('*/index.md'):
            frontmatter = path.read_text().split('---', 2)[1]
            if re.search(r'^status: *"?published"? *$', frontmatter, re.M):
                published.add(f'/notes/{path.parent.name}/')
        archive = note_links((ROOT / 'notes/index.html').read_text())
        self.assertCountEqual(archive, published)
        sitemap = ET.parse(ROOT / 'sitemap.xml')
        urls = [loc.text.removeprefix('https://rmax.ai') for loc in sitemap.findall('.//{*}loc')]
        self.assertCountEqual([u for u in urls if re.fullmatch(r'/notes/[^/]+/', u)], published)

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
