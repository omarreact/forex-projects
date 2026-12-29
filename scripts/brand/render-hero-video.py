#!/usr/bin/env python3
"""Render the looping hero background videos for Grey Label Broker (glb) and
Grey Label Forex (glf).

Usage:
  python3 scripts/brand/render-hero-video.py glb|glf            # all variants
  python3 scripts/brand/render-hero-video.py glb --still 6 [--variant mobile]

Needs: pip install cairocffi numpy global-land-mask ; ffmpeg (libx264, libvpx-vp9).

Writes to <site>/refarence/brand/:
  hero-video.mp4 / .webm            desktop, 1600x900
  hero-video-m.mp4 / .webm          mobile portrait, 540x960
  hero-video-poster.webp / -m.webp  first frame of each, shown while loading
  hero-motion.json                  geometry the interactive overlay
                                    (scripts/brand/hero-motion.js) uses to
                                    line its effects up with the video

Every moving part repeats a whole number of times per loop (LOOP seconds), so
the video plays seamlessly with the <video loop> attribute. The overlay reads
the same numbers from hero-motion.json, so the two never drift apart.
"""
import json, math, os, random, subprocess, sys
import numpy as np
import cairocffi as cairo

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
with open(os.path.join(ROOT, "site-folders.json"), encoding="utf-8") as _f:
    SITE_FOLDERS = json.load(_f)
SITES = {"glb": "greylabelbroker-com", "glf": "greylabelforex-org"}
TAU = math.tau
VARIANTS = {
    "desktop": {"W": 1600, "H": 900, "fps": 30, "suffix": ""},
    "mobile": {"W": 540, "H": 960, "fps": 24, "suffix": "-m"},
}


def hexc(h, a=1.0):
    h = h.lstrip("#")
    return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)


def periodic_series(n, seed, terms):
    """n smooth values, repeating every n steps, roughly in [-1, 1]."""
    rnd = random.Random(seed)
    i = np.arange(n)
    v = np.zeros(n)
    for k in range(1, terms + 1):
        v += rnd.uniform(0.4, 1.0) / k * np.sin(TAU * k * i / n + rnd.uniform(0, TAU))
    return v / (np.abs(v).max() or 1)


def glow(cr, x, y, r, col, a):
    if r <= 0 or a <= 0:
        return
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, col[0], col[1], col[2], a)
    g.add_color_stop_rgba(1, col[0], col[1], col[2], 0)
    cr.set_source(g)
    cr.arc(x, y, r, 0, TAU)
    cr.fill()


def dust(cr, W, H, p, count, seed, col, alpha, speed_choices=(1, 2)):
    """Soft floating specks; each drifts a whole number of laps per loop."""
    rnd = random.Random(seed)
    for _ in range(count):
        x0, y0 = rnd.uniform(0, W), rnd.uniform(0, H)
        r = rnd.uniform(0.6, 2.2)
        laps = rnd.choice(speed_choices)
        y = (y0 - p * H * laps) % H
        x = x0 + 8 * math.sin(TAU * (p * laps + x0 / W))
        tw = 0.45 + 0.55 * (0.5 + 0.5 * math.sin(TAU * (p * 2 * laps + y0 / H)))
        glow(cr, x, y, r * 4, col, alpha * tw)
        cr.set_source_rgba(col[0], col[1], col[2], min(1, alpha * 2.2 * tw))
        cr.arc(x, y, r * 0.6, 0, TAU)
        cr.fill()


# =====================================================================
# Grey Label Broker: global trading network
# =====================================================================
GLB = {
    "loop": 30.0,  # one full turn of the Earth per loop
    "tilt": 22.0,  # degrees the north pole leans towards the viewer
    "start_lon": -20.0,  # longitude facing the viewer at t = 0 (Europe / Atlantic)
    "palette": {"navy": "#071426", "deep": "#0B1F38", "teal": "#00D5C0", "cyan": "#36CFFF"},
    # Major financial centres and trading data-centre hubs
    "hubs": [
        ["London", 51.51, -0.13], ["New York", 40.71, -74.01], ["Tokyo", 35.68, 139.69],
        ["Singapore", 1.35, 103.82], ["Hong Kong", 22.32, 114.17], ["Dubai", 25.20, 55.27],
        ["Frankfurt", 50.11, 8.68], ["Sydney", -33.87, 151.21], ["Mumbai", 19.08, 72.88],
        ["Sao Paulo", -23.55, -46.63], ["Johannesburg", -26.20, 28.05], ["Chicago", 41.88, -87.63],
        ["Toronto", 43.65, -79.38], ["Zurich", 47.37, 8.54],
    ],
    "routes": [[0, 1], [0, 6], [0, 5], [5, 8], [8, 3], [3, 4], [4, 2], [2, 7], [3, 7],
               [1, 11], [1, 9], [0, 10], [6, 5], [0, 3], [1, 12], [13, 5], [4, 5], [9, 10]],
    "layout": {
        "desktop": {"cx": 0.74, "cy": 0.53, "r": 0.43},  # r as a share of height
        "mobile": {"cx": 0.50, "cy": 0.80, "r": 0.33},
    },
}

_LAND = None


def land_points(step):
    global _LAND
    if _LAND is None or _LAND[0] != step:
        from global_land_mask import globe
        lats, lons = [], []
        for lat in np.arange(-80, 84, step):
            # keep dots roughly evenly spaced towards the poles
            lstep = step / max(0.25, math.cos(math.radians(lat)))
            for lon in np.arange(-180, 180, lstep):
                if globe.is_land(lat, lon):
                    lats.append(lat); lons.append(lon)
        _LAND = (step, np.radians(lats), np.radians(lons))
    return _LAND[1], _LAND[2]


def project(lat, lon, rot, tilt):
    """Unit-sphere point -> (x, y, z); z > 0 faces the viewer."""
    lo = lon + rot
    x = np.cos(lat) * np.sin(lo)
    y = np.sin(lat)
    z = np.cos(lat) * np.cos(lo)
    ct, st = math.cos(tilt), math.sin(tilt)
    return x, y * ct - z * st, y * st + z * ct


def slerp_arc(a, b, steps=48, lift=0.16):
    """Great-circle arc between two (lat, lon) in radians, lifted above the surface."""
    def vec(lat, lon):
        return np.array([math.cos(lat) * math.sin(lon), math.sin(lat), math.cos(lat) * math.cos(lon)])
    va, vb = vec(*a), vec(*b)
    om = math.acos(max(-1, min(1, float(va @ vb))))
    pts = []
    for i in range(steps + 1):
        u = i / steps
        v = (math.sin((1 - u) * om) * va + math.sin(u * om) * vb) / math.sin(om) if om > 1e-6 else va
        h = 1 + lift * om / math.pi * 2 * math.sin(math.pi * u)
        lat = math.asin(max(-1, min(1, v[1])))
        lon = math.atan2(v[0], v[2])
        pts.append((lat, lon, h))
    return pts


def frame_glb(cr, W, H, t, variant):
    L = GLB["layout"][variant]
    p = t / GLB["loop"]
    mobile = variant == "mobile"
    navy, deep = hexc(GLB["palette"]["navy"]), hexc(GLB["palette"]["deep"])
    teal, cyan = hexc(GLB["palette"]["teal"]), hexc(GLB["palette"]["cyan"])
    cx, cy, R = L["cx"] * W, L["cy"] * H, L["r"] * (H if not mobile else W * 1.6)

    # 1. Atmosphere: navy to near-black, with a cool bloom behind the globe
    bg = cairo.LinearGradient(0, 0, W, H)
    bg.add_color_stop_rgba(0, 0.012, 0.035, 0.075, 1)
    bg.add_color_stop_rgba(0.5, *navy)
    bg.add_color_stop_rgba(1, *deep)
    cr.set_source(bg); cr.paint()
    glow(cr, cx, cy, R * 1.9, (0.08, 0.32, 0.62), 0.30 + 0.04 * math.sin(TAU * p))
    glow(cr, cx - R * 0.3, cy - R * 0.4, R * 1.2, cyan, 0.06)

    # 2. Far layer: slow dust
    dust(cr, W, H, p, 30 if mobile else 70, 3, cyan, 0.10, (1,))

    # 3. Faint screen grid
    cr.set_line_width(1)
    cr.set_source_rgba(1, 1, 1, 0.028)
    g = 48 if mobile else 64
    for x in range(0, W + 1, g):
        cr.move_to(x + 0.5, 0); cr.line_to(x + 0.5, H)
    for y in range(0, H + 1, g):
        cr.move_to(0, y + 0.5); cr.line_to(W, y + 0.5)
    cr.stroke()

    rot = math.radians(GLB["start_lon"]) * -1 + TAU * p  # full turn per loop
    tilt = math.radians(GLB["tilt"])

    # 4. Globe body: dark disc with a rim light
    body = cairo.RadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.1, cx, cy, R)
    body.add_color_stop_rgba(0, 0.06, 0.16, 0.30, 0.85)
    body.add_color_stop_rgba(1, 0.015, 0.05, 0.11, 0.92)
    cr.set_source(body); cr.arc(cx, cy, R, 0, TAU); cr.fill()
    rim = cairo.RadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.07)
    rim.add_color_stop_rgba(0, cyan[0], cyan[1], cyan[2], 0)
    rim.add_color_stop_rgba(0.45, cyan[0], cyan[1], cyan[2], 0.20)
    rim.add_color_stop_rgba(1, cyan[0], cyan[1], cyan[2], 0)
    cr.set_source(rim); cr.arc(cx, cy, R * 1.07, 0, TAU); cr.fill()

    # 5. Latitude and longitude lines, turning with the Earth
    cr.set_line_width(1)
    for lat_d in range(-60, 61, 30):
        lat = np.full(181, math.radians(lat_d)); lon = np.radians(np.linspace(-180, 180, 181))
        x, y, z = project(lat, lon, rot, tilt)
        draw_front_polyline(cr, cx + x * R, cy - y * R, z, (*cyan[:3], 0.16 if lat_d == 0 else 0.09))
    for lon_d in range(-180, 180, 30):
        lat = np.radians(np.linspace(-90, 90, 91)); lon = np.full(91, math.radians(lon_d))
        x, y, z = project(lat, lon, rot, tilt)
        draw_front_polyline(cr, cx + x * R, cy - y * R, z, (*cyan[:3], 0.08))

    # 6. Dotted continents
    lat, lon = land_points(2.6 if mobile else 1.6)
    x, y, z = project(lat, lon, rot, tilt)
    front = z > 0.02
    sx, sy, sz = cx + x[front] * R, cy - y[front] * R, z[front]
    dot = (1.0 if mobile else 1.5)
    for a_lo, a_hi, a in ((0.02, 0.35, 0.30), (0.35, 0.7, 0.55), (0.7, 1.01, 0.85)):
        m = (sz >= a_lo) & (sz < a_hi)
        cr.set_source_rgba(teal[0], teal[1], teal[2], a)
        for px, py, pz in zip(sx[m], sy[m], sz[m]):
            cr.new_sub_path()
            cr.arc(px, py, dot * (0.55 + 0.6 * pz), 0, TAU)
        cr.fill()

    # 7. Routes between hubs with travelling light
    hubs = [(math.radians(a), math.radians(b)) for _, a, b in GLB["hubs"]]
    for i, (a, b) in enumerate(GLB["routes"]):
        arc = slerp_arc(hubs[a], hubs[b])
        la = np.array([q[0] for q in arc]); lo = np.array([q[1] for q in arc]); hh = np.array([q[2] for q in arc])
        x, y, z = project(la, lo, rot, tilt)
        px, py = cx + x * hh * R, cy - y * hh * R
        # visible if in front, or lifted far enough to show past the Earth's edge
        vis = (z > 0) | ((x * x + y * y) * hh * hh > 1.0)
        draw_front_polyline(cr, px, py, np.where(vis, 1, -1), (*teal[:3], 0.34), width=1.2)
        trips = 1 + (i % 2)  # whole number of trips per loop
        for trail in range(8):
            u = (p * trips * 2 + i * 0.173 - trail * 0.012) % 1.0
            k = min(len(arc) - 1, int(u * (len(arc) - 1)))
            if vis[k]:
                glow(cr, px[k], py[k], (7 if not mobile else 5) - trail * 0.6, teal, 0.6 * (1 - trail / 8))
    for i, (la, lo) in enumerate(hubs):
        x, y, z = project(np.array([la]), np.array([lo]), rot, tilt)
        if z[0] <= 0.05:
            continue
        hx, hy = cx + x[0] * R, cy - y[0] * R
        pulse = 0.5 + 0.5 * math.sin(TAU * (p * 4 + i * 0.29))
        glow(cr, hx, hy, (18 + 10 * pulse) * z[0], teal, (0.22 + 0.18 * pulse) * z[0])
        cr.set_source_rgba(1, 1, 1, 0.85 * z[0]); cr.arc(hx, hy, 2.4 if not mobile else 1.8, 0, TAU); cr.fill()

    # 8. Near layer: scrolling price line along the bottom (one period per loop)
    n = 96
    ser = periodic_series(n, 7, 14)
    step = W / (40 if not mobile else 18)
    off = p * n * step
    base_y = H * (0.88 if not mobile else 0.94)
    amp = H * (0.05 if not mobile else 0.025)
    pts = []
    for k in range(-1, int(W / step) + 3):
        idx = k + int(off // step)
        pts.append((k * step - (off % step), base_y - amp * ser[idx % n]))
    cr.move_to(*pts[0])
    for q in pts[1:]:
        cr.line_to(*q)
    cr.set_line_width(2)
    cr.set_source_rgba(teal[0], teal[1], teal[2], 0.42); cr.stroke_preserve()
    cr.line_to(pts[-1][0], H); cr.line_to(pts[0][0], H); cr.close_path()
    fill = cairo.LinearGradient(0, base_y - amp * 2, 0, H)
    fill.add_color_stop_rgba(0, teal[0], teal[1], teal[2], 0.12)
    fill.add_color_stop_rgba(1, teal[0], teal[1], teal[2], 0)
    cr.set_source(fill); cr.fill()

    # 9. Near dust, faster
    dust(cr, W, H, p, 10 if mobile else 26, 9, teal, 0.16, (2, 3))

    # 10. Keep the headline side calm: darken the left (top on mobile)
    shade = cairo.LinearGradient(0, 0, W, 0) if not mobile else cairo.LinearGradient(0, 0, 0, H)
    shade.add_color_stop_rgba(0, 0.01, 0.03, 0.07, 0.55)
    shade.add_color_stop_rgba(0.5, 0.01, 0.03, 0.07, 0.0)
    cr.set_source(shade); cr.paint()


def draw_front_polyline(cr, xs, ys, zs, rgba, width=1.0):
    cr.set_source_rgba(*rgba)
    cr.set_line_width(width)
    pen = False
    for x, y, z in zip(xs, ys, zs):
        if z > 0:
            if pen:
                cr.line_to(x, y)
            else:
                cr.move_to(x, y); pen = True
        else:
            pen = False
    cr.stroke()


def motion_glb():
    return {
        "kind": "glb", "loop": GLB["loop"], "tilt": GLB["tilt"], "startLon": GLB["start_lon"],
        "hubs": GLB["hubs"], "routes": GLB["routes"],
        "variants": {k: {"w": VARIANTS[k]["W"], "h": VARIANTS[k]["H"], **v,
                         "rPx": v["r"] * (VARIANTS[k]["H"] if k == "desktop" else VARIANTS[k]["W"] * 1.6)}
                     for k, v in GLB["layout"].items()},
    }


# =====================================================================
# Grey Label Forex: live forex market environment
# =====================================================================
GLF = {
    "loop": 24.0,
    "n": 64,  # candles per cycle; the chart scrolls exactly one cycle per loop
    "palette": {"mid": "#080D24", "cobalt": "#142B68", "blue": "#286BFF", "amber": "#FFB547", "cyan": "#37D9FF"},
    "layout": {
        "desktop": {"step": 30, "base": 0.60, "amp": 0.22, "vol": 0.93, "volH": 0.10,
                    "ring": [0.80, 0.42], "radii": [300, 252, 204, 156]},
        "mobile": {"step": 20, "base": 0.50, "amp": 0.13, "vol": 0.985, "volH": 0.06,
                   "ring": [0.62, 0.80], "radii": [230, 192, 154, 116]},
    },
    "sessions": ["Sydney", "Tokyo", "London", "New York"],
}
GLF_SERIES = (0.72 * periodic_series(GLF["n"], 11, 5) + 0.38 * periodic_series(GLF["n"], 31, 22))
GLF_SERIES = GLF_SERIES / np.abs(GLF_SERIES).max()
GLF_VOLUME = 0.35 + 0.65 * (0.5 + 0.5 * periodic_series(GLF["n"], 41, 26))


def frame_glf(cr, W, H, t, variant):
    L = GLF["layout"][variant]
    P = GLF["palette"]
    mid, cobalt, blue, amber, cyan = (hexc(P[k]) for k in ("mid", "cobalt", "blue", "amber", "cyan"))
    p = t / GLF["loop"]
    mobile = variant == "mobile"

    # 1. Midnight to cobalt field
    bg = cairo.LinearGradient(0, 0, W * 0.4, H)
    bg.add_color_stop_rgba(0, 0.016, 0.024, 0.08, 1)
    bg.add_color_stop_rgba(0.55, *mid)
    bg.add_color_stop_rgba(1, *cobalt)
    cr.set_source(bg); cr.paint()
    rx, ry = L["ring"][0] * W, L["ring"][1] * H
    glow(cr, rx, ry, (700 if not mobile else 420), blue, 0.30 + 0.05 * math.sin(TAU * p))
    glow(cr, W * 0.55, H * 1.05, (600 if not mobile else 360), amber, 0.06)

    # 2. Far dust
    dust(cr, W, H, p, 24 if mobile else 60, 5, cyan, 0.10, (1,))

    n, step = GLF["n"], L["step"]
    off = p * n * step

    # 3. Perspective floor grid that scrolls with the chart
    horizon = H * (0.40 if not mobile else 0.35)
    cr.set_line_width(1)
    for k in range(-2, int(W / step / 2) + 4):
        idx = k + int(off // (step * 2))
        xb = k * step * 2 - (off % (step * 2))
        vx = W * 0.5 + (xb - W * 0.5) * 0.25
        a = 0.05 if idx % 4 else 0.09
        cr.set_source_rgba(blue[0], blue[1], blue[2], a)
        cr.move_to(vx, horizon); cr.line_to(xb, H); cr.stroke()
    for j in range(1, 9):
        f = (j / 9) ** 1.8
        yy = horizon + (H - horizon) * f
        cr.set_source_rgba(blue[0], blue[1], blue[2], 0.03 + 0.05 * f)
        cr.move_to(0, yy); cr.line_to(W, yy); cr.stroke()

    # 4. Session rings (Sydney, Tokyo, London, New York), each arc turning a whole number of times
    for i, r in enumerate(L["radii"]):
        col = amber if i == 2 else (blue if i % 2 == 0 else cyan)
        turns = (1, -1, 1, -2)[i]
        cr.set_line_width(1.5)
        cr.set_source_rgba(1, 1, 1, 0.06)
        cr.arc(rx, ry, r, 0, TAU); cr.stroke()
        a0 = TAU * (turns * p + i * 0.21)
        frac = (0.30, 0.34, 0.38, 0.32)[i]
        cr.set_line_width(2.2)
        cr.set_source_rgba(col[0], col[1], col[2], 0.55)
        cr.arc(rx, ry, r, a0, a0 + TAU * frac); cr.stroke()
        glow(cr, rx + r * math.cos(a0 + TAU * frac), ry + r * math.sin(a0 + TAU * frac), 14, col, 0.75)
    R0 = L["radii"][0] + 18
    for k in range(24):
        a = TAU * k / 24
        major = k % 6 == 0
        cr.set_source_rgba(1, 1, 1, 0.28 if major else 0.11)
        cr.set_line_width(1.5)
        cr.move_to(rx + R0 * math.cos(a), ry + R0 * math.sin(a))
        cr.line_to(rx + (R0 + (16 if major else 9)) * math.cos(a), ry + (R0 + (16 if major else 9)) * math.sin(a))
        cr.stroke()

    # 5. Candles: they form as they come in from the right edge
    base, amp = L["base"] * H, L["amp"] * H

    def price(i):
        return base - amp * GLF_SERIES[i % n]

    form_zone = W * 0.16
    vol_base, vol_h = L["vol"] * H, L["volH"] * H
    half = max(3, step * 0.3)
    for k in range(-1, int(W / step) + 3):
        idx = k + int(off // step)
        x = k * step - (off % step)
        o, c_full = price(idx - 1), price(idx)
        grow = max(0.0, min(1.0, (W - x) / form_zone))
        c = o + (c_full - o) * (0.35 + 0.65 * grow) + 6 * (1 - grow) * math.sin(TAU * (p * n / 2 + idx * 0.37))
        wig = 10 + 14 * abs(GLF_SERIES[(idx * 7) % n])
        hi, lo = min(o, c) - wig, max(o, c) + wig * 0.7
        bull = c <= o
        col = blue if bull else (0.42, 0.47, 0.70)
        quiet = 0.12 + 0.88 * min(1, max(0, (x - W * 0.10) / (W * 0.42))) if not mobile else 0.85
        cr.set_source_rgba(col[0], col[1], col[2], 0.62 * quiet + 0.08)
        cr.set_line_width(1.4)
        cr.move_to(x, hi); cr.line_to(x, lo); cr.stroke()
        cr.rectangle(x - half, min(o, c), half * 2, max(2.5, abs(c - o)))
        cr.fill()
        # Volume
        vh = vol_h * GLF_VOLUME[idx % n] * (0.4 + 0.6 * grow)
        cr.set_source_rgba(col[0], col[1], col[2], 0.22 * quiet + 0.05)
        cr.rectangle(x - half, vol_base - vh, half * 2, vh)
        cr.fill()

    # 6. Amber moving-average line with a soft glow
    pts = []
    for k in range(-1, int(W / step) + 3):
        idx = k + int(off // step)
        x = k * step - (off % step)
        pts.append((x, sum(price(idx - j) for j in range(6)) / 6 - 4))
    for width, alpha in ((9, 0.10), (5, 0.18), (2.4, 0.85)):
        cr.move_to(*pts[0])
        for q in pts[1:]:
            cr.line_to(*q)
        cr.set_line_width(width)
        cr.set_source_rgba(amber[0], amber[1], amber[2], alpha)
        cr.stroke()

    # 7. Near dust
    dust(cr, W, H, p, 10 if mobile else 26, 13, cyan, 0.16, (2, 3))

    # 8. Calm the headline side
    shade = cairo.LinearGradient(0, 0, W, 0) if not mobile else cairo.LinearGradient(0, 0, 0, H)
    shade.add_color_stop_rgba(0, 0.02, 0.03, 0.10, 0.55)
    shade.add_color_stop_rgba(0.5, 0.02, 0.03, 0.10, 0.0)
    cr.set_source(shade); cr.paint()


def motion_glf():
    return {
        "kind": "glf", "loop": GLF["loop"], "n": GLF["n"], "sessions": GLF["sessions"],
        "series": [round(float(v), 4) for v in GLF_SERIES],
        "variants": {k: {"w": VARIANTS[k]["W"], "h": VARIANTS[k]["H"], **v} for k, v in GLF["layout"].items()},
    }


FRAMES = {"glb": frame_glb, "glf": frame_glf}
LOOPS = {"glb": GLB["loop"], "glf": GLF["loop"]}
MOTION = {"glb": motion_glb, "glf": motion_glf}


def draw(key, variant, t):
    W, H = VARIANTS[variant]["W"], VARIANTS[variant]["H"]
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    FRAMES[key](cairo.Context(surf), W, H, t, variant)
    return surf


def render(key, variant, out_dir):
    v = VARIANTS[variant]
    W, H, fps, sfx = v["W"], v["H"], v["fps"], v["suffix"]
    poster_png = f"/tmp/hero-{key}{sfx}-poster.png"
    draw(key, variant, 0).write_to_png(poster_png)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", poster_png, "-quality", "72",
                    os.path.join(out_dir, f"hero-video-poster{sfx}.webp")], check=True)
    mp4_tmp = os.path.join(out_dir, f"hero-video{sfx}.tmp.mp4")
    webm_tmp = os.path.join(out_dir, f"hero-video{sfx}.tmp.webm")
    crf264, crfvp9 = ("32", "42") if variant == "desktop" else ("28", "40")
    ff = subprocess.Popen([
        "ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}",
        "-r", str(fps), "-i", "-", "-an",
        "-c:v", "libx264", "-preset", "slow", "-crf", crf264, "-pix_fmt", "yuv420p",
        "-profile:v", "high", "-movflags", "+faststart", mp4_tmp,
        "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", crfvp9, "-deadline", "good", "-cpu-used", "4",
        "-row-mt", "1", "-pix_fmt", "yuv420p", webm_tmp,
    ], stdin=subprocess.PIPE)
    frames = int(round(LOOPS[key] * fps))
    for f in range(frames):
        ff.stdin.write(bytes(draw(key, variant, f / fps).get_data()))
    ff.stdin.close()
    if ff.wait() != 0:
        sys.exit("ffmpeg failed")
    os.replace(mp4_tmp, os.path.join(out_dir, f"hero-video{sfx}.mp4"))
    os.replace(webm_tmp, os.path.join(out_dir, f"hero-video{sfx}.webm"))


def main():
    key = sys.argv[1]
    variant = sys.argv[sys.argv.index("--variant") + 1] if "--variant" in sys.argv else None
    out_dir = os.path.join(ROOT, SITE_FOLDERS[SITES[key]], "refarence", "brand")
    if "--still" in sys.argv:
        t = float(sys.argv[sys.argv.index("--still") + 1])
        for vname in ([variant] if variant else list(VARIANTS)):
            draw(key, vname, t).write_to_png(f"/tmp/hero-{key}-{vname}-{t:g}.png")
        return
    with open(os.path.join(out_dir, "hero-motion.json"), "w") as fh:
        json.dump(MOTION[key](), fh, separators=(",", ":"))
    for vname in ([variant] if variant else list(VARIANTS)):
        render(key, vname, out_dir)


if __name__ == "__main__":
    main()
