import { test, expect, beforeEach } from 'vitest'
import { openDb } from '../../electron/db/db.js'
import { createSlide, listSlides, reorderSlides, deleteSlide } from '../../electron/ipc/slidesIpc.js'

let db
beforeEach(() => {
  db = openDb(':memory:')
})

test('createSlide then listSlides returns them ordered by ordre', () => {
  createSlide(db, { ordre: 2, titre: 'Deuxième', idees_cles: '', duree_cible_sec: 60 })
  createSlide(db, { ordre: 1, titre: 'Première', idees_cles: '', duree_cible_sec: 60 })
  const slides = listSlides(db)
  expect(slides.map((s) => s.titre)).toEqual(['Première', 'Deuxième'])
})

test('reorderSlides updates stored order', () => {
  const id1 = createSlide(db, { ordre: 1, titre: 'A', idees_cles: '', duree_cible_sec: 60 })
  const id2 = createSlide(db, { ordre: 2, titre: 'B', idees_cles: '', duree_cible_sec: 60 })
  const id3 = createSlide(db, { ordre: 3, titre: 'C', idees_cles: '', duree_cible_sec: 60 })

  reorderSlides(db, [id3, id1, id2])

  const slides = listSlides(db)
  expect(slides.map((s) => s.titre)).toEqual(['C', 'A', 'B'])
})

test('deleteSlide removes the slide', () => {
  const id = createSlide(db, { ordre: 1, titre: 'À supprimer', idees_cles: '', duree_cible_sec: 60 })
  deleteSlide(db, id)
  expect(listSlides(db).find((s) => s.id === id)).toBeUndefined()
})
