import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const res = await fetch('https://api.deezer.com/chart/0/tracks?limit=20', {
      next: { revalidate: 3600 },
    })
    if (!res.ok) throw new Error('Deezer chart fetch failed')
    const data = await res.json()
    return NextResponse.json(data)
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch chart' }, { status: 500 })
  }
}
