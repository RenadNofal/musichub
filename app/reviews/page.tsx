'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Star, Trash2, Loader2, MessageSquare, Music } from 'lucide-react'
import { Review } from '@/lib/types'
import { getAllReviews, deleteReview, isSupabaseConfigured } from '@/lib/supabase'
import StarRating from '@/components/StarRating'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

const FILTERS = ['All', '5 Stars', '4 Stars', '3 Stars', '2 Stars', '1 Star'] as const
type Filter = (typeof FILTERS)[number]

function filterToRating(f: Filter): number | null {
  if (f === 'All') return null
  return Number(f[0])
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<Filter>('All')
  const configured = isSupabaseConfigured()

  useEffect(() => {
    if (!configured) { setLoading(false); return }
    getAllReviews()
      .then(setReviews)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [configured])

  async function handleDelete(id: string) {
    await deleteReview(id)
    setReviews((prev) => prev.filter((r) => r.id !== id))
  }

  const ratingFilter = filterToRating(filter)
  const filtered = ratingFilter
    ? reviews.filter((r) => r.rating === ratingFilter)
    : reviews

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0

  const ratingCounts = [5, 4, 3, 2, 1].map((n) => ({
    stars: n,
    count: reviews.filter((r) => r.rating === n).length,
  }))

  if (!configured) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <MessageSquare size={48} className="text-zinc-400 dark:text-zinc-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">
          Supabase not configured
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
          Add your Supabase credentials to{' '}
          <code className="bg-zinc-100 dark:bg-zinc-800 px-1 rounded">.env.local</code> to use
          this page.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-1">My Reviews</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Every track you've rated and reviewed</p>
      </div>

      {/* Stats card */}
      {reviews.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-transparent rounded-2xl p-5 mb-8">
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Average */}
            <div className="flex flex-col items-center justify-center sm:border-r border-zinc-100 dark:border-zinc-800 sm:pr-6">
              <span className="text-5xl font-bold text-zinc-900 dark:text-white">
                {avgRating.toFixed(1)}
              </span>
              <StarRating value={Math.round(avgRating)} readonly size={16} />
              <span className="text-zinc-400 text-sm mt-1">
                {reviews.length} review{reviews.length !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Breakdown bars */}
            <div className="flex-1 space-y-1.5">
              {ratingCounts.map(({ stars, count }) => {
                const pct = reviews.length ? (count / reviews.length) * 100 : 0
                return (
                  <button
                    key={stars}
                    onClick={() =>
                      setFilter(filter === `${stars} Star${stars > 1 ? 's' : ''}` as Filter ? 'All' : `${stars} Star${stars > 1 ? 's' : ''}` as Filter)
                    }
                    className="w-full flex items-center gap-2 group"
                  >
                    <div className="flex items-center gap-0.5 w-16 flex-shrink-0">
                      {Array.from({ length: stars }).map((_, i) => (
                        <Star key={i} size={11} className="text-yellow-400 fill-yellow-400" />
                      ))}
                    </div>
                    <div className="flex-1 h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-purple-500 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-zinc-400 text-xs w-5 text-right">{count}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Filter pills */}
      {reviews.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-6">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                filter === f
                  ? 'bg-purple-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {/* Review list */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={28} className="text-purple-500 animate-spin" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-20">
          <MessageSquare size={40} className="text-zinc-300 dark:text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-400 mb-2">No reviews yet.</p>
          <Link href="/" className="text-purple-600 dark:text-purple-400 hover:underline text-sm">
            Discover music to review →
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-zinc-400">
          No {filter.toLowerCase()} reviews.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((review) => (
            <div
              key={review.id}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-transparent rounded-2xl p-4 flex gap-4 group"
            >
              {/* Album art */}
              <Link href={`/song/${review.track_id}`} className="flex-shrink-0">
                {review.album_art ? (
                  <Image
                    src={review.album_art}
                    alt={review.track_title || 'Track'}
                    width={64}
                    height={64}
                    className="rounded-xl object-cover hover:opacity-80 transition-opacity"
                    unoptimized
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                    <Music size={20} className="text-zinc-400" />
                  </div>
                )}
              </Link>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/song/${review.track_id}`}
                      className="text-zinc-900 dark:text-white font-semibold text-sm truncate block hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                    >
                      {review.track_title || `Track #${review.track_id}`}
                    </Link>
                    {review.artist && (
                      <p className="text-zinc-500 dark:text-zinc-400 text-xs mb-2">
                        {review.artist}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-zinc-400 dark:text-zinc-500 text-xs hidden sm:block">
                      {timeAgo(review.created_at)}
                    </span>
                    <button
                      onClick={() => handleDelete(review.id)}
                      className="p-1 text-zinc-300 dark:text-zinc-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                      title="Delete review"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <StarRating value={review.rating} readonly size={15} />
                {review.comment && (
                  <p className="text-zinc-600 dark:text-zinc-300 text-sm mt-2 leading-relaxed">
                    {review.comment}
                  </p>
                )}
                <p className="text-zinc-400 dark:text-zinc-500 text-xs mt-2 sm:hidden">
                  {timeAgo(review.created_at)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
