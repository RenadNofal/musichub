'use client'

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react'
import { Track } from '@/lib/types'
import {
  getFavorites,
  addFavorite,
  removeFavorite,
  isSupabaseConfigured,
} from '@/lib/supabase'
import { useToast } from '@/contexts/ToastContext'

interface FavoritesCtx {
  favoriteIds: Set<number>
  toggle: (track: Track) => Promise<void>
  refresh: () => Promise<void>
  configured: boolean
}

const FavoritesContext = createContext<FavoritesCtx>({
  favoriteIds: new Set(),
  toggle: async () => {},
  refresh: async () => {},
  configured: false,
})

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set())
  const configured = isSupabaseConfigured()
  const toast = useToast()

  const refresh = useCallback(async () => {
    if (!configured) return
    try {
      const favs = await getFavorites()
      setFavoriteIds(new Set(favs.map((f) => f.track_id)))
    } catch {
      // silently fail on initial load
    }
  }, [configured])

  useEffect(() => {
    refresh()
  }, [refresh])

  const toggle = useCallback(
    async (track: Track) => {
      if (!configured) return
      try {
        if (favoriteIds.has(track.id)) {
          await removeFavorite(track.id)
          setFavoriteIds((prev) => {
            const next = new Set(prev)
            next.delete(track.id)
            return next
          })
          toast.success('Removed from favorites.')
        } else {
          await addFavorite(track)
          setFavoriteIds((prev) => new Set(prev).add(track.id))
          toast.success('Added to favorites!')
        }
      } catch {
        toast.error('Failed to update favorites. Please try again.')
      }
    },
    [favoriteIds, configured, toast],
  )

  return (
    <FavoritesContext.Provider value={{ favoriteIds, toggle, refresh, configured }}>
      {children}
    </FavoritesContext.Provider>
  )
}

export const useFavorites = () => useContext(FavoritesContext)
