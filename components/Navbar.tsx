'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Music2, Heart, Home, Sun, Moon, Star } from 'lucide-react'
import { useTheme } from '@/contexts/ThemeContext'

const links = [
  { href: '/', label: 'Discover', icon: Home },
  { href: '/playlists', label: 'My Library', icon: Heart },
  { href: '/reviews', label: 'Reviews', icon: Star },
]

export default function Navbar() {
  const pathname = usePathname()
  const { theme, toggle } = useTheme()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 dark:bg-zinc-950/90 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center">
            <Music2 size={18} className="text-white" />
          </div>
          <span className="text-zinc-900 dark:text-white font-bold text-lg tracking-tight">
            MusicHub
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-purple-600 text-white'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            )
          })}

          {/* Theme toggle */}
          <button
            onClick={toggle}
            className="ml-1 p-2 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </nav>
  )
}
