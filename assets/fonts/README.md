# Self-Hosted Webfonts (Optional Optimization)

The site loads `Poppins` (weights 500, 600, 700, 800) and `Inter` (weights 400, 500, 600, 700) via Google Fonts with `preconnect` and `display=swap`, paired with a tuned system-font fallback stack in `assets/css/styles.css`.

If you prefer 100% zero-third-party self-hosted fonts for strict offline or CSP environments:

1. Download the WOFF2 files for `Poppins` and `Inter` from Google Fonts / Fontsource.
2. Place them inside this `assets/fonts/` directory (e.g., `poppins-v21-latin-600.woff2`, `inter-v18-latin-400.woff2`).
3. Add matching `@font-face` rules with `font-display: swap;` at the top of `assets/css/styles.css` and remove the Google Fonts `<link>` tags.
