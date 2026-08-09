# Birthday Website for Aakriti 🎂

A birthday gift website for Aakriti's 23rd birthday (August 29, 2026).

## Features

- Hero with countdown timer to the birthday
- Photo & video gallery with lightbox
- Personal letter section (edit `letter.md`)
- "23 Reasons I Love You" flip cards (edit `reasons.txt`)
- Spotify track embed
- Confetti animation on load

## Project Structure

```
├── index.html          # Main page
├── styles.css          # All styles (mobile-first)
├── script.js           # Countdown, gallery, lightbox, confetti
├── letter.md           # Edit: your letter content
├── reasons.txt         # Edit: 23 reasons (one per line)
├── gallery-data.json   # Edit: photo/video captions
├── assets/
│   ├── photos/         # WebP (hero/gallery/thumb sizes)
│   ├── videos/         # MP4 files
│   └── thumbnails/     # Video poster frames
└── fonts/              # Self-hosted fonts (Playfair Display, DM Sans)
```

## Edit Content

1. **Captions:** edit `gallery-data.json` → `"caption": "your text"`
2. **Letter:** edit `letter.md` (Markdown supported)
3. **Reasons:** edit `reasons.txt` (one reason per line, 23 total)

## Deploy to GitHub Pages

```bash
git init
git add .
git commit -m "Birthday gift site v1.0"
git branch -M main
git remote add origin https://github.com/SAUGATMAINALI/birthday-gift.git
git push -u origin main
```

Then: GitHub repo → Settings → Pages → Source: `main` branch, `/ (root)` → Save.

Live at: `https://SAUGATMAINALI.github.io/birthday-gift/`

## Local Preview

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Rebuild Assets (optional)

```bash
python3 optimize-assets.py
```
