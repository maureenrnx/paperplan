function slugifyKey(auteurs, annee) {
  const surname = (auteurs || '').split(',')[0].trim()
  const normalized = surname
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
  return `${normalized || 'source'}${annee || ''}`
}

function entryFor(source) {
  if (source.bibtex) return source.bibtex.trim()
  const key = source.cle_citation || slugifyKey(source.auteurs, source.annee)
  return [
    `@article{${key},`,
    `  title = {${source.titre || ''}},`,
    `  author = {${source.auteurs || ''}},`,
    `  year = {${source.annee || ''}}`,
    `}`,
  ].join('\n')
}

export function generateBibtex(sources) {
  return sources.map(entryFor).join('\n\n')
}
