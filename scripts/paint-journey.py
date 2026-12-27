"""Paints the journey map: one unbroken world, sliced into fifteen chapters.

Everything is original vector drawing done here in code; no stock art and no
other game's pictures. The road comes from src/domain/journey/trail.ts through
export-journey-road.ts, so the stops of the app sit exactly on it. The ground,
the water and the objects ignore chapter borders, which is why no seam shows.

    pnpm exec tsx scripts/export-journey-road.ts /tmp/road.json
    python3 scripts/paint-journey.py /tmp/road.json assets/art/journey [chapter…]
"""
import json, math, random, sys
from pathlib import Path
import cairocffi as cairo
import cv2
import numpy as np

W, H = 1024, 1536
OUT_SCALE = 1.25
road = json.loads(Path(sys.argv[1]).read_text())
target = Path(sys.argv[2])
CH = len(road)
WORLD = CH*H
TAU = 2*math.pi


def top(ch):
    """World y (downwards) of a chapter's upper edge; chapter 1 is lowest."""
    return (CH-ch)*H


# ---------------------------------------------------------------- colour
def rgb(value):
    value = value.lstrip('#')
    return tuple(int(value[i:i+2], 16)/255 for i in (0, 2, 4))


def mix(a, b, t):
    a, b = (rgb(v) if isinstance(v, str) else v for v in (a, b))
    return tuple(x+(y-x)*t for x, y in zip(a, b))


def light(c, t):
    return mix(c, '#FFFFFF', t)


def dark(c, t):
    return mix(c, '#1B1650', t)


# ---------------------------------------------------------------- drawing
class Pen:
    """A few cairo habits: filled paths with gradients, soft shadows."""

    def __init__(self, ctx):
        self.c = ctx

    def at(self, x, y, s=1, flip=False):
        self.c.save()
        self.c.translate(x, y)
        self.c.scale(-s if flip else s, s)

    def done(self):
        self.c.restore()

    def path(self, points, close=True):
        """Points are (x, y) for lines or six numbers for curves."""
        self.c.new_path()
        for i, p in enumerate(points):
            if i == 0:
                self.c.move_to(*p)
            elif len(p) == 2:
                self.c.line_to(*p)
            else:
                self.c.curve_to(*p)
        if close:
            self.c.close_path()

    def paint(self, colour, colour2=None, a=(0, 0), b=(0, 0), alpha=1, line=None, width=0, keep=False):
        c = self.c
        if colour2 is None:
            c.set_source_rgba(*(rgb(colour) if isinstance(colour, str) else colour), alpha)
        else:
            g = cairo.LinearGradient(*a, *b)
            g.add_color_stop_rgba(0, *(rgb(colour) if isinstance(colour, str) else colour), alpha)
            g.add_color_stop_rgba(1, *(rgb(colour2) if isinstance(colour2, str) else colour2), alpha)
            c.set_source(g)
        if line or keep:
            c.fill_preserve()
        else:
            c.fill()
        if line:
            c.set_source_rgba(*(rgb(line) if isinstance(line, str) else line), 1)
            c.set_line_width(width)
            c.stroke()

    def ellipse(self, x, y, rx, ry, *args, turn=0, start=0, end=TAU, **kw):
        c = self.c
        c.save()
        c.translate(x, y)
        c.rotate(turn)
        c.scale(rx, ry)
        c.new_path()
        c.arc(0, 0, 1, start, end)
        c.restore()
        if args:
            self.paint(*args, **kw)

    def ball(self, x, y, r, colour, shine=.35, shade=.30, ry=None):
        """A lit sphere: the light always falls from the upper left."""
        g = cairo.RadialGradient(x-r*.35, y-r*.4, r*.1, x, y, r*1.05)
        g.add_color_stop_rgb(0, *light(colour, shine))
        g.add_color_stop_rgb(.55, *(rgb(colour) if isinstance(colour, str) else colour))
        g.add_color_stop_rgb(1, *dark(colour, shade))
        self.ellipse(x, y, r, ry or r)
        self.c.set_source(g)
        self.c.fill()

    def rect(self, x, y, w, h, *args, r=0, **kw):
        c = self.c
        c.new_path()
        if r:
            r = min(r, w/2, h/2)
            c.arc(x+w-r, y+r, r, -math.pi/2, 0)
            c.arc(x+w-r, y+h-r, r, 0, math.pi/2)
            c.arc(x+r, y+h-r, r, math.pi/2, math.pi)
            c.arc(x+r, y+r, r, math.pi, 1.5*math.pi)
            c.close_path()
        else:
            c.rectangle(x, y, w, h)
        if args:
            self.paint(*args, **kw)

    def stroke(self, points, colour, width, alpha=1):
        self.path(points, close=False)
        self.c.set_line_cap(cairo.LINE_CAP_ROUND)
        self.c.set_line_join(cairo.LINE_JOIN_ROUND)
        self.c.set_line_width(width)
        self.c.set_source_rgba(*(rgb(colour) if isinstance(colour, str) else colour), alpha)
        self.c.stroke()

    def shadow(self, w, h=None, x=0, y=0, alpha=.30, tint='#16305A'):
        """The soft pool under everything that stands on the ground."""
        h = h or w*.28
        c = self.c
        c.save()
        c.translate(x+w*.10, y)
        c.scale(w*.62, h*.62)
        g = cairo.RadialGradient(0, 0, 0, 0, 0, 1)
        t = rgb(tint)
        g.add_color_stop_rgba(0, *t, alpha*1.25)
        g.add_color_stop_rgba(.6, *t, alpha*.8)
        g.add_color_stop_rgba(1, *t, 0)
        c.set_source(g)
        c.arc(0, 0, 1, 0, TAU)
        c.fill()
        c.restore()

    def glow(self, x, y, r, colour, alpha=.8):
        g = cairo.RadialGradient(x, y, 0, x, y, r)
        g.add_color_stop_rgba(0, *rgb(colour), alpha)
        g.add_color_stop_rgba(.35, *rgb(colour), alpha*.45)
        g.add_color_stop_rgba(1, *rgb(colour), 0)
        self.c.set_source(g)
        self.c.arc(x, y, r, 0, TAU)
        self.c.fill()


def star_path(p, x, y, r, inner=.48, points=5, turn=-math.pi/2):
    pts = []
    for i in range(points*2):
        a = turn+i*math.pi/points
        q = r if i % 2 == 0 else r*inner
        pts.append((x+math.cos(a)*q, y+math.sin(a)*q))
    p.path(pts)


# ---------------------------------------------------------------- plants
def foliage(p, rnd, x, y, rx, ry, colour, n=26, leaf=.36):
    """A crown built from overlapping lit clumps, dark ones first."""
    for layer, (shade, spread, count) in enumerate(((-.42, 1.0, n), (-.16, .92, n), (.0, .80, n), (.22, .62, n//2))):
        for i in range(count):
            a = i/count*TAU+rnd.random()*.7
            d = math.sqrt(rnd.random())*spread if layer else .55+.45*rnd.random()
            cx = x+math.cos(a)*rx*d*.82-layer*rx*.045
            cy = y+math.sin(a)*ry*d*.82-layer*ry*.075
            r = min(rx, ry)*leaf*(1-.13*layer)*(.75+.5*rnd.random())
            tone = dark(colour, -shade) if shade < 0 else light(colour, shade)
            p.ball(cx, cy, r, tone, shine=.22, shade=.12)


def trunk(p, h, w, colour='#8A5230', lean=0):
    p.path([(-w*.75, 0), (-w*.35, -h*.3, -w*.4, -h*.6, -w*.35+lean, -h),
            (w*.35+lean, -h), (w*.35, -h*.6, w*.4, -h*.3, w*.85, 0)])
    p.paint(light(colour, .18), dark(colour, .32), (-w*.6, 0), (w*.8, 0))


def tree(p, rnd, crown='#5CB836', fruit=None, wood='#8A5230', tall=1.0):
    p.shadow(150, 42)
    trunk(p, 78*tall, 26, wood)
    p.stroke([(0, -58*tall), (-26, -92*tall)], dark(wood, .1), 9)
    p.stroke([(2, -60*tall), (28, -96*tall)], dark(wood, .2), 9)
    foliage(p, rnd, 0, -128*tall, 74, 64, crown)
    if fruit:
        for _ in range(13):
            a, d = rnd.random()*TAU, math.sqrt(rnd.random())
            p.ball(math.cos(a)*58*d, -126*tall+math.sin(a)*48*d, 7.5, fruit, .5, .2)


def blossom(p, rnd, colour):
    """A tree whose crown is flowers."""
    p.shadow(150, 42)
    trunk(p, 76, 24, '#7A4A36', lean=4)
    foliage(p, rnd, 0, -122, 72, 58, dark(colour, .10))
    for _ in range(34):
        a, d = rnd.random()*TAU, math.sqrt(rnd.random())
        flower(p, math.cos(a)*68*d-3, -126+math.sin(a)*54*d, 8+rnd.random()*4, light(colour, .35+.3*rnd.random()), '#FFD84A')


def flower(p, x, y, r, colour, heart='#FFC928', petals=5, turn=.3):
    for i in range(petals):
        a = turn+i*TAU/petals
        p.ellipse(x+math.cos(a)*r*.62, y+math.sin(a)*r*.62, r*.52, r*.40, light(colour, .12), colour,
                  (-1, -1), (1, 1), turn=a)
    p.ellipse(x, y, r*.30, r*.30, heart)


def cypress(p, rnd, colour='#1F8A5B', tall=1.0):
    p.shadow(70, 24)
    p.rect(-6, -16, 12, 18, '#7A4A2C')
    h = 190*tall
    p.path([(0, -h), (16, -h*.80, 34, -h*.42, 27, -h*.18), (22, -8, -22, -8, -27, -h*.18), (-34, -h*.42, -16, -h*.80, 0, -h)])
    p.paint(light(colour, .20), dark(colour, .34), (-24, -h*.6), (28, -h*.3))
    for i in range(13):
        y = -h*(.12+.062*i)
        w = 24*(1-(i/14)**1.7)
        x = (rnd.random()-.62)*w*.9
        p.stroke([(x, y), (x-3, y-9, x-2, y-18, x+2, y-25)], light(colour, .30), 3.6, .65)


def pine(p, rnd, colour='#1E7F6A', snow=0, tall=1.0):
    p.shadow(110, 32)
    p.rect(-9, -26, 18, 28, '#7E4C30', '#5A3223', (-9, 0), (9, 0))
    for i, (w, y) in enumerate(((66, -20), (56, -62), (44, -102), (30, -138))):
        y *= tall
        h = 72*tall
        p.path([(0, y-h), (w*.35, y-h*.45, w*.7, y-h*.18, w, y), (w*.6, y+14, w*.45, y+4, w*.3, y+13),
                (w*.1, y+4, -w*.1, y+4, -w*.3, y+13), (-w*.45, y+4, -w*.6, y+14, -w, y),
                (-w*.7, y-h*.18, -w*.35, y-h*.45, 0, y-h)])
        p.paint(light(colour, .16), dark(colour, .30), (-w, y-h/2), (w, y))
        if snow:
            p.path([(0, y-h-3), (w*.3, y-h*.5, w*.5, y-h*.28, w*.74, y-h*.13), (w*.45, y-h*.02, w*.4, y-h*.30, w*.18, y-h*.12),
                    (0, y-h*.30, -w*.10, y+2, -w*.32, y-h*.14), (-w*.45, y-h*.02, -w*.5, y-h*.05, -w*.82, y-h*.08),
                    (-w*.5, y-h*.28, -w*.3, y-h*.5, 0, y-h-3)])
            p.paint('#FFFFFF', '#CFE4FF', (-w*.5, y-h), (w*.6, y))


def palm(p, rnd, colour='#38A84B', fruit='#D9702B', tall=1.0):
    p.shadow(120, 34)
    h = 170*tall
    for i in range(14):
        t = i/14
        x, y, w = 26*t*t, -h*t, 13-4*t
        p.path([(x-w, y), (x+w, y), (x+w-2, y-h/14-3), (x-w+2, y-h/14-3)])
        p.paint('#C98A52', '#8A5530', (x-w, 0), (x+w, 0))
        p.stroke([(x-w, y), (x+w, y)], '#7A4626', 2.2, .7)
    cx, cy = 26, -h
    for a, length, tone in ((2.9, 92, -.25), (.25, 92, -.25), (3.6, 92, -.1), (-.45, 92, -.1), (4.1, 84, .06), (-.95, 84, .06), (4.72, 74, .16), (2.45, 74, -.3), (.7, 74, -.3)):
        ex, ey = cx+math.cos(a)*length, cy+math.sin(a)*length*.72+34
        mx, my = cx+math.cos(a)*length*.55, cy+math.sin(a)*length*.72-16
        c = dark(colour, -tone) if tone < 0 else light(colour, tone)
        nx, ny = -(ey-cy), ex-cx
        q = math.hypot(nx, ny)
        nx, ny = nx/q*15, ny/q*15
        p.path([(cx, cy), (mx+nx, my+ny, mx+nx, my+ny, ex, ey), (mx-nx, my-ny, mx-nx, my-ny, cx, cy)])
        p.paint(light(c, .14), dark(c, .20), (cx, cy), (ex, ey))
        for k in range(3, 9):
            t = k/9.5
            bx = (1-t)**2*cx+2*t*(1-t)*mx+t*t*ex
            by = (1-t)**2*cy+2*t*(1-t)*my+t*t*ey
            p.stroke([(bx, by), (bx+nx*.62, by+ny*.62)], dark(c, .28), 1.8, .5)
            p.stroke([(bx, by), (bx-nx*.62, by-ny*.62)], dark(c, .28), 1.8, .5)
    for i in range(6):
        p.ball(cx-14+i*5.6, cy+12+(i % 3)*7, 7, fruit, .4, .25)


def bush(p, rnd, colour='#46A93C', bloom=None, size=1.0):
    p.shadow(130*size, 34*size)
    foliage(p, rnd, 0, -34*size, 62*size, 38*size, colour, n=18, leaf=.44)
    if bloom:
        for i in range(17):
            a, d = rnd.random()*TAU, math.sqrt(rnd.random())
            flower(p, math.cos(a)*56*size*d, -38*size+math.sin(a)*32*size*d, (10+5*rnd.random())*size, bloom)


def grass(p, rnd, colour='#3E9B45'):
    for i in range(7):
        a = -math.pi/2+(i-3)*.27
        r = 24+rnd.random()*12
        x = (i-3)*3.4
        ex, ey = x+math.cos(a)*r, math.sin(a)*r
        p.path([(x-3.2, 0), (x-2, ey*.5, ex, ey*.8, ex, ey), (ex*.6+x*.4+4, ey*.5, x+4, ey*.3, x+3.4, 0)])
        p.paint(light(colour, .26), dark(colour, .12), (0, -30), (0, 0))


def tulip(p, rnd, colour, h=58):
    p.stroke([(0, 0), (-3, -h*.4, 2, -h*.7, 0, -h)], '#2F8E45', 5)
    p.path([(0, -4), (-24, -20, -26, -36, -22, -46), (-12, -34, -4, -20, 0, -4)])
    p.paint('#5CC45A', '#2D8B47', (-24, -40), (0, 0))
    p.path([(0, -4), (22, -16, 24, -30, 22, -40), (10, -30, 4, -18, 0, -4)])
    p.paint('#4DB553', '#26803F', (24, -36), (0, 0))
    y = -h
    p.path([(-14, y-22), (-18, y, -10, y+10, 0, y+10), (10, y+10, 18, y, 14, y-22), (9, y-17, 7, y-13, 5, y-11), (3, y-18, 1, y-24, 0, y-27), (-1, y-24, -3, y-18, -5, y-11), (-7, y-13, -9, y-17, -14, y-22)])
    p.paint(light(colour, .32), dark(colour, .20), (-12, y-20), (12, y+8))
    p.stroke([(0, y-18), (-2, y-6, -1, y, 0, y+7)], light(colour, .5), 2.4, .55)


def bed(p, rnd, colours, rows=3, cols=5):
    """A planted patch of tulips."""
    p.shadow(cols*34, rows*24, y=-rows*7)
    for r in range(rows):
        for c in range(cols):
            p.at((c-(cols-1)/2)*31+(r % 2)*13+rnd.random()*5, -(rows-1-r)*21, .92)
            tulip(p, rnd, colours[(r+c) % len(colours)], 52+rnd.random()*12)
            p.done()


def wildflowers(p, rnd, colours, n=6):
    for i in range(n):
        x, y = (rnd.random()-.5)*78, -rnd.random()*24
        h = 14+rnd.random()*16
        p.stroke([(x, y), (x+2, y-h)], '#3B9A47', 3)
        flower(p, x+2, y-h, 9+rnd.random()*4, colours[i % len(colours)])


def rock(p, rnd, colour='#CDB9B4', size=1.0, cap=None):
    s = size
    p.shadow(130*s, 34*s)
    pts = [(-62*s, 0), (-66*s, -22*s, -50*s, -44*s, -34*s, -50*s), (-14*s, -64*s, 20*s, -60*s, 34*s, -46*s), (56*s, -36*s, 64*s, -16*s, 60*s, 0), (30*s, 9*s, -30*s, 9*s, -62*s, 0)]
    p.path(pts)
    p.paint(light(colour, .42), dark(colour, .24), (-40*s, -56*s), (46*s, 4*s))
    p.path([(-8*s, -58*s), (4*s, -34*s), (-6*s, 5*s), (60*s, 0), (62*s, -18*s, 54*s, -36*s, 34*s, -46*s)])
    p.paint(dark(colour, .16), dark(colour, .30), (0, -50*s), (50*s, 0), alpha=.55)
    p.path([(-40*s, -44*s), (-24*s, -54*s, -14*s, -56*s, -8*s, -56*s), (-2*s, -36*s), (-30*s, -28*s)])
    p.paint('#FFFFFF', alpha=.34)
    if cap:
        p.path([(-52*s, -36*s), (-44*s, -52*s, -30*s, -56*s, -14*s, -62*s), (12*s, -68*s, 34*s, -56*s, 48*s, -38*s), (32*s, -30*s, 28*s, -44*s, 12*s, -34*s), (-2*s, -28*s, -16*s, -42*s, -30*s, -30*s), (-40*s, -26*s, -46*s, -30*s, -52*s, -36*s)])
        p.paint('#FFFFFF', cap, (-20*s, -64*s), (20*s, -28*s))


def rocks(p, rnd, colour='#CDB9B4', cap=None):
    p.at(38, -12, .8); rock(p, rnd, colour, cap=cap); p.done()
    p.at(-26, 0, 1.0); rock(p, rnd, light(colour, .08), cap=cap); p.done()
    p.at(44, 10, .5); rock(p, rnd, colour, cap=cap); p.done()


# ---------------------------------------------------------------- buildings
STONE = '#F2D9B8'


def arch_path(p, x, y, w, h):
    """A pointed arch standing on y."""
    p.path([(x-w/2, y), (x-w/2, y-h*.55), (x-w/2, y-h*.80, x-w*.16, y-h*.90, x, y-h), (x+w*.16, y-h*.90, x+w/2, y-h*.80, x+w/2, y-h*.55), (x+w/2, y)])


def crescent(p, x, y, r=9, colour='#FFC93C'):
    p.stroke([(x, y), (x, y-r*1.2)], '#D9962A', 3)
    y -= r*2
    p.c.new_path()
    p.c.arc(x, y, r, -1.05, math.pi*2-1.05-1.05)
    p.c.arc_negative(x+r*.42, y-r*.24, r*.80, math.pi*2-1.35-.75, -1.05+.38)
    p.c.close_path()
    p.paint('#FFE27A', '#E8A21F', (x-r, y-r), (x+r, y+r))


def dome(p, x, y, r, colour, ribs=5, tip=True):
    """An onion-shouldered dome sitting on y."""
    h = r*1.16
    p.path([(x-r, y), (x-r*1.12, y-h*.42, x-r*.72, y-h*.86, x, y-h*1.12), (x+r*.72, y-h*.86, x+r*1.12, y-h*.42, x+r, y)])
    g = cairo.RadialGradient(x-r*.42, y-h*.62, r*.08, x-r*.05, y-h*.35, r*1.25)
    g.add_color_stop_rgb(0, *light(colour, .62))
    g.add_color_stop_rgb(.40, *light(colour, .10))
    g.add_color_stop_rgb(1, *dark(colour, .38))
    p.c.set_source(g)
    p.c.fill()
    for i in range(1, ribs):
        t = i/ribs*2-1
        p.stroke([(x+t*r, y), (x+t*r*1.10, y-h*.45, x+t*r*.66, y-h*.86, x, y-h*1.10)], dark(colour, .30), 2.2, .35)
    p.rect(x-r*1.06, y-5, r*2.12, 9, light(colour, .35), dark(colour, .10), (x-r, 0), (x+r, 0), r=4)
    if tip:
        crescent(p, x, y-h*1.10, max(6, r*.17))


def wall(p, x, y, w, h, colour=STONE, r=3):
    p.rect(x, y-h, w, h, light(colour, .22), dark(colour, .15), (x, 0), (x+w, 0), r=r)


def windows(p, x, y, w, count, size, glow=None):
    for i in range(count):
        cx = x+w*(i+.5)/count
        arch_path(p, cx, y, size, size*1.75)
        if glow:
            p.paint('#FFF2A8', glow, (0, y-size*1.8), (0, y))
        else:
            p.paint('#4C5F9C', '#2C3566', (0, y-size*1.8), (0, y))
        p.c.save()
        arch_path(p, cx, y, size, size*1.75)
        p.c.set_source_rgba(1, 1, 1, .55)
        p.c.set_line_width(2.4)
        p.c.stroke()
        p.c.restore()


def minaret(p, x, y, h, w=22, colour=STONE, cone='#5877C8', glow=None):
    wall(p, x-w*.72, y, w*1.44, h*.22, colour)
    wall(p, x-w/2, y-h*.20, w, h*.62, colour)
    for level in (.50, .76):
        yy = y-h*level
        p.path([(x-w*.5, yy+9), (x-w*.92, yy), (x-w*.92, yy-9), (x+w*.92, yy-9), (x+w*.92, yy), (x+w*.5, yy+9)])
        p.paint(light(colour, .40), dark(colour, .20), (x-w, 0), (x+w, 0))
    wall(p, x-w*.38, y-h*.78, w*.76, h*.09, colour)
    if glow:
        p.rect(x-3, y-h*.84, 6, 12, glow, r=3)
    p.path([(x-w*.52, y-h*.86), (x, y-h*1.06), (x+w*.52, y-h*.86)])
    p.paint(light(cone, .30), dark(cone, .25), (x-w/2, 0), (x+w/2, 0))
    crescent(p, x, y-h*1.05, 6)


def pavilion(p, rnd, roof='#3FB8AE', colour=STONE, glow=None):
    p.shadow(220, 56)
    p.rect(-92, -16, 184, 18, light(colour, .3), dark(colour, .18), (-90, 0), (90, 0), r=5)
    wall(p, -76, -14, 152, 92, colour)
    windows(p, -76, -16, 152, 3, 34, glow)
    p.rect(-84, -116, 168, 14, light(colour, .5), dark(colour, .08), (-84, 0), (84, 0), r=5)
    wall(p, -58, -114, 116, 18, light(colour, .08))
    dome(p, 0, -130, 60, roof)


def mosque(p, rnd, roof='#5E86D6', colour='#F6E6CF', glow=None):
    p.shadow(330, 74)
    minaret(p, -138, 0, 250, 21, colour, roof, glow)
    minaret(p, 138, 0, 250, 21, colour, roof, glow)
    wall(p, -118, 0, 236, 92, colour)
    windows(p, -112, -8, 62, 2, 22, glow)
    windows(p, 50, -8, 62, 2, 22, glow)
    dome(p, -78, -90, 34, roof, 3, False)
    dome(p, 78, -90, 34, roof, 3, False)
    wall(p, -62, -88, 124, 40, colour)
    windows(p, -58, -96, 116, 5, 13, glow)
    dome(p, 0, -128, 62, roof, 6)
    p.rect(-38, -86, 76, 86, light(colour, .35), dark(colour, .05), (-38, 0), (38, 0), r=4)
    arch_path(p, 0, 0, 50, 74)
    p.paint('#2C3566' if not glow else glow, '#56407E' if not glow else '#FFE9A0', (0, -70), (0, 0))
    arch_path(p, 0, 0, 30, 50)
    p.paint('#8A4F2B', '#5D3020', (-15, 0), (15, 0))


def ruin(p, rnd, bloom='#FFD23F', colour='#F4DCC0'):
    """Two pointed arches with a flowering creeper."""
    p.shadow(260, 56)
    p.c.save()
    p.rect(-122, -178, 244, 180, r=4)
    p.c.new_sub_path()
    for cx in (-60, 60):
        w, h, y = 78, 140, 6
        c = p.c
        c.move_to(cx-w/2, y)
        c.line_to(cx-w/2, y-h*.55)
        c.curve_to(cx-w/2, y-h*.80, cx-w*.16, y-h*.90, cx, y-h)
        c.curve_to(cx+w*.16, y-h*.90, cx+w/2, y-h*.80, cx+w/2, y-h*.55)
        c.line_to(cx+w/2, y)
        c.close_path()
    p.c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    p.paint(light(colour, .25), dark(colour, .20), (-120, -170), (120, 0))
    p.c.set_fill_rule(cairo.FILL_RULE_WINDING)
    p.c.restore()
    for cx in (-60, 60):
        arch_path(p, cx, 0, 90, 146)
        p.c.set_source_rgba(*dark(colour, .22), .7)
        p.c.set_line_width(3)
        p.c.stroke()
    p.rect(-130, -190, 260, 18, light(colour, .5), dark(colour, .12), (-130, 0), (130, 0), r=4)
    for x, y in ((-112, -150), (112, -120), (0, -40), (-112, -60), (112, -44)):
        p.stroke([(x-9, y), (x+9, y)], dark(colour, .25), 2.6, .6)
    foliage(p, rnd, -86, -190, 56, 30, '#4FAF3B', 14, .5)
    foliage(p, rnd, -118, -150, 22, 38, '#4FAF3B', 9, .6)
    for i in range(16):
        flower(p, -132+rnd.random()*100, -214+rnd.random()*50, 11, bloom, '#FF9D2E')


def fountain(p, rnd, tile='#29A6B8'):
    p.shadow(230, 74)
    p.ellipse(0, -14, 104, 38, light(tile, .1), dark(tile, .3), (-100, 0), (100, 0))
    p.ellipse(0, -30, 104, 38, light(STONE, .5), dark(STONE, .1), (-100, 0), (100, 0))
    p.ellipse(0, -31, 90, 30, '#7FE3F2', '#2B9FD0', (0, -60), (0, 0))
    for i in range(9):
        x = -84+i*21
        y = -10+math.sqrt(max(0, 1-(x/104)**2))*22
        star_path(p, x, y-6, 7, .5, 8)
        p.paint('#FFE27A')
    p.rect(-9, -86, 18, 56, light(STONE, .5), dark(STONE, .2), (-9, 0), (9, 0))
    p.ellipse(0, -84, 44, 14, light(STONE, .5), dark(STONE, .14), (-44, 0), (44, 0))
    p.ellipse(0, -87, 36, 9, '#9BEFFA')
    for side in (-1, 1):
        for reach in (24, 40, 62):
            p.stroke([(0, -122), (side*reach*.5, -140, side*reach, -104, side*reach*1.12, -88 if reach < 41 else -34)], '#E9FDFF', 5, .85)
    p.stroke([(0, -88), (0, -132)], '#FFFFFF', 7, .9)
    p.ellipse(0, -30, 30, 9, '#FFFFFF', alpha=.6)


def house(p, rnd, body='#FFF1DA', roof='#E2603C', snow=False, smoke=True):
    p.shadow(230, 56, x=8)
    p.path([(-84, 0), (-84, -78), (22, -78), (22, 0)])
    p.paint(light(body, .2), dark(body, .06), (-84, 0), (22, 0))
    p.path([(22, 0), (22, -78), (56, -132), (90, -86), (90, -10)])
    p.paint(dark(body, .10), dark(body, .24), (22, 0), (90, 0))
    p.rect(-64, -168, 20, 44, '#D8A98A', '#A9745C', (-64, 0), (-44, 0))
    p.path([(-98, -72), (-66, -140), (58, -140), (28, -72)])
    p.paint(light(roof, .22), dark(roof, .14), (-60, -140), (0, -70))
    if snow:
        p.path([(-94, -80), (-68, -148), (62, -148), (44, -112, 34, -118, 28, -102), (10, -88, 0, -112, -18, -94), (-36, -82, -50, -106, -66, -88), (-78, -78, -84, -82, -94, -80)])
        p.paint('#FFFFFF', '#D5E7FF', (0, -148), (0, -80))
    else:
        for r in range(4):
            y = -126+r*16
            p.stroke([(-74-r*7, y), (52-r*7, y)], dark(roof, .30), 2.6, .5)
    p.path([(58, -146), (100, -88), (88, -82), (57, -128), (30, -72), (24, -76)])
    p.paint(dark(roof, .10), dark(roof, .32), (30, -140), (90, -80))
    p.rect(-24, -50, 28, 50, '#A65F34', '#6F3B23', (-24, 0), (4, 0), r=12)
    p.ball(-2, -24, 3, '#FFD24A')
    for x in (-68, ):
        p.rect(x, -56, 30, 28, '#FFFFFF', r=4)
        p.rect(x+4, -52, 22, 20, '#7CC9F2', '#4C86D8', (x, -52), (x+20, -30), r=2)
        p.stroke([(x+15, -52), (x+15, -32)], '#FFFFFF', 3)
        p.rect(x-3, -29, 36, 9, '#8C5530', r=3)
        for i in range(4):
            flower(p, x+3+i*9, -32, 6, '#FF6B8B' if i % 2 else '#FFC928')
    p.ellipse(56, -76, 11, 13, '#5C8FD6', '#345CA8', (46, -90), (66, -66))
    if smoke:
        for i, (x, y, r) in enumerate(((-52, -182, 9), (-44, -200, 12), (-52, -222, 15))):
            p.ellipse(x, y, r, r*.85, '#FFFFFF', alpha=.75-.16*i)


def windmill(p, rnd):
    p.shadow(170, 50)
    p.path([(-52, 0), (-36, -140), (36, -140), (52, 0)])
    p.paint('#FFFFFF', '#D9C9C4', (-48, 0), (50, 0))
    p.path([(-44, -136), (-30, -170, -10, -188, 0, -194), (10, -188, 30, -170, 44, -136)])
    p.paint('#F07A4A', '#B4412C', (-40, 0), (40, 0))
    p.rect(-15, -46, 30, 46, '#A65F34', '#6F3B23', (-15, 0), (15, 0), r=14)
    for y in (-80, -110):
        p.ellipse(0, y, 9, 10, '#5C8FD6', '#345CA8', (0, y-10), (0, y+10))
    for i in range(4):
        a = .42+i*math.pi/2
        p.c.save()
        p.c.translate(0, -146)
        p.c.rotate(a)
        p.rect(-4, 0, 8, 116, '#8C5530', r=2)
        p.rect(2, 26, 28, 86, '#FFF8E8', '#F0D9B4', (0, 26), (28, 26), r=3)
        for k in range(5):
            p.stroke([(3, 38+k*16), (29, 38+k*16)], '#C99A62', 2.4)
        p.c.restore()
    p.ball(0, -146, 10, '#D9962A')


# ---------------------------------------------------------------- water life
def lily(p, rnd):
    for x, y, r in ((-26, 0, 24), (16, 8, 30), (6, -18, 18)):
        p.ellipse(x, y, r, r*.52, '#5CC45A', '#2F9553', (x-r, y), (x+r, y), start=.35, end=TAU-.05)
    for x, y in ((14, 0), (-24, -4)):
        for i in range(7):
            a = math.pi+i*math.pi/6
            p.ellipse(x+math.cos(a)*9, y-6+math.sin(a)*7, 9, 5, '#FFD3E6', '#FF7FB0', (0, -8), (0, 4), turn=a)
        p.ball(x, y-6, 4.5, '#FFD23F')


def reeds(p, rnd):
    for i in range(8):
        x = (i-3.5)*9
        h = 60+rnd.random()*44
        p.stroke([(x, 0), (x+3, -h*.5, x+6, -h*.8, x+8, -h)], '#3E9A4B' if i % 2 else '#62B84E', 5)
        if i % 2:
            p.rect(x+3, -h-20, 10, 32, '#A5602F', '#6F3B23', (x+3, 0), (x+13, 0), r=5)


def swan(p, rnd):
    p.ellipse(4, 4, 58, 13, '#FFFFFF', alpha=.35)
    p.path([(-40, -4), (-46, -30, -20, -38, 6, -34), (34, -34, 54, -46, 60, -44), (56, -16, 38, 2, 6, 3), (-16, 3, -34, 4, -40, -4)])
    p.paint('#FFFFFF', '#CFDDF5', (-20, -40), (20, 4))
    p.stroke([(-30, -14), (-52, -34, -20, -56, -36, -76)], '#FFFFFF', 12)
    p.ball(-38, -78, 9.5, '#FFFFFF', .2, .06)
    p.path([(-46, -80), (-62, -73), (-46, -72)])
    p.paint('#FF9330')
    p.ellipse(-41, -80, 1.9, 1.9, '#26304F')
    p.stroke([(0, -20), (20, -16, 34, -22, 44, -30)], '#B9CBEA', 3)


def rowboat(p, rnd, colour='#E2603C'):
    p.ellipse(0, 8, 92, 17, '#FFFFFF', alpha=.35)
    p.path([(-84, -30), (-66, 6, -40, 12, 0, 12), (40, 12, 66, 6, 84, -30), (40, -18, -40, -18, -84, -30)])
    p.paint(light(colour, .2), dark(colour, .28), (0, -30), (0, 12))
    p.path([(-84, -30), (-40, -18, 40, -18, 84, -30), (40, -40, -40, -40, -84, -30)])
    p.paint('#9A5C35', '#6A3A24', (0, -40), (0, -18))
    p.rect(-26, -32, 52, 7, '#D9A066', r=3)
    p.stroke([(-20, -28), (-66, 14)], '#C98A52', 5)
    p.stroke([(-84, -30), (-40, -18, 40, -18, 84, -30)], '#FFE9C4', 4.5)


def dhow(p, rnd, sail='#FFFFFF', stripe='#FF7A4D'):
    p.ellipse(0, 10, 124, 21, '#FFFFFF', alpha=.45)
    p.stroke([(4, -30), (2, -236)], '#8A5230', 8)
    p.path([(-2, -230), (66, -180, 84, -110, 88, -48), (50, -42, 26, -42, 4, -46), (18, -110, 14, -170, -2, -230)])
    p.paint(sail, dark(sail, .12), (0, -200), (88, -60))
    p.path([(33, -196), (56, -165, 70, -130, 78, -96), (50, -92, 32, -94, 14, -96), (16, -126, 15, -140, 13, -160)])
    p.paint(stripe, light(stripe, .12), (0, -190), (80, -90))
    p.path([(-6, -206), (-50, -140, -74, -90, -80, -50), (-50, -44, -26, -44, -6, -48)])
    p.paint(light(sail, .3), dark(sail, .20), (-10, -180), (-70, -50))
    p.path([(-116, -44), (-92, 4, -60, 16, 0, 16), (60, 16, 94, 4, 122, -54), (60, -32, -60, -30, -116, -44)])
    p.paint('#C77A44', '#7A3F27', (0, -50), (0, 16))
    p.stroke([(-104, -28), (-60, -14, 60, -16, 108, -34)], '#FFD23F', 5)
    p.path([(2, -238), (34, -246), (2, -254)])
    p.paint('#E8402E')


def lighthouse(p, rnd):
    p.shadow(150, 44)
    rocks_at = ((-46, 2, .7), (40, 6, .8))
    p.path([(-38, 0), (-25, -190), (25, -190), (38, 0)])
    p.paint('#FFFFFF', '#CFD4EA', (-34, 0), (36, 0))
    for a, b in ((-.02, .2), (.42, .62), (.84, 1.0)):
        w0, w1 = 38-13*a, 38-13*b
        p.path([(-w0, -190*a), (-w1, -190*b), (w1, -190*b), (w0, -190*a)])
        p.paint('#FF6A4D', '#C62F2A', (-36, 0), (36, 0))
    p.rect(-34, -200, 68, 11, '#36507F', r=3)
    p.glow(0, -220, 74, '#FFE68A', .75)
    p.rect(-19, -236, 38, 38, '#FFF6C2', '#FFC93C', (0, -236), (0, -198), r=3)
    p.stroke([(-6, -236), (-6, -200)], '#36507F', 3)
    p.stroke([(7, -236), (7, -200)], '#36507F', 3)
    p.path([(-27, -234), (0, -268), (27, -234)])
    p.paint('#FF6A4D', '#B52B27', (-27, 0), (27, 0))
    p.ball(0, -268, 5, '#FFD23F')
    p.rect(-12, -34, 24, 34, '#36507F', r=11)
    for x, y, s in rocks_at:
        p.at(x, y, s); rock(p, rnd, '#B9B7CC'); p.done()


def shells(p, rnd):
    star_path(p, -16, -8, 19, .5, 5, .4)
    p.paint('#FF9A5C', '#E8622F', (-30, -26), (0, 10))
    for a in range(5):
        q = .4+a*TAU/5
        p.ellipse(-16+math.cos(q)*8, -8+math.sin(q)*8, 2, 2, '#FFE0B8')
    p.c.new_path(); p.c.move_to(24, 4); p.c.arc(24, 0, 17, math.pi, TAU); p.c.close_path()
    p.paint('#FFE3EE', '#FF9EC2', (24, -16), (24, 4))
    for k in range(5):
        p.stroke([(24, 3), (24+(k-2)*7, -11+abs(k-2)*2)], '#E0709C', 1.8, .7)


# ---------------------------------------------------------------- fields and forest
def lavender(p, rnd, w=210, rows=4):
    p.shadow(w, rows*30, y=-rows*12, alpha=.2)
    for r in range(rows):
        y = -(rows-1-r)*30
        for i in range(int(w/11)):
            x = -w/2+i*11+rnd.random()*5
            h = 36+rnd.random()*12
            p.stroke([(x, y), (x+(rnd.random()-.5)*8, y-h)], '#4B9C57', 3)
        for i in range(int(w/9)):
            x = -w/2+i*9+rnd.random()*5
            h = 32+rnd.random()*20
            tone = ('#8E5BE8', '#A878F5', '#7442D0', '#C39BFF')[rnd.randrange(4)]
            p.ellipse(x, y-h, 5.2, 13, light(tone, .16), dark(tone, .1), (0, y-h-12), (0, y-h+12))


def sunflower(p, rnd, h=104):
    p.stroke([(0, 0), (-4, -h*.4, 5, -h*.7, 0, -h)], '#3E9A3F', 7)
    for s, y in ((-1, -.35), (1, -.5)):
        p.path([(0, h*y), (s*18, h*y-20, s*36, h*y-14, s*40, h*y), (s*26, h*y+8, s*12, h*y+8, 0, h*y)])
        p.paint('#6CC651', '#33903F', (0, h*y-14), (0, h*y+8))
    for i in range(14):
        a = i*TAU/14
        p.ellipse(math.cos(a)*22, -h+math.sin(a)*22, 14, 7, '#FFE04A', '#FFA81C', (-10, 0), (10, 0), turn=a)
    p.ball(0, -h, 16, '#8A4A22', .3, .3)


def sunflowers(p, rnd):
    p.shadow(150, 36)
    for x, y, h in ((-46, -16, 96), (0, -22, 124), (44, -14, 100), (-22, 0, 84), (24, 2, 90)):
        p.at(x, y, .82); sunflower(p, rnd, h); p.done()


def beehive(p, rnd):
    p.shadow(96, 28)
    p.rect(-34, -14, 68, 12, '#A5693B', r=3)
    for i, w in enumerate((36, 40, 38, 31, 20)):
        p.rect(-w, -34-i*17, w*2, 21, '#FFD35B', '#E39A25', (-w, 0), (w, 0), r=10)
    p.ellipse(0, -30, 9, 9, '#6A3A18')
    for x, y in ((52, -76), (-54, -96), (40, -118)):
        p.ellipse(x+3, y-7, 7, 5, '#FFFFFF', alpha=.85)
        p.ellipse(x, y, 9, 6.5, '#FFD23F')
        p.stroke([(x-1, y-6), (x-1, y+6)], '#3A2A1A', 3)


def mushroom(p, rnd, cap='#E8402E', s=1.0):
    p.path([(-11*s, 0), (-8*s, -16*s, -9*s, -26*s, -8*s, -32*s), (8*s, -32*s), (9*s, -26*s, 8*s, -16*s, 12*s, 0)])
    p.paint('#FFF6E6', '#E2CBB4', (-10*s, 0), (10*s, 0))
    p.path([(-32*s, -28*s), (-32*s, -58*s, -12*s, -68*s, 0, -68*s), (12*s, -68*s, 32*s, -58*s, 32*s, -28*s), (12*s, -21*s, -12*s, -21*s, -32*s, -28*s)])
    p.paint(light(cap, .26), dark(cap, .24), (-22*s, -64*s), (26*s, -26*s))
    for x, y, r in ((-13, -46, 6), (6, -56, 5), (15, -39, 6.5), (-3, -34, 4)):
        p.ellipse(x*s, y*s, r*s, r*.82*s, '#FFFFFF')


def mushrooms(p, rnd, cap='#E8402E'):
    p.shadow(110, 30)
    p.at(-24, -6); mushroom(p, rnd, cap, .8); p.done()
    p.at(30, -4); mushroom(p, rnd, light(cap, .1), .66); p.done()
    p.at(4, 4); mushroom(p, rnd, cap, 1.08); p.done()


def pumpkin(p, rnd):
    p.shadow(104, 28)
    for x, r in ((-30, 24), (30, 24), (-15, 28), (15, 28), (0, 28)):
        p.ellipse(x, -26, r*.82, 28, light('#FF9330', .22), dark('#E86A17', .12), (x-r, -46), (x+r, 0))
    p.stroke([(0, -50), (2, -62, 8, -66, 14, -68)], '#4B8A3A', 8)
    p.stroke([(4, -54), (22, -70, 34, -60, 30, -50)], '#5AA848', 4)


def logs(p, rnd):
    p.shadow(150, 36)
    for x, y in ((-28, -16), (28, -16), (0, -44)):
        p.rect(x-22, y-18, 72, 36, '#B07444', '#6F3F26', (0, y-18), (0, y+18), r=17)
        p.ellipse(x-22+4, y, 15, 18, '#F2C78E', '#D29A5C', (x-34, y), (x-8, y))
        p.ellipse(x-18, y, 8, 10, '#C98A52')
        p.ellipse(x-18, y, 4, 5, '#F2C78E')


# ---------------------------------------------------------------- valley of balloons
def chimney(p, rnd, h=200, w=62, colour='#F0BC8E'):
    p.path([(-w, 0), (-w*.72, -h*.42, -w*.42, -h*.62, -w*.30, -h*.80), (w*.30, -h*.80), (w*.42, -h*.62, w*.80, -h*.42, w, 0), (w*.4, 9, -w*.4, 9, -w, 0)])
    p.paint(light(colour, .34), dark(colour, .24), (-w*.7, 0), (w*.9, 0))
    for t in (.18, .34, .50, .64):
        q = w*(1-.95*t)
        p.stroke([(-q, -h*t), (-q*.3, -h*t+7, q*.3, -h*t+7, q, -h*t)], dark(colour, .22), 3.4, .42)
    p.path([(-w*.66, -h*.70), (-w*.30, -h*.86), (0, -h*1.06), (w*.34, -h*.86), (w*.70, -h*.70), (w*.3, -h*.655, -w*.3, -h*.655, -w*.66, -h*.70)])
    p.paint('#B5795A', '#754035', (-w*.4, -h), (w*.5, -h*.72))
    p.path([(-w*.66, -h*.70), (-w*.30, -h*.86), (0, -h*1.06), (-w*.06, -h*.84), (-w*.22, -h*.675)])
    p.paint('#FFFFFF', alpha=.16)


def chimneys(p, rnd):
    p.shadow(280, 62)
    p.at(74, -20, .82); chimney(p, rnd, 190, 58, '#E8AE86'); p.done()
    p.at(-76, -14, .92); chimney(p, rnd, 176, 60, '#EDB68A'); p.done()
    p.at(4, 0); chimney(p, rnd, 250, 72); p.done()
    for x, y in ((0, -52), (-14, -96), (74, -56), (-78, -50)):
        arch_path(p, x, y, 17, 27)
        p.paint('#7A4038', '#51283A', (0, y-27), (0, y))
    p.rect(-13, -34, 26, 36, '#8C4F38', '#5D2F2D', (-13, 0), (13, 0), r=12)


def balloon(p, rnd, a='#FF5A5F', b='#FFD23F'):
    p.shadow(96, 26, y=26, alpha=.24)
    for i, (x0, x1) in enumerate(((-1, -.72), (-.72, -.28), (-.28, .28), (.28, .72), (.72, 1))):
        p.path([(0, -236), (x0*88, -232, x0*108, -152, x0*22, -76), (x1*22, -76), (x1*108, -152, x1*88, -232, 0, -236)])
        tone = a if i % 2 == 0 else b
        p.paint(light(tone, .22), dark(tone, .16), (-60, -220), (70, -90))
    p.c.save()
    p.path([(0, -236), (-88, -232, -108, -152, -22, -76), (22, -76), (108, -152, 88, -232, 0, -236)])
    p.c.clip()
    p.ellipse(-30, -188, 26, 34, '#FFFFFF', alpha=.28, turn=.5)
    p.c.restore()
    p.rect(-24, -82, 48, 9, dark(a, .2), r=4)
    for x in (-18, 18):
        p.stroke([(x, -74), (x*.8, -44)], '#7A4A2C', 2.6)
    p.rect(-19, -46, 38, 28, '#C98A52', '#8A5230', (0, -46), (0, -18), r=6)
    p.rect(-22, -50, 44, 8, '#E8B06A', r=4)


# ---------------------------------------------------------------- desert
def dune(p, rnd, colour='#FFD07A', w=260):
    p.path([(-w/2, 0), (-w*.28, -20, -w*.10, -78, w*.10, -86), (w*.22, -60, w*.36, -14, w/2, 0), (w*.2, 12, -w*.2, 12, -w/2, 0)])
    p.paint(light(colour, .34), colour, (-w*.2, -80), (0, 6))
    p.path([(w*.10, -86), (w*.02, -58, w*.16, -40, w*.05, 7), (w*.24, 8, w*.40, 5, w/2, 0), (w*.36, -14, w*.22, -60, w*.10, -86)])
    p.paint('#EFA257', '#F7BE73', (w*.06, -60), (w/2, 0))
    for k in range(3):
        x = -w*.30+k*w*.10
        p.stroke([(x, -12-k*10), (x+w*.06, -20-k*13, x+w*.10, -18-k*13, x+w*.15, -26-k*15)], '#FFFFFF', 3, .45)


def camel(p, rnd):
    p.shadow(170, 34)
    c = '#DDA05A'
    for x in (-44, -28, 34, 50):
        p.stroke([(x, -58), (x+2, -30, x-3, -20, x, -3)], dark(c, .18) if x in (-28, 50) else c, 11)
        p.stroke([(x-1, -2), (x+6, -2)], dark(c, .35), 8)
    p.path([(-62, -56), (-66, -92, -44, -96, -30, -96), (-22, -134, 2, -138, 14, -98), (36, -100, 58, -94, 62, -66), (58, -46, 30, -42, 0, -44), (-30, -42, -56, -44, -62, -56)])
    p.paint(light(c, .28), dark(c, .18), (-20, -130), (20, -40))
    p.path([(48, -88), (74, -70, 88, -96, 86, -134), (84, -146, 98, -148, 102, -136), (108, -96, 92, -52, 56, -54)])
    p.paint(light(c, .22), dark(c, .12), (50, -120), (100, -60))
    p.path([(82, -138), (82, -156, 100, -158, 110, -150), (124, -146, 130, -138, 126, -130), (114, -124, 96, -126, 82, -138)])
    p.paint(light(c, .25), dark(c, .10), (84, -156), (120, -124))
    p.ellipse(103, -145, 2.6, 2.8, '#2D1B12')
    p.stroke([(88, -154), (85, -163)], c, 5)
    p.path([(-34, -100), (-22, -136, 4, -138, 18, -100), (22, -76), (-38, -76)])
    p.paint('#E8402E', '#A92441', (0, -136), (0, -76))
    p.stroke([(-37, -80), (21, -80)], '#FFD23F', 5)
    for x in range(-34, 22, 9):
        p.stroke([(x, -77), (x, -68)], '#FFD23F', 3)
    star_path(p, -8, -102, 10, .5, 8)
    p.paint('#FFD23F')
    p.stroke([(-62, -70), (-74, -58), (-73, -46)], dark(c, .15), 5)


def tent(p, rnd, a='#E8402E', b='#FFF1DA'):
    p.shadow(240, 56)
    p.path([(-104, -52), (-96, 0), (96, 0), (104, -52)])
    p.paint(b, dark(b, .14), (-96, 0), (96, 0))
    for i in range(5):
        x = -96+i*43
        if i != 2:
            p.path([(x-6, -52), (x-3, 0), (x+17, 0), (x+15, -52)])
            p.paint(light(a, .1), dark(a, .12), (0, -52), (0, 0))
    segs = 8
    for i in range(segs):
        x0, x1 = -112+224*i/segs, -112+224*(i+1)/segs
        p.path([(0, -164), (x0*.35, -110, x0*.7, -72, x0, -48), ((x0+x1)/2, -36), (x1, -48), (x1*.7, -72, x1*.35, -110, 0, -164)])
        tone = a if i % 2 else b
        p.paint(light(tone, .12), dark(tone, .14), (-80, -150), (90, -40))
    p.path([(-26, 0), (-24, -30, -12, -52, 0, -60), (12, -52, 24, -30, 26, 0)])
    p.paint('#5D2A4B', '#38204A', (0, -60), (0, 0))
    p.stroke([(0, -160), (0, -194)], '#8A5230', 5)
    p.path([(2, -194), (32, -184), (2, -174)])
    p.paint('#2F9FD0')


def pots(p, rnd):
    p.shadow(130, 32)
    for x, s, c in ((-36, 1.0, '#D9702B'), (30, 1.15, '#2C9FB0'), (0, .72, '#8E5BE8')):
        p.at(x, 0 if s != .72 else 9, s)
        p.path([(-12, -58), (-10, -48, -32, -42, -28, -18), (-24, 0, -12, 0, 0, 0), (12, 0, 24, 0, 28, -18), (32, -42, 10, -48, 12, -58)])
        p.paint(light(c, .30), dark(c, .26), (-26, 0), (28, 0))
        p.ellipse(0, -58, 15, 5, dark(c, .3))
        p.stroke([(-27, -28), (-10, -21, 10, -21, 27, -28)], '#FFE9A8', 4)
        p.done()


# ---------------------------------------------------------------- bazaar and city
def stall(p, rnd, a='#FF5A5F', b='#FFFFFF', goods=('#FF9330', '#E8402E', '#7CC242')):
    p.shadow(210, 50)
    for x in (-82, 82):
        p.rect(x-5, -128, 10, 128, '#B0713F', '#754326', (x-5, 0), (x+5, 0))
    p.rect(-78, -112, 156, 70, '#6E3F63', '#4C2B55', (0, -112), (0, -42))
    p.rect(-90, -48, 180, 48, '#D9954F', '#A05E32', (0, -48), (0, 0), r=5)
    for i in range(4):
        p.stroke([(-88+i*58, -46), (-88+i*58, -3)], '#8A4E2B', 3, .6)
    for g, colour in enumerate(goods):
        cx = -56+g*56
        for x, y in ((-15, -52), (0, -52), (15, -52), (-8, -63), (8, -63), (0, -74)):
            p.ball(cx+x, y, 9, colour, .45, .2)
    for i in range(7):
        x0, x1 = -102+i*204/7, -102+(i+1)*204/7
        tone = a if i % 2 == 0 else b
        p.path([(x0*.82, -156), (x1*.82, -156), (x1, -112), (x1, -98, x0, -98, x0, -112)])
        p.paint(light(tone, .14), dark(tone, .12), (0, -156), (0, -100))
    p.rect(-86, -162, 172, 9, '#FFD23F', r=4)


def lantern(p, rnd, colour='#FFB52E', post=True):
    if post:
        p.shadow(50, 16)
        p.stroke([(0, 0), (0, -120), (2, -136, 24, -136, 26, -120)], '#5D3F6E', 7)
        x, y = 26, -76
    else:
        x, y = 0, -20
    p.glow(x, y-6, 62, colour, .62)
    p.path([(x-9, y-32), (x+9, y-32), (x+21, y-10), (x+13, y+17), (x-13, y+17), (x-21, y-10)])
    p.paint('#FFF3B0', colour, (x-12, y-30), (x+12, y+16))
    p.c.set_line_width(3.4)
    p.path([(x-9, y-32), (x+9, y-32), (x+21, y-10), (x+13, y+17), (x-13, y+17), (x-21, y-10)])
    p.c.set_source_rgb(*rgb('#7A4A9E')); p.c.stroke()
    p.path([(x-12, y-32), (x, y-48), (x+12, y-32)])
    p.paint('#8E5BE8', '#5231A6', (x-12, 0), (x+12, 0))
    p.stroke([(x, y-32), (x, y+17)], '#7A4A9E', 2.4)


def carpet(p, rnd, a='#C22B4F', b='#FFD23F'):
    p.path([(-84, 0), (-58, -46), (72, -46), (58, 0)])
    p.paint(light(a, .16), dark(a, .14), (0, -46), (0, 0), line=b, width=5)
    p.path([(-60, -9), (-46, -36), (54, -36), (44, -9)])
    p.paint('#2B6FB5', '#1F4E8E', (0, -36), (0, -9))
    star_path(p, -2, -22, 14, .55, 8)
    p.paint(b)
    for x in (-34, 30):
        star_path(p, x, -22, 7, .5, 4)
        p.paint('#FFFFFF')


def books(p, rnd):
    p.shadow(170, 40)
    for i, (w, c, dx) in enumerate(((132, '#2F62D9', 0), (116, '#E8402E', -6), (124, '#0A9A63', 6), (96, '#8E5BE8', -2))):
        y = -i*25
        p.rect(dx-w/2, y-25, w, 25, light(c, .2), dark(c, .24), (0, y-25), (0, y), r=6)
        p.rect(dx-w/2+13, y-20, w-10, 15, '#FFF8E6', '#E6D3AF', (0, y-20), (0, y-5), r=3)
        p.stroke([(dx-w/2+18, y-12), (dx+w/2-3, y-12)], '#CDB78E', 1.8)
        p.rect(dx-w/2+18, y-25, 7, 25, '#FFD23F')
    y = -100
    p.path([(0, y), (-22, y-22, -56, y-22, -70, y-12), (-70, y-46), (-54, y-58, -20, y-56, 0, y-36)])
    p.paint('#FFFFFF', '#EBDDC2', (-60, y-40), (0, y-20))
    p.path([(0, y), (22, y-22, 56, y-22, 70, y-12), (70, y-46), (54, y-58, 20, y-56, 0, y-36)])
    p.paint('#F4E7CD', '#FFFFFF', (0, y-20), (60, y-40))
    for k in range(3):
        for s in (-1, 1):
            p.stroke([(s*12, y-34+k*9), (s*30, y-45+k*9, s*48, y-46+k*9, s*60, y-39+k*9)], '#B79B74', 2.4, .8)


def madrasa(p, rnd, tile='#1FA3B8', colour='#F5D7A6'):
    """A tiled portal between two low wings."""
    p.shadow(320, 70)
    wall(p, -150, 0, 300, 98, colour)
    windows(p, -146, -10, 88, 2, 28)
    windows(p, 58, -10, 88, 2, 28)
    for x0 in (-150, 62):
        p.rect(x0, -104, 88, 13, light(tile, .2), dark(tile, .1), (x0, 0), (x0+88, 0), r=3)
        for i in range(6):
            star_path(p, x0+9+i*14, -97, 5, .5, 8)
            p.paint('#FFE9A0')
    dome(p, -104, -102, 32, tile, 4)
    dome(p, 104, -102, 32, tile, 4)
    p.rect(-62, -186, 124, 186, light(tile, .16), dark(tile, .28), (-62, 0), (62, 0), r=4)
    p.rect(-52, -176, 104, 176, light(colour, .3), dark(colour, .06), (-52, 0), (52, 0), r=3)
    arch_path(p, 0, 0, 80, 150)
    p.paint('#1F5FA8', '#2C3A86', (0, -150), (0, 0))
    for y in range(5):
        for x in range(4):
            star_path(p, -27+x*18, -98+y*17-(14 if x in (1, 2) else 0), 6, .5, 8)
            p.paint('#8FE8F0' if (x+y) % 2 else '#FFD23F', alpha=.85)
    arch_path(p, 0, 0, 40, 62)
    p.paint('#8A4F2B', '#5D3020', (-20, 0), (20, 0))
    p.stroke([(0, 0), (0, -58)], '#3E1F18', 2.4)
    for i in range(7):
        star_path(p, -48+i*16, -181, 5, .5, 8)
        p.paint('#FFE9A0')


def globe(p, rnd):
    p.shadow(110, 30)
    p.path([(-30, 0), (-18, -20, 18, -20, 30, 0)])
    p.paint('#B0713F', '#6F3F26', (-30, 0), (30, 0))
    p.stroke([(0, -14), (0, -36)], '#D9962A', 8)
    p.ball(0, -82, 44, '#3E9FE8', .5, .32)
    p.c.save()
    p.ellipse(0, -82, 44, 44); p.c.clip()
    for x, y, a, b in ((-22, -98, 17, 11), (12, -86, 15, 21), (-14, -62, 12, 9), (28, -112, 13, 8)):
        p.ellipse(x, y, a, b, '#6CC651', '#2F9A53', (x-a, y-b), (x+a, y+b), turn=.4)
    p.ellipse(-16, -100, 15, 12, '#FFFFFF', alpha=.28)
    p.c.restore()
    p.c.new_path(); p.c.arc(0, -82, 53, -1.9, 1.5)
    p.c.set_line_width(6); p.c.set_source_rgb(*rgb('#E8A21F')); p.c.stroke()


def lamp(p, rnd):
    p.shadow(100, 26)
    p.path([(-12, 0), (-10, -12, -34, -14, -44, -32), (-20, -46, 30, -46, 44, -30), (62, -34, 70, -44, 76, -52), (72, -24, 40, -8, 14, -12), (12, 0)])
    p.paint('#FFE27A', '#D98A1B', (0, -46), (0, 0))
    p.path([(-22, -42), (-10, -60, 18, -60, 28, -42)])
    p.paint('#FFD24A', '#C97A17', (0, -58), (0, -42))
    p.ball(3, -62, 6, '#FFE27A')
    p.c.new_path(); p.c.arc(-46, -28, 13, .5, 5.2)
    p.c.set_line_width(6); p.c.set_source_rgb(*rgb('#D98A1B')); p.c.stroke()
    p.glow(80, -62, 30, '#FFB52E', .8)
    p.path([(76, -52), (68, -66, 80, -74, 82, -88), (92, -74, 92, -58, 76, -52)])
    p.paint('#FFF3B0', '#FF8A2A', (80, -56), (82, -86))


def bluetower(p, rnd, tile='#1E9BC4', body='#F7DDB4'):
    """A tall tiled minaret of the blue-domed city, with a mausoleum."""
    p.shadow(300, 66)
    wall(p, -120, 0, 186, 112, body)
    p.rect(-124, -122, 194, 14, light(tile, .2), dark(tile, .15), (-124, 0), (70, 0), r=4)
    windows(p, -114, -12, 60, 1, 36)
    windows(p, 0, -12, 60, 1, 36)
    p.rect(-62, -134, 70, 134, light(tile, .05), dark(tile, .3), (-62, 0), (8, 0), r=3)
    arch_path(p, -27, 0, 46, 104)
    p.paint('#FFE9C0', '#EFC98C', (0, -104), (0, 0))
    arch_path(p, -27, 0, 28, 58)
    p.paint('#7A4326', '#4E2820', (-40, 0), (-14, 0))
    wall(p, -74, -132, 94, 40, light(tile, .1))
    for i in range(6):
        star_path(p, -66+i*15.6, -152, 6.5, .5, 8)
        p.paint('#FFFFFF' if i % 2 else '#FFD23F')
    dome(p, -27, -170, 56, tile, 9)
    p.path([(88, 0), (96, -232), (128, -232), (138, 0)])
    p.paint(light(body, .2), dark(body, .2), (88, 0), (138, 0))
    for k in range(7):
        y = -20-k*31
        w = 24-k*1.1
        p.rect(112.5-w, y-13, w*2, 13, tile if k % 2 else '#2F62D9', dark(tile, .25), (90, 0), (136, 0))
        for i in range(3):
            star_path(p, 112.5+(i-1)*w*.62, y-6.5, 4.6, .5, 4)
            p.paint('#FFFFFF')
    p.path([(94, -230), (86, -246), (138, -246), (131, -230)])
    p.paint(light(body, .4), dark(body, .15), (86, 0), (138, 0))
    dome(p, 112, -246, 19, tile, 5)


# ---------------------------------------------------------------- snow and night
def peak(p, rnd, colour='#7F96D8'):
    p.shadow(330, 60)
    p.path([(-160, 0), (-110, -80), (-84, -74), (-20, -206), (10, -178), (30, -190), (96, -86), (118, -92), (168, 0)])
    p.paint(light(colour, .30), dark(colour, .22), (-100, -120), (130, -20))
    p.path([(-20, -206), (-4, -130), (-22, -70), (14, 0), (168, 0), (118, -92), (96, -86), (30, -190), (10, -178)])
    p.paint(dark(colour, .18), dark(colour, .36), (0, -120), (150, 0), alpha=.7)
    p.path([(-20, -206), (10, -178), (30, -190), (66, -132), (46, -112), (34, -130), (14, -100), (-2, -124), (-20, -96), (-34, -122), (-58, -108)])
    p.paint('#FFFFFF', '#D3E6FF', (-40, -190), (40, -110))
    p.path([(-110, -80), (-84, -74), (-76, -90), (-88, -44), (-104, -54), (-126, -36), (-136, -40)])
    p.paint('#FFFFFF', '#D3E6FF', (-120, -80), (-90, -40))


def snowman(p, rnd):
    p.shadow(100, 28)
    p.ball(0, -30, 34, '#FFFFFF', .2, .10)
    p.ball(0, -78, 24, '#FFFFFF', .2, .10)
    p.stroke([(-22, -56), (-10, -50, 10, -50, 22, -56)], '#E8402E', 11)
    p.stroke([(15, -52), (20, -28)], '#C62F2A', 10)
    p.path([(-2, -78), (26, -73), (-2, -71)])
    p.paint('#FF8A2A')
    for x, y in ((-8, -86), (9, -86), (0, -38), (0, -22)):
        p.ellipse(x, y, 3, 3.2, '#26304F')
    p.path([(-22, -96), (-16, -120, 16, -120, 22, -96)])
    p.paint('#2F62D9', '#1E3F95', (-20, 0), (20, 0))
    p.rect(-25, -100, 50, 10, '#6FA0FF', r=5)
    p.ball(0, -119, 7, '#FFFFFF')
    p.stroke([(-30, -44), (-54, -62)], '#7E4C30', 4.6)
    p.stroke([(30, -44), (54, -60)], '#7E4C30', 4.6)


def crystal(p, rnd, colour='#7CD8FF'):
    p.shadow(96, 26)
    for x, h, w, a in ((-24, 54, 13, -.25), (24, 60, 13, .22), (0, 92, 17, 0)):
        p.c.save(); p.c.translate(x, 0); p.c.rotate(a)
        p.path([(-w, 0), (-w, -h*.72), (0, -h), (0, 0)]); p.paint(light(colour, .65), light(colour, .1), (0, -h), (0, 0))
        p.path([(0, 0), (0, -h), (w, -h*.72), (w, 0)]); p.paint(light(colour, .1), dark(colour, .28), (0, -h), (0, 0))
        p.c.restore()


def observatory(p, rnd):
    p.shadow(230, 58, tint='#0B0838', alpha=.5)
    wall(p, -82, 0, 164, 84, '#CDBBF5')
    windows(p, -80, -14, 160, 3, 26, '#FFB52E')
    p.rect(-92, -98, 184, 16, '#EADFFF', '#9A83DA', (-92, 0), (92, 0), r=5)
    dome(p, 0, -96, 80, '#6C55E0', 7, False)
    p.path([(-6, -96), (-2, -150, 6, -176, 14, -190), (44, -172, 50, -140, 40, -96)])
    p.paint('#1D1552', '#372A86', (0, -190), (0, -96))
    p.c.save(); p.c.translate(20, -126); p.c.rotate(-.72)
    p.rect(-12, -15, 96, 30, '#FFE27A', '#C97A17', (0, -15), (0, 15), r=6)
    p.rect(78, -20, 16, 40, '#FFF0B0', '#D98A1B', (0, -20), (0, 20), r=4)
    p.ellipse(94, 0, 5, 18, '#8FE8FF')
    p.c.restore()


def moon(p, rnd):
    p.glow(0, -90, 150, '#FFE68A', .55)
    p.c.new_path()
    p.c.arc(0, -90, 66, -.95, 4.2)
    p.c.arc_negative(24, -104, 53, 3.75, -.55)
    p.c.close_path()
    p.paint('#FFF6C2', '#FFC02E', (-60, -140), (40, -40))
    star_path(p, 38, -112, 19, .46)
    p.paint('#FFFFFF', '#FFE27A', (30, -130), (46, -96))


def nightbloom(p, rnd, colour='#59E3FF'):
    for i in range(5):
        x, h = (i-2)*20, 32+rnd.random()*34
        p.stroke([(x, 0), (x+4, -h*.5, x-3, -h*.8, x, -h)], '#2FA98A', 4)
        p.glow(x, -h, 32, colour, .6)
        flower(p, x, -h, 13, light(colour, .3), '#FFF6C2')


# ---------------------------------------------------------------- summit
def cloud(p, rnd, s=1.0, tint='#D9E4FF'):
    for x, y, r in ((-78, -20, 28), (76, -18, 30), (-40, -36, 40), (40, -38, 42), (0, -52, 50), (-10, -18, 40), (34, -14, 34), (-48, -12, 30)):
        g = cairo.LinearGradient(0, (y-r)*s, 0, (y+r)*s)
        g.add_color_stop_rgb(0, 1, 1, 1)
        g.add_color_stop_rgb(1, *rgb(tint))
        p.ellipse(x*s, y*s, r*s, r*.86*s)
        p.c.set_source(g); p.c.fill()


def gate(p, rnd):
    """The golden arch the whole road leads to."""
    p.glow(0, -130, 250, '#FFE68A', .75)
    gold = '#F7B52C'
    for x in (-112, 112):
        p.rect(x-34, -22, 68, 24, light(gold, .4), dark(gold, .22), (x-34, 0), (x+34, 0), r=5)
        p.rect(x-24, -196, 48, 178, light(gold, .5), dark(gold, .20), (x-24, 0), (x+24, 0), r=4)
        for k in range(3):
            star_path(p, x, -56-k*50, 13, .5, 8); p.paint('#FFFFFF', '#FFE9A0', (0, -200), (0, -20))
        p.rect(x-32, -212, 64, 20, light(gold, .6), dark(gold, .12), (x-32, 0), (x+32, 0), r=5)
        dome(p, x, -210, 27, '#20B5A6', 5)
    c = p.c
    c.new_path()
    c.move_to(-136, -192); c.curve_to(-126, -262, -40, -300, 0, -322); c.curve_to(40, -300, 126, -262, 136, -192)
    c.line_to(90, -192); c.curve_to(84, -226, 34, -252, 0, -270); c.curve_to(-34, -252, -84, -226, -90, -192); c.close_path()
    p.paint(light(gold, .5), dark(gold, .12), (0, -322), (0, -192))
    star_path(p, 0, -292, 17, .47); p.paint('#FFFFFF')
    star_path(p, 0, -352, 38, .47)
    p.paint('#FFF3B0', '#FF9D1E', (-20, -386), (20, -326), line='#FFFFFF', width=5)


def sparkle(p, rnd, colour='#FFE27A', r=15):
    p.glow(0, -r, r*2.2, colour, .45)
    star_path(p, 0, -r, r, .26, 4)
    p.paint('#FFFFFF')


# ---------------------------------------------------------------- the world
G = lambda f, *a, **k: (lambda p, rnd: f(p, rnd, *a, **k))
YEL, PUR, PNK, RED, ORG = '#FFCB1F', '#B277F5', '#FF7FB0', '#FF4D4D', '#FF9330'
BIOMES = [
    dict(name='spring garden', ground=('#7CCB57', '#5DB74C', '#B7E36A'), path=('#FFF1D2', '#D9AE72'),
         heroes=[(ruin, 1.0), (G(pavilion, '#36B3A8'), 1.0), (G(fountain), .95)],
         mid=[G(bush, bloom=PUR), G(bush, bloom=YEL), G(blossom, '#C08BFA'), G(tree), cypress, G(rocks)],
         small=[grass, G(wildflowers, [YEL, '#FFFFFF']), G(wildflowers, [PUR, PNK]), G(rock, size=.5)]),
    dict(name='tulip valley', ground=('#8AD24F', '#62BD45', '#C9EB6B'), path=('#FFF1D2', '#DDB074'),
         heroes=[(windmill, 1.1), (G(bed, [RED, YEL, PNK], 5, 7), 1.05), (G(fountain, '#8E5BE8'), .95)],
         mid=[G(bed, [RED, '#FF7A5C'], 3, 5), G(bed, [YEL, ORG], 3, 5), G(bed, [PUR, PNK], 3, 5), G(blossom, '#FF8FB8'), G(tree, '#6CC23B'), G(bush, bloom=PNK)],
         small=[grass, G(tulip, colour=RED), G(tulip, colour=YEL), G(tulip, colour=PUR), G(wildflowers, ['#FFFFFF', YEL])]),
    dict(name='olive grove', ground=('#B9C94E', '#93B245', '#E3DE79'), path=('#FFEFCB', '#CFA063'),
         heroes=[(house, 1.1), (G(house, '#FFE6C9', '#C9793A'), 1.05), (G(pavilion, '#E8875A', '#FBE6C6'), .95)],
         mid=[G(tree, '#8FA83F', '#4E3A66', '#8B6A4A', .82), G(tree, '#9DB24B', '#5C6E22', '#8B6A4A', .8), cypress, pots, G(rocks, '#E4CDA6'), G(bush, '#7FA03A', '#FFFFFF')],
         small=[G(grass, '#8FA23B'), G(wildflowers, [ORG, YEL]), G(wildflowers, [RED, '#FFFFFF']), G(rock, '#E4CDA6', .5)]),
    dict(name='lakeside', ground=('#6CCB6A', '#4DB667', '#AEE77F'), path=('#FFF0CF', '#CFA470'), water=('#37B8EA', '#1E8FD6', 'lake'),
         heroes=[(G(house, '#E9F6FF', '#3F7FD6'), 1.0), (G(pavilion, '#5E86D6', '#FFF4E2'), .95)],
         afloat=[swan, G(rowboat), lily, G(rowboat, '#2F9F6B'), lily, swan], shore=[reeds, G(rock, '#C9CFDD', .6)],
         mid=[G(tree, '#4FB84A'), G(tree, '#63C355'), G(bush, bloom='#7FB2FF'), G(rocks, '#C9CFDD')],
         small=[grass, G(wildflowers, ['#7FB2FF', '#FFFFFF']), G(rock, '#C9CFDD', .5)]),
    dict(name='lavender fields', ground=('#A6D65C', '#7FC04E', '#D8ED83'), path=('#FFF2D8', '#CFA57A'),
         heroes=[(G(lavender, 280, 6), 1.0), (G(house, '#FFF6EA', '#8E5BE8'), 1.05), (G(lavender, 260, 7), 1.0)],
         mid=[G(lavender, 190, 4), G(lavender, 170, 3), sunflowers, beehive, G(tree, '#6CC23B'), cypress],
         small=[grass, G(lavender, 70, 1), G(wildflowers, [PUR, YEL]), G(wildflowers, ['#FFFFFF', PNK])]),
    dict(name='autumn forest', ground=('#E9B04A', '#D8903A', '#F9D777'), path=('#FFE8C2', '#B9793F'),
         heroes=[(G(house, '#F7D9A8', '#8C4A32'), 1.05), (G(pavilion, '#D9542F', '#FBE0B8'), 1.0), (logs, 1.35)],
         mid=[G(tree, '#F0782A'), G(tree, '#E2452F'), G(tree, '#FFB52E'), G(tree, '#C9382E'), mushrooms, pumpkin, G(bush, '#E8862E'), logs],
         small=[G(grass, '#C98A2E'), G(mushrooms, '#D9542F'), G(wildflowers, [RED, ORG]), G(rock, '#D9BFA0', .5)]),
    dict(name='balloon valley', ground=('#F3C08A', '#E5A372', '#FFE0AE'), path=('#FFF3DE', '#C98A62'),
         heroes=[(chimneys, 1.05), (balloon, 1.05), (chimneys, 1.0)],
         mid=[G(balloon, '#2F9FE8', '#FFFFFF'), G(balloon, '#8E5BE8', '#FFB52E'), G(chimneys), G(bush, '#B7B04A', '#FFB52E'), G(balloon, '#19B58A', '#FFD23F'), G(rocks, '#E8B28C')],
         small=[G(grass, '#B79A45'), G(rock, '#E8B28C', .55), G(wildflowers, [ORG, PNK])]),
    dict(name='golden desert', ground=('#FFD079', '#F9BB5C', '#FFE7A6'), path=('#FFF6DD', '#D99A4E'),
         heroes=[(tent, 1.1), (camel, 1.3), (G(dune, w=330), 1.1)],
         mid=[G(dune), palm, camel, G(tent, '#2F8FD0'), G(rocks, '#EBB583'), G(palm, tall=.8), pots],
         small=[G(rock, '#EBB583', .5), G(grass, '#B7A242'), G(dune, w=130)]),
    dict(name='oasis bazaar', ground=('#F7CF77', '#E9B75E', '#D3DC70'), path=('#FFF3D6', '#C98A50'), water=('#2FC9D0', '#17A2C4', 'pool'),
         heroes=[(stall, 1.15), (G(stall, '#2F8FD0', goods=('#8E5BE8', '#FFCB1F', '#19B58A')), 1.15), (G(pavilion, '#F0A32C', '#FBE3BC'), 1.0)],
         afloat=[lily], shore=[palm, reeds],
         mid=[palm, G(palm, tall=.8), carpet, pots, G(stall, '#19B58A', goods=(RED, ORG, YEL)), G(carpet, '#1F7F8E', '#FFE27A'), lantern],
         small=[G(grass, '#7FA83F'), lamp, G(wildflowers, [RED, YEL]), G(rock, '#E8C08A', .5)]),
    dict(name='city of knowledge', ground=('#9AD07A', '#74BD6E', '#D5EC94'), path=('#F6EEE4', '#B79C8C'),
         heroes=[(madrasa, 1.0), (books, 1.5), (G(mosque, '#4C82D9'), 1.0)],
         mid=[books, globe, G(pavilion, '#3FA9D9', '#FFF1DC'), cypress, G(tree, '#59B94F'), lantern, G(fountain)],
         small=[grass, lamp, G(wildflowers, ['#FFFFFF', '#7FB2FF']), G(bush, size=.6)]),
    dict(name='turquoise coast', ground=('#FFE3A3', '#F7CF86', '#FFF1C9'), path=('#FFFBEE', '#D9AE6E'), water=('#25CFE0', '#0E9FD8', 'sea'),
         heroes=[(dhow, 1.05), (lighthouse, 1.05), (G(dhow, '#FFF1DA', '#8E5BE8'), 1.0)],
         afloat=[dhow, G(rowboat, '#FF7A4D'), G(rowboat, '#FFCB1F'), G(dhow, '#FFFFFF', '#19B58A')], shore=[palm, G(rock, '#C9BFD0', .7)],
         mid=[palm, G(palm, tall=.8), G(rocks, '#C9BFD0')],
         small=[shells, G(rock, '#D9CDBE', .45), G(grass, '#9DBB55'), G(wildflowers, [ORG, PNK])]),
    dict(name='blue domes', ground=('#8ED6B4', '#63C2A2', '#D3F0B8'), path=('#FFF3DF', '#BE9A78'),
         heroes=[(bluetower, 1.0), (G(mosque, '#19A8C9', '#FBE6C2'), 1.0), (G(madrasa, '#2F62D9', '#FAE0B0'), .95)],
         mid=[G(pavilion, '#1E9BC4', '#FFF1DC'), G(blossom, '#FF9EC2'), cypress, G(fountain, '#2F62D9'), G(bush, bloom='#59C7FF'), G(tree, '#3FB37A')],
         small=[grass, G(tulip, colour='#2F8FE8'), G(tulip, colour='#FF5A8A'), G(wildflowers, ['#59C7FF', '#FFFFFF'])]),
    dict(name='snowy mountains', ground=('#EAF4FF', '#C9DFFB', '#FFFFFF'), path=('#FFF6E4', '#9DB0D6'),
         heroes=[(peak, 1.05), (G(house, '#FFE3BE', '#C9543C', True), 1.05), (G(peak, '#8C8BE0'), 1.0)],
         mid=[G(pine, snow=1), G(pine, '#2C8F86', 1, 1.1), snowman, crystal, G(rocks, '#A9B7DC', '#D3E6FF'), G(pine, '#2A7FA0', 1)],
         small=[G(crystal, '#A7B8FF'), G(rock, '#A9B7DC', .5, '#D3E6FF'), G(pine, snow=1, tall=.55), sparkle]),
    dict(name='starry night', ground=('#4B3BB0', '#34278F', '#7356D8'), path=('#FFE9B8', '#7B5BD0'),
         heroes=[(observatory, 1.1), (moon, 1.1), (G(mosque, '#8E6BF0', '#D9C9FF', '#FFB52E'), 1.0)],
         mid=[lantern, G(nightbloom), G(nightbloom, '#FF8FE0'), G(tree, '#3F8FB0', wood='#5A3F7A'), G(cypress, '#2F8FA8'), G(bush, '#3C7FC0', '#FFD8FF'), G(rocks, '#8F80D8'), G(moon)],
         small=[sparkle, G(sparkle, '#8FE8FF', 11), G(nightbloom, '#FFE27A'), G(sparkle, r=20), G(grass, '#5E7FE0')]),
    dict(name='summit', ground=('#FFFFFF', '#E3ECFF', '#FFF6E0'), path=('#FFE9A0', '#E8A83A'), water=('#6CC4FF', '#4B9BF5', 'sky'),
         heroes=[(G(mosque, '#F2AE2B', '#FFFFFF'), 1.05), (G(pavilion, '#F7B52C', '#FFF7E6'), 1.05), (G(balloon, '#FF5A8A', '#FFE27A'), 1.15)],
         afloat=[cloud, G(balloon, '#8E5BE8', '#FFD23F'), G(cloud, 1.2), G(balloon, '#19B5A6', '#FFFFFF'), cloud], shore=[cloud, G(cloud, .7)],
         mid=[cloud, G(bush, '#7CCB57', '#FFD23F'), G(blossom, '#FF9EC2'), G(lantern, '#FFB52E')],
         small=[sparkle, G(sparkle, '#FFB6D9', 13), G(cloud, .42), G(wildflowers, [YEL, PNK])]),
]
assert len(BIOMES) == CH


def field(shape, cell, seed):
    """Smooth noise from -1 to 1, the same however the world is sliced."""
    r = np.random.default_rng(seed)
    small = r.random((shape[0]//cell+3, shape[1]//cell+3), np.float32)
    big = cv2.resize(small, (small.shape[1]*cell, small.shape[0]*cell), interpolation=cv2.INTER_CUBIC)
    return big[:shape[0], :shape[1]]*2-1


def arr(c):
    return np.array(rgb(c) if isinstance(c, str) else c, np.float32)


Q = 2  # The ground is painted at half size: it is soft anyway.
print('ground')
gh, gw = WORLD//Q, W//Q
line = [(x, y+top(c+1)) for c in range(CH) for x, y in road[c]['road']]
mask = np.full((gh, gw), 255, np.uint8)
pts = np.array([[x/Q, y/Q] for x, y in line], np.float32)
cv2.polylines(mask, [np.round(pts*8).astype(np.int32)], False, 0, 1, shift=3)
far = cv2.distanceTransform(mask, cv2.DIST_L2, 5)*Q
n1, n2, n3 = field((gh, gw), 90, 1), field((gh, gw), 34, 2), field((gh, gw), 150, 3)
yy = np.arange(gh, dtype=np.float32)[:, None]*Q
# How far up the journey each pixel lies, in chapters; borders wander.
height = (WORLD-yy)/H+n1*.055+n2*.02
ground = np.zeros((gh, gw, 3), np.float32)
total = np.zeros((gh, gw, 1), np.float32)
BLEND = .085
share = []
for i, b in enumerate(BIOMES):
    lo = np.clip((height-i)/BLEND+.5, 0, 1) if i else np.ones_like(height)
    hi = np.clip((i+1-height)/BLEND+.5, 0, 1) if i < CH-1 else np.ones_like(height)
    w = (lo*hi)
    share.append(w)
    rows = np.where(w.max(1) > 0)[0]
    a, z = rows[0], rows[-1]+1
    t = np.clip(n3[a:z]*.9+n2[a:z]*.25+.42, 0, 1)[..., None]
    shine = np.clip((n1[a:z]*.8+n3[a:z]*-.5-.12)*2.2, 0, 1)[..., None]
    base, deep, glow = map(arr, b['ground'])
    colour = base+(deep-base)*t
    colour += (glow-colour)*shine*.75
    ground[a:z] += colour*w[a:z, :, None]
    total[a:z] += w[a:z, :, None]
ground /= np.maximum(total, 1e-4)
# The road lies in slightly lighter, trodden ground.
ground += (1-ground)*(np.clip(1-far/92, 0, 1)**1.6*.30)[..., None]

wet = np.full((gh, gw), -999, np.float32)
KEEP = {'sea': 172, 'sky': 150, 'lake': 150, 'pool': 190}
for i, b in enumerate(BIOMES):
    if 'water' not in b:
        continue
    kind = b['water'][2]
    inside = np.minimum(height-i, i+1-height)*H if i < CH-1 else (height-i)*H
    d = far-KEEP[kind]+n2*24+n1*20
    if kind in ('sea', 'sky'):
        depth = np.minimum(d, inside-40)
    else:
        # Separate lakes: only where the slow noise dips.
        depth = np.minimum(np.minimum(d, inside-70), (n3+n1*.35+(.42 if kind == 'lake' else .10))*150)
    band = depth > -60
    c1, c2 = arr(b['water'][0]), arr(b['water'][1])
    sand = arr('#FFFFFF') if kind == 'sky' else arr('#FFEBB8')
    beach = np.clip((depth+34)/14, 0, 1)*(depth < 0)
    if kind != 'sky':
        ground += (sand-ground)*(beach*band)[..., None]*.92
    t = np.clip(depth/150, 0, 1)[..., None]
    water = c1+(c2-c1)*t
    water += (1-water)*(np.clip((n2+n1*.5-.55)*2.4, 0, 1)*.26)[..., None]
    edge = np.clip(1-np.abs(depth-7)/7, 0, 1)*.95+np.clip(1-np.abs(depth-27+n2*6)/4.5, 0, 1)*.55
    water += (1-water)*np.clip(edge, 0, 1)[..., None]
    ground += (water-ground)*(np.clip(depth/2.4+.5, 0, 1))[..., None]
    wet = np.maximum(wet, depth)


def nearest(x, y):
    xi = min(gw-1, max(0, int(x/Q)))
    yi = min(gh-1, max(0, int(y/Q)))
    return xi, yi


def dist(x, y):
    xi, yi = nearest(x, y)
    return float(far[yi, xi]) if 0 <= y < WORLD else 999


def depth_at(x, y):
    xi, yi = nearest(x, y)
    return float(wet[yi, xi])


# ---------------------------------------------------------------- measuring objects
_boxes = {}
LEANS = set()


def box(fn, seed=5):
    """The ink of an object, measured once by drawing it."""
    key = id(fn)
    if key not in _boxes:
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 400, 480)
        c = cairo.Context(s)
        c.scale(.5, .5)
        c.translate(400, 700)
        shadow, glow = Pen.shadow, Pen.glow
        Pen.shadow = Pen.glow = lambda *a, **k: None
        fn(Pen(c), random.Random(seed))
        Pen.shadow, Pen.glow = shadow, glow
        a = np.frombuffer(s.get_data(), np.uint8).reshape(480, 400, 4)[..., 3] > 30
        ys, xs = np.where(a)
        _boxes[key] = ((xs.min()-200)*2, (ys.min()-350)*2, (xs.max()-200)*2, (ys.max()-350)*2)
    return _boxes[key]


for biome in BIOMES:
    for fn in biome['mid']+biome['small']+biome.get('shore', [])+biome.get('afloat', []):
        inner = fn.__defaults__ and fn.__closure__ or fn.__closure__ or ()
        names = {fn.__name__}|{cell.cell_contents.__name__ for cell in inner if hasattr(cell.cell_contents, '__name__')}
        if names & {'tree', 'blossom', 'cypress', 'pine', 'palm', 'bush', 'grass', 'rock', 'rocks', 'cloud', 'lily', 'reeds', 'bed', 'lavender', 'dune', 'wildflowers', 'tulip', 'crystal'}:
            LEANS.add(id(fn))

things = []  # (base y, x, scale, flip, seed, fn, box)
signs = []
for c in range(CH):
    side = road[c]['gate']
    signs.append((512+(-1 if side == 'left' else 1)*250, top(c+1)+H))


def clear(b, gap, road_gap, wet_rule=None, whole=False):
    x0, y0, x1, y1 = b
    if x1 < 40 or x0 > W-40:
        return False
    # Only plants and stones may lean out of the picture; a building never does.
    if whole and (x0 < 6 or x1 > W-6 or y0 < 6):
        return False
    for i in range(7):
        for j in range(7):
            x, y = x0+(x1-x0)*i/6, y0+(y1-y0)*j/6
            if 0 <= x < W and dist(x, y) < road_gap:
                return False
    for sx, sy in signs:
        if x0 < sx+250 and x1 > sx-250 and y0 < sy+58 and y1 > sy-58:
            return False
    for t in things:
        ox0, oy0, ox1, oy1 = t[6]
        # Overlap is natural in depth, but never face over face.
        if x0+gap < ox1 and x1-gap > ox0 and y0+gap < oy1 and y1-gap > oy0:
            return False
    if wet_rule:
        for x, y in ((x0+8, y1), (x1-8, y1), ((x0+x1)/2, y1), ((x0+x1)/2, y1-24)):
            if 0 <= x < W and not wet_rule(depth_at(x, y)):
                return False
    return True


def put(fn, x, y, s, gap, road_gap, rnd, wet_rule=None):
    b = box(fn)
    placed = (x+b[0]*s, y+b[1]*s, x+b[2]*s, y+b[3]*s)
    if not clear(placed, gap, road_gap, wet_rule, id(fn) not in LEANS):
        return False
    things.append((y, x, s, rnd.random() < .5 and fn is not camel, rnd.randrange(10**6), fn, placed))
    return True


DRY = lambda d: d < -30
AFLOAT = lambda d: d > 34
SHORE = lambda d: -46 < d < -4
print('objects')
gx, gy = 560, top(CH)+36
for c in range(CH, 0, -1):
    b = BIOMES[c-1]
    rnd = random.Random(1000+c)
    y0 = top(c)
    floaty = 'water' in b and b['water'][2] in ('sea', 'sky')
    if c == CH:
        x, foot = road[c-1]['road'][-1]
        foot += y0+26
        gb = box(gate)
        things.append((foot, x, .88, False, 1, gate, (x+gb[0]*.88, foot+gb[1]*.88, x+gb[2]*.88, foot+gb[3]*.88)))
    for fn, size in b['heroes']:
        ok = False
        rule = None
        if 'water' in b:
            boat = fn in [h[0] for h in b['heroes']] and b['water'][2] == 'sea' and fn is not lighthouse
            rule = AFLOAT if boat else (DRY if not floaty else None)
        for shrink in (1.3, 1.22, 1.14, 1.06, 1, .94, .88, .82, .76, .7, .64):
            spots = [(rnd.uniform(70, W-70), rnd.uniform(y0+150, y0+H-40)) for _ in range(420)]
            # Landmarks keep away from one another.
            big = [t for t in things if t[2] >= .6 and t[5] in [h[0] for h in BIOMES[c-1]['heroes']+(BIOMES[c-2]['heroes'] if c > 1 else [])]]
            spots.sort(key=lambda s: -min([500]+[math.hypot(s[0]-t[1], (s[1]-t[0])) for t in big]))
            for x, y in spots:
                if put(fn, x, y, size*shrink, 6, 74, rnd, rule):
                    ok = True
                    break
            if ok:
                break
        if not ok:
            print('  no room for a landmark in', c, b['name'])
    for group, tries, size, gap in ((b.get('afloat', []), 150, (.72, .95), 14), (b.get('shore', []), 90, (.62, .85), 26)):
        n = 0
        for _ in range(tries):
            if not group:
                break
            fn = group[n % len(group)]
            if put(fn, rnd.uniform(0, W), rnd.uniform(y0, y0+H), rnd.uniform(*size), gap, 72, rnd, AFLOAT if gap == 14 else SHORE):
                n += 1
    n = 0
    for k in range(900):
        fn = b['mid'][n % len(b['mid'])] if k % 3 else rnd.choice(b['mid'])
        if put(fn, rnd.uniform(-10, W+10), rnd.uniform(y0, y0+H), rnd.uniform(.66, .92), 22, 72, rnd, DRY if 'water' in b else None):
            n += 1
        if n >= 26:
            break
    n = 0
    for k in range(900):
        fn = rnd.choice(b['small'])
        if put(fn, rnd.uniform(0, W), rnd.uniform(y0, y0+H), rnd.uniform(.62, .95), 2, 58, rnd, DRY if 'water' in b else None):
            n += 1
        if n >= 44:
            break
things.sort(key=lambda t: t[0])


# ---------------------------------------------------------------- the road itself
def pave(p, y0, y1):
    """One ribbon with a bank, a lit surface and scattered stones."""
    c = p.c
    span = [(x, y, i) for i, (x, y) in enumerate(line_down) if y0-160 <= y <= y1+160]
    if not span:
        return
    def ribbon(width, dy, pick, alpha=1):
        c.set_line_cap(cairo.LINE_CAP_BUTT)
        c.set_line_join(cairo.LINE_JOIN_ROUND)
        c.new_path()
        for k, (x, y, _) in enumerate(span):
            (c.line_to if k else c.move_to)(x, y+dy)
        g = cairo.LinearGradient(0, y0-160, 0, y1+160)
        steps = 24
        for k in range(steps+1):
            y = y0-160+(y1-y0+320)*k/steps
            up = (WORLD-y)/H
            i = int(max(0, min(CH-1, math.floor(up))))
            f = up-i
            tone = arr(pick(BIOMES[i]))
            if f < .06 and i:
                tone = arr(pick(BIOMES[i-1]))*(.5-f/.12)+tone*(.5+f/.12)
            if f > .94 and i < CH-1:
                q = (f-.94)/.12
                tone = tone*(1-q)+arr(pick(BIOMES[i+1]))*q
            g.add_color_stop_rgba(k/steps, *map(float, np.clip(tone, 0, 1)), alpha)
        c.set_source(g)
        c.set_line_width(width)
        c.stroke()
    ribbon(92, 15, lambda b: dark(b['ground'][1], .55), .20)
    ribbon(86, 10, lambda b: dark(b['path'][1], .10))
    ribbon(80, 0, lambda b: light(b['path'][1], .12))
    ribbon(70, 0, lambda b: b['path'][0])
    ribbon(44, -3, lambda b: light(b['path'][0], .55), .75)
    for x, y, i in span:
        if i % 5:
            continue
        r = random.Random(i)
        up = int(max(0, min(CH-1, (WORLD-y)//H)))
        tone = BIOMES[up]['path'][1]
        for _ in range(2):
            q = r.uniform(-27, 27)
            p.ellipse(x+q, y+r.uniform(-12, 12), r.uniform(4, 8), r.uniform(2.6, 4.6), light(tone, .35), alpha=.55)


line_down = sorted(line, key=lambda q: q[1])
line_down = [q for k, q in enumerate(line_down) if k == 0 or q[1] > line_down[k-1][1]+.5]


def chapter(ch):
    y0 = top(ch)
    w, h = round(W*OUT_SCALE), round(H*OUT_SCALE)
    # One spare row on each side keeps the resampling continuous at the cut.
    pad = 8
    a, z = max(0, y0//Q-pad), min(gh, (y0+H)//Q+pad)
    part = cv2.resize(np.clip(ground[a:z], 0, 1), (w, round((z-a)*Q*OUT_SCALE)), interpolation=cv2.INTER_CUBIC)
    skip = round((y0-a*Q)*OUT_SCALE)
    part = part[skip:skip+h]
    grain = np.random.default_rng(ch).normal(0, .006, (h, w, 1)).astype(np.float32)
    base = np.clip(part+grain, 0, 1)
    data = np.empty((h, w, 4), np.uint8)
    data[..., :3] = (base[..., ::-1]*255+.5).astype(np.uint8)
    data[..., 3] = 255
    surface = cairo.ImageSurface.create_for_data(memoryview(data).cast('B') if False else bytearray(data.tobytes()), cairo.FORMAT_ARGB32, w, h, w*4)
    c = cairo.Context(surface)
    c.scale(OUT_SCALE, OUT_SCALE)
    c.translate(0, -y0)
    p = Pen(c)
    pave(p, y0, y0+H)
    for y, x, s, flip, seed, fn, b in things:
        if b[3] < y0-60 or b[1] > y0+H+60:
            continue
        p.at(x, y, s, flip)
        fn(p, random.Random(seed))
        p.done()
    out = np.frombuffer(surface.get_data(), np.uint8).reshape(h, w, 4)[..., :3]
    path = target/f'chapter-{ch:02d}.jpg'
    cv2.imwrite(str(path), out, [cv2.IMWRITE_JPEG_QUALITY, 86, cv2.IMWRITE_JPEG_OPTIMIZE, 1])
    print(path.name, path.stat().st_size//1024, 'KB')


target.mkdir(parents=True, exist_ok=True)
only = [int(v) for v in sys.argv[3:]]
for ch in only or range(1, CH+1):
    chapter(ch)
