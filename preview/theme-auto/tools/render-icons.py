#!/usr/bin/env python3
"""Renders the app icons from icons/icon.svg. Run from the repo root:

    python tools/render-icons.py

NOT a build step: the PNGs it writes are committed, and the site is served as
it is in the repository. This only exists so the PNGs are reproducible from
their source instead of being hand-made files nobody can regenerate. Change
icons/icon.svg, run this, commit both.

Needs PyMuPDF (`import fitz`), the same library CLAUDE.md uses to read the
campaign sheets, so it adds nothing new to the machine.

Three shapes come out of one drawing, because the platforms disagree on who
owns the corners:

  * icon-192.png, icon-512.png ("any") -- the drawing as it is, rounded corners
    and transparent beyond them. Used where the icon is shown unmasked.
  * maskable-512.png -- full-bleed. Android crops a launcher icon to a circle,
    a squircle or whatever the device likes, and only guarantees the central
    circle of 80% diameter. So the ground is painted to every edge and the
    drawing is scaled to 80% around the centre -- the rounded corners of the
    drawing then fall on ground of the same orange and disappear.
  * apple-touch-icon.png (180) -- full-bleed as well, because iOS paints
    transparency black and rounds the corners itself; scaled less than the
    maskable one, since iOS does not crop to a circle.
"""
import os
import re
import sys

import fitz

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(ROOT, "icons", "icon.svg")
OUT = os.path.join(ROOT, "icons")

svg = open(SRC, encoding="utf-8").read()
# The ground colour is the first rect's fill -- read, not repeated here, so a
# recoloured icon cannot leave a full-bleed variant on the old orange.
ground = re.search(r'<rect[^>]*\bfill="(#[0-9a-fA-F]{6})"', svg).group(1)
inner = svg[svg.index(">") + 1:svg.rindex("</svg>")]


def full_bleed(scale):
    offset = 256 * (1 - scale)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
            '<rect width="512" height="512" fill="%s"/>'
            '<g transform="translate(%g %g) scale(%g)">%s</g></svg>'
            % (ground, offset, offset, scale, inner))


def render(source, size, name, alpha):
    doc = fitz.open(stream=source.encode("utf-8"), filetype="svg")
    pix = doc[0].get_pixmap(matrix=fitz.Matrix(size / 512.0, size / 512.0), alpha=alpha)
    if pix.width != size or pix.height != size:
        sys.exit("%s came out %dx%d, not %d" % (name, pix.width, pix.height, size))
    pix.save(os.path.join(OUT, name))
    print("  %-22s %dx%d" % (name, size, size))


render(svg, 192, "icon-192.png", True)
render(svg, 512, "icon-512.png", True)
render(full_bleed(0.8), 512, "maskable-512.png", False)
render(full_bleed(0.88), 180, "apple-touch-icon.png", False)
