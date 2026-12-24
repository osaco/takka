import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Character, characterPoses, type Hero } from '../src/Character'
import { objectArtKeys, objectLabel } from '../src/ObjectArt'

const artDir = new URL('../public/art/', import.meta.url)
const sheetDir = new URL('../../docs/art/', import.meta.url)

const heroes: Record<Hero, { name: string; identity: string }> = {
  mowja: { name: 'موجة', identity: 'Sea-glass turtle · spiral shell · satchel' },
  nuqta: { name: 'نقطة', identity: 'Floating ink drop · golden point' },
  addoud: { name: 'عدّود', identity: 'Brass clockwork · winding key · glazed face' },
  aamer: { name: 'عامر', identity: 'Sprout-cap kid · sky-blue overalls · valley friend' },
}

await mkdir(sheetDir, { recursive: true })
for (const [key, details] of Object.entries(heroes)) {
  const hero = key as Hero
  const sheet = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 515" width="1000" height="515" role="img" aria-labelledby="sheet-title">
      <title id="sheet-title">{details.name + ' — Takka character model sheet'}</title>
      <rect width="1000" height="515" rx="20" fill="#f7edda" />
      <rect x="18" y="18" width="964" height="68" rx="12" fill="#242c49" />
      <text x="36" y="47" fill="#f7edda" fontSize="21" fontFamily="sans-serif" fontWeight="700">TAKKA / {hero.toUpperCase()}</text>
      <text x="36" y="68" fill="#ffd08c" fontSize="13" fontFamily="sans-serif">{details.identity}</text>
      <text x="960" y="61" fill="#f7edda" fontSize="28" textAnchor="end" fontFamily="sans-serif">{details.name}</text>
      {characterPoses.map((pose, index) => (
        <g key={pose} transform={'translate(' + (18 + (index % 5) * 194) + ' ' + (107 + Math.floor(index / 5) * 198) + ')'}>
          <rect width="188" height="180" rx="13" fill="#fff9eb" stroke="#d9c9be" />
          <svg x="21" y="6" width="146" height="136" viewBox="0 0 136 120">
            <Character hero={hero} pose={pose} />
          </svg>
          <path d="M16 147h156" stroke="#decebd" />
          <text x="94" y="168" textAnchor="middle" fontSize="15" fontFamily="sans-serif" fontWeight="700" fill="#313451">{pose}</text>
        </g>
      ))}
    </svg>,
  )
  await writeFile(new URL(hero + '.svg', sheetDir), sheet + '\n')
}

const landscapeNames = ['crystal-bridge', 'lantern-library', 'sky-garden']
const landscapes = await Promise.all(landscapeNames.map(async (name, index) => {
  const file = name + '.webp'
  const bytes = await readFile(new URL(file, artDir))
  return {
    chapter: index + 1, file, width: 1440, height: 960, bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    origin: 'Original OpenAI built-in ImageGen output',
  }
}))

const manifest = {
  version: 1,
  landscapes,
  characterRigs: Object.keys(heroes),
  characterPoses,
  objectKeys: objectArtKeys,
  objectLabels: Object.fromEntries(objectArtKeys.map(key => [key, objectLabel(key)])),
}

await writeFile(new URL('manifest.json', artDir), JSON.stringify(manifest, null, 2) + '\n')
console.log(landscapes.length + ' landscapes, ' + Object.keys(heroes).length + ' model sheets, ' + objectArtKeys.length + ' teaching illustrations')
