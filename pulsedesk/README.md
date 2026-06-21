# PulseDesk

Smart break reminders that respect your flow. A privacy-first sitting-health companion for laptop workers.

## Project Structure

```
pulsedesk/
├── website/          # React + Vite landing page and dashboard
└── extension/        # Chrome Extension (Manifest V3)
```

## Quick Start

### Website

```bash
cd website
npm install
npm run dev
```

Open http://localhost:5173

### Chrome Extension

1. Generate icons (see below)
2. Open `chrome://extensions` in Chrome
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `extension/` folder

### Generate Extension Icons

The extension needs PNG icons at 16x16, 48x48, and 128x128. You can:

**Option 1: Use any icon generator**
- Go to https://favicon.io or similar
- Generate icons and save as icon16.png, icon48.png, icon128.png in `extension/icons/`

**Option 2: Use ImageMagick** (if installed)
```bash
cd extension/icons
convert -size 16x16 xc:'#0B0F14' -fill '#5EEAD4' -draw "circle 8,8 8,4" icon16.png
convert -size 48x48 xc:'#0B0F14' -fill '#5EEAD4' -draw "circle 24,24 24,12" icon48.png
convert -size 128x128 xc:'#0B0F14' -fill '#5EEAD4' -draw "circle 64,64 64,32" icon128.png
```

**Option 3: Use the favicon.svg**
Convert `website/public/favicon.svg` to PNGs at the required sizes.

## Features

### Website
- **Landing Page**: Explains the product with animated Day Timeline demo
- **Dashboard**: Shows today's stats and full timeline (reads from extension via localStorage)
- **Waitlist Form**: Collects emails (uses Formspree or localStorage demo)

### Extension
- **Tab Tracking**: Monitors active/idle state and tab switches
- **Break Detection**: Suggests breaks after 45+ min of focus at natural pause points
- **Local Storage**: All data stays on your device
- **Website Sync**: Pushes stats to website localStorage when you visit

## Privacy

- Tracks activity patterns only (active/idle time, tab switches)
- Never logs URLs, keystrokes, or content
- All data processed locally
- No cloud sync by default

## Deploy to Vercel

```bash
cd website
npm run build
# Deploy dist/ to Vercel
```

After deploying, update `extension/manifest.json` to use your production URL instead of localhost.

## Tech Stack

- **Website**: React, Vite, React Router
- **Extension**: Chrome Manifest V3, Service Workers
- **Styling**: CSS with custom properties
- **Fonts**: IBM Plex Mono, Inter

## Design

- Dark ink background (#0B0F14)
- Teal accent for focus (#5EEAD4)
- Amber accent for breaks (#FFB454)
- Monospace display font for headings
