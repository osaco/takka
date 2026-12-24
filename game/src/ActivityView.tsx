import { useLayoutEffect, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { ObjectArt, objectLabel } from './ObjectArt'
import { selectionLimit } from './engine'
import type { ActivityScene, SceneItem } from './engine'
import './activity.css'

export type ActivitySfxKind = 'tap' | 'count' | 'drag-pick' | 'drag-drop'

export type ActivityViewProps = {
  scene: ActivityScene
  selection: readonly number[]
  onSelectionChange: (selection: number[]) => void
  disabled?: boolean
  quiet?: boolean
  readChoiceText?: boolean
  onPlayAudio?: (id: string) => void
  onSfx?: (kind: ActivitySfxKind, step?: number) => void
}

function pulseHaptic(ms: number, quiet?: boolean) {
  if (quiet || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate(ms)
  } catch { /* ignore unsupported platforms */ }
}

const arabicNumber = new Intl.NumberFormat('ar-EG', { useGrouping: false })
const positionLabel = (index: number) => arabicNumber.format(index + 1)

function itemLabel(item: SceneItem, index: number) {
  const art = objectLabel(item.art)
  const labels = art && item.count ? Array.from({ length: item.count }, () => art) : [art]
  return [item.text, ...labels].filter(Boolean).join('، ') || (item.count === undefined
    ? `العنصر ${positionLabel(index)}` : arabicNumber.format(item.count))
}

export function MathText({text}:{text?:string}){
  return text?.split(/([٠-٩()□]+(?:\s*[÷×+−=<>^]\s*[٠-٩()□]+)+)/u).map((part,i)=>
    i%2?<bdi key={i} dir="ltr" style={{unicodeBidi:'isolate-override'}}>{part.split(/(\^[٠-٩]+)/u).map((v,j)=>j%2?<sup key={j}><span className="powerWord">أس </span>{v.slice(1)}</sup>:v)}</bdi>:part)
}

export function ItemContent({ item }: { item: SceneItem }) {
  const count = item.count ?? 1
  return <>
    {item.art && <span className={`activity-item-art${count > 1 ? ' activity-item-group' : ''}`}>
      {Array.from({ length: count }, (_, index) => <span key={index} className="activity-object" style={{ '--object-step': index } as CSSProperties}>
        <ObjectArt art={item.art} />
      </span>)}
    </span>}
    {item.text && <span className="activity-item-text" dir={/^[٠-٩□ ×÷+=−/()→]+$/.test(item.text)?"ltr":"auto"}><MathText text={item.text}/></span>}
    {!item.art && !item.text && item.count !== undefined && <span className="activity-item-text">{arabicNumber.format(count)}</span>}
  </>
}

function ItemList({ items, className = '', onPlayAudio }: {
  items: readonly SceneItem[]
  className?: string
  onPlayAudio?: (id: string) => void
}) {
  if (!items.length) return null
  return <ul className={`activity-item-list ${className}`}>
    {items.map((item, index) => {
      const voice = item.voice
      const name = itemLabel(item, index)
      return <li key={index} className="activity-display-item" style={{ '--item-step': index } as CSSProperties}>
        {voice && onPlayAudio
          ? <button type="button" className="activity-token activity-audio-item" aria-label={`استمع. ${name}`} onClick={() => onPlayAudio(voice)}>
            <ItemContent item={item} />
            <svg aria-hidden="true" viewBox="0 0 24 24" className="activity-play-icon" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z M16 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14" /></svg>
          </button>
          : <span className="activity-static-item" role="img" aria-label={name}><ItemContent item={item} /></span>}
      </li>
    })}
  </ul>
}

export function ActivityView({ scene, selection, onSelectionChange, disabled = false, quiet = false, readChoiceText = false, onPlayAudio, onSfx }: ActivityViewProps) {
  const { kind, display, items } = scene
  const limit = selectionLimit(scene)
  const ordered = kind === 'order' || kind === 'word' || kind === 'match'
  const tray = kind === 'move' || kind === 'build' || kind === 'sort'
  const traySlots = (kind === 'move' || kind === 'build') ? scene.target : undefined
  const optionsGroup = useRef<HTMLDivElement>(null)
  const keyboardMoved = useRef(false)
  const dragIndex = useRef<number | null>(null)

  useLayoutEffect(() => {
    if (!keyboardMoved.current) return
    keyboardMoved.current = false
    const group = optionsGroup.current
    if (!group) return
    const focusTarget = group.querySelector<HTMLButtonElement>('button:not(:disabled)') ?? group
    focusTarget.focus()
  }, [selection])

  function select(index: number, fromDrop = false) {
    if (disabled) return
    const slot = selection.indexOf(index)
    if (slot >= 0) {
      onSfx?.('tap')
      onSelectionChange(kind === 'match' ? selection.slice(0, slot) : selection.filter(value => value !== index))
      return
    }
    const replace = limit === 1 && !ordered && !tray
    if (!replace && selection.length >= limit) return
    const text = items[index].text
    if (readChoiceText && text) onPlayAudio?.(text)
    const next = replace ? [index] : [...selection, index]
    if (kind === 'count') {
      onSfx?.('count', next.length)
      pulseHaptic(12, quiet)
    } else if (fromDrop || tray || ordered) {
      onSfx?.('drag-drop')
      pulseHaptic(14, quiet)
    } else {
      onSfx?.('tap')
      pulseHaptic(8, quiet)
    }
    onSelectionChange(next)
  }

  function options({ hidePlaced = false, className = '', label = 'الاختيارات' }: {
    hidePlaced?: boolean
    className?: string
    label?: string
  } = {}) {
    return <div ref={optionsGroup} tabIndex={-1} role="group" aria-label={label} className={`activity-options ${className}`}>
      {items.map((item, index) => {
        const selected = selection.includes(index)
        if (hidePlaced && selected) return null
        return <button
          key={index} type="button" className="activity-token"
          aria-label={itemLabel(item, index)} aria-pressed={selected}
          disabled={disabled || ((ordered || tray) && !selected && selection.length >= limit)}
          draggable={tray && !disabled}
          onDragStart={event => {
            if (!tray || disabled) return
            dragIndex.current = index
            onSfx?.('drag-pick')
            event.dataTransfer.effectAllowed = 'move'
            event.dataTransfer.setData('text/plain', '')
          }}
          onDragEnd={() => { dragIndex.current = null }}
          onClick={event => {
            keyboardMoved.current = hidePlaced && event.detail === 0
            select(index)
          }}
        ><ItemContent item={item} /></button>
      })}
    </div>
  }

  function placedToken(itemIndex: number, slot: number, description: string) {
    return <button type="button" className="activity-token activity-placed" disabled={disabled}
      aria-label={`${description}. أزل ${itemLabel(items[itemIndex], itemIndex)}`} onClick={event => {
        keyboardMoved.current = event.detail === 0
        select(itemIndex)
      }} key={slot}>
      <ItemContent item={items[itemIndex]} />
    </button>
  }

  function emptySlot(index: number) {
    return <span key={index} role="img" aria-label={`مكان فارغ ${positionLabel(index)}`} className="activity-empty-slot" />
  }

  let body: ReactNode
  if (!scene.hasAnswer) {
    body = <div className="activity-demo">
      <ItemList items={display} onPlayAudio={onPlayAudio} />
      <ItemList items={items} onPlayAudio={onPlayAudio} />
    </div>
  } else if (kind === 'match') {
    body = <>
      <ol className="activity-match-rows" aria-label="الأزواج">
        {Array.from({ length: limit }, (_, index) => {
          const cue = display[index]
          const assigned = selection[index]
          return <li key={index} className={index === selection.length ? 'activity-match-current' : undefined}>
            <span className="activity-match-cue" role="img" aria-label={cue ? itemLabel(cue, index) : `الزوج ${positionLabel(index)}`}>
              {cue ? <ItemContent item={cue} /> : positionLabel(index)}
            </span>
            <span aria-hidden="true" className="activity-match-line" />
            {assigned === undefined ? emptySlot(index) : placedToken(assigned, index, `الزوج ${positionLabel(index)}`)}
          </li>
        })}
      </ol>
      {options({ hidePlaced: true })}
    </>
  } else if (kind === 'order' || kind === 'word') {
    const word = kind === 'word' ? selection.map(itemIndex => items[itemIndex].text ?? '').join('') : ''
    body = <>
      <ItemList items={display} />
      <div role="group" aria-label={kind === 'word' ? 'حروف الكلمة' : 'الترتيب'} className="activity-slots">
        {Array.from({ length: limit }, (_, index) => selection[index] === undefined
          ? emptySlot(index) : placedToken(selection[index], index, `المكان ${positionLabel(index)}`))}
      </div>
      {word && <p className="activity-word" dir="auto" aria-live="polite">{word}</p>}
      {options({ hidePlaced: true, label: kind === 'word' ? 'الحروف' : 'عناصر الترتيب' })}
    </>
  } else if (tray) {
    body = <>
      <ItemList items={display} />
      {options({ hidePlaced: true, label: 'العناصر المتاحة' })}
      <div role="group" aria-label="العناصر الموضوعة" className="activity-tray"
        onDragOver={event => {
          if (!disabled && dragIndex.current !== null) event.preventDefault()
        }}
        onDrop={event => {
          if (disabled || dragIndex.current === null) return
          event.preventDefault()
          select(dragIndex.current, true)
          dragIndex.current = null
        }}>
        <div className="activity-tray-items">
          {Array.from({ length: traySlots ?? Math.max(1, selection.length) }, (_, index) => selection[index] === undefined
            ? emptySlot(index) : placedToken(selection[index], index, 'في المكان المطلوب'))}
        </div>
      </div>
    </>
  } else if (kind === 'pattern') {
    body = <>
      <div className="activity-pattern" role="group" aria-label="بداية النمط">
        <ItemList items={display} />
        {selection.length
          ? <span className="activity-pattern-entry" role="img" aria-label={`العنصر التالي. ${itemLabel(items[selection[0]], selection[0])}`}>
            <ItemContent item={items[selection[0]]} />
          </span>
          : <span className="activity-empty-slot" role="img" aria-label="العنصر التالي">؟</span>}
      </div>
      {options()}
    </>
  } else {
    body = <>
      <ItemList items={display} className={kind === 'compare' ? 'activity-comparison' : ''} />
      {options({ label: kind === 'path' ? 'المسارات' : 'الاختيارات' })}
      {kind === 'count' && <output className="activity-counter" aria-label="عدد العناصر التي لمستها" aria-live="polite">{arabicNumber.format(selection.length)}</output>}
    </>
  }

  return <div className={`activity-body activity-kind-${kind}`} dir="rtl">{body}</div>
}

export default ActivityView
