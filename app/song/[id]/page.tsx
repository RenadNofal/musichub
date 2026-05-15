'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  Play,
  Pause,
  Heart,
  Plus,
  ArrowLeft,
  Clock,
  Calendar,
  Loader2,
  Volume2,
  Trash2,
  MessageSquare,
} from 'lucide-react'
import { Track, Review } from '@/lib/types'
import { useFavorites } from '@/contexts/FavoritesContext'
import PlaylistModal from '@/components/PlaylistModal'
import StarRating from '@/components/StarRating'
import { getReviews, addReview, deleteReview, isSupabaseConfigured } from '@/lib/supabase'
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed'
import { useToast } from '@/contexts/ToastContext'

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function SongPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [track, setTrack] = useState<Track | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  // Audio
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Playlist modal
  const [playlistOpen, setPlaylistOpen] = useState(false)
  const { favoriteIds, toggle, configured } = useFavorites()
  const { addRecent } = useRecentlyViewed()
  const toast = useToast()

  // Reviews
  const [reviews, setReviews] = useState<Review[]>([])
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const supabaseReady = isSupabaseConfigured()

  // Fetch track
  useEffect(() => {
    setLoading(true)
    setError(false)
    fetch(`/api/deezer/track/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error()
        setTrack(data)
        addRecent({
          id: data.id,
          title: data.title,
          artist: data.artist.name,
          album_art: data.album.cover_medium,
          duration: data.duration,
        })
      })
      .catch(() => {
        setError(true)
        toast.error('Song not found. It may have been removed or the ID is invalid.')
      })
      .finally(() => setLoading(false))
  }, [id])

  // Fetch reviews
  useEffect(() => {
    if (!supabaseReady) return
    setReviewsLoading(true)
    getReviews(Number(id))
      .then(setReviews)
      .catch(() => toast.error('Failed to load reviews.'))
      .finally(() => setReviewsLoading(false))
  }, [id, supabaseReady])

  // Setup audio
  useEffect(() => {
    if (!track?.preview) return
    const audio = new Audio(track.preview)
    audioRef.current = audio
    audio.addEventListener('timeupdate', () => setCurrentTime(audio.currentTime))
    audio.addEventListener('loadedmetadata', () => setDuration(audio.duration))
    audio.addEventListener('ended', () => {
      setIsPlaying(false)
      setCurrentTime(0)
    })
    return () => {
      audio.pause()
      audio.src = ''
      audioRef.current = null
      setIsPlaying(false)
      setCurrentTime(0)
    }
  }, [track?.preview])

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
    } else {
      audio.play()
    }
    setIsPlaying((p) => !p)
  }, [isPlaying])

  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = Number(e.target.value)
    setCurrentTime(Number(e.target.value))
  }

  async function handleSubmitReview(e: { preventDefault: () => void }) {
    e.preventDefault()
    if (rating === 0) {
      setSubmitError('Please select a star rating.')
      return
    }
    setSubmitError('')
    setSubmitting(true)
    try {
      const newReview = await addReview(Number(id), rating, comment, {
        title: track!.title,
        artist: track!.artist.name,
        album_art: track!.album.cover_medium,
      })
      setReviews((prev) => [newReview, ...prev])
      setRating(0)
      setComment('')
      toast.success('Review submitted!')
    } catch {
      setSubmitError('Failed to submit review. Please try again.')
      toast.error('Failed to submit review. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDeleteReview(reviewId: string) {
    try {
      await deleteReview(reviewId)
      setReviews((prev) => prev.filter((r) => r.id !== reviewId))
      toast.success('Review deleted.')
    } catch {
      toast.error('Failed to delete review.')
    }
  }

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 size={32} className="text-purple-500 animate-spin" />
      </div>
    )
  }

  if (error || !track) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-zinc-400">Track not found.</p>
        <button onClick={() => router.back()} className="text-purple-500 hover:text-purple-400">
          Go back
        </button>
      </div>
    )
  }

  const isFav = favoriteIds.has(track.id)

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white mb-8 transition-colors"
      >
        <ArrowLeft size={16} /> Back to Discover
      </Link>

      {/* Track card */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-transparent rounded-2xl overflow-hidden mb-6">
        <div className="relative">
          <Image
            src={track.album.cover_xl || track.album.cover_medium}
            alt={track.album.title}
            width={600}
            height={300}
            className="w-full h-56 object-cover"
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-zinc-900 via-transparent to-transparent" />
        </div>

        <div className="px-6 pb-6 -mt-8 relative">
          <div className="flex items-end gap-5 mb-5">
            <Image
              src={track.album.cover_medium}
              alt={track.album.title}
              width={112}
              height={112}
              className="rounded-xl shadow-2xl border-2 border-zinc-200 dark:border-zinc-800 flex-shrink-0"
              unoptimized
            />
            <div className="flex-1 min-w-0 pb-1">
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-white truncate">
                {track.title}
              </h1>
              <p className="text-purple-600 dark:text-purple-400 font-medium">
                {track.artist.name}
              </p>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm truncate">
                {track.album.title}
              </p>
              {reviews.length > 0 && (
                <div className="flex items-center gap-2 mt-1">
                  <StarRating value={Math.round(avgRating)} readonly size={14} />
                  <span className="text-zinc-500 dark:text-zinc-400 text-xs">
                    {avgRating.toFixed(1)} · {reviews.length} review{reviews.length !== 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-4 text-zinc-500 dark:text-zinc-400 text-sm mb-6">
            <span className="flex items-center gap-1.5">
              <Clock size={14} /> {formatDuration(track.duration)}
            </span>
            {track.album.release_date && (
              <span className="flex items-center gap-1.5">
                <Calendar size={14} /> {track.album.release_date}
              </span>
            )}
          </div>

          {/* Audio player */}
          {track.preview ? (
            <div className="bg-zinc-100 dark:bg-zinc-800 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Volume2 size={14} className="text-purple-500" />
                <span className="text-zinc-500 dark:text-zinc-400 text-xs">30-second preview</span>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={togglePlay}
                  className="w-11 h-11 rounded-full bg-purple-600 hover:bg-purple-500 flex items-center justify-center transition-colors flex-shrink-0"
                >
                  {isPlaying ? (
                    <Pause size={18} className="text-white" />
                  ) : (
                    <Play size={18} className="text-white fill-white" />
                  )}
                </button>
                <div className="flex-1 flex items-center gap-2">
                  <span className="text-zinc-400 text-xs w-7 text-right">
                    {formatDuration(Math.floor(currentTime))}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={duration || 30}
                    value={currentTime}
                    onChange={seek}
                    className="flex-1 h-1 accent-purple-500 cursor-pointer"
                  />
                  <span className="text-zinc-400 text-xs w-7">
                    {formatDuration(Math.floor(duration || 30))}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-zinc-100 dark:bg-zinc-800 rounded-xl p-4 mb-6 text-zinc-400 text-sm text-center">
              No preview available for this track.
            </div>
          )}

          {/* Save actions */}
          {configured ? (
            <div className="flex gap-3">
              <button
                onClick={() => toggle(track)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors ${
                  isFav
                    ? 'bg-purple-600 hover:bg-purple-500 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <Heart size={16} className={isFav ? 'fill-current' : ''} />
                {isFav ? 'Favorited' : 'Add to Favorites'}
              </button>
              <button
                onClick={() => setPlaylistOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-medium text-sm transition-colors"
              >
                <Plus size={16} />
                Add to Playlist
              </button>
            </div>
          ) : (
            <p className="text-zinc-400 text-sm">
              Configure Supabase to save favorites and playlists.
            </p>
          )}
        </div>
      </div>

      {/* Reviews section */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-transparent rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <MessageSquare size={18} className="text-purple-500" />
          <h2 className="text-zinc-900 dark:text-white font-semibold text-lg">Reviews</h2>
          {reviews.length > 0 && (
            <span className="ml-auto text-zinc-400 text-sm">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
          )}
        </div>

        {/* Write a review */}
        {supabaseReady ? (
          <form
            onSubmit={handleSubmitReview}
            className="mb-8 pb-8 border-b border-zinc-100 dark:border-zinc-800"
          >
            <p className="text-zinc-700 dark:text-zinc-300 text-sm font-medium mb-3">
              Rate this track
            </p>
            <div className="mb-4">
              <StarRating value={rating} onChange={setRating} size={28} />
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts about this track… (optional)"
              rows={3}
              className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-purple-500 resize-none transition-colors mb-3"
            />
            {submitError && (
              <p className="text-red-500 text-xs mb-3">{submitError}</p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
            >
              {submitting ? <Loader2 size={15} className="animate-spin" /> : null}
              {submitting ? 'Submitting…' : 'Submit Review'}
            </button>
          </form>
        ) : (
          <p className="text-zinc-400 text-sm mb-6 pb-6 border-b border-zinc-100 dark:border-zinc-800">
            Configure Supabase to write reviews.
          </p>
        )}

        {/* Review list */}
        {reviewsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 size={22} className="text-purple-500 animate-spin" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-zinc-400 text-sm">No reviews yet. Be the first!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="flex gap-3 group"
              >
                <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-purple-600 dark:text-purple-400 text-xs font-bold">
                    {review.rating}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <StarRating value={review.rating} readonly size={14} />
                    <span className="text-zinc-400 dark:text-zinc-500 text-xs">
                      {timeAgo(review.created_at)}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-zinc-700 dark:text-zinc-300 text-sm leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handleDeleteReview(review.id)}
                  className="p-1 text-zinc-300 dark:text-zinc-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                  title="Delete review"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <PlaylistModal
        track={playlistOpen ? track : null}
        onClose={() => setPlaylistOpen(false)}
      />
    </div>
  )
}
