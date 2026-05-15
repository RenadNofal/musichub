'use client'

const GENRES = [
  { label: 'Trending', value: '' },
  { label: 'Pop', value: 'pop' },
  { label: 'Rock', value: 'rock' },
  { label: 'Hip-Hop', value: 'hip hop' },
  { label: 'Electronic', value: 'electronic' },
  { label: 'R&B', value: 'rnb' },
  { label: 'Jazz', value: 'jazz' },
]

interface GenreFilterProps {
  selected: string
  onChange: (genre: string) => void
}

export default function GenreFilter({ selected, onChange }: GenreFilterProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {GENRES.map(({ label, value }) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            selected === value
              ? 'bg-purple-600 text-white'
              : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300 dark:hover:bg-zinc-700 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
