import { useEffect, useState, type CSSProperties } from 'react'
import { Character, Landscape, type Hero } from './Art'
import type { Stage } from './stages'
import './stage-scene.css'

const locations = [
  'crystals', 'lanterns', 'sprouts', 'gears', 'stars',
  'olives', 'oranges', 'bunting', 'droplets', 'beacon',
]

const guides: Hero[] = [
  'mowja', 'nuqta', 'mowja', 'addoud', 'nuqta',
  'aamer', 'mowja', 'nuqta', 'aamer', 'nuqta',
]

const pieces = [
  [11, 16, -22], [32, 31, 19], [77, 16, -15], [92, 27, 24],
  [14, 77, -17], [86, 73, 22], [52, 12, 14], [8, 48, -34], [93, 49, 32],
]

const arabicNumber = new Intl.NumberFormat('ar', { numberingSystem: 'arab' })

export function StageScene({ stage, cleared, quiet }: { stage: Stage; cleared: boolean; quiet: boolean }) {
  const [replay, setReplay] = useState(0)
  const [playing, setPlaying] = useState(!quiet)
  useEffect(()=>{
    if(quiet || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false)
      return
    }
    setPlaying(true)
    const timer = window.setTimeout(()=>setPlaying(false),3200)
    return ()=>window.clearTimeout(timer)
  },[stage.index,cleared,quiet,replay])
  const guide = guides[stage.index] ?? 'mowja'

  return (
    <section className="stageScene" data-cleared={cleared} data-quiet={quiet || !playing}
      data-location={locations[stage.index]}>
      <div className="stageScene__art" aria-hidden="true" key={`${stage.index}-${cleared}-${replay}`}>
        <Landscape chapter={stage.chapter} stageIndex={stage.index} complete={cleared} />
        <div className="stageScene__wash" />
        <div className="stageScene__halo" />
        <div className="stageScene__rays" />
        <div className="stageScene__ribbon" />
        {pieces.map(([x, y, angle], index) => (
          <span className="stageScene__piece" key={x} style={{
            '--x': `${x}%`, '--y': `${y}%`, '--angle': `${angle}deg`, '--delay': `${index * 55}ms`,
          } as CSSProperties} />
        ))}
        <div className="stageScene__guide">
          <Character hero={guide} pose={cleared ? 'surprised' : 'walk'} className="stageScene__firstPose" />
          <Character hero={guide} pose={cleared ? 'celebrating' : 'pointing'} className="stageScene__lastPose" />
        </div>
      </div>
      <div className="stageScene__text">
        <p className="stageScene__label">المرحلة {arabicNumber.format(stage.index + 1)} · {cleared ? 'اكتملت المرحلة' : 'الصفّ '+arabicNumber.format(stage.grade)} · {stage.landmark}</p>
        <h1>{stage.title}</h1>
        <p>{cleared ? `أحسنت! أكملت جميع المحطّات وحصلت على ختم «${stage.seal}».` : stage.description}</p>
      </div>
      <div className="sceneActions">
      <button type="button" className="sceneGo" onClick={()=>{
        setPlaying(false)
        const next=document.querySelector<HTMLElement>('.stageStamp button') ?? document.querySelector<HTMLElement>('.trail .current button, .trail .node:enabled') ?? document.querySelector<HTMLElement>('.atlasTabs [aria-current]')
        next?.focus({preventScroll:true})
        next?.scrollIntoView({block:'center'})
      }}>متابعة</button>
      {playing ? <button type="button" className="stageScene__replay" onClick={()=>setPlaying(false)}>تخطّي المشهد</button> : !quiet && <button className="stageScene__replay" type="button" onClick={() => setReplay(value => value + 1)}>
        <span aria-hidden="true">↻</span> إعادة المشهد
      </button>}
      </div>
    </section>
  )
}
