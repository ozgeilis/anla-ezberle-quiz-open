"""Adds Ə and ə to the app's Latin fonts, which only lack this Azerbaijani letter.

A geometric schwa is the family's own "e" turned half a circle. The capital is
that shape at cap height, drawn from a lighter weight so its stroke still matches
the other capitals. All three families are under the SIL OFL with no reserved
font name, which allows this. Running it again changes nothing.
"""

from copy import deepcopy
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates

FOLDER = Path(__file__).resolve().parents[1] / "assets/fonts/trivia"
FAMILIES = {
    "figtree": (500, 600, 700, 800),
    "cairo": (500, 600, 700, 800),
    "elmessiri": (700,),
}


def outline_of(fonts, weight):
    """The outline of "e" at any weight: masters are point compatible."""
    weights = sorted(fonts)
    shape = {w: list(f["glyf"][f.getBestCmap()[ord("e")]].coordinates) for w, f in fonts.items()}
    if len({len(points) for points in shape.values()}) > 1 or len(weights) < 2:
        return shape[min(weights, key=lambda w: abs(w - weight))]
    low = max([w for w in weights[:-1] if w <= weight], default=weights[0])
    high = weights[weights.index(low) + 1]
    share = (weight - low) / (high - low)
    return [
        (p[0] + (q[0] - p[0]) * share, p[1] + (q[1] - p[1]) * share)
        for p, q in zip(shape[low], shape[high])
    ]


def add(font, name, code, outline, side):
    xs, ys = [x for x, _ in outline], [y for _, y in outline]
    turned = [(max(xs) - x + side, max(ys) + min(ys) - y) for x, y in outline]
    glyph = deepcopy(font["glyf"][font.getBestCmap()[ord("e")]])
    glyph.coordinates = GlyphCoordinates([(round(x), round(y)) for x, y in turned])
    if hasattr(glyph, "program"):
        glyph.program.fromBytecode(b"")
    font["glyf"][name] = glyph
    glyph.recalcBounds(font["glyf"])
    font["hmtx"][name] = (round(max(xs) - min(xs) + 2 * side), glyph.xMin)
    for table in font["cmap"].tables:
        if table.isUnicode():
            table.cmap[code] = name


def height(font, letter):
    glyph = font["glyf"][font.getBestCmap()[ord(letter)]]
    return glyph.yMax - glyph.yMin


for family, weights in FAMILIES.items():
    paths = {w: FOLDER / f"{family}-{w}.ttf" for w in weights}
    fonts = {w: TTFont(path) for w, path in paths.items()}
    for weight, font in fonts.items():
        if 0x259 in font.getBestCmap():
            continue
        glyphs, cmap = font["glyf"], font.getBestCmap()
        e, o = glyphs[cmap[ord("e")]], glyphs[cmap[ord("O")]]
        add(font, "uni0259", 0x259, outline_of(fonts, weight), e.xMin + 6)
        # Enlarging thickens the stroke by the same factor, so start lighter.
        big = height(font, "O") / height(font, "e")
        lighter = max(weights[0] - 120, weight - (big - 1) * 420)
        shape = [(x * big * 0.97, y * big) for x, y in outline_of(fonts, lighter)]
        drop = o.yMin - min(y for _, y in shape)
        add(font, "uni018F", 0x18F, [(x, y + drop) for x, y in shape], o.xMin)
        font.save(paths[weight])
        print(family, weight, "drawn from", round(lighter))
