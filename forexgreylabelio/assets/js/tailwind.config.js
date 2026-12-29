/* Tailwind CDN theme (XTradly palette). Loaded right after the Tailwind CDN script. */

// Dark is the default theme: every page ships with class="dark" on <html>. A saved choice of light
// removes it here, before the page is drawn, so light-theme visitors never see a dark flash.
// (app.js handles the toggle button.)
try { if (localStorage.getItem('theme') === 'light') document.documentElement.classList.remove('dark'); } catch (e) {}

tailwind.config = {
  // Theme switching uses Tailwind's own dark: variant, driven by the "dark" class on <html>.
  // Plain classes style the light theme and dark: classes the dark theme, e.g. "bg-mist-900 dark:bg-ink-900".
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: '#24D361',                              // logo emerald: fills, borders, glows; green text in dark
        lime: { DEFAULT: '#A1F330', 700: '#4D7C0F' },  // logo lime: button fills; lime-700 is lime text in light
        onbrand: '#111313',                            // text on green/lime fills (both themes)
        ink: { 900: '#111313', 800: '#171919', 700: '#1E2020' },  // dark surfaces; ink-900 is text in light
        mist: { 900: '#F3F6F4', 800: '#E8EEEB', 700: '#FFFFFF' }, // light surfaces: page, alt section, card
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Jost', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        marquee: { to: { transform: 'translateX(-50%)' } },
        'fade-up': { from: { opacity: '0', transform: 'translateY(24px)' }, to: { opacity: '1', transform: 'none' } },
        'zoom-out': { from: { transform: 'scale(1.12)' }, to: { transform: 'scale(1)' } },
        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-14px)' } },
        // Banner background: candles rise and fall in a wave, star outlines draw themselves, sparkles twinkle.
        candle: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-18px)' } },
        draw: { '0%, 100%': { strokeDashoffset: '100' }, '50%': { strokeDashoffset: '0' } },
        twinkle: { '0%, 100%': { opacity: '.25', transform: 'scale(.6)' }, '50%': { opacity: '1', transform: 'scale(1)' } },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
        'fade-up': 'fade-up .9s cubic-bezier(.2,.7,.2,1) both',
        'zoom-out': 'zoom-out 7s ease-out both',
        float: 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 14s linear infinite',
        'spin-slower': 'spin 24s linear infinite',
        candle: 'candle 4.2s ease-in-out infinite',
        draw: 'draw 4s ease-in-out infinite',
        twinkle: 'twinkle 3s ease-in-out infinite',
      },
    },
  },
  plugins: [
    // Primary buttons wear the logo's own emerald-to-lime gradient; hover switches to the flat emerald (bg-brand).
    ({ addBase }) => addBase({
      'a.bg-lime, button.bg-lime': { backgroundImage: 'linear-gradient(135deg, #24D361 0%, #A1F330 100%)' },
      'a.bg-lime:hover, button.bg-lime:hover': { backgroundImage: 'none' },
    }),
    // Visible focus ring for keyboard users on every link, button and form field (mouse clicks stay ring-free).
    ({ addBase }) => addBase({
      'a:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible': {
        outline: '2px solid #24D361',
        outlineOffset: '3px',
      },
    }),
  ],
};
