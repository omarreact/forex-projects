#!/usr/bin/env python3
"""Render the looping hero background videos for Grey Label Broker (glb) and
Grey Label Forex (glf).

Usage:  python3 scripts/brand/render-hero-video.py glb|glf [--still SECONDS]
Needs:  pip install cairocffi ; ffmpeg on PATH.
Writes: sites/<site>/brand/hero-video.mp4 and hero-video-poster.webp

Every moving part repeats exactly once per loop (LOOP seconds), so the video
plays seamlessly with the <video loop> attribute.
"""
import math, os, random, subprocess, sys
import cairocffi as cairo

W, H, FPS, LOOP = 1600, 900, 30, 16.0
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITES = {"glb": "greylabelbroker-com", "glf": "greylabelforex-org"}
TAU = math.tau


def hexc(h, a=1.0):
    h = h.lstrip("#")
    return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)


def periodic(i, n, seed, terms=6):
    """Smooth value that repeats every n steps (sum of integer-frequency sines)."""
    rnd = random.Random(seed)
    v = 0.0
    for k in range(1, terms + 1):
        amp = rnd.uniform(0.4, 1.0) / k
        ph = rnd.uniform(0, TAU)
        v += amp * math.sin(TAU * k * i / n + ph)
    return v


def glow_dot(cr, x, y, r, col, a):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col[:3], a)
    g.add_color_stop_rgba(1, *col[:3], 0)
    cr.set_source(g)
    cr.arc(x, y, r, 0, TAU)
    cr.fill()


# ---------------------------------------------------------------- Grey Label Broker
# Navy field, a slowly turning dotted globe, glowing routes between trading hubs,
# and a soft price line along the bottom.
NAVY, STEEL, TEAL = hexc("#0A1628"), hexc("#2F62D9"), hexc("#12BFAE")
GLB_NODES = [(0.56, 0.30), (0.70, 0.22), (0.83, 0.34), (0.90, 0.55), (0.76, 0.62),
             (0.62, 0.52), (0.50, 0.66), (0.68, 0.78), (0.86, 0.80), (0.95, 0.30)]
GLB_ROUTES = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 0), (1, 4), (2, 9),
              (5, 6), (6, 7), (7, 8), (4, 8), (0, 6), (9, 3)]


def frame_glb(cr, t):
    p = t / LOOP
    bg = cairo.LinearGradient(0, 0, W, H)
    bg.add_color_stop_rgba(0, *hexc("#071020"))
    bg.add_color_stop_rgba(0.55, *NAVY)
    bg.add_color_stop_rgba(1, *hexc("#0E2240"))
    cr.set_source(bg); cr.paint()
    glow_dot(cr, W * 0.78, H * 0.45, 640, STEEL, 0.22 + 0.04 * math.sin(TAU * p))
    glow_dot(cr, W * 0.92, H * 0.95, 420, TEAL, 0.10)

    # Fine grid
    cr.set_line_width(1)
    cr.set_source_rgba(1, 1, 1, 0.035)
    for x in range(0, W + 1, 64):
        cr.move_to(x + 0.5, 0); cr.line_to(x + 0.5, H)
    for y in range(0, H + 1, 64):
        cr.move_to(0, y + 0.5); cr.line_to(W, y + 0.5)
    cr.stroke()

    # Dotted globe: dots every 6 degrees, turning 30 degrees per loop (5 steps), so it loops cleanly.
    cx, cy, R = W * 0.74, H * 0.52, H * 0.50
    rot = math.radians(30 * p)
    tilt = math.radians(18)
    for lat_d in range(-84, 85, 6):
        lat = math.radians(lat_d)
        for lon_d in range(0, 360, 6):
            lon = math.radians(lon_d) + rot
            x3 = math.cos(lat) * math.sin(lon)
            y3 = math.sin(lat)
            z3 = math.cos(lat) * math.cos(lon)
            y3, z3 = y3 * math.cos(tilt) - z3 * math.sin(tilt), y3 * math.sin(tilt) + z3 * math.cos(tilt)
            if z3 < -0.05:
                continue
            a = 0.08 + 0.32 * z3
            cr.set_source_rgba(*TEAL[:3], min(1, a * 1.5))
            cr.arc(cx + x3 * R, cy - y3 * R, 1.3 + 1.1 * z3, 0, TAU)
            cr.fill()
    # Globe rim
    rim = cairo.RadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.08)
    rim.add_color_stop_rgba(0, *STEEL[:3], 0)
    rim.add_color_stop_rgba(0.5, *STEEL[:3], 0.18)
    rim.add_color_stop_rgba(1, *STEEL[:3], 0)
    cr.set_source(rim); cr.arc(cx, cy, R * 1.08, 0, TAU); cr.fill()

    # Routes with a pulse running along each one
    pts = [(x * W, y * H) for x, y in GLB_NODES]
    for i, (a, b) in enumerate(GLB_ROUTES):
        (x1, y1), (x2, y2) = pts[a], pts[b]
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2 - math.hypot(x2 - x1, y2 - y1) * 0.28
        cr.set_source_rgba(*STEEL[:3], 0.30)
        cr.set_line_width(1.3)
        cr.move_to(x1, y1); cr.curve_to(mx, my, mx, my, x2, y2); cr.stroke()
        speed = 1 + (i % 3)  # whole number of trips per loop
        for trail in range(10):
            u = (p * speed + i * 0.137 - trail * 0.012) % 1.0
            bx = (1 - u) ** 3 * x1 + 3 * (1 - u) ** 2 * u * mx + 3 * (1 - u) * u * u * mx + u ** 3 * x2
            by = (1 - u) ** 3 * y1 + 3 * (1 - u) ** 2 * u * my + 3 * (1 - u) * u * u * my + u ** 3 * y2
            glow_dot(cr, bx, by, 9 - trail * 0.6, TEAL, 0.55 * (1 - trail / 10))
    for i, (x, y) in enumerate(pts):
        pulse = 0.5 + 0.5 * math.sin(TAU * (p * 2 + i * 0.29))
        glow_dot(cr, x, y, 26 + 14 * pulse, TEAL, 0.25 + 0.2 * pulse)
        cr.set_source_rgba(1, 1, 1, 0.9); cr.arc(x, y, 3.2, 0, TAU); cr.fill()

    # Soft price line along the bottom, scrolling one full period per loop
    n = 64
    step = W / 40
    off = p * n * step
    cr.set_line_width(2)
    path = []
    for k in range(-1, 42):
        idx = k + int(off // step)
        x = k * step - (off % step)
        y = H * 0.84 - 55 * periodic(idx % n, n, 7, 12)
        path.append((x, y))
    cr.move_to(*path[0])
    for x, y in path[1:]:
        cr.line_to(x, y)
    cr.set_source_rgba(*TEAL[:3], 0.45); cr.stroke_preserve()
    cr.line_to(path[-1][0], H); cr.line_to(path[0][0], H); cr.close_path()
    fill = cairo.LinearGradient(0, H * 0.75, 0, H)
    fill.add_color_stop_rgba(0, *TEAL[:3], 0.12)
    fill.add_color_stop_rgba(1, *TEAL[:3], 0)
    cr.set_source(fill); cr.fill()


# ---------------------------------------------------------------- Grey Label Forex
# Midnight to cobalt field, a scrolling candlestick chart, an amber price line,
# and the four forex session rings turning slowly.
MID, COBALT, AMBER = hexc("#0A1033"), hexc("#1438F5"), hexc("#FFB547")
UP, DOWN = hexc("#5B7CFF"), hexc("#2A3A8F")


def frame_glf(cr, t):
    p = t / LOOP
    bg = cairo.LinearGradient(0, 0, W * 0.3, H)
    bg.add_color_stop_rgba(0, *hexc("#060A24"))
    bg.add_color_stop_rgba(0.6, *MID)
    bg.add_color_stop_rgba(1, *hexc("#101B5C"))
    cr.set_source(bg); cr.paint()
    glow_dot(cr, W * 0.80, H * 0.30, 700, COBALT, 0.35 + 0.05 * math.sin(TAU * p))
    glow_dot(cr, W * 0.65, H * 1.05, 520, AMBER, 0.07)

    # Session rings (Sydney, Tokyo, London, New York), each turning a whole number of times
    cx, cy = W * 0.80, H * 0.42
    for i, (r, frac, col, turns) in enumerate([(300, 0.30, COBALT, 1), (250, 0.35, UP, -1),
                                               (200, 0.38, AMBER, 1), (150, 0.33, UP, -2)]):
        cr.set_line_width(2 if i != 2 else 2.5)
        cr.set_source_rgba(1, 1, 1, 0.05)
        cr.arc(cx, cy, r, 0, TAU); cr.stroke()
        a0 = TAU * (turns * p + i * 0.21)
        cr.set_source_rgba(*col[:3], 0.55 if col is AMBER else 0.45)
        cr.arc(cx, cy, r, a0, a0 + TAU * frac); cr.stroke()
        hx, hy = cx + r * math.cos(a0 + TAU * frac), cy + r * math.sin(a0 + TAU * frac)
        glow_dot(cr, hx, hy, 16, col, 0.7)
    for k in range(24):
        a = TAU * k / 24
        cr.set_source_rgba(1, 1, 1, 0.12 if k % 6 else 0.3)
        cr.set_line_width(1.5)
        cr.move_to(cx + 320 * math.cos(a), cy + 320 * math.sin(a))
        cr.line_to(cx + (332 if k % 6 else 342) * math.cos(a), cy + (332 if k % 6 else 342) * math.sin(a))
        cr.stroke()

    # Candlesticks: a 48-candle cycle scrolled exactly once per loop
    n, step = 48, 34
    base, amp = H * 0.64, 210
    off = p * n * step

    def price(i):
        return base - amp * (0.75 * periodic(i % n, n, 11, 4) + 0.35 * periodic(i % n, n, 31, 20))

    for k in range(-1, W // step + 3):
        idx = k + int(off // step)
        x = k * step - (off % step)
        o, c = price(idx - 1), price(idx)
        wig = 14 + 10 * abs(periodic(idx % n, n, 23, 3))
        hi, lo = min(o, c) - wig, max(o, c) + wig * 0.8
        up = c < o
        col = UP if up else DOWN
        fade = min(1, max(0, (x - W * 0.05) / (W * 0.35)))  # quieter behind the headline
        cr.set_source_rgba(*col[:3], 0.55 * fade + 0.08)
        cr.set_line_width(1.5)
        cr.move_to(x, hi); cr.line_to(x, lo); cr.stroke()
        cr.rectangle(x - 9, min(o, c), 18, max(3, abs(c - o)))
        cr.fill()

    # Amber moving-average line
    cr.set_line_width(2.5)
    first = True
    for k in range(-1, W // step + 3):
        idx = k + int(off // step)
        x = k * step - (off % step)
        y = sum(price(idx - j) for j in range(6)) / 6 - 6
        (cr.move_to if first else cr.line_to)(x, y); first = False
    cr.set_source_rgba(*AMBER[:3], 0.75); cr.stroke()

    # Floating light specks, each drifting one whole lap per loop
    rnd = random.Random(5)
    for _ in range(40):
        x0, y0, r = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(1.5, 4)
        y = (y0 - p * H * rnd.choice([1, 2])) % H
        tw = 0.5 + 0.5 * math.sin(TAU * (p * 3 + x0))
        glow_dot(cr, x0, y, r * 5, UP, 0.18 * tw)


FRAMES = {"glb": frame_glb, "glf": frame_glf}


def draw(key, t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    cr = cairo.Context(surf)
    FRAMES[key](cr, t)
    return surf


def main():
    key = sys.argv[1]
    out_dir = os.path.join(ROOT, "sites", SITES[key], "brand")
    if "--still" in sys.argv:
        t = float(sys.argv[sys.argv.index("--still") + 1])
        draw(key, t).write_to_png(f"/tmp/hero-{key}-{t:g}.png")
        return
    draw(key, 0).write_to_png(f"/tmp/hero-{key}-poster.png")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/tmp/hero-{key}-poster.png",
                    "-vf", "scale=1600:-2", "-quality", "70", os.path.join(out_dir, "hero-video-poster.webp")], check=True)
    tmp = os.path.join(out_dir, "hero-video.tmp.mp4")
    ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-an",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "27", "-pix_fmt", "yuv420p",
                           "-movflags", "+faststart", tmp], stdin=subprocess.PIPE)
    for f in range(int(LOOP * FPS)):
        ff.stdin.write(bytes(draw(key, f / FPS).get_data()))
    ff.stdin.close()
    if ff.wait() != 0:
        sys.exit("ffmpeg failed")
    os.replace(tmp, os.path.join(out_dir, "hero-video.mp4"))


if __name__ == "__main__":
    main()
