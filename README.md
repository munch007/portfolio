# Sanchit Rauniyar — Portfolio (v2)

Static portfolio site (zero build step) with a **dual-video Mars orbit-to-surface hero**, procedural crimson Mars fallback canvas (with counter-rotating starfield), auto-synced GitHub repositories, Organic Growth case studies, and a certificate lightbox gallery.

## Embed Your Two Mars Videos
Drop your MP4 files inside `media/` using these exact filenames — the website detects them automatically:

- **`media/mars-orbit-loop.mp4`** — The seamless looping red Mars horizon video. Plays continuously on the front page for as long as the visitor stays.
- **`media/mars-zoom-in.mp4`** — The orbit-to-surface zoom video. Preloads silently in the background and plays **only when the user clicks "Enter Surface"**.

> **No videos yet?** A built-in procedural red Mars horizon canvas with counter-rotating stars + smooth zoom-descent animation runs automatically until you add the MP4s.
> Legacy `media/hero.mp4` is also auto-detected as a fallback for the orbit loop.

### Compression tip (for fast mobile loading)
Keep each MP4 under **3–5 MB** (H.264 `.mp4`, 720p or 1080p, no audio track needed since videos run muted + `playsinline`):
```bash
ffmpeg -i input.mp4 -an -vcodec libx264 -crf 28 -movflags +faststart media/mars-orbit-loop.mp4
```

## Included Media Assets
- `media/profile.png` — Transparent cutout headshot
- `media/certs/` — Optimized certificate scans (NASA Space Apps, NASSCOM Gold, CodeX, Globuss Merit, Unstop Elite Quiz 3.0, Bharatiya Gyan Quiz, WDRA Quiz, SAT report)
- `media/growth/` — Reddit organic growth case study insights (`174K` & `14.0K` views)

## Deploy (Free)
1. Upload everything inside this folder to your GitHub repo (`munch007/portfolio`), keeping the `.github/` folder intact.
2. Go to **Settings → Actions → General → Workflow permissions → Read and write permissions → Save**.
3. Run **Actions → "Update GitHub data" → Run workflow** once.
4. Import the repo on **vercel.com** (Framework preset: **Other**, no build command, output directory empty).

## Privacy & Updates
- **Resume:** Put a PDF **without your phone number** at `resume.pdf`. The `Resume ↗` button appears automatically.
- **Edit content:** Update `data/content.json` — no HTML changes needed.
- **Repos auto-sync:** `.github/workflows/update-data.yml` refreshes `data/repos.json` every 6 hours and on every push.
