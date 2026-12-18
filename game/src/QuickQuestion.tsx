import { useEffect, useState } from 'react'
import { playRandomCheer, playSfx, speakArabicPrompt } from './audio-director'
import { ObjectArt } from './ObjectArt'
import type { Activity } from './schema'
import { GoldCoinIcon } from './ShopArt'
import type { Settings } from './store'

const n = (i: number) => i.toLocaleString('ar-EG')

export function QuickQuestion({
  activity,
  doneToday,
  maxPerDay,
  rewardGold,
  settings,
  onCorrect,
  onSkip,
}: {
  activity: Activity
  doneToday: number
  maxPerDay: number
  rewardGold: number
  settings: Settings
  onCorrect: () => void
  onSkip: () => void
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'try-again' | 'solved'>('idle')

  useEffect(() => {
    setSelectedId(null)
    setStatus('idle')
  }, [activity.id])

  const correctId = activity.answer[0]

  function choose(id: string) {
    if (status === 'solved') return
    setSelectedId(id)
    if (id === correctId) {
      setStatus('solved')
      playSfx('correct', settings)
      if (!settings.quiet) playRandomCheer(settings)
      onCorrect()
    } else {
      setStatus('try-again')
      playSfx('try-again', settings)
    }
  }

  return (
    <section className="roomQuickCard" aria-label="سؤال موجة السريع">
      <div className="roomQuickCard__head">
        <div>
          <small>سؤال موجة السريع ({n(Math.min(doneToday + (status === 'solved' ? 0 : 1), maxPerDay))} / {n(maxPerDay)})</small>
          <h3>{activity.prompt}</h3>
        </div>
        <div className="roomQuickCard__headBtns">
          <button
            type="button"
            className="roomPillBtn"
            onClick={() => {
              playSfx('tap', settings)
              speakArabicPrompt(activity.prompt, settings)
            }}
          >
            اقرأ لي
          </button>
          <button
            type="button"
            className="roomPillBtn roomPillBtn--ghost"
            onClick={() => {
              playSfx('tap', settings)
              onSkip()
            }}
          >
            تخطّ
          </button>
        </div>
      </div>

      {activity.display && activity.display.length > 0 && (
        <div className="roomQuickCard__display">
          {activity.display.map(d => (
            <span key={d.id} className="roomQuickCard__displayItem">
              {d.art && <ObjectArt art={d.art} className="roomQuickCard__art" />}
              {d.text && <strong>{d.text}</strong>}
            </span>
          ))}
        </div>
      )}

      <div className="roomQuickCard__choices" role="group" aria-label="خيارات الإجابة">
        {activity.items.map(item => {
          const isChosen = selectedId === item.id
          const isRight = status === 'solved' && item.id === correctId
          const isGentleRetry = status === 'try-again' && isChosen
          return (
            <button
              key={item.id}
              type="button"
              className={
                'roomChoiceBtn' +
                (isRight ? ' roomChoiceBtn--ok' : '') +
                (isGentleRetry ? ' roomChoiceBtn--retry' : '')
              }
              disabled={status === 'solved'}
              onClick={() => choose(item.id)}
            >
              {item.art && <ObjectArt art={item.art} className="roomQuickCard__art" />}
              {item.text && <span>{item.text}</span>}
            </button>
          )
        })}
      </div>

      {status === 'try-again' && (
        <div className="roomQuickCard__feedback roomQuickCard__feedback--hint" role="status">
          <strong>محاولة لطيفة! جرّب مرّة أخرى:</strong>
          <p>{activity.hint || 'تأمّل الخيارات بهدوء وستصل للإجابة الصحيحة!'}</p>
        </div>
      )}

      {status === 'solved' && (
        <div className="roomQuickCard__feedback roomQuickCard__feedback--ok" role="status">
          <div className="roomQuickCard__winRow">
            <strong>أحسنت يا بطل!</strong>
            <span className="roomGoldBadge">
              <GoldCoinIcon size={15} /> +{n(rewardGold)} ذهب
            </span>
          </div>
          {activity.explanation && <p>{activity.explanation}</p>}
          <button
            type="button"
            className="roomActionPrimary"
            onClick={() => {
              playSfx('tap', settings)
              onSkip()
            }}
          >
            العودة إلى غرفة موجة
          </button>
        </div>
      )}
    </section>
  )
}
