'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Play, Heart, Plus, Clock } from 'lucide-react'
import { Track } from '@/lib/types'

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

interface TrackCardProps {
  track: Track
  isFav?: boolean
  onFavorite?: (track: Track) => void
  onAddToPlaylist?: (track: Track) => void
}

export default function TrackCard({
  track,
  isFav = false,
  onFavorite,
  onAddToPlaylist,
}: TrackCardProps) {
  return (
    <div className="group bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-transparent rounded-xl p-3 flex items-center gap-3 transition-colors">
      <div className="relative flex-shrink-0">
        <Image
          src={track.album.cover_medium}
          alt={track.album.title}
          width={56}
          height={56}
          className="rounded-lg object-cover"
          unoptimized
        />
        <Link
          href={`/song/${track.id}`}
          className="absolute inset-0 bg-black/60 rounded-lg opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
        >
          <Play size={20} className="text-white fill-white" />
        </Link>
      </div>

      <div className="flex-1 min-w-0">
        <Link
          href={`/song/${track.id}`}
          className="text-zinc-900 dark:text-white text-sm font-medium truncate block hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
        >
          {track.title}
        </Link>
        <p className="text-zinc-500 dark:text-zinc-400 text-xs truncate">{track.artist.name}</p>
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        <span className="text-zinc-400 dark:text-zinc-500 text-xs flex items-center gap-1 mr-2">
          <Clock size={11} />
          {formatDuration(track.duration)}
        </span>

        {onFavorite && (
          <button
            onClick={() => onFavorite(track)}
            className={`p-1.5 rounded-lg transition-colors ${
              isFav
                ? 'text-purple-500'
                : 'text-zinc-400 dark:text-zinc-600 hover:text-zinc-700 dark:hover:text-white'
            }`}
            title={isFav ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart size={15} className={isFav ? 'fill-current' : ''} />
          </button>
        )}

        {onAddToPlaylist && (
          <button
            onClick={() => onAddToPlaylist(track)}
            className="p-1.5 rounded-lg text-zinc-400 dark:text-zinc-600 hover:text-zinc-700 dark:hover:text-white transition-colors"
            title="Add to playlist"
          >
            <Plus size={15} />
          </button>
        )}
      </div>
    </div>
  )
}
