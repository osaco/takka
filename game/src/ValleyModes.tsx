import {useEffect,useState} from 'react'
import {Character} from './Art'
import {playCompanionVoice,playCrystalCount,playGirlVoice,playSfx,speakArabicPrompt,stopGirlVoice,subscribeSpeaking} from './audio-director'
import type {GirlVoiceId} from './audio-director'
import {DrawingNotebook} from './DrawingNotebook'
import type {EconomyState} from './gems-store'
import {MiniGameHub} from './minigames/components/MiniGameHub'
import type {GameResult} from './minigames/core/types'
import {ShopItemArt} from './ShopArt'
import type {Settings} from './store'
import './valley-modes.css'

const n=(i:number)=>i.toLocaleString('ar-EG')

/* ------------------------------------------------------------------ */
/* 1. مختبر الزيتون والكسور (التوزيع المتساوي مع الباقي + تلوين الكسر) */
/* ------------------------------------------------------------------ */
const oliveRounds=[
  {total:7,baskets:3,hint:'كل سلة تأخذ حبّتين ويبقى حبّة واحدة خارج السلال.'},
  {total:8,baskets:2,hint:'وزّع ثماني حبّات بالتساوي على سلّتين.'},
  {total:10,baskets:3,hint:'كل سلة تأخذ ثلاث حبّات ويبقى حبّة واحدة.'},
  {total:9,baskets:4,hint:'ضع حبّتين في كل سلة ولاحظ كم يبقى خارجها.'},
  {total:12,baskets:4,hint:'اثنتا عشرة حبّة على أربع سلال دون باقٍ.'},
  {total:11,baskets:5,hint:'لكل سلة حبّتان ويبقى حبّة واحدة.'},
]

const fractionRounds=[
  {num:1,den:2,label:'نصف (١/٢)'},
  {num:2,den:3,label:'ثلثان (٢/٣)'},
  {num:3,den:4,label:'ثلاثة أرباع (٣/٤)'},
  {num:2,den:5,label:'خمسان (٢/٥)'},
  {num:5,den:6,label:'خمسة أسداس (٥/٦)'},
  {num:3,den:8,label:'ثلاثة أثمان (٣/٨)'},
]

export function OliveFractionLab({settings,onWin}:{settings:Settings;onWin?:()=>void}){
  const [tab,setTab]=useState<'olive'|'fraction'>('olive')
  const [talking,setTalking]=useState(false)
  useEffect(()=>subscribeSpeaking(setTalking),[])

  const [oIdx,setOIdx]=useState(0)
  const oRound=oliveRounds[oIdx]
  const [counts,setCounts]=useState<number[]>(()=>Array(oRound.baskets).fill(0))
  const placed=counts.reduce((a,b)=>a+b,0)
  const remaining=oRound.total-placed
  const expectedPerBasket=Math.floor(oRound.total/oRound.baskets)
  const expectedRem=oRound.total%oRound.baskets
  const oliveSolved=remaining===expectedRem && counts.every(c=>c===expectedPerBasket)

  function loadOlive(next:number){
    const r=oliveRounds[next]
    setOIdx(next)
    setCounts(Array(r.baskets).fill(0))
    playSfx('tap',settings)
  }

  function addOlive(bIdx:number){
    if(remaining<=0)return
    const next=counts.map((c,i)=>i===bIdx?c+1:c)
    setCounts(next)
    const nextRem=oRound.total-next.reduce((a,b)=>a+b,0)
    const solved=nextRem===expectedRem && next.every(c=>c===expectedPerBasket)
    if(solved){
      playSfx('scale-balance',settings)
      onWin?.()
      if(!settings.quiet)void playGirlVoice('mode-olive-win',settings)
    }else{
      playSfx('drag-drop',settings)
    }
  }

  function removeOlive(bIdx:number){
    if(counts[bIdx]<=0)return
    setCounts(counts.map((c,i)=>i===bIdx?c-1:c))
    playSfx('drag-pick',settings)
  }

  const [fIdx,setFIdx]=useState(0)
  const fRound=fractionRounds[fIdx]
  const [shaded,setShaded]=useState<boolean[]>(()=>Array(fRound.den).fill(false))
  const shadedCount=shaded.filter(Boolean).length
  const fractionSolved=shadedCount===fRound.num

  function loadFraction(next:number){
    const r=fractionRounds[next]
    setFIdx(next)
    setShaded(Array(r.den).fill(false))
    playSfx('tap',settings)
  }

  function toggleSlice(idx:number){
    const next=shaded.map((v,i)=>i===idx?!v:v)
    setShaded(next)
    const total=next.filter(Boolean).length
    if(total===fRound.num){
      playSfx('correct',settings)
      onWin?.()
      if(!settings.quiet)void playGirlVoice('mode-fraction-win',settings)
    }else if(next[idx]){
      playCrystalCount(total,settings)
    }else{
      playSfx('tap',settings)
    }
  }

  return <div className="arenaStage">
    <div className="modeTabs" role="group" aria-label="اختر النشاط">
      <button type="button" aria-pressed={tab==='olive'} onClick={()=>{playSfx('tap',settings);setTab('olive')}}>توزيع الزيتون</button>
      <button type="button" aria-pressed={tab==='fraction'} onClick={()=>{playSfx('tap',settings);setTab('fraction')}}>تلوين الكسور</button>
    </div>

    {tab==='olive'?<div className="modeBody">
      <div className="labCoach">
        <Character hero="addoud" pose={oliveSolved?'celebrating':'pointing'} talking={talking}/>
        <p>{oliveSolved
          ?`رائع! في كل سلة ${n(expectedPerBasket)} حبّات، والباقي خارج السلال ${n(expectedRem)}.`
          :`وزّع ${n(oRound.total)} حبّات زيتون بالتساوي على ${n(oRound.baskets)} سلال. اضغط على السلة لإضافة حبّة.`}</p>
      </div>
      <div className="oliveTray" aria-label={`الزيتون المتبقي خارج السلال: ${n(remaining)}`}>
        <span>خارج السلال: <strong>{n(remaining)}</strong></span>
        <div className="oliveDots" aria-hidden="true">
          {Array.from({length:remaining},(_,i)=><i key={i} className="oliveDot"/>)}
        </div>
      </div>
      <div className="basketGrid">
        {counts.map((c,i)=><div key={i} className={'basketCard'+(oliveSolved?' solved':'')}>
          <button type="button" className="basketBtn" disabled={remaining<=0} aria-label={`أضف حبّة زيتون إلى السلة ${n(i+1)}`} onClick={()=>addOlive(i)}>
            <span className="basketTitle">سلة {n(i+1)}</span>
            <span className="basketOlives" aria-hidden="true">
              {Array.from({length:c},(_,j)=><i key={j} className="oliveDot oliveDot--in"/>)}
            </span>
            <strong>{n(c)}</strong>
          </button>
          <button type="button" className="miniRemove" disabled={c<=0} aria-label={`أعد حبّة من السلة ${n(i+1)}`} onClick={()=>removeOlive(i)}>−١</button>
        </div>)}
      </div>
      <p className="modeStatus" role="status">{oliveSolved?'توزيع متساوٍ بالكامل!':`في السلال ${n(placed)} · متبقّي ${n(remaining)}`}</p>
      <div className="modeActions">
        <button type="button" onClick={()=>loadOlive(oIdx)}>إعادة</button>
        <button type="button" className="primary" onClick={()=>loadOlive((oIdx+1)%oliveRounds.length)}>جولة أخرى</button>
      </div>
    </div>:<div className="modeBody">
      <div className="labCoach">
        <Character hero="nuqta" pose={fractionSolved?'celebrating':'explaining'} talking={talking}/>
        <p>{fractionSolved
          ?`أحسنت! لوّنتَ ${n(fRound.num)} من أصل ${n(fRound.den)} أجزاء متساوية (${fRound.label}).`
          :`لوّن ${fRound.label} بالضغط على الأجزاء المتساوية أدناه.`}</p>
      </div>
      <div className="fractionBar" role="group" aria-label={`شريط الكسر المقسّم إلى ${n(fRound.den)} أجزاء`}>
        {shaded.map((on,i)=><button key={i} type="button" className={'fractionSlice'+(on?' lit':'')}
          aria-pressed={on} aria-label={`الجزء ${n(i+1)} من ${n(fRound.den)}`}
          onClick={()=>toggleSlice(i)}>{on?'★':n(i+1)}</button>)}
      </div>
      <p className="modeStatus" role="status">المُلوّن الآن: <strong>{n(shadedCount)} / {n(fRound.den)}</strong> {fractionSolved?'· مطابق تمامًا!':''}</p>
      <div className="modeActions">
        <button type="button" onClick={()=>loadFraction(fIdx)}>مسح</button>
        <button type="button" className="primary" onClick={()=>loadFraction((fIdx+1)%fractionRounds.length)}>كسر آخر</button>
      </div>
    </div>}
  </div>
}

/* ------------------------------------------------------------------ */
/* 2. ورشة الإيقاع والمقاطع الصوتية                                   */
/* ------------------------------------------------------------------ */
const rhythmWords: { word: string; parts: string[]; voiceId: GirlVoiceId }[] = [
  {word:'بَيْتُ',parts:['بَيْـ','تُ'],voiceId:'rhythm-bayt'},
  {word:'قَمَرُ',parts:['قَـ','مَـ','رُ'],voiceId:'rhythm-qamar'},
  {word:'زَيْتُونُ',parts:['زَيْـ','تُو','نُ'],voiceId:'rhythm-zaytun'},
  {word:'فَانُوسُ',parts:['فَـا','نُو','سُ'],voiceId:'rhythm-fanus'},
  {word:'مَدْرَسَةُ',parts:['مَـدْ','رَ','سَـ','ةُ'],voiceId:'rhythm-madrasa'},
  {word:'بُرْتُقَالُ',parts:['بُـرْ','تُـ','قَـا','لُ'],voiceId:'rhythm-burtuqal'},
  {word:'مِنَارَةُ',parts:['مِـ','نَـا','رَ','ةُ'],voiceId:'rhythm-minara'},
]

export function RhythmLab({settings,onWin}:{settings:Settings;onWin?:()=>void}){
  const [idx,setIdx]=useState(0)
  const [taps,setTaps]=useState(0)
  const [status,setStatus]=useState<'idle'|'ok'|'try'>('idle')
  const [pulse,setPulse]=useState(false)
  const [talking,setTalking]=useState(false)
  useEffect(()=>subscribeSpeaking(setTalking),[])
  const item=rhythmWords[idx]

  function tapDrum(){
    if(taps>=5)return
    const next=taps+1
    setTaps(next)
    setStatus('idle')
    playCrystalCount(next,settings)
    if(!settings.quiet){
      setPulse(false)
      window.requestAnimationFrame(()=>setPulse(true))
    }
  }

  function check(){
    if(taps===item.parts.length){
      setStatus('ok')
      playSfx('correct',settings)
      onWin?.()
      if(!settings.quiet)void playGirlVoice('mode-rhythm-win',settings)
    }else{
      setStatus('try')
      playSfx('try-again',settings)
    }
  }

  function nextWord(i:number){
    setIdx(i);setTaps(0);setStatus('idle')
    playSfx('tap',settings)
    if(!settings.quiet)void playGirlVoice(rhythmWords[i].voiceId,settings)
  }

  return <div className="arenaStage">
    <div className="modeBody">
      <div className="labCoach">
        <Character hero="mowja" pose={status==='ok'?'celebrating':status==='try'?'encouraging':'listening'} talking={talking}/>
        <p>{status==='ok'
          ?`رائع! كلمة «${item.word}» تتكوّن من ${n(item.parts.length)} مقاطع صوتية.`
          :status==='try'
            ?`جرّب النطق ببطء مرة أخرى؛ نقرتَ ${n(taps)}، انقر مرّة لكل مقطع صوتي.`
            :`استمع للكلمة ثم انقر على طبلة الفانوس بعدد مقاطعها الصوتية.`}</p>
      </div>
      <div className="rhythmWordRow">
        <div className="rhythmWord" aria-live="polite">{item.word}</div>
        <button type="button" className="rhythmListenBtn" aria-label={`استمع لكلمة ${item.word}`} onClick={()=>void playGirlVoice(item.voiceId,settings)}>استمع للكلمة</button>
      </div>
      {status==='ok'&&<div className="syllableRow" aria-label="المقاطع الصوتية">
        {item.parts.map((p,i)=><span key={i} className="syllableChip">{p}</span>)}
      </div>}
      <button type="button" className={'drumBtn'+(pulse&&!settings.quiet?' pulse':'')} onAnimationEnd={()=>setPulse(false)} onClick={tapDrum}>
        انقر للمقطع ({n(taps)})
      </button>
      <div className="modeActions">
        <button type="button" onClick={()=>{playSfx('tap',settings);setTaps(0);setStatus('idle')}}>صفّر النقرات</button>
        <button type="button" className="primary" disabled={taps===0} onClick={check}>تحقّق</button>
        <button type="button" onClick={()=>nextWord((idx+1)%rhythmWords.length)}>كلمة أخرى</button>
      </div>
    </div>
  </div>
}

/* ------------------------------------------------------------------ */
/* 3. لغز الفانوس اليومي                                              */
/* ------------------------------------------------------------------ */
const riddles=[
  {q:'في الجسر ٣ فوانيس زرقاء وفانوسان ذهبيان. إذا أضفنا فانوسًا ذهبيًا واحدًا، كم يصبح مجموع الفوانيس؟',options:['٥','٦','٧'],answer:1,hint:'اجمع ٣ + ٢ + ١.'},
  {q:'نمط الألوان على المنارة: أزرق، أصفر، أخضر، أزرق، أصفر، … ما اللون التالي؟',options:['أخضر','أزرق','أصفر'],answer:0,hint:'النمط يتكرر كل ثلاثة ألوان.'},
  {q:'مع موجة ١٠ بلّورات، أعطت عدّود ٤ منها. كم بلّورة بقيت مع موجة؟',options:['٥','٦','٧'],answer:1,hint:'ابدأ من ١٠ وانزل ٤ خطوات.'},
  {q:'أيّ كلمة تبدأ بحرف القمر وتنتهي بنفس الحرف الذي يبدأ به «رمان»؟',options:['قمر','قلم','قطار'],answer:0,hint:'انظر إلى الحرف الأول والأخير.'},
  {q:'إذا كان لكل سلة ٣ برتقالات ولدينا ٤ سلال، كم برتقالة لدينا؟',options:['٧','١٢','١٦'],answer:1,hint:'اجمع ٣ أربع مرات: ٣ + ٣ + ٣ + ٣.'},
  {q:'أنا عدد أكبر من ٧ وأصغر من ١٠، وأنا عدد زوجي. من أنا؟',options:['٨','٩','٦'],answer:0,hint:'الأعداد بين ٧ و١٠ هي ٨ و٩.'},
  {q:'رتّبت نقطة ٣ كتب: الكتاب الأحمر قبل الأزرق، والأخضر بعد الأزرق. أيّ كتاب في الوسط؟',options:['الأحمر','الأخضر','الأزرق'],answer:2,hint:'الترتيب: أحمر ثم أزرق ثم أخضر.'},
  {q:'في البستان ٥ عصافير على غصن، طار منها ٢ ثم جاء ١ جديد. كم عصفورًا الآن؟',options:['٣','٤','٥'],answer:1,hint:'٥ ناقص ٢ يساوي ٣، ثم أضف ١.'},
]

function hashSeed(str:string){
  let h=0
  for(let i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))>>>0
  return h
}

export function DailyRiddle({profileId,day,settings,solvedDays,onSolveDay}:{
  profileId:string; day:string; settings:Settings; solvedDays?:string[]; onSolveDay?:(day:string)=>void
}){
  const key=`takka:riddle:${profileId}:${day}`
  const riddle=riddles[hashSeed(profileId+day)%riddles.length]
  const [localSolved,setLocalSolved]=useState(()=>{try{return localStorage.getItem(key)==='1'}catch{return false}})
  const solved=localSolved||Boolean(solvedDays?.includes(day))
  const [triedWrong,setTriedWrong]=useState(false)

  function pick(i:number){
    if(solved)return
    if(i===riddle.answer){
      setLocalSolved(true);setTriedWrong(false)
      try{localStorage.setItem(key,'1')}catch{/* ignore storage quota */}
      onSolveDay?.(day)
      playSfx('lantern-glow',settings)
      if(!settings.quiet)void playGirlVoice('mode-riddle-win',settings)
    }else{
      setTriedWrong(true)
      playSfx('try-again',settings)
    }
  }

  return <div className="arenaStage">
    <div className="modeBody">
      <div className="riddleHead"><p className="riddleText">{riddle.q}</p><button type="button" className="listen" onClick={()=>{playSfx('tap',settings);speakArabicPrompt(riddle.q,settings)}}>اقرأ لي</button></div>
      <div className="modeTabs" role="group" aria-label="خيارات اللغز">
        {riddle.options.map((opt,i)=><button key={opt} type="button"
          className={solved&&i===riddle.answer?'riddleWin':''}
          disabled={solved} onClick={()=>pick(i)}>{opt}</button>)}
      </div>
      {triedWrong&&!solved&&<p className="modeHint" role="status">تلميح لطيف: {riddle.hint}</p>}
      {solved&&<p className="modeStatus" role="status">★ أضأتَ فانوس لغز اليوم! نلتقي غدًا بلُغز جديد.</p>}
    </div>
  </div>
}

/* ------------------------------------------------------------------ */
/* 4. تحدّي الذاكرة والسرعة الذهنية (جديد — ٥ أسئلة سريعة متنوعة)      */
/* ------------------------------------------------------------------ */
const sprintQuestions=[
  {q:'كم يساوي ٤ + ٥ ؟',options:['٨','٩','١٠'],answer:1},
  {q:'ما الحرف الذي تبدأ به كلمة «زيتون»؟',options:['ر','ز','ذ'],answer:1},
  {q:'كم ضلعًا للمثلث؟',options:['٣','٤','٥'],answer:0},
  {q:'كم يساوي ١٢ − ٥ ؟',options:['٦','٧','٨'],answer:1},
  {q:'أيّ كلمة جمعها «فوانيس»؟',options:['فانوس','منارة','نجم'],answer:0},
]

function QuickSprint({settings,onWin}:{settings:Settings;onWin?:()=>void}){
  const [idx,setIdx]=useState(0)
  const [score,setScore]=useState(0)
  const [finished,setFinished]=useState(false)
  const q=sprintQuestions[idx]

  function choose(i:number){
    const ok=i===q.answer
    if(ok){
      playSfx('correct',settings)
      setScore(s=>s+1)
    }else{
      playSfx('try-again',settings)
    }
    if(idx+1>=sprintQuestions.length){
      setFinished(true)
      playSfx('stage-stamp',settings)
      playCompanionVoice('addoud','win',settings)
      onWin?.()
    }else{
      setIdx(idx+1)
    }
  }

  function reset(){
    playSfx('tap',settings)
    setIdx(0);setScore(0);setFinished(false)
  }

  return <div className="arenaStage">
    <div className="modeBody">
      {finished?<>
        <div className="labCoach">
          <Character hero="addoud" pose="celebrating"/>
          <p>ممتاز! أنهيتَ سباق العقل وحصلتَ على {n(score)} من {n(sprintQuestions.length)} إجابات صحيحة!</p>
        </div>
        <div className="modeActions"><button type="button" className="primary" onClick={reset}>العب جولة جديدة</button></div>
      </>:<>
        <p className="modeStatus">سؤال {n(idx+1)} من {n(sprintQuestions.length)} · النقاط: {n(score)}</p>
        <div className="riddleHead"><p className="riddleText">{q.q}</p><button type="button" className="listen" onClick={()=>{playSfx('tap',settings);speakArabicPrompt(q.q,settings)}}>اقرأ لي</button></div>
        <div className="modeTabs" role="group" aria-label="خيارات السباق">
          {q.options.map((opt,i)=><button key={opt} type="button" onClick={()=>choose(i)}>{opt}</button>)}
        </div>
      </>}
    </div>
  </div>
}

/* ------------------------------------------------------------------ */
/* 5. ألبوم ملصقات دفتر موجة                                          */
/* ------------------------------------------------------------------ */
const stickers=[
  {id:'crystal',title:'بلّورة الجسر',note:'تضيء الطريق عند أوّل خطوة.',art:'sparks-bubbles'},
  {id:'lantern',title:'فانوس المكتبة',note:'يحفظ حكايات الحروف الجميلة.',art:'sparks-gold'},
  {id:'seedling',title:'شتلة السماء',note:'تنمو بالماء واللطف كل يوم.',art:'sparks-olive'},
  {id:'gear',title:'ترس الورشة',note:'يبني الجسور بالقياس والنظام.',art:'explorer-hat'},
  {id:'star',title:'نجمة المرصد',note:'تلمع كلما راجعتَ دروسك.',art:'star-crown'},
  {id:'olive',title:'غصن الزيتون',note:'رمز الخير والتوزيع العادل.',art:'theme-orchard'},
  {id:'orange',title:'برتقالة البستان',note:'حلوة مثل صفوف الضرب المتساوية.',art:'theme-sunset'},
  {id:'lighthouse',title:'منارة الساحل',note:'تهدي السفن بنور الإتقان.',art:'lighthouse-cape'},
]

export function StickerAlbum({openedCount,doneCount,settings}:{openedCount:number;doneCount:number;settings:Settings}){
  const unlocked=Math.min(stickers.length,1+openedCount+Math.floor(doneCount/5))
  const [active,setActive]=useState<string|null>(null)

  return <div className="arenaStage">
    <div className="modeBody">
      <p>افتح الصندوق اليومي أو أكمل ٥ مستويات لفتح ملصق جديد في دفترك ({n(unlocked)} / {n(stickers.length)}).</p>
      <div className="stickerGrid">
        {stickers.map((s,i)=>{
          const open=i<unlocked
          const selected=active===s.id
          return <button key={s.id} type="button"
            className={'stickerTile'+(open?' open':' locked')+(selected&&!settings.quiet?' hop':'')}
            aria-label={open?`${s.title}: ${s.note}`:`ملصق مقفل: ${s.title}`}
            onClick={()=>{
              if(!open){playSfx('tap',settings);return}
              playSfx('hero-hop',settings)
              setActive(s.id)
            }}>
            <span className="stickerBadge" aria-hidden="true">{open?<ShopItemArt id={s.art} size={36}/>:'؟'}</span>
            <strong>{open?s.title:'ملصق سرّي'}</strong>
          </button>
        })}
      </div>
      {active&&<p className="modeStatus" role="status">{stickers.find(s=>s.id===active)?.title} — {stickers.find(s=>s.id===active)?.note}</p>}
    </div>
  </div>
}

type ModeKey='adventures'|'olive'|'rhythm'|'riddle'|'sprint'|'stickers'|'drawing'

const arenaCards:{key:ModeKey;title:string;subtitle:string;art:string;accent:string}[]=[
  {key:'adventures',title:'مغامرات تِكّة المصغرة',subtitle:'١٠ ألعاب تعليمية عبر ٥ عوالم',art:'sparks-gold',accent:'#f5b452'},
  {key:'olive',title:'مختبر الزيتون والكسور',subtitle:'توزيع متساوٍ وتلوين كسور تفاعلي',art:'sparks-olive',accent:'#7fb32c'},
  {key:'rhythm',title:'ورشة الإيقاع الصوتي',subtitle:'استمع لصوت موجة وقطّع الكلمات',art:'light-bird',accent:'#3f9e3c'},
  {key:'riddle',title:'لغز الفانوس اليومي',subtitle:'تحدّي منطقي يومي بجواهر إضافية',art:'star-crown',accent:'#FFC83D'},
  {key:'sprint',title:'سباق العقل السريع',subtitle:'٥ أسئلة ذكية في الحساب والعربية',art:'xp-boost',accent:'#e9893c'},
  {key:'stickers',title:'ألبوم ملصقات موجة',subtitle:'اجمع أختام وملصقات رحلتك',art:'lighthouse-cape',accent:'#FF765F'},
  {key:'drawing',title:'دفتر التلوين',subtitle:'لوّن صفحات الوادي بألوانك المفضّلة',art:'palette-classic',accent:'#c9922a'},
]

export function ValleyPlayHub({profileId,day,openedCount,doneCount,settings,economy,solvedRiddles,onSolveRiddle,onWorkshopWin,onOpenShop,onCompleteMiniGame}:{
  profileId:string; day:string; openedCount:number; doneCount:number; settings:Settings
  economy?:EconomyState; solvedRiddles?:string[]; onSolveRiddle?:(day:string)=>void; onWorkshopWin?:()=>void; onOpenShop?:()=>void
  onCompleteMiniGame?:(result:GameResult)=>{awardedGems:number;awardedXp:number}
}){
  const [activeMode,setActiveMode]=useState<ModeKey>('adventures')

  function openMode(k:ModeKey){
    stopGirlVoice(settings)
    playSfx('panel-reveal',settings)
    setActiveMode(k)
  }

  return <section className="valleyHub" aria-label="ساحة أطوار اللعب التفاعلية">
    <div className="arenaGrid" role="tablist" aria-label="اختر طور اللعب">
      {arenaCards.map(card=>(
        <button key={card.key} type="button" role="tab" aria-selected={activeMode===card.key}
          className={'arenaCard'+(activeMode===card.key?' is-active':'')}
          style={{'--card-accent':card.accent} as React.CSSProperties}
          onClick={()=>openMode(card.key)}>
          <span className="arenaCard__art"><ShopItemArt id={card.art} size={50}/></span>
          <span className="arenaCard__text">
            <strong>{card.title}</strong>
            <small>{card.subtitle}</small>
          </span>
        </button>
      ))}
    </div>

    {activeMode==='adventures'&&<MiniGameHub economy={economy} settings={settings} onCompleteGame={onCompleteMiniGame}/>}
    {activeMode==='olive'&&<OliveFractionLab settings={settings} onWin={onWorkshopWin}/>}
    {activeMode==='rhythm'&&<RhythmLab settings={settings} onWin={onWorkshopWin}/>}
    {activeMode==='riddle'&&<DailyRiddle profileId={profileId} day={day} settings={settings} solvedDays={solvedRiddles} onSolveDay={onSolveRiddle}/>}
    {activeMode==='sprint'&&<QuickSprint settings={settings} onWin={onWorkshopWin}/>}
    {activeMode==='stickers'&&<StickerAlbum openedCount={openedCount} doneCount={doneCount} settings={settings}/>}
    {activeMode==='drawing'&&economy&&<DrawingNotebook profileId={profileId} economy={economy} settings={settings} onOpenShop={onOpenShop}/>}
  </section>
}
