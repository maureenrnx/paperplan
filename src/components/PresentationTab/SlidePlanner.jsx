import { useSettingsStore } from '../../store/useSettingsStore.js'
import DeleteButton from '../DeleteButton.jsx'

export default function SlidePlanner({ slides, onCreate, onMove, onDelete }) {
  const t = useSettingsStore((s) => s.t)

  const handleSubmit = (e) => {
    e.preventDefault()
    const form = e.target
    onCreate({
      ordre: slides.length + 1,
      titre: form.titre.value,
      idees_cles: form.idees_cles.value,
      duree_cible_sec: Number(form.duree_cible_sec.value) || 60,
    })
    form.reset()
  }

  return (
    <div className="flex flex-col gap-3">
      <form className="bg-white rounded-xl shadow-sm p-4 flex flex-col gap-2" onSubmit={handleSubmit}>
        <input
          name="titre"
          placeholder={t('presentation.slideTitlePlaceholder')}
          className="rounded border border-slate-200 p-2 text-sm"
          required
        />
        <textarea
          name="idees_cles"
          placeholder={t('presentation.slideIdeasPlaceholder')}
          className="rounded border border-slate-200 p-2 text-sm"
          rows={2}
        />
        <label className="text-sm flex items-center gap-2">
          {t('presentation.targetDuration')}
          <input name="duree_cible_sec" type="number" defaultValue={60} className="w-24 rounded border border-slate-200 p-1" />
        </label>
        <button className="self-start px-4 py-2 rounded-lg bg-indigo-500 text-white text-sm">
          {t('presentation.addSlide')}
        </button>
      </form>

      <ul className="flex flex-col gap-2">
        {slides.map((slide, index) => (
          <li key={slide.id} className="bg-white rounded-lg shadow-sm p-3 flex items-center justify-between">
            <div>
              <div className="font-medium text-slate-800">
                {index + 1}. {slide.titre}
              </div>
              <div className="text-xs text-slate-500">{slide.idees_cles}</div>
              <div className="text-xs text-slate-400">{slide.duree_cible_sec}s</div>
            </div>
            <div className="flex gap-1">
              <button
                className="px-2 py-1 rounded bg-slate-100 disabled:opacity-30"
                disabled={index === 0}
                onClick={() => onMove(index, -1)}
              >
                ↑
              </button>
              <button
                className="px-2 py-1 rounded bg-slate-100 disabled:opacity-30"
                disabled={index === slides.length - 1}
                onClick={() => onMove(index, 1)}
              >
                ↓
              </button>
              <DeleteButton onConfirm={() => onDelete(slide.id)} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
