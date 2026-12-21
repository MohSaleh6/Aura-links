# Aura Pharmacy — NFC Links Page

The page opened by the Aura Pharmacy NFC / QR stand: Instagram, Facebook, WhatsApp,
call, CliQ payment number, location map and "Save contact".
Static site (HTML + CSS + JS), no build step, ready for **Cloudflare Pages**.

## Update the links
Edit **only** `assets/js/config.js`:

| Key | Example |
| --- | --- |
| `instagram` | `https://www.instagram.com/aura.pharmacy` |
| `facebook` | `https://www.facebook.com/aura.pharmacy` |
| `phone` | `0791234567` (used for Call + WhatsApp, any format) |
| `cliq` | CliQ number or alias (separate from `phone`; empty = Soon) |

Any empty value shows a "قريباً · Soon" badge and is not clickable, so the stand
never opens a broken link. "Save contact" appears once `phone` is set.

## Deploy on Cloudflare Pages
1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick this repo.
2. Framework preset: **None** · Build command: *(empty)* · Build output directory: **/**
3. Deploy. Later edits to `config.js` go live on every push.

Live URL: https://aura-links-d4b.pages.dev — if Cloudflare gives a different subdomain or you add a custom domain,
update `og:image` and `og:url` in `index.html` to match.

## Files
- `index.html` — the page
- `assets/css/style.css` — design
- `assets/js/config.js` — links (edit this)
- `assets/js/main.js` — behaviour (copy CliQ, vCard, map)
- `_headers` — security + cache headers for Cloudflare Pages
- `404.html`, `site.webmanifest`, `robots.txt`, `favicon.ico`

Fonts: IBM Plex Sans Arabic & Montserrat (SIL OFL, licenses in `assets/fonts`).
Brand icons: Simple Icons (CC0) · UI icons: Lucide (ISC).

© Aura Pharmacy. All rights reserved.
