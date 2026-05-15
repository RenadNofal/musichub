'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, TrendingUp, Loader2, History, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import TrackCard from '@/components/TrackCard'
import GenreFilter from '@/components/GenreFilter'
import PlaylistModal from '@/components/PlaylistModal'
import { useFavorites } from '@/contexts/FavoritesContext'
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed'
import { useToast } from '@/contexts/ToastContext'
import { Track } from '@/lib/types'

export default function HomePage() {
  const [tracks, setTracks] = useState<Track[]>([])
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('')
  const [loading, setLoading] = useState(true)
  const [playlistTarget, setPlaylistTarget] = useState<Track | null>(null)

  const { favoriteIds, toggle, configured } = useFavorites()
  const { recent, clearRecent } = useRecentlyViewed()
  const toast = useToast()

  const fetchTracks = useCallback(async (q: string, g: string) => {
    setLoading(true)
    try {
      let url: string
      if (q.trim()) {
        url = `/api/deezer/search?q=${encodeURIComponent(q)}&limit=20`
      } else if (g) {
        url = `/api/deezer/search?q=${encodeURIComponent(g)}&limit=20`
      } else {
        url = '/api/deezer/chart'
      }
      const res = await fetch(url)
      const json = await res.json()
      if (json.error) throw new Error(json.error.message || 'API error')
      setTracks(json.data || [])
    } catch {
      setTracks([])
      toast.error('Failed to load tracks. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    const timer = setTimeout(() => fetchTracks(query, genre), 400)
    return () => clearTimeout(timer)
  }, [query, genre, fetchTracks])

  function handleGenreChange(g: string) {
    setGenre(g)
    setQuery('')
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-1">Discover Music</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Trending tracks, search artists & filter by genre</p>
      </div>

      {!configured && (
        <div className="mb-6 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700/50 rounded-xl px-4 py-3 text-amber-700 dark:text-amber-300 text-sm">
          <strong>Setup needed:</strong> Add your Supabase credentials to{' '}
          <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">.env.local</code> to
          enable favorites &amp; playlists.
        </div>
      )}

      {/* Recently Viewed */}
      {recent.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <History size={16} className="text-purple-500" />
            <h2 className="text-zinc-900 dark:text-white font-semibold text-sm">Recently Viewed</h2>
            <button
              onClick={clearRecent}
              className="ml-auto flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
            >
              <X size={12} /> Clear
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {recent.map((track) => (
              <Link
                key={track.id}
                href={`/song/${track.id}`}
                className="flex-shrink-0 group"
              >
                <div className="relative w-20">
                  <Image
                    src={track.album_art}
                    alt={track.title}
                    width={80}
                    height={80}
                    className="rounded-xl object-cover w-20 h-20 group-hover:opacity-80 transition-opacity"
                    unoptimized
                  />
                  <div className="absolute inset-0 rounded-xl bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <div className="w-7 h-7 rounded-full bg-white/90 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="text-zinc-900 text-xs font-bold">▶</span>
                    </div>
                  </div>
                </div>
                <p className="text-zinc-800 dark:text-zinc-200 text-xs font-medium mt-1.5 w-20 truncate">
                  {track.title}
                </p>
                <p className="text-zinc-400 dark:text-zinc-500 text-xs w-20 truncate">
                  {track.artist}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-6">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (e.target.value) setGenre('')
          }}
          placeholder="Search songs, artists, albums…"
          className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl pl-11 pr-4 py-3 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
        />
      </div>

      <div className="mb-6">
        <GenreFilter selected={genre} onChange={handleGenreChange} />
      </div>

      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={18} className="text-purple-500" />
        <h2 className="text-zinc-900 dark:text-white font-semibold">
          {query
            ? `Results for "${query}"`
            : genre
            ? `${genre.charAt(0).toUpperCase() + genre.slice(1)} Tracks`
            : 'Trending Now'}
        </h2>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={28} className="text-purple-500 animate-spin" />
        </div>
      ) : tracks.length === 0 ? (
        <div className="text-center py-20 text-zinc-400">No tracks found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {tracks.map((track) => (
            <TrackCard
              key={track.id}
              track={track}
              isFav={favoriteIds.has(track.id)}
              onFavorite={configured ? toggle : undefined}
              onAddToPlaylist={configured ? setPlaylistTarget : undefined}
            />
          ))}
        </div>
      )}

      <PlaylistModal
        track={playlistTarget}
        onClose={() => setPlaylistTarget(null)}
      />
    </div>
  )
}
