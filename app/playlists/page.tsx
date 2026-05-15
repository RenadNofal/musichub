'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Heart,
  ListMusic,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Music,
  Clock,
  Loader2,
} from 'lucide-react'
import { Favorite, Playlist, PlaylistTrack } from '@/lib/types'
import {
  getFavorites,
  removeFavorite,
  getPlaylists,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
  getPlaylistTracks,
  removeFromPlaylist,
  isSupabaseConfigured,
} from '@/lib/supabase'
import { useToast } from '@/contexts/ToastContext'

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

type Tab = 'favorites' | 'playlists'

export default function LibraryPage() {
  const [tab, setTab] = useState<Tab>('favorites')
  const configured = isSupabaseConfigured()
  const toast = useToast()

  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [favsLoading, setFavsLoading] = useState(false)

  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [playlistsLoading, setPlaylistsLoading] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [creating, setCreating] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)

  const [editId, setEditId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')

  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [playlistTracks, setPlaylistTracks] = useState<Record<string, PlaylistTrack[]>>({})

  useEffect(() => {
    if (!configured) return
    if (tab === 'favorites') {
      setFavsLoading(true)
      getFavorites()
        .then(setFavorites)
        .catch(() => toast.error('Failed to load favorites.'))
        .finally(() => setFavsLoading(false))
    } else {
      setPlaylistsLoading(true)
      getPlaylists()
        .then(setPlaylists)
        .catch(() => toast.error('Failed to load playlists.'))
        .finally(() => setPlaylistsLoading(false))
    }
  }, [tab, configured])

  async function handleRemoveFav(trackId: number) {
    try {
      await removeFavorite(trackId)
      setFavorites((prev) => prev.filter((f) => f.track_id !== trackId))
      toast.success('Removed from favorites.')
    } catch {
      toast.error('Failed to remove favorite.')
    }
  }

  async function handleCreate() {
    if (!newName.trim()) return
    setCreating(true)
    try {
      const pl = await createPlaylist(newName.trim(), newDesc.trim() || undefined)
      setPlaylists((prev) => [pl, ...prev])
      setNewName('')
      setNewDesc('')
      setShowCreateForm(false)
      toast.success(`Playlist "${pl.name}" created.`)
    } catch {
      toast.error('Failed to create playlist.')
    } finally {
      setCreating(false)
    }
  }

  async function handleUpdate(id: string) {
    if (!editName.trim()) return
    try {
      await updatePlaylist(id, editName.trim(), editDesc.trim() || undefined)
      setPlaylists((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, name: editName.trim(), description: editDesc.trim() || null }
            : p,
        ),
      )
      setEditId(null)
      toast.success('Playlist updated.')
    } catch {
      toast.error('Failed to update playlist.')
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this playlist?')) return
    try {
      await deletePlaylist(id)
      setPlaylists((prev) => prev.filter((p) => p.id !== id))
      if (expandedId === id) setExpandedId(null)
      toast.success('Playlist deleted.')
    } catch {
      toast.error('Failed to delete playlist.')
    }
  }

  async function handleExpand(id: string) {
    if (expandedId === id) {
      setExpandedId(null)
      return
    }
    setExpandedId(id)
    if (!playlistTracks[id]) {
      try {
        const tracks = await getPlaylistTracks(id)
        setPlaylistTracks((prev) => ({ ...prev, [id]: tracks }))
      } catch {
        toast.error('Failed to load playlist tracks.')
      }
    }
  }

  async function handleRemoveFromPlaylist(playlistId: string, ptId: string) {
    try {
      await removeFromPlaylist(ptId)
      setPlaylistTracks((prev) => ({
        ...prev,
        [playlistId]: (prev[playlistId] || []).filter((t) => t.id !== ptId),
      }))
      toast.success('Track removed from playlist.')
    } catch {
      toast.error('Failed to remove track.')
    }
  }

  if (!configured) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Music size={48} className="text-zinc-400 dark:text-zinc-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">
          Supabase not configured
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
          Add your{' '}
          <code className="bg-zinc-100 dark:bg-zinc-800 px-1 rounded">
            NEXT_PUBLIC_SUPABASE_URL
          </code>{' '}
          and{' '}
          <code className="bg-zinc-100 dark:bg-zinc-800 px-1 rounded">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </code>{' '}
          to{' '}
          <code className="bg-zinc-100 dark:bg-zinc-800 px-1 rounded">.env.local</code> to use
          this page.
        </p>
      </div>
    )
  }

  const inputCls =
    'w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-purple-500'

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-6">My Library</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-zinc-200 dark:border-zinc-800">
        {(
          [
            ['favorites', 'Favorites', Heart],
            ['playlists', 'Playlists', ListMusic],
          ] as const
        ).map(([value, label, Icon]) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              tab === value
                ? 'border-purple-500 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* ── Favorites ── */}
      {tab === 'favorites' && (
        <>
          {favsLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 size={24} className="text-purple-500 animate-spin" />
            </div>
          ) : favorites.length === 0 ? (
            <div className="text-center py-16">
              <Heart size={40} className="text-zinc-300 dark:text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-400">No favorites yet.</p>
              <Link
                href="/"
                className="text-purple-600 dark:text-purple-400 hover:underline text-sm mt-1 inline-block"
              >
                Discover music →
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {favorites.map((fav) => (
                <div
                  key={fav.id}
                  className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-xl p-3 transition-colors group"
                >
                  <Image
                    src={fav.album_art}
                    alt={fav.title}
                    width={52}
                    height={52}
                    className="rounded-lg object-cover flex-shrink-0"
                    unoptimized
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/song/${fav.track_id}`}
                      className="text-zinc-900 dark:text-white text-sm font-medium truncate block hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                    >
                      {fav.title}
                    </Link>
                    <p className="text-zinc-500 dark:text-zinc-400 text-xs">{fav.artist}</p>
                  </div>
                  <span className="text-zinc-400 text-xs flex items-center gap-1 mr-2">
                    <Clock size={11} />
                    {formatDuration(fav.duration)}
                  </span>
                  <button
                    onClick={() => handleRemoveFav(fav.track_id)}
                    className="p-1.5 text-zinc-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    title="Remove from favorites"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── Playlists ── */}
      {tab === 'playlists' && (
        <>
          <div className="mb-6">
            {!showCreateForm ? (
              <button
                onClick={() => setShowCreateForm(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-sm font-medium transition-colors"
              >
                <Plus size={16} /> New Playlist
              </button>
            ) : (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl p-4 space-y-3">
                <h3 className="text-zinc-900 dark:text-white text-sm font-semibold">
                  Create Playlist
                </h3>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Playlist name *"
                  className={inputCls}
                />
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Description (optional)"
                  className={inputCls}
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleCreate}
                    disabled={creating || !newName.trim()}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    <Check size={14} />
                    {creating ? 'Creating…' : 'Create'}
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateForm(false)
                      setNewName('')
                      setNewDesc('')
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg text-sm transition-colors"
                  >
                    <X size={14} /> Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {playlistsLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 size={24} className="text-purple-500 animate-spin" />
            </div>
          ) : playlists.length === 0 ? (
            <div className="text-center py-16">
              <ListMusic size={40} className="text-zinc-300 dark:text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-400">No playlists yet. Create one above!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {playlists.map((pl) => (
                <div
                  key={pl.id}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-transparent rounded-xl overflow-hidden"
                >
                  {editId === pl.id ? (
                    <div className="p-4 space-y-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Description"
                        className={inputCls}
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdate(pl.id)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-medium transition-colors"
                        >
                          <Check size={12} /> Save
                        </button>
                        <button
                          onClick={() => setEditId(null)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 rounded-lg text-xs transition-colors"
                        >
                          <X size={12} /> Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 p-4 group">
                      <button
                        onClick={() => handleExpand(pl.id)}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left"
                      >
                        <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0">
                          <ListMusic size={18} className="text-purple-500" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-zinc-900 dark:text-white text-sm font-medium truncate">
                            {pl.name}
                          </p>
                          {pl.description && (
                            <p className="text-zinc-500 dark:text-zinc-500 text-xs truncate">
                              {pl.description}
                            </p>
                          )}
                        </div>
                      </button>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setEditId(pl.id)
                            setEditName(pl.name)
                            setEditDesc(pl.description || '')
                          }}
                          className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-white rounded-lg transition-colors"
                          title="Edit playlist"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(pl.id)}
                          className="p-1.5 text-zinc-400 hover:text-red-500 rounded-lg transition-colors"
                          title="Delete playlist"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )}

                  {expandedId === pl.id && (
                    <div className="border-t border-zinc-100 dark:border-zinc-800">
                      {!playlistTracks[pl.id] ? (
                        <div className="flex justify-center py-4">
                          <Loader2 size={18} className="text-purple-500 animate-spin" />
                        </div>
                      ) : playlistTracks[pl.id].length === 0 ? (
                        <p className="text-zinc-400 text-sm text-center py-4">
                          No tracks yet. Add from the{' '}
                          <Link href="/" className="text-purple-600 dark:text-purple-400 hover:underline">
                            Discover
                          </Link>{' '}
                          page.
                        </p>
                      ) : (
                        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                          {playlistTracks[pl.id].map((pt) => (
                            <div
                              key={pt.id}
                              className="flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 group/track transition-colors"
                            >
                              <Image
                                src={pt.album_art}
                                alt={pt.title}
                                width={40}
                                height={40}
                                className="rounded object-cover flex-shrink-0"
                                unoptimized
                              />
                              <div className="flex-1 min-w-0">
                                <Link
                                  href={`/song/${pt.track_id}`}
                                  className="text-zinc-900 dark:text-white text-xs font-medium truncate block hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                                >
                                  {pt.title}
                                </Link>
                                <p className="text-zinc-500 dark:text-zinc-500 text-xs truncate">
                                  {pt.artist}
                                </p>
                              </div>
                              <span className="text-zinc-400 text-xs">
                                {formatDuration(pt.duration)}
                              </span>
                              <button
                                onClick={() => handleRemoveFromPlaylist(pl.id, pt.id)}
                                className="p-1 text-zinc-400 hover:text-red-500 opacity-0 group-hover/track:opacity-100 transition-all"
                              >
                                <X size={13} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
