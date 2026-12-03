import { test, expect } from 'vitest'
import { generateBibtex } from '../../src/lib/bibtex.js'

test('generates a parseable @article entry', () => {
  const bib = generateBibtex([{ cle_citation: 'smith2020', titre: 'A Study', auteurs: 'Smith, J.', annee: 2020, bibtex: null }])
  expect(bib).toContain('@article{smith2020')
  expect(bib).toContain('title = {A Study}')
})
test('falls back to a generated key when cle_citation is missing', () => {
  const bib = generateBibtex([{ cle_citation: null, titre: 'Né, Études', auteurs: 'Dûpont', annee: 2021, bibtex: null }])
  expect(bib).toMatch(/@article\{dupont2021/)
})
test('fallback keys are de-duplicated across sources with the same author and year', () => {
  const bib = generateBibtex([
    { cle_citation: null, titre: 'Premier', auteurs: 'Dupont', annee: 2021, bibtex: null },
    { cle_citation: null, titre: 'Second', auteurs: 'Dupont', annee: 2021, bibtex: null },
  ])
  expect(bib).toContain('@article{dupont2021,')
  expect(bib).toContain('@article{dupont2021a,')
})

test('braces in title/author are escaped so the entry stays parseable', () => {
  const bib = generateBibtex([
    { cle_citation: 'k2020', titre: 'A {weird} title', auteurs: 'Sm{ith}', annee: 2020, bibtex: null },
  ])
  expect(bib).not.toMatch(/title = \{A \{weird\} title\}/)
  expect(bib).toContain('title = {A \\{weird\\} title}')
})

test('multiple sources are separated by a blank line', () => {
  const bib = generateBibtex([
    { cle_citation: 'a2020', titre: 'A', auteurs: 'X', annee: 2020, bibtex: null },
    { cle_citation: 'b2021', titre: 'B', auteurs: 'Y', annee: 2021, bibtex: null },
  ])
  expect(bib.split('\n\n').length).toBeGreaterThanOrEqual(2)
})
