# Interactive home banners: Grey Label Broker and Grey Label Forex

Live: https://glbroker.vercel.app and https://glforex.vercel.app (deployed 22 Dec 2026, commits 5e5c107 and df7fd1b).

## How it works

| Part | File | Role |
| --- | --- | --- |
| Video renderer | `scripts/brand/render-hero-video.py` | Draws the seamless background loops and writes the geometry file the overlay uses |
| Interactive layer | `scripts/brand/hero-motion.js` | One shared component for both sites: pointer parallax and perspective, plus a transparent canvas whose effects react to the cursor |
| Page wiring and styles | `scripts/brand/index.js` (`heroVideo`) | Adds the video, canvas, shading, poster preload and geometry data to the home banner of any site that has `refarence/brand/hero-video.mp4` |
| Assets | `<site>/refarence/brand/hero-video*.{mp4,webm}`, `hero-video-poster*.webp`, `hero-motion.json` | Desktop 1600x900 and portrait mobile 540x960 loops, with posters |

Re-render after a change: `python3 scripts/brand/render-hero-video.py glb` (or `glf`), then build. Needs `cairocffi`, `numpy`, `global-land-mask` and ffmpeg.

The canvas reads the video's own clock and the same geometry the video was drawn from, so hubs, routes, candles and rings stay lined up with the footage.

## What each banner does

**Grey Label Broker** (navy #071426 to #0B1F38, teal #00D5C0, cyan #36CFFF)
- Video: dotted Earth with real continents, turning once per 30 s loop, latitude and longitude lines, 14 financial centres, great-circle routes with travelling light, scrolling price line, two dust layers.
- Interactive: the banner tilts and shifts with the pointer. Hubs near the cursor light up, show their city name, light their routes and send pulses along them. On touch screens one hub lights up at a time, in turn.

**Grey Label Forex** (midnight #080D24 to cobalt #142B68, electric blue #286BFF, amber #FFB547, cyan #37D9FF)
- Video: scrolling candlestick chart whose newest candles form as they arrive, volume bars, glowing amber average line, perspective grid, four turning session rings, dust layers. 24 s loop.
- Interactive: chart perspective follows the pointer. Candles near the cursor glow, with a crosshair and a marker on the price line. A light pulse runs along the price line every few seconds. Session rings glow for the forex sessions that are open right now (worked out from the visitor's clock in Sydney, Tokyo, London and New York time, weekends closed), and a ring brightens when the cursor is on it.

## Behaviour and performance

- `autoplay muted loop playsinline`; WebM first, MP4 fallback. Phones and narrow tablets (banner 900 px wide or less) get the portrait version.
- Poster shows at once (preloaded), then the video fades in. Without JavaScript the poster stays.
- Reduced motion: no video is downloaded and the canvas does not run; the poster stays.
- Data saver on: poster only.
- The video and canvas pause when the banner is off screen or the tab is hidden.
- Phones: fewer particles, 30 fps canvas, lower canvas resolution.
- No new libraries.

File sizes: Broker 1.7 MB MP4 / 1.7 MB WebM desktop, 1.3 MB / 0.65 MB mobile. Forex 0.88 MB / 0.50 MB desktop, 0.51 MB / 0.26 MB mobile.

## Test results

| Check | Result |
| --- | --- |
| Build check, all four sites | Passed |
| ESLint on `hero-motion.js` (recommended rules) | No problems |
| Widths 360, 390, 768, 1024, 1366, 1920 | Banner heights identical to before; no console errors |
| Video choice | Portrait file at 360 and 768, desktop file at 1366 |
| Reduced motion | No video request; poster shown |
| Off screen | Video pauses when scrolled away, resumes on return |
| No JavaScript | Poster and all text visible |
| axe (WCAG 2.1 AA), whole home page | Broker: none. Forex: 2 `aria-prohibited-attr`, already on the live site before this work, from the template's text-splitting script on two decorative numbers outside the banner |
| Live pages vs build | 214 of 214 identical |

Lighthouse, live home pages (before → after):

| Page | Performance | Accessibility | Largest paint | Layout shift |
| --- | --- | --- | --- | --- |
| Broker, mobile | 98 → 97 / 99 | 100 → 100 | 1.3 s → 1.2–1.7 s | 0 → 0 |
| Broker, desktop | 100 → 100 | 100 → 100 | 0.5 s → 0.5 s | 0.001 → 0.001 |
| Forex, mobile | 96 → 95 / 98 | 96 → 96 | 1.5 s → 1.2–1.9 s | 0 → 0 |
| Forex, desktop | 100 → 100 | 96 → 96 | 0.4 s → 0.5 s | 0 → 0 |

Mobile figures after the change are two runs each; Lighthouse varies a little between runs.

## Files here

- `banner-videos-interactive.mp4`: both banners on desktop with a scripted pointer, then both on a phone
- `before-after-glb.webp`, `before-after-glf.webp`: 1366 px and 390 px, before and after


Source assets now live in `glbroker/refarence/brand/` and `glforex/refarence/brand/`; the generated deployable copies are written into each site's `html/site/brand/` during the static build.
