import { createClient } from '@supabase/supabase-js'
import { Track, Favorite, Playlist, PlaylistTrack, Review } from './types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export function isSupabaseConfigured() {
  return (
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
}

// ── Favorites ──────────────────────────────────────────────

export async function getFavorites(): Promise<Favorite[]> {
  const { data, error } = await supabase
    .from('favorites')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function addFavorite(track: Track): Promise<void> {
  const { error } = await supabase.from('favorites').insert({
    track_id: track.id,
    title: track.title,
    artist: track.artist.name,
    album_art: track.album.cover_medium,
    preview_url: track.preview,
    duration: track.duration,
  })
  if (error) throw error
}

export async function removeFavorite(trackId: number): Promise<void> {
  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('track_id', trackId)
  if (error) throw error
}

export async function isFavorite(trackId: number): Promise<boolean> {
  const { data } = await supabase
    .from('favorites')
    .select('id')
    .eq('track_id', trackId)
    .maybeSingle()
  return !!data
}

// ── Playlists ──────────────────────────────────────────────

export async function getPlaylists(): Promise<Playlist[]> {
  const { data, error } = await supabase
    .from('playlists')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function createPlaylist(
  name: string,
  description?: string,
): Promise<Playlist> {
  const { data, error } = await supabase
    .from('playlists')
    .insert({ name, description: description || null })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updatePlaylist(
  id: string,
  name: string,
  description?: string,
): Promise<void> {
  const { error } = await supabase
    .from('playlists')
    .update({ name, description: description || null })
    .eq('id', id)
  if (error) throw error
}

export async function deletePlaylist(id: string): Promise<void> {
  const { error } = await supabase.from('playlists').delete().eq('id', id)
  if (error) throw error
}

// ── Playlist Tracks ────────────────────────────────────────

export async function getPlaylistTracks(
  playlistId: string,
): Promise<PlaylistTrack[]> {
  const { data, error } = await supabase
    .from('playlist_tracks')
    .select('*')
    .eq('playlist_id', playlistId)
    .order('added_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function addToPlaylist(
  playlistId: string,
  track: Track,
): Promise<void> {
  const { error } = await supabase.from('playlist_tracks').insert({
    playlist_id: playlistId,
    track_id: track.id,
    title: track.title,
    artist: track.artist.name,
    album_art: track.album.cover_medium,
    preview_url: track.preview,
    duration: track.duration,
  })
  if (error) throw error
}

export async function removeFromPlaylist(id: string): Promise<void> {
  const { error } = await supabase
    .from('playlist_tracks')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ── Reviews ────────────────────────────────────────────────

export async function getReviews(trackId: number): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('track_id', trackId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function addReview(
  trackId: number,
  rating: number,
  comment: string,
  trackMeta?: { title: string; artist: string; album_art: string },
): Promise<Review> {
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      track_id: trackId,
      rating,
      comment: comment.trim() || null,
      track_title: trackMeta?.title ?? null,
      artist: trackMeta?.artist ?? null,
      album_art: trackMeta?.album_art ?? null,
    })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function getAllReviews(): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function deleteReview(id: string): Promise<void> {
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  if (error) throw error
}
