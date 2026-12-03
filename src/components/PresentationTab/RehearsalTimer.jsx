import { useEffect, useState } from 'react'
import { timerColor } from '../../lib/time.js'
import { useSettingsStore } from '../../store/useSettingsStore.js'

const COLOR_CLASSES = {
  green: 'bg-emerald-500',
  orange: 'bg-corail-400',
  red: 'bg-corail-700',
}

export default function RehearsalTimer({ slides }) {
  const t = useSettingsStore((s) => s.t)
  const [running, setRunning] = useState(false)
  const [slideIndex, setSlideIndex] = useState(0)
  const [globalElapsed, setGlobalElapsed] = useState(0)
  const [slideElapsed, setSlideElapsed] = useState(0)

  useEffect(() => {
    if (!running) return undefined
    const interval = setInterval(() => {
      setGlobalElapsed((s) => s + 1)
      setSlideElapsed((s) => s + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [running])

  const currentSlide = slides[slideIndex]
  const color = currentSlide ? timerColor(slideElapsed, currentSlide.duree_cible_sec || 60) : 'green'

  const start = () => setRunning(true)
  const pause = () => setRunning(false)
  const reset = () => {
    setRunning(false)
    setSlideIndex(0)
    setGlobalElapsed(0)
    setSlideElapsed(0)
  }
  const nextSlide = () => {
    setSlideIndex((i) => Math.min(i + 1, slides.length - 1))
    setSlideElapsed(0)
  }

  if (slides.length === 0) {
    return <p className="text-slate-400">{t('presentation.noSlides')}</p>
  }

  return (
    <div className={`rounded-xl shadow-sm p-6 flex flex-col items-center gap-4 ${COLOR_CLASSES[color]} text-white`}>
      <div className="text-sm opacity-80">
        Slide {slideIndex + 1}/{slides.length} — {currentSlide.titre}
      </div>
      <div className="text-5xl font-mono">{slideElapsed}s</div>
      <div className="text-sm opacity-80">
        {t('presentation.total')}: {globalElapsed}s
      </div>
      <div className="flex gap-2">
        {!running ? (
          <button className="px-4 py-2 rounded-lg bg-white/20" onClick={start}>
            {t('presentation.start')}
          </button>
        ) : (
          <button className="px-4 py-2 rounded-lg bg-white/20" onClick={pause}>
            {t('presentation.pause')}
          </button>
        )}
        <button className="px-4 py-2 rounded-lg bg-white/20" onClick={nextSlide} disabled={slideIndex >= slides.length - 1}>
          {t('presentation.nextSlide')}
        </button>
        <button className="px-4 py-2 rounded-lg bg-white/20" onClick={reset}>
          {t('presentation.reset')}
        </button>
      </div>
    </div>
  )
}
