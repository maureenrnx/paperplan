import { useEffect, useState } from 'react'
import SlidePlanner from './SlidePlanner.jsx'
import RehearsalTimer from './RehearsalTimer.jsx'

export default function PresentationTab() {
  const [slides, setSlides] = useState([])

  const refresh = async () => {
    const list = await window.api.slides.list()
    setSlides(list)
  }

  useEffect(() => {
    refresh()
  }, [])

  const handleCreate = async (data) => {
    await window.api.slides.create(data)
    await refresh()
  }

  const handleMove = async (index, delta) => {
    const next = [...slides]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    await window.api.slides.reorder(next.map((s) => s.id))
    await refresh()
  }

  const handleDelete = async (id) => {
    await window.api.slides.delete(id)
    await refresh()
  }

  return (
    <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
      <SlidePlanner slides={slides} onCreate={handleCreate} onMove={handleMove} onDelete={handleDelete} />
      <RehearsalTimer slides={slides} />
    </div>
  )
}
