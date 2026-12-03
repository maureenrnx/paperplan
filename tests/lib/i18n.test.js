import { test, expect } from 'vitest'
import { t } from '../../src/lib/i18n.js'

test('returns the French translation by default key set', () => {
  expect(t('nav.dashboard', 'fr')).toBe('Tableau de bord')
})

test('returns the English translation when lang is en', () => {
  expect(t('nav.dashboard', 'en')).toBe('Dashboard')
})

test('falls back to the key itself for an unknown key', () => {
  expect(t('nope.not.a.key', 'en')).toBe('nope.not.a.key')
})
