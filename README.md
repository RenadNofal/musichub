# MusicHub

 Its a music website where you can search for songs, listen to previews, save your favorites, make playlists, and leave reviews. I used Next.js, React, Supabase, and the Deezer API to build it.

---

## What it does

- You can browse the top trending songs on the home page
- Search for any song or artist you want
- Filter by genre (Pop, Rock, Hip-Hop, Electronic, R&B, Jazz)
- Click on a song to see more info and listen to a 30 second preview
- Add songs to your favorites or add them to a playlist
- Leave a star rating and a comment/review for any song
- See all your reviews in the Reviews page
- It remembers the last 10 songs you visited (using localStorage)
- Dark mode and light mode toggle in the navbar

---

## Technologies I used

- Next.js (App Router)
- React + Tailwind CSS
- TypeScript
- Supabase (for the database)
- Deezer API (for the music data)
- Lucide React (for icons)

---

## How to run it

**1. Install the packages**
```bash
npm install
```

**2. Add your environment variables**

You need to create a `.env.local` file and add your Supabase keys. There's a `.env.local.example` file you can look at as a reference.

**3. Start the app**
```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

> Note: If you don't have Supabase set up, the browsing and search parts still work. You just won't be able to use favorites, playlists, or reviews.

---

## Pages

- `/` — home page, shows trending songs, search bar, genre filters, and recently viewed
- `/song/[id]` — individual song page with preview player, favorites, playlists, and reviews
- `/playlists` — your library with favorites and playlists, you can create/edit/delete them
- `/reviews` — shows all the reviews you've written

---

## How it works (architecture)

The app uses Next.js API routes as a proxy to call the Deezer API. I had to do this because Deezer doesn't allow direct browser requests (CORS issue). So all music data goes through my server first.

For the database stuff (favorites, playlists, reviews), I used Supabase and called it directly from the browser using their JS client.

For state management I used React Context for favorites, theme, and toast notifications. Everything else is just useState and useEffect.

---

## Database tables (Supabase)

- `favorites` — stores the songs a user liked
- `playlists` — stores playlist names
- `playlist_tracks` — links songs to playlists
- `reviews` — stores star ratings and comments

The SQL file to set up the database is in `database.sql`.

---

## Project structure

```
musichub/
├── app/
│   ├── page.tsx                  # home page
│   ├── layout.tsx                # main layout with navbar
│   ├── globals.css               # styles
│   ├── song/[id]/page.tsx        # song details page
│   ├── playlists/page.tsx        # library page
│   ├── reviews/page.tsx          # reviews page
│   └── api/deezer/               # proxy routes for deezer
├── components/
│   ├── Navbar.tsx
│   ├── TrackCard.tsx
│   ├── GenreFilter.tsx
│   ├── StarRating.tsx
│   └── PlaylistModal.tsx
├── contexts/
│   ├── FavoritesContext.tsx
│   ├── ThemeContext.tsx
│   └── ToastContext.tsx
├── hooks/
│   └── useRecentlyViewed.ts
├── lib/
│   ├── types.ts
│   └── supabase.ts
├── database.sql
└── .env.local.example
```
