import {useState} from 'react'
import {ActivityView,MathText} from './ActivityView'
import type {ActivitySfxKind} from './ActivityView'
import {Character} from './Art'
import {playCrystalCount,playGirlVoice,playRandomCheer,playSfx,speakArabicPrompt} from './audio-director'
import {checkAnswer} from './engine'
import type {ActivityScene} from './engine'
import {Icon} from './Icon'
import {GemIcon,HeartIcon} from './ShopArt'
import type {StageReviewRound} from './stage-review'
import type {Settings} from './store'

const n = (i: number) => i.toLocaleString('ar-EG')

export function StageReviewModal({
  round,
  settings,
  skin,
  pet,
  extraHearts,
  onUseExtraHeart,
  onComplete,
  onClose,
}:{
  round: StageReviewRound
  settings: Settings
  skin: string | null
  pet: string | null
  extraHearts: number
  onUseExtraHeart: () => void
  onComplete: (correctCount: number, total: number) => void
  onClose: () => void
}){
  const [idx, setIdx] = useState(0)
  const [selection, setSelection] = useState<number[]>([])
  const [feedback, setFeedback] = useState<'correct' | 'try-again' | null>(null)
  const [hearts, setHearts] = useState(3)
  const [correctCount, setCorrectCount] = useState(0)
  const [done, setDone] = useState(false)

  const current = round.questions[idx]
  const outOfHearts = hearts <= 0 && !done

  const scene: ActivityScene | null = current ? {
    kind: current.activity.kind,
    role: current.activity.role,
    prompt: current.activity.prompt,
    items: current.activity.items.map(({text, art, count, voice}) => ({text, art, count, voice})),
    display: (current.activity.display ?? []).map(({text, art, count, voice}) => ({text, art, count, voice})),
    hasAnswer: current.activity.answer.length > 0,
    audio: current.activity.audio,
    target: current.activity.target,
    hasHint: Boolean(current.activity.hint),
    hint: feedback === 'try-again' ? current.activity.hint : undefined,
    explanation: feedback ? current.activity.explanation : undefined,
  } : null

  function handleSfx(kind: ActivitySfxKind, stepNum?: number){
    if(kind === 'count') playCrystalCount(stepNum ?? 1, settings)
    else playSfx(kind, settings)
  }

  function submit(){
    if(!current || !selection.length || feedback) return
    const ok = checkAnswer(current.activity, selection)
    if(ok){
      setFeedback('correct')
      setCorrectCount(c => c + 1)
      playSfx('lantern-glow', settings)
      playRandomCheer(settings)
    }else{
      setFeedback('try-again')
      setHearts(h => Math.max(0, h - 1))
      playSfx('try-again', settings)
      if(!settings.quiet) void playGirlVoice('coach-try-again', settings)
    }
  }

  function next(){
    playSfx('tap', settings)
    if(idx + 1 >= round.questions.length){
      setDone(true)
      playSfx('stage-stamp', settings)
      onComplete(correctCount, round.questions.length)
      return
    }
    setIdx(idx + 1)
    setSelection([])
    setFeedback(null)
  }

  function restart(){
    playSfx('hero-hop', settings)
    setIdx(0)
    setSelection([])
    setFeedback(null)
    setHearts(3)
    setCorrectCount(0)
    setDone(false)
  }

  return <div className="shopOverlay" role="dialog" aria-modal="true" aria-label={`المراجعة الشاملة — ${round.stageTitle}`}>
    <div className="stageReviewSheet">
      <header className="stageReviewHead">
        <div>
          <small>{round.includesPreviousStage ? 'مراجعة شاملة + أسئلة من المرحلة السابقة' : 'مراجعة شاملة لمستويات المرحلة الخمسة'}</small>
          <h2>{round.stageTitle}</h2>
        </div>
        <div className="heartsRow" aria-label={`القلوب المتبقية ${n(hearts)} من ٣`}>
          {[0, 1, 2].map(i => <HeartIcon key={i} filled={i < hearts} size={22}/>)}
        </div>
        <button type="button" className="shopClose" aria-label="إغلاق المراجعة" onClick={() => { playSfx('tap', settings); onClose() }}>×</button>
      </header>

      {done ? <div className="stageReviewResult">
        <Character hero="mowja" pose="celebrating" skin={skin} pet={pet}/>
        <h3>أحسنت! أتممتَ المراجعة الشاملة</h3>
        <p>أجبتَ إجابات صحيحة على {n(correctCount)} من أصل {n(round.questions.length)} أسئلة.</p>
        <div className="stageReviewBadges">
          <span className="gemCounter"><GemIcon size={16}/> +٢٥ جوهرة</span>
          <span className="xpBadge">+٨٠ XP خبرة</span>
        </div>
        <button type="button" className="primary" onClick={onClose}>العودة للخريطة ★</button>
      </div> : outOfHearts ? <div className="stageReviewResult">
        <Character hero="mowja" pose="encouraging" skin={skin} pet={pet}/>
        <h3>انتهت القلوب الثلاثة!</h3>
        <p>لا بأس يا بطل — كل خطأ يعلّمنا أكثر. يمكنك الإعادة مجانًا أو استخدام قلب احتياطي من المتجر.</p>
        <div className="stageReviewActions">
          {extraHearts > 0 && <button type="button" className="primary" onClick={() => {
            onUseExtraHeart()
            setHearts(1)
            setSelection([])
            setFeedback(null)
            playSfx('unlock', settings)
          }}>استخدم قلبًا احتياطيًا ({n(extraHearts)})</button>}
          <button type="button" className="lightBtn" onClick={restart}>إعادة جولة المراجعة</button>
        </div>
      </div> : current && scene ? <div className="stageReviewBody">
        <div className="stageReviewMeta">
          <span>سؤال {n(idx + 1)} من {n(round.questions.length)} · {current.lessonTitle}</span>
          {current.fromPreviousStage && <span className="prevStageTag">تثبيت من: {current.stageTitle}</span>}
        </div>
        <div className="progress"><i style={{width: `${((idx + 1) / round.questions.length) * 100}%`}}/></div>
        <p className="prompt">
          <MathText text={scene.prompt}/>
          {!settings.muted && settings.voice > 0 && <button type="button" className="readAloudBtn" onClick={() => speakArabicPrompt(scene.prompt, settings)}><Icon name="sound" size={16}/> اقرأ لي</button>}
        </p>
        <ActivityView
          key={`${current.lessonId}-${current.activity.id}-${idx}`}
          scene={scene}
          selection={selection}
          disabled={Boolean(feedback)}
          onSelectionChange={setSelection}
          readChoiceText={false}
          onPlayAudio={() => {}}
          onSfx={handleSfx}
        />
        {feedback && <aside role="status" className={'feedback ' + (feedback === 'correct' ? 'good' : 'teach')}>
          <strong>{feedback === 'correct' ? 'ممتاز!' : 'لنتعلّم معًا'}</strong>
          {scene.explanation && <p><MathText text={scene.explanation}/></p>}
        </aside>}
        <div className="controls">
          {feedback ? <button type="button" className="primary" onClick={next}>{idx + 1 >= round.questions.length ? 'إنهاء المراجعة ★' : 'السؤال التالي'}</button>
            : <button type="button" className="primary" disabled={!selection.length} onClick={submit}>تحقّق</button>}
        </div>
      </div> : null}
    </div>
  </div>
}
