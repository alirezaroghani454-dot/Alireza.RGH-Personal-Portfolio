"""Set the production base URL and regenerate canonical, language, social and sitemap metadata.
Usage: python set_domain.py https://example.com/  (run from this folder)
"""
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

if len(sys.argv) != 2:
    sys.exit("Usage: python set_domain.py https://example.com/")

parsed = urlparse(sys.argv[1])
if parsed.scheme != "https" or not parsed.netloc or parsed.query or parsed.fragment:
    sys.exit("Please provide a valid HTTPS base URL, e.g. https://example.com/")

base = sys.argv[1].rstrip("/") + "/"
pages = [
    ("index.html", "", "fa", "fa_IR"),
    ("en/index.html", "en/", "en", "en_US"),
]
alternates = (
    f'<link rel="alternate" hreflang="fa" href="{base}">\n'
    f'<link rel="alternate" hreflang="en" href="{base}en/">\n'
    f'<link rel="alternate" hreflang="x-default" href="{base}">\n'
)

for filename, path, lang, locale in pages:
    file = Path(filename)
    html = file.read_text(encoding="utf-8")
    old = re.search(r'<link rel="alternate" hreflang="x-default" href="([^"]+)">', html)
    if old:
        html = html.replace(old.group(1), base)
    html = re.sub(r"<!--seo-start-->.*?<!--seo-end-->\s*", "", html, flags=re.S)
    html = re.sub(r'<meta (?:property="og:(?:locale|title|description)"|name="twitter:card")[^>]*>\s*', "", html)
    title = re.search(r"<title>(.*?)</title>", html, re.S).group(1)
    desc = re.search(r'<meta name="description" content="(.*?)">', html).group(1)
    tags = (
        "<!--seo-start-->\n"
        f'<link rel="canonical" href="{base}{path}">\n'
        + alternates
        + f'<meta property="og:url" content="{base}{path}">\n'
        + f'<meta property="og:locale" content="{locale}">\n'
        + f'<meta property="og:title" content="{title}">\n'
        + f'<meta property="og:description" content="{desc}">\n'
        + f'<meta property="og:image" content="{base}assets/og-{lang}.png">\n'
        + '<meta property="og:image:width" content="1200">\n'
        + '<meta property="og:image:height" content="630">\n'
        + '<meta name="twitter:card" content="summary_large_image">\n'
        + f'<meta name="twitter:image" content="{base}assets/og-{lang}.png">\n'
        + "<!--seo-end-->\n"
    )
    html = html.replace("</head>", tags + "</head>")
    file.write_text(html, encoding="utf-8")

urls = "".join(
    f"  <url><loc>{base}{path}</loc></url>\n" for path in ("", "en/")
)
Path("sitemap.xml").write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls + "</urlset>\n",
    encoding="utf-8",
)
Path("robots.txt").write_text(
    f"User-agent: *\nAllow: /\n\nSitemap: {base}sitemap.xml\n",
    encoding="utf-8",
)
print("SEO metadata and sitemap updated for:", base)
