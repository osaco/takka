import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Character } from './Character'
import { SAVE_KEY } from './store'
import './shell.css'
import './loader.css'

const base = import.meta.env.BASE_URL
const artwork = ['crystal-bridge', 'lantern-library', 'sky-garden']
type Game = typeof import('./App')['App']

function savedQuiet() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null')?.settings?.quiet === true
  } catch {
    return false
  }
}

function preloadArtwork(file: string) {
  const image = new Image()
  image.src = base + 'art/' + file + '.webp'
  return image.decode()
}

function Boot() {
  const [Game, setGame] = useState<Game>()
  const [artReady, setArtReady] = useState(false)
  const [skip, setSkip] = useState(false)
  const [slow, setSlow] = useState(false)
  const [failed, setFailed] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const [quiet] = useState(savedQuiet)

  useEffect(() => {
    let active = true
    const updateOnline = () => setOnline(navigator.onLine)
    const artDeadline = window.setTimeout(() => setArtReady(true), 1200)
    const appDeadline = window.setTimeout(() => setSlow(true), 8000)
    window.addEventListener('online', updateOnline)
    window.addEventListener('offline', updateOnline)

    void Promise.allSettled(artwork.map(preloadArtwork)).then(() => {
      if (active) setArtReady(true)
      window.clearTimeout(artDeadline)
    })
    const samples = import.meta.env.MODE === 'grades'
      ? import('./school-catalog').then(module => module.schoolLessons) : Promise.resolve([])
    void Promise.all([import('./App'), samples]).then(([{ App }, schoolLessons]) => {
      window.clearTimeout(appDeadline)
      if (active) setGame(() => () => <App schoolLessons={schoolLessons}/>)
    }, () => {
      window.clearTimeout(appDeadline)
      if (active) setFailed(true)
    })

    return () => {
      active = false
      window.clearTimeout(artDeadline)
      window.clearTimeout(appDeadline)
      window.removeEventListener('online', updateOnline)
      window.removeEventListener('offline', updateOnline)
    }
  }, [])

  if (Game && (artReady || skip)) return <Game />

  const message = failed
    ? online ? 'تعذّر فتح الوادي. جرّب إعادة التحميل.' : 'لا يوجد اتصال، ولم تُحفظ ملفات الرحلة على هذا الجهاز بعد.'
    : slow ? 'تأخّر فتح الوادي. يمكنك الانتظار أو إعادة التحميل.'
      : skip ? 'سنفتح الرحلة فور تجهيزها.'
        : online ? 'موجة تضيء الطريق إلى الوادي…' : 'نبحث عن ملفات الرحلة المحفوظة…'

  return (
    <main className="valley-loader" data-quiet={quiet} data-stopped={skip || failed || slow}>
      <div className="valley-loader__scene" aria-hidden="true" dir="ltr">
        <div className="valley-loader__moon" />
        <div className="valley-loader__stars">
          {Array.from({ length: 7 }, (_, index) => <i key={index} />)}
        </div>
        <div className="valley-loader__ridge" />
        <div className="valley-loader__meadow">
          <div className="valley-loader__trail" />
          <div className="valley-loader__grass" />
          <div className="valley-loader__lantern"><i /></div>
          <div className="valley-loader__walker"><Character hero="mowja" pose="walk" /></div>
        </div>
      </div>
      <div className="valley-loader__copy">
        <h1>وادي الفوانيس</h1>
        <p role="status">{message}</p>
        {failed || slow
          ? <button type="button" onClick={() => location.reload()}>إعادة التحميل</button>
          : <button type="button" aria-disabled={skip} onClick={() => setSkip(true)}>تخطّي المقدّمة</button>}
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<Boot />)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(base + 'sw.js').catch(() => console.warn('Offline installation did not finish'))
}
