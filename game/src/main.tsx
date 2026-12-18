import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './shell.css'

const base = import.meta.env.BASE_URL
const artwork = ['crystal-bridge', 'lantern-library', 'sky-garden']
type Game = typeof import('./App')['App']

function preloadArtwork(file: string) {
  const image = new Image()
  image.src = base + 'art/' + file + '.webp'
  return image.decode().catch(() => undefined)
}

function Boot() {
  const [Game, setGame] = useState<Game>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    // Preload hero artwork in parallel without blocking App/SplashLoader
    void Promise.allSettled(artwork.map(preloadArtwork))
    const samples = import.meta.env.MODE === 'grades'
      ? import('./school-catalog').then(module => module.schoolLessons)
      : Promise.resolve([])
    void Promise.all([import('./App'), samples]).then(
      ([{ App }, schoolLessons]) => {
        if (active) setGame(() => () => <App schoolLessons={schoolLessons} />)
      },
      () => {
        if (active) setFailed(true)
      },
    )
    return () => {
      active = false
    }
  }, [])

  if (Game) return <Game />

  if (failed) {
    return (
      <main
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeContent: 'center',
          gap: '12px',
          textAlign: 'center',
          color: '#fff4dc',
          padding: '24px',
        }}
      >
        <h1 style={{ margin: 0 }}>تِكّة · وادي الفوانيس</h1>
        <p style={{ margin: 0 }}>تعذّر فتح الرحلة. تأكّد من الاتصال أو أعد المحاولة.</p>
        <button type="button" className="primary" onClick={() => location.reload()}>
          إعادة التحميل
        </button>
      </main>
    )
  }

  // Instant clean canvas while JS chunk resolves — SplashLoader handles the sole loading experience
  return <main style={{ minHeight: '100vh', background: '#121b33' }} aria-busy="true" />
}

createRoot(document.getElementById('root')!).render(<Boot />)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(base + 'sw.js').catch(() => console.warn('Offline installation did not finish'))
}
