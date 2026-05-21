# AirDraw Zahra · Collaborative Air Canvas

A modern Next.js experience where you paint in the air with hand tracking, sync strokes in real time with others, and persist artworks to Firebase Firestore.

**Repository:** [github.com/zahflix8-ux/airdrawzahra](https://github.com/zahflix8-ux/airdrawzahra)

## Stack

- **Next.js 16** (App Router)
- **Tailwind CSS v4** — dark charcoal theme, neon peach/pink/cyan, glassmorphism
- **Framer Motion** — page and UI animations
- **MediaPipe Hand Landmarker** — webcam air drawing (pinch to draw)
- **Firebase Firestore** — live room strokes + saved gallery

## Quick start

```bash
npm install
cp .env.local.example .env.local
# Add Firebase keys from Firebase Console → Project settings
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Firebase setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com).
2. Add a **Web app** and copy config into `.env.local`.
3. Enable **Cloud Firestore** in test mode (or configure rules below).
4. Restart the dev server after changing env vars.

### Suggested Firestore rules (development)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /rooms/{roomId} {
      allow read, write: if true;
      match /strokes/{strokeId} {
        allow read, write: if true;
      }
    }
    match /drawings/{drawingId} {
      allow read, write: if true;
    }
  }
}
```

Tighten rules before production.

## Data model

| Collection | Purpose |
|------------|---------|
| `rooms/{roomId}` | Room metadata, last activity |
| `rooms/{roomId}/strokes/{strokeId}` | Real-time collaborative strokes |
| `drawings/{id}` | Saved gallery artworks (full stroke arrays) |

## Usage

1. Enter a **room name** and **display name**, then join.
2. **Air mode** — allow camera access, pinch thumb + index finger to draw.
3. **Touch mode** — draw with finger or mouse (mobile-friendly fallback).
4. **Save mark** — snapshot the current canvas to the gallery collection.

## Project structure

```
app/                 # Layout, globals, home page
components/
  canvas/            # AirCanvas, webcam, tools
  gallery/           # Firestore gallery
  home/              # Hero, room join, banners
  layout/            # Header
  ui/                # Glass panels, neon buttons
hooks/               # Hand tracking, collaborative drawing
lib/
  firebase.ts        # Firebase + Firestore init
  firestore/         # Drawings CRUD & subscriptions
types/               # TypeScript types
```

## Deploy on Vercel

This project is a standard **Next.js** app and deploys to [Vercel](https://vercel.com) with zero custom config.

1. Push this repo to GitHub (see repository link above).
2. In Vercel → **Add New Project** → import `zahflix8-ux/airdrawzahra`.
3. Set **Framework Preset** to Next.js (auto-detected).
4. Add environment variables from `.env.local.example` (Firebase `NEXT_PUBLIC_*` keys).
5. Deploy. Vercel runs `npm run build` and serves the app.

| Setting | Value |
|---------|--------|
| Build command | `npm run build` |
| Output directory | (default — Next.js) |
| Install command | `npm install` |
| Node.js | 20.x or later |

After deploy, open the Vercel URL and allow camera access for air-drawing mode (HTTPS is required in production).

## License

MIT
