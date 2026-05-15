export interface DeezerArtist {
  id: number
  name: string
  picture_medium: string
  picture_xl: string
}

export interface DeezerAlbum {
  id: number
  title: string
  cover_medium: string
  cover_xl: string
  release_date?: string
}

export interface Track {
  id: number
  title: string
  duration: number
  preview: string
  rank?: number
  artist: DeezerArtist
  album: DeezerAlbum
}

export interface Favorite {
  id: string
  track_id: number
  title: string
  artist: string
  album_art: string
  preview_url: string
  duration: number
  created_at: string
}

export interface Playlist {
  id: string
  name: string
  description: string | null
  created_at: string
}

export interface PlaylistTrack {
  id: string
  playlist_id: string
  track_id: number
  title: string
  artist: string
  album_art: string
  preview_url: string
  duration: number
  added_at: string
}

export interface Review {
  id: string
  track_id: number
  track_title: string | null
  artist: string | null
  album_art: string | null
  rating: number
  comment: string | null
  created_at: string
}
