"""Comprobaciones automáticas del portfolio, para no revisar cada cambio a mano.

Uso:  python scripts/qa.py      (sale con código 1 si algo falla)

Comprueba, en index.html, privacidad.html y 404.html:
  1. Que existan todos los archivos locales enlazados (href, src, poster, srcset).
  2. Que no haya <script> inline ejecutable ni atributos style="" ni on*="" (la CSP los bloquea).
  3. Que cada clave data-i18n tenga traducción en assets/js/i18n.js.
  4. Que las URL del sitemap correspondan a páginas que existen.
  5. Que no aparezca el teléfono ni la URL antigua de Netlify en el HTML publicado.
"""
import re
import sys
from pathlib import Path
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parent.parent
PAGES = ["index.html", "privacidad.html", "404.html"]
SITE = "https://maario301.github.io/"
errors = []
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


class Collector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.keys, self.inline_scripts, self.bad_attrs = [], [], 0, []
        self._in_script = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for name in ("href", "src", "poster"):
            if a.get(name):
                self.refs.append(a[name])
        srcset = a.get("srcset") or ""
        if srcset:
            self.refs += [p.strip().split(" ")[0] for p in srcset.split(",")]
        for name, _ in attrs:
            if name == "style" or name.startswith("on"):
                self.bad_attrs.append(f"<{tag} {name}=…>")
            if name.startswith("data-i18n"):
                self.keys.append(a[name])
        if tag == "script":
            t = (a.get("type") or "").lower()
            self._in_script = not a.get("src") and t not in ("application/ld+json", "application/json")

    def handle_endtag(self, tag):
        if tag == "script":
            self._in_script = False

    def handle_data(self, data):
        if self._in_script and data.strip():
            self.inline_scripts += 1


i18n = (ROOT / "assets/js/i18n.js").read_text(encoding="utf-8")
en_keys = set(re.findall(r'^\s*"([^"]+)"\s*:', i18n, re.M))

for page in PAGES:
    text = (ROOT / page).read_text(encoding="utf-8")
    c = Collector()
    c.feed(text)
    for ref in c.refs:
        if re.match(r"^(https?:|mailto:|tel:|#|data:|javascript:)", ref):
            continue
        path = ref.split("#")[0].split("?")[0]
        if not path:
            continue
        target = ROOT / path.lstrip("/")
        if target.is_dir():
            target = target / "index.html"
        if not target.exists():
            errors.append(f"{page}: enlace roto -> {ref}")
    if c.inline_scripts:
        errors.append(f"{page}: {c.inline_scripts} <script> inline (la CSP lo bloquea)")
    for b in c.bad_attrs:
        errors.append(f"{page}: atributo bloqueado por la CSP {b}")
    for k in c.keys:
        if k not in en_keys:
            errors.append(f"{page}: falta la traducción EN de '{k}'")
    if "netlify.app" in text:
        errors.append(f"{page}: aparece la URL antigua de Netlify")
    if re.search(r"(\+34\s?)?6\d{2}\s?\d{3}\s?\d{3}", re.sub(r"<[^>]+>", " ", text)):
        errors.append(f"{page}: parece haber un número de teléfono")
    if "Content-Security-Policy" not in text:
        errors.append(f"{page}: falta la meta Content-Security-Policy")

sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
for loc in re.findall(r"<loc>([^<]+)</loc>", sitemap):
    rel = loc.replace(SITE, "").split("?")[0] or "index.html"
    if not (ROOT / rel).exists():
        errors.append(f"sitemap.xml: {loc} no corresponde a ningún archivo")

if errors:
    print("QA: FALLA\n- " + "\n- ".join(errors))
    sys.exit(1)
print(f"QA: OK ({len(PAGES)} páginas, {len(en_keys)} claves EN, sitemap correcto)")
