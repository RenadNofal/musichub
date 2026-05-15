'use client'

import { useState, useEffect, useCallback } from 'react'

export interface RecentTrack {
  id: number
  title: string
  artist: string
  album_art: string
  duration: number
}

const KEY = 'musichub_recently_viewed'
const MAX = 10

function readStorage(): RecentTrack[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

export function useRecentlyViewed() {
  const [recent, setRecent] = useState<RecentTrack[]>([])

  useEffect(() => {
    setRecent(readStorage())
  }, [])

  const addRecent = useCallback((track: RecentTrack) => {
    setRecent((prev) => {
      const deduped = prev.filter((t) => t.id !== track.id)
      const next = [track, ...deduped].slice(0, MAX)
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const clearRecent = useCallback(() => {
    localStorage.removeItem(KEY)
    setRecent([])
  }, [])

  return { recent, addRecent, clearRecent }
}
