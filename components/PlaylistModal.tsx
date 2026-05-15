'use client'

import { useState, useEffect } from 'react'
import { X, Plus, ListMusic } from 'lucide-react'
import { Track, Playlist } from '@/lib/types'
import { getPlaylists, createPlaylist, addToPlaylist } from '@/lib/supabase'

interface PlaylistModalProps {
  track: Track | null
  onClose: () => void
}

export default function PlaylistModal({ track, onClose }: PlaylistModalProps) {
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [loading, setLoading] = useState(false)
  const [added, setAdded] = useState<string | null>(null)

  useEffect(() => {
    if (!track) return
    getPlaylists().then(setPlaylists).catch(console.error)
  }, [track])

  if (!track) return null

  async function handleCreate() {
    if (!newName.trim()) return
    setCreating(true)
    try {
      const pl = await createPlaylist(newName.trim())
      setPlaylists((prev) => [pl, ...prev])
      setNewName('')
    } finally {
      setCreating(false)
    }
  }

  async function handleAdd(playlistId: string) {
    setLoading(true)
    try {
      await addToPlaylist(playlistId, track!)
      setAdded(playlistId)
      setTimeout(onClose, 800)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl w-full max-w-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-zinc-900 dark:text-white font-semibold">Add to Playlist</h2>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-700 dark:hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-4 truncate">
          {track.title} — {track.artist.name}
        </p>

        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            placeholder="New playlist name…"
            className="flex-1 bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-purple-500"
          />
          <button
            onClick={handleCreate}
            disabled={creating || !newName.trim()}
            className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-3 rounded-lg transition-colors"
          >
            <Plus size={16} />
          </button>
        </div>

        <div className="space-y-1 max-h-52 overflow-y-auto">
          {playlists.length === 0 && (
            <p className="text-zinc-400 dark:text-zinc-500 text-sm text-center py-4">
              No playlists yet. Create one above!
            </p>
          )}
          {playlists.map((pl) => (
            <button
              key={pl.id}
              onClick={() => handleAdd(pl.id)}
              disabled={loading}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                added === pl.id
                  ? 'bg-purple-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <ListMusic size={15} />
              <span className="text-sm truncate">{pl.name}</span>
              {added === pl.id && <span className="ml-auto text-xs">Added!</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
