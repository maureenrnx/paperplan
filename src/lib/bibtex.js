function slugifyKey(auteurs, annee) {
  const surname = (auteurs || '').split(',')[0].trim()
  const normalized = surname
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
  return `${normalized || 'source'}${annee || ''}`
}

function escapeBraces(value) {
  return (value || '').replace(/([{}])/g, '\\$1')
}

function entryFor(source, key) {
  if (source.bibtex) return source.bibtex.trim()
  return [
    `@article{${key},`,
    `  title = {${escapeBraces(source.titre)}},`,
    `  author = {${escapeBraces(source.auteurs)}},`,
    `  year = {${source.annee || ''}}`,
    `}`,
  ].join('\n')
}

export function generateBibtex(sources) {
  const usedKeys = new Set()
  return sources
    .map((source) => {
      if (source.bibtex) return entryFor(source, null)
      let key = source.cle_citation || slugifyKey(source.auteurs, source.annee)
      if (!source.cle_citation) {
        let suffix = ''
        let n = 0
        while (usedKeys.has(key + suffix)) {
          n += 1
          suffix = String.fromCharCode('a'.charCodeAt(0) + n - 1)
        }
        key = key + suffix
      }
      usedKeys.add(key)
      return entryFor(source, key)
    })
    .join('\n\n')
}
