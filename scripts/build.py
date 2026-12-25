#!/usr/bin/env python3
"""Fusionne site/ (html+css+js) en un seul fichier crochet.html autonome."""
import re, pathlib
d = pathlib.Path(__file__).resolve().parent.parent / "site"
h = (d / "index.html").read_text()
h = h.replace('<link rel="stylesheet" href="style.css">', "<style>" + (d / "style.css").read_text() + "</style>")
h = re.sub(r'<script src="(.+?)"></script>', lambda m: "<script>" + (d / m[1]).read_text().replace("</script", "<\\/script") + "</script>", h)
out = d.parent / "crochet.html"
out.write_text(h)
print("écrit", out, len(h), "octets")
