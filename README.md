# AniVault

> Track anime. Discover new favorites. Argue about scores with your friends.

AniVault is a web app for tracking your anime and manga progress — think MyAnimeList or AniList, but with a UI that actually feels modern. Built with React, Tailwind CSS, and way too much coffee.

## What it does

- **Track your library** — Mark shows as Watching, Completed, On Hold, Dropped, or Plan to Watch
- **Full-width Netflix-style browsing** — Horizontal rows with real anime posters from MyAnimeList
- **Cinema-grade detail view** — Click any show for a modal with synopsis, characters, stats, and related anime
- **Anime vs Anime comparison** — Pick two shows, see side-by-side stats, and watch a trophy animation declare the winner
- **Profile & stats** — Score distribution, status breakdown, favorite genres, and achievement badges
- **Community feed** — See what others are watching (mock data) and read reviews with spoiler blur
- **Dark / light mode** — Toggle with a satisfying sun/moon animation
- **LocalStorage persistence** — Your list survives page refreshes

## Tech stack

| Layer      | Tech                    |
| ---------- | ----------------------- |
| Framework  | React 19 + TypeScript   |
| Styling    | Tailwind CSS v4         |
| Animations | Framer Motion           |
| Icons      | Lucide React            |
| Charts     | Recharts (ready to use) |
| Bundler    | Vite                    |

## Running locally

```bash
# 1. Clone or download the repo, then:
cd Anime_tracker

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev

# 4. Open http://localhost:5173 in your browser
```

## Building for production

```bash
npm run build
```

The `dist/` folder will contain the static files you can deploy anywhere (Vercel, Netlify, Cloudflare Pages, etc.).

## Keyboard shortcuts

| Key                   | Action             |
| --------------------- | ------------------ |
| `/`                   | Focus search bar   |
| `Esc`                 | Close detail modal |
| `↑ ↑ ↓ ↓ ← → ← → B A` | Try it             |

## Data

All anime images and metadata are pulled from **MyAnimeList's public CDN** (`cdn.myanimelist.net`). The app ships with 55 real entries including Attack on Titan, Demon Slayer, Jujutsu Kaisen, One Piece, Spy x Family, Chainsaw Man, Steins;Gate, Frieren, and more.

This is a personal demo project — not affiliated with MyAnimeList, AniList, or any anime studio.

## Project structure

```
src/
├── App.tsx                 # Main app + routing
├── main.tsx                # Entry point
├── index.css               # Tailwind v4 theme
├── components/
│   ├── Navigation.tsx      # Top nav + theme toggle
│   ├── NetflixRow.tsx      # Horizontal scroll rows
│   ├── AnimeCard.tsx       # Reusable card variants
│   └── ParticleBackground.tsx
├── sections/
│   ├── Hero.tsx            # Full-width banner carousel
│   ├── Dashboard.tsx       # Your library + tracking
│   ├── Discovery.tsx       # Browse + filters
│   ├── AnimeDetailModal.tsx
│   ├── CompareTool.tsx     # Anime vs Anime
│   ├── Profile.tsx         # Stats + achievements
│   └── Community.tsx       # Feed + reviews
├── hooks/
│   ├── useAnimeStore.tsx   # Global state + localStorage
│   ├── useTheme.tsx        # Dark/light mode
│   └── useLocalStorage.ts
└── data/
    └── animeData.ts        # 55 real anime entries
```

## License

MIT — do whatever you want with it. Just don't sell it as an official product, obviously.

---

_Built with React, Tailwind, Framer Motion, and an unhealthy amount of anime consumption._

# Anime-Tracker
