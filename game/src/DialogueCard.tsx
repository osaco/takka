import { Character } from './Character'
import type { DialogueResolution } from './dialogue-engine'

const speakerNames = {
  mowja: 'موجة',
  nuqta: 'نقطة',
  addoud: 'عدّود',
} as const

export type DialogueChoiceSelection = {
  id: string
  setTags?: readonly string[]
  clearTags?: readonly string[]
}

export function DialogueBanner({
  resolution,
  activeTags,
  onSelectChoice,
  skin,
  pet,
  compact = false,
}: {
  resolution: DialogueResolution
  activeTags?: ReadonlySet<string>
  onSelectChoice?: (choice: DialogueChoiceSelection) => void
  skin?: string | null
  pet?: string | null
  compact?: boolean
}) {
  return (
    <aside
      className={'dialogueBanner' + (compact ? ' dialogueBanner--compact' : '')}
      data-point={resolution.pointId}
      data-variant={resolution.variantId}
      dir="rtl"
      aria-label={`رسالة ${speakerNames[resolution.speaker]}`}
    >
      <div className="dialogueBanner__avatar" aria-hidden="true">
        <Character hero={resolution.speaker} pose={resolution.mood} skin={skin} pet={pet} />
      </div>
      <div className="dialogueBanner__content">
        <span className="dialogueBanner__speaker">{speakerNames[resolution.speaker]}</span>
        <p className="dialogueBanner__text">{resolution.text}</p>
        {onSelectChoice && resolution.choices.length > 0 && (
          <div className="dialogueBanner__choices" role="group" aria-label="اختر ما تفضّله">
            {resolution.choices.map(choice => {
              const picked = Boolean(choice.setTags?.length && choice.setTags.every(tag => activeTags?.has(tag)))
              return (
                <button
                  key={choice.id}
                  type="button"
                  className={'dialogueBanner__choiceBtn' + (picked ? ' is-picked' : '')}
                  aria-pressed={picked}
                  onClick={() => onSelectChoice({ id: choice.id, setTags: choice.setTags, clearTags: choice.clearTags })}
                >
                  {choice.label}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </aside>
  )
}
