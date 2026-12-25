import { stageFor } from './stages'
import { Character, ChapterSeal, Landscape, ObjectArt } from './Art'
import type { Lesson } from './schema'
import { StoryEffect, storyEffectIds } from './StoryEffect'
import './comic.css'

const propsByStation: Record<string, string> = {
  'count-to-five': 'crystal',
  'find-ba': 'book',
  'hear-home': 'bridge',
  'drying-water': 'paper-wet',
  'return-salam': 'bridge',
  'repeat-pattern': 'lamp',
  'ba-through-word': 'book',
  'hear-door-window': 'door',
  'light-and-shadow': 'lamp',
  'show-gratitude': 'book',
  'compare-groups': 'cup',
  'read-ba-vowels': 'book',
  'hear-plant-words': 'leaf',
  'plants-need-water': 'seedling-drooped',
  'kind-to-animals': 'nest',
  'assemble-five': 'box',
  'read-ba-family-words': 'box',
  'measure-with-units': 'square',
  'read-ta-tha': 'book',
  'subtract-count': 'box',
  'read-words-with-al': 'lamp',
  'group-ten': 'book',
  'read-place-words': 'book',
  'share-equally': 'ring',
  'understand-short-note': 'lamp',
}

const chapterProps = { 1: 'crystal', 2: 'lamp', 3: 'seedling' }
const propDetails: Record<string, 'star-log' | 'tokens' | 'lit-lantern'> = {
  'group-ten': 'star-log',
  'share-equally': 'tokens',
  'understand-short-note': 'lit-lantern',
}

function VistaInk({ chapter }: { chapter: Lesson['chapter'] }) {
  return (
    <svg className="story-comic__vista-ink" viewBox="0 0 480 260" preserveAspectRatio="none" focusable="false">
      <g fill="currentColor">
        {chapter === 1 && <>
          <path d="M0 256v-34q30-17 30-52q16 18 8 44q21-12 31-36q8 25-11 44q22-4 47 4q-31 18-47 34Z" />
          <path d="M480 31V0h-55q7 24 30 34q-3 8-7 12q22 1 32-15Z" />
        </>}
        {chapter === 2 && <>
          <path d="M0 0h480v12q-63 20-98 14q48-6 70-17H40q26 15 92 21Q57 37 0 15Z" />
          <path d="M0 260v-26q32-12 45-8q17 5 24 12q13-5 38 1l-20 21Z" />
        </>}
        {chapter === 3 && <>
          <path d="M0 244q13-25 24-20q4 8-2 21q19-26 30-21q5 8-8 20q27-12 40 2l-15 14H0Z" />
          <path d="M480 216q-20-10-31 6q-10-14-24-8q-4 11 8 28q-16-9-24-5q-4 8 8 23h63Z" />
        </>}
      </g>
      <g className="story-comic__vista-dust" fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M37 70h12m-6-6v12m378 104h9m-4.5-4.5v9m-354-83h.1m350-34h.1m-20 92h.1" />
        <path d="M16 23h19m-19 0v13m448 198h-18m18 0v-13" strokeWidth="1.5" />
      </g>
    </svg>
  )
}

function PanelInk({ kind }: { kind: 'portrait' | 'action' }) {
  return (
    <svg className="story-comic__panel-ink" viewBox="0 0 220 124" preserveAspectRatio="none" focusable="false">
      {kind === 'portrait' ? (
        <g fill="currentColor">
          <path d="M0 3l64 12L0 9Zm0 23 38 7L0 30Zm0 71 52-20L0 101Zm220-75-54 22 54-17Zm0 72-43-13 43 19Zm0 20-73-19 73 23Z" />
          <path d="M21 48l2.2 5.8 5.8 2.2-5.8 2.2L21 64l-2.2-5.8L13 56l5.8-2.2Zm167 7 1.5 3.5 3.5 1.5-3.5 1.5L188 65l-1.5-3.5-3.5-1.5 3.5-1.5Z" />
        </g>
      ) : (
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <path d="M14 32l23 10m-13-22 24 15m-25 63 25-16M196 31l-17 10m-1-21-14 15m32 70-22-13M65 109l11-8m81 7-9-9" />
          <path d="M47 51l2 4 4 2-4 2-2 4-2-4-4-2 4-2Zm122 9 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" />
        </g>
      )}
    </svg>
  )
}

export function StoryComic({ lesson, outcome, applied, quiet = false, talking = false }: { lesson: Lesson; outcome: boolean; applied: boolean; quiet?: boolean; talking?: boolean }) {
  const lit = outcome && applied
  const pose = !outcome ? 'dialogue' : lit ? 'celebrating' : 'encouraging'
  const actionArt = propsByStation[lesson.id] ?? chapterProps[lesson.chapter]
  const showEffect = lit && storyEffectIds.includes(lesson.id)
  return (
    <div
      className={'storyArt story-comic' + (lit ? ' lit' : '')}
      data-chapter={lesson.chapter}
      data-shot={outcome ? (lit ? 'result' : 'rest') : 'opening'}
      data-reveal={quiet ? undefined : 'staged'}
      aria-hidden="true"
    >
      <div className="story-comic__vista story-comic__pane">
        <Landscape chapter={lesson.chapter} stageIndex={stageFor(lesson)?.index} complete={lit} />
        <div className="story-comic__distance" />
        <VistaInk chapter={lesson.chapter} />
        <div className="story-comic__seal"><ChapterSeal chapter={lesson.chapter} /></div>
        <div className="story-comic__traveler">
          <Character hero={lesson.hero} pose={pose} talking={talking} />
        </div>
      </div>
      <div className="story-comic__portrait story-comic__pane" data-hero={lesson.hero}>
        <PanelInk kind="portrait" />
        <div className="story-comic__closeup">
          <Character hero={lesson.hero} pose={pose} talking={talking} />
        </div>
      </div>
      <div className="story-comic__action story-comic__pane" data-effect-visible={showEffect}>
        <PanelInk kind="action" />
        {showEffect ? <StoryEffect lessonId={lesson.id} /> : (
          <div className="story-comic__prop" data-detail={propDetails[lesson.id]}>
            <ObjectArt art={actionArt} />
            {propDetails[lesson.id] === 'tokens' && <ObjectArt art={actionArt} />}
            {propDetails[lesson.id] === 'star-log' && (
              <svg className="story-comic__prop-star" viewBox="0 0 96 96" focusable="false">
                <path d="m55 38 4 6 7 1-5 5 1 7-7-4-6 4 1-7-5-5 7-1Z" fill="#f6be77" stroke="#725075" strokeWidth="1.7" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
