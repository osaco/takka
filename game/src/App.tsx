import type {CSSProperties} from 'react'
import {MathText} from './ActivityView'
import {lazy, Suspense} from 'react'
const Workshop = import.meta.env.MODE==='grades' ? lazy(()=>import('./Workshop')) : null
const TeachingLab = import.meta.env.MODE==='grades' ? lazy(()=>import('./TeachingLab')) : null
import {SchoolDesk,SchoolReport,SchoolEntry} from './SchoolDesk'
import {createLearningState} from './engine'
import {StageScene} from './StageScene'
import {Daily} from './Daily'
import {MathModel} from './MathModel'
import './journey.css'
import './living-experience.css'
import './ui-polish.css'
import {PlayGuide} from './PlayGuide'
import {StoryComic} from './StoryComic'
import {AtlasSeal,Passport,stageStyle} from './Atlas'
import {stages,stageFor,stageCount} from './stages'
import type {Stage} from './stages'
import './atlas.css'
import {useEffect,useRef,useState} from 'react'
import {lessons} from './lessons'
import type {Lesson} from './schema'
import {Character,Landscape} from './Art'
import {ActivityView} from './ActivityView'
import type {ActivitySfxKind} from './ActivityView'
import {advanceSession,currentScene,dismissSession,dueReviews,nextReviewDay,lessonStatus,setSelection,startSession,submitAnswer,useHint} from './engine'
import type {LearningState,SessionMode} from './engine'
import {domainNames,opening,roles} from './copy'
import {commitSave,empty,importCopies,loadSave,localDay,newProfile,parseBackup,MAX_BACKUP_BYTES,SAVE_KEY} from './store'
import type {Save, Settings} from './store'
import {speak,stopVoice} from './voice'
import {consequenceVoiceId,isThemePlaying,musicLevel,playCrystalCount,playGirlVoice,playRandomCheer,playSfx,setAdaptiveMusicState,setEnglishListeningMode,setMusicDucked,speakArabicPrompt,stopGirlVoice,stopMusic,stopEffects,storyVoiceId,subscribeSpeaking,subscribeTheme,syncMusic,toggleThemeSong} from './audio-director'
import {applyDialogueChoiceTags,buildDialogueTags} from './dialogue-engine'
import {resolveDialogue} from './dialogue-scripts'
import {DialogueBanner} from './DialogueCard'
import type {DialogueChoiceSelection} from './DialogueCard'
import {stopPacingBeat,trailLitPercent} from './level-flow'
import {Icon} from './Icon'
import {Balance,Lanterns} from './ValleyGames'
const ValleyPlayHub = lazy(() => import('./ValleyModes').then(m => ({default: m.ValleyPlayHub})))
import {recordMiniGameCompletion} from './minigames/progression/takka-bridge'
import type {GameResult} from './minigames/core/types'
import {SplashLoader} from './SplashLoader'
import {awardGoldWithKey,GOLD_RATES,hasPendingRoomAttention} from './care-store'
const RoomScreen = lazy(() => import('./RoomScreen').then(m => ({default: m.RoomScreen})))
import {LoadoutBadges,SideShopDock,TakkaShopModal,TakkaShopPanel} from './TakkaShop'
import {StageReviewGate,StoryCutscene} from './StoryCutscene'
import {ChestModal} from './ChestModal'
import type {ChestRewardCard} from './ChestModal'
import './playful-theme.css'
import './playful-theme-screens.css'
import './forest-theme.css'
import './shop-chest-refresh.css'
const SchoolPortal = lazy(() => import('./SchoolPortal').then(m => ({default: m.SchoolPortal})))
import {StageReviewModal} from './StageReviewModal'
import {buildStageReviewRound} from './stage-review'
import type {StageReviewRound} from './stage-review'
import {GemIcon,GoldCoinIcon,HeartIcon,XpShieldIcon} from './ShopArt'
import {
  ACHIEVEMENTS,
  achievementValue,
  activeDaysInWeek,
  aggregateMetricForPeriod,
  claimableLevels,
  computeStreakDays,
  consumeStreakShieldIfNeeded,
  computeTotalXp,
  dailyQuestsFor,
  domainToQuestMetric,
  isoWeekKey,
  levelFromXp,
  loadEconomy,
  MONTHLY_CHALLENGES,
  monthKey,
  recordDayMetric,
  rewardFirstTryCorrect,
  rewardLessonCompletion,
  saveEconomy,
  sparksPaletteFor,
  STREAK_MILESTONES,
  WEEKLY_CHEST_DAYS_TARGET,
  WEEKLY_QUESTS,
  XP_RATES,
} from './gems-store'
import type {EconomyState,ShopCategory} from './gems-store'
import './design/tokens.css'
import './design/takka-world.css'
import {WorldIcon} from './design/WorldIcon'

type Screen='home'|'map'|'play'|'family'|'school'|'schoolPlay'|'room'
type HomeTab='journey'|'workshops'|'schoolPortal'|'shop'
const num=(n:number)=>n.toLocaleString('ar-EG')
function download(content:string,name:string){const u=URL.createObjectURL(new Blob([content],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)}
const track = 'M100 0 C100 9 0 11 0 20 S100 31 100 40 S0 51 0 60 S100 71 100 80'
const heroNames={mowja:'موجة',nuqta:'نقطة',addoud:'عدّود'}
function read(schoolLessons:Lesson[]){try{return {save:loadSave(localStorage,lessons,schoolLessons),problem:''}}catch{return {save:empty(),problem:'تعذّرت قراءة ملف الحفظ. بقيت البيانات الأصلية في مكانها.'}}}

export function App({schoolLessons=[]}:{schoolLessons?:Lesson[]}){
 const [boot]=useState(()=>read(schoolLessons)), [save,setSave]=useState<Save>(boot.save),[problem,setProblem]=useState(boot.problem)
 const saveRef=useRef(save)
 saveRef.current=save
 const [screen,go]=useState<Screen>('home'),[homeTab,setHomeTab]=useState<HomeTab>('journey'),[stageIndex,setStageIndex]=useState(0),[message,msg]=useState(''),[pname,name]=useState(''),[help,setHelp]=useState(false),[offline,setOffline]=useState(false)
 const [talking,setTalking]=useState(false),[themeOn,setThemeOn]=useState(false),[streak,setStreak]=useState(0),[hopping,setHopping]=useState(false),[comeback,setComeback]=useState(false)
 const [hearts,setHearts]=useState(3)
 const [splashing,setSplashing]=useState(()=>{try{return sessionStorage.getItem('takka:splashed')!=='1'}catch{return true}})
 const [shopOpen,setShopOpen]=useState(false)
 const [shopInitialCat,setShopInitialCat]=useState<ShopCategory|undefined>(undefined),[cutsceneStage,setCutsceneStage]=useState<Stage|null>(null)
 const [chestPopup,setChestPopup]=useState<{title:string;rarityLabel?:string;variant?:'daily'|'weekly';rewards:ChestRewardCard[]}|null>(null)
 const [stageReview,setStageReview]=useState<StageReviewRound|null>(null)
 const file=useRef<HTMLInputElement>(null), head=useRef<HTMLElement>(null), hopTimer=useRef<number|null>(null)
 const usedHintRef=useRef(false), hadMistakeRef=useRef(false), hadMistakeOnActivityRef=useRef(false), noHintRunRef=useRef(0)
 const profile=save.profiles.find(p=>p.id===save.active)!
 const isSchool=screen==='schoolPlay'||screen==='school'
 const school=profile.school??createLearningState(), schoolGrade=profile.schoolGrade??1
 const state=isSchool?school:profile.learning,a=state.active, l=(isSchool?schoolLessons:lessons).find(x=>x.id===a?.lessonId),scene=l?currentScene(state,l):null
 const [day,setDay]=useState(()=>localDay())
 useEffect(()=>{
   const check=()=>setDay(localDay())
   const timer=window.setInterval(check,30000)
   window.addEventListener('focus',check)
   return ()=>{window.clearInterval(timer);window.removeEventListener('focus',check)}
 },[])
 useEffect(()=>subscribeSpeaking(setTalking),[])
 useEffect(()=>subscribeTheme(setThemeOn),[])
 useEffect(()=>()=>{stopMusic();stopEffects();stopVoice();stopGirlVoice()},[])
 const due=screen==='map'||screen==='home'?dueReviews(state,lessons,day):[]
 const done=Object.keys(state.completed).length
 const lastId=state.attempts.filter(item=>item.mode==='lesson').at(-1)?.lessonId
 const recent=lessons.find(item=>item.id===lastId)
 const route=recent?stageFor(recent):stages[0]
 const missing=(level:Lesson)=>!Object.hasOwn(state.completed,level.id)
 const next=route.levels.find(missing)??stages.slice(route.index+1).flatMap(s=>s.levels).find(missing)??lessons.find(missing)
 const grades=['الأول','الثاني','الثالث','الرابع','الخامس','السادس']
 const [gradeChoice,chooseGrade]=useState<number|null>(null)
 const grade=gradeChoice??(l&&!isSchool?stageFor(l).grade:next?stageFor(next).grade:route.grade)
 const [storyPreview,preview]=useState<Lesson|null>(null)
 const recap=useRef<HTMLElement>(null), recapTrigger=useRef<HTMLButtonElement>(null)
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{
   const media=matchMedia('(prefers-reduced-motion: reduce)')
   const update=()=>setReduced(media.matches)
   media.addEventListener('change',update)
   return ()=>media.removeEventListener('change',update)
 },[])
 const setting=save.settings, reducedMotion=reduced||setting.quiet, stage=stages[stageIndex], completed=stageCount(stage,state.completed)
 const economy=loadEconomy(profile.id,profile.economy,profile.learning)
 const activeSparks=sparksPaletteFor(economy.equipped.vfx)
 const openedCount=(profile.opened??[]).length
 const totalXp=computeTotalXp(profile.learning,economy)
 const xpInfo=levelFromXp(totalXp,economy.maxLevelReached??1)
 const extraHearts=economy.inventory?.['extra-heart']??0

 // Count all claimable rewards (daily/weekly/monthly quests, achievements, level-ups, streaks, weekly chest)
 const todayQuests=dailyQuestsFor(profile.id,day)
 const todayStats=economy.dayStats[day]??{lessons:0,correct:0,reviews:0,chests:0,workshops:0}
 const claimedQuestsToday=economy.claimedQuests[day]??[]
 const wk=isoWeekKey(day), mk=monthKey(day)
 const readyDailyCount=todayQuests.filter(q=>!claimedQuestsToday.includes(q.id)&&(todayStats[q.metric]??0)>=q.target).length
 const readyWeeklyCount=WEEKLY_QUESTS.filter(q=>!(economy.claimedWeeklyQuests?.[wk]??[]).includes(q.id)&&aggregateMetricForPeriod(economy,q.metric,d=>isoWeekKey(d)===wk)>=q.target).length
 const readyMonthlyCount=MONTHLY_CHALLENGES.filter(q=>!(economy.claimedMonthlyQuests?.[mk]??[]).includes(q.id)&&aggregateMetricForPeriod(economy,q.metric,d=>monthKey(d)===mk)>=q.target).length
 const readyAchCount=ACHIEVEMENTS.filter(ach=>!(economy.claimedAchievements??[]).includes(ach.id)&&achievementValue(ach.kind,profile.learning,economy,openedCount,xpInfo.level,{today:day,lessonsList:lessons})>=ach.target).length
 const readyLevelCount=claimableLevels(xpInfo.level,economy).length
 const streakDays=computeStreakDays(profile.learning,day,Boolean(economy.activeBoosts?.streakShield))
 const readyStreakCount=STREAK_MILESTONES.filter(m=>streakDays>=m.days&&!(economy.claimedStreakRewards??[]).includes(m.days)).length
 const readyWeeklyChestCount=!(economy.claimedWeeklyChests??[]).includes(wk)&&activeDaysInWeek(profile.learning,day)>=WEEKLY_CHEST_DAYS_TARGET?1:0
 const readyBadgeCount=readyDailyCount+readyWeeklyCount+readyMonthlyCount+readyAchCount+readyLevelCount+readyStreakCount+readyWeeklyChestCount

 useEffect(()=>{
   if(setting.quiet||setting.muted){stopVoice();stopGirlVoice();stopEffects();stopMusic()}
 },[setting.quiet,setting.muted])
 function persist(nextSave:Save){
   if(problem)return false
   try{
     const committed=commitSave(localStorage,saveRef.current,nextSave)
     saveRef.current=committed
     setSave(committed)
     return true
   }catch{
     setProblem('تعذّر حفظ آخر خطوة. قد تكون الذاكرة ممتلئة أو تغيّر الملف في نافذة أخرى. يمكنك تنزيل نسختك الحالية.')
     return false
   }
 }
 function updateProfile(fields:Partial<typeof profile>){
   const cur=saveRef.current
   return persist({...cur,profiles:cur.profiles.map(p=>p.id===cur.active?{...p,...fields}:p)})
 }
 function updateEconomy(next:EconomyState,learningOverride?:LearningState){
   const targetLearning=learningOverride??profile.learning
   const nextLvl=levelFromXp(computeTotalXp(targetLearning,next),next.maxLevelReached??1).level
   const withFloor:EconomyState={...next,maxLevelReached:Math.max(next.maxLevelReached??1,nextLvl)}
   const saved=saveEconomy(profile.id,withFloor)
   updateProfile({economy:saved})
 }
 function consumeExtraHeart(){
   const inv={...(economy.inventory??{})}
   const count=inv['extra-heart']??0
   if(count<=0)return false
   inv['extra-heart']=count-1
   updateEconomy({...economy,inventory:inv})
   return true
 }
 function handleDialogueChoice(choice:DialogueChoiceSelection){
  const nextTags=applyDialogueChoiceTags(economy.dialogueTags,choice)
  updateEconomy({...economy,dialogueTags:nextTags})
  playSfx('tap',setting)
 }
 function change(s:LearningState){return updateProfile(isSchool?{school:s}:{learning:s})}
 function stopAllSpeech(){stopVoice();stopGirlVoice(setting)}
 function settings(s:Partial<Settings>){
   const cur=saveRef.current
   const merged={...cur.settings,...s}
   stopVoice();stopGirlVoice(merged);stopEffects()
   if(merged.muted||merged.quiet||(merged.music??0.35)<=0){stopMusic();setThemeOn(false)}
   persist({...cur,settings:merged})
 }
 function voice(...keys:string[]){
   if(setting.quiet||!keys.some(k=>k.startsWith("en.")))return
   stopGirlVoice(setting)
   setMusicDucked(true,setting)
   void speak(keys,setting,()=>msg('تعذّر تشغيل الصوت. حاول الضغط على زر الاستماع.')).finally(()=>setMusicDucked(false,setting))
 }
 function nav(s:Screen){stopAllSpeech();go(s);setHelp(false);preview(null);msg('');window.scrollTo(0,0)}
 function selectStage(value:Stage){playSfx('tap',setting);setStageIndex(value.index);chooseGrade(value.grade);preview(null);stopAllSpeech()}
 function map(){
   playSfx('hero-hop',setting)
   if(isSchool){nav('school');return}
   const chosen=stages.filter(s=>s.grade===gradeChoice)
   const target=chosen.find(s=>s.levels.some(missing))??chosen[0]
   selectStage(l?stageFor(l):target??(next?stageFor(next):route))
   nav('map')
 }
 function begin(lesson:Lesson,mode:SessionMode='lesson'){if(a&&a.lessonId!==lesson.id){msg('أكمل المحطة المفتوحة أولًا. مكانك محفوظ.');return}
 playSfx('tap',setting)
 setStreak(0)
 setHearts(3)
 setComeback(false)
 usedHintRef.current=false
 hadMistakeRef.current=false
 hadMistakeOnActivityRef.current=false
 noHintRunRef.current=0
 if(!a){const s=startSession(state,lesson,day,mode);if(!s.active||!change(s))return}
 if(isSchool){nav('schoolPlay');return}
 setStageIndex(stageFor(lesson).index);chooseGrade(stageFor(lesson).grade);nav('play')}
 const hopFrame=useRef<number>(0)
 useEffect(()=>{
   setHopping(false)
   return ()=>{
     if(hopTimer.current)window.clearTimeout(hopTimer.current)
     if(hopFrame.current)window.cancelAnimationFrame(hopFrame.current)
   }
 },[screen,setting.quiet])
 function triggerHop(){
   playSfx('hero-hop',setting)
   if(setting.quiet)return
   setHopping(false)
   if(hopTimer.current)window.clearTimeout(hopTimer.current)
   if(hopFrame.current)window.cancelAnimationFrame(hopFrame.current)
   hopFrame.current=window.requestAnimationFrame(()=>{
     setHopping(true)
     hopTimer.current=window.setTimeout(()=>setHopping(false),540)
   })
 }
 function step(){
   if(!l||!a)return
   hadMistakeOnActivityRef.current=false
   setComeback(false)
   playSfx(a.phase==='consequence'&&a.applied&&a.mode==='lesson'?'unlock':'tap',setting)
   const wasMastered=lessonStatus(state,l).mastered
   let s=advanceSession(state,l,day)
   if(s.active?.phase==='finished'){
     s=dismissSession(s)
     if(change(s)){
       if(isSchool)nav('school');else{setStageIndex(stageFor(l).index);nav('map')}
     }
     return
   }
   if(change(s)&&s.active?.phase==='consequence'&&s.active.applied){
     const route=isSchool?schoolLessons.filter(x=>x.id.slice(0,-1)===l.id.slice(0,-1)):stageFor(l).levels
     const stamped=!state.completed[l.id]&&route.length===5&&route.every(x=>s.completed[x.id])
     const nowMastered=lessonStatus(s,l).mastered
     playSfx(stamped?'stage-stamp':'lesson-complete',setting)
     let {next:nextEco}=rewardLessonCompletion(economy,day,l.id,{
       isReview:a.mode==='review',
       stamped,
       noHint:!usedHintRef.current,
       perfect:!usedHintRef.current&&!hadMistakeRef.current,
       newlyMastered:!wasMastered&&nowMastered,
     })
     nextEco=awardGoldWithKey(nextEco,day,`lesson:${l.id}`,GOLD_RATES.lessonComplete).next
     if(stamped)nextEco=awardGoldWithKey(nextEco,day,`stamp:${l.id}`,GOLD_RATES.stageStamp).next
     updateEconomy(nextEco,isSchool?profile.learning:s)
     if(stamped&&!isSchool)setCutsceneStage(stageFor(l))
   }
 }
 useEffect(()=>{const listen=(e:StorageEvent)=>{if(e.key===SAVE_KEY){try{const loaded=loadSave(localStorage,lessons,schoolLessons);saveRef.current=loaded;setSave(loaded);go('home');stopAllSpeech()}catch{setProblem('تغيّر ملف الحفظ وتعذّرت قراءته.')}}};window.addEventListener('storage',listen);return ()=>window.removeEventListener('storage',listen)},[])
 useEffect(()=>{if('serviceWorker' in navigator)navigator.serviceWorker.ready.then(()=>setOffline(true));},[])
 useEffect(()=>{head.current?.focus({preventScroll:true})},[screen])
 useEffect(()=>{if(storyPreview)recap.current?.focus()},[storyPreview])
 useEffect(()=>{
   if(setting.muted||setting.quiet||musicLevel(setting)<=0){setEnglishListeningMode(false,setting);stopMusic();setThemeOn(false);return}
   if(screen==='family'){setEnglishListeningMode(false,setting);stopMusic();setThemeOn(false);return}
   if(screen==='home'){
     setEnglishListeningMode(false,setting)
     if(homeTab==='workshops'){
       if(!isThemePlaying())syncMusic('minigames',setting)
     }else if(!isThemePlaying()){stopMusic();setThemeOn(false)}
     return
   }
   const isEnglishListening=(screen==='play'||screen==='schoolPlay')&&a?.phase==='activity'&&Boolean(scene?.audio?.startsWith('en.'))
   const activeChapter=(l?l.chapter:stage.chapter) as 1|2|3
   const intensity=a?.phase==='consequence'&&a.applied?'celebrate':streak>=2||scene?.role==='APPLY'?'bright':a?.phase==='activity'?'focused':'calm'
   setAdaptiveMusicState(activeChapter,intensity,setting)
   setEnglishListeningMode(isEnglishListening,setting)
   setThemeOn(false)
   syncMusic(screen==='room'?'room':'valley',setting)
 },[screen,homeTab,a?.phase,a?.applied,a?.index,scene?.audio,scene?.role,streak,l?.chapter,stage.chapter,setting.muted,setting.quiet,setting.music])

 const homeTags=buildDialogueTags({learning:state,economy,stages,lessons,day,dueCount:due.length,profileId:profile.id})
 const homeDialogue=resolveDialogue('home.greeting',homeTags,{count:due.length||done,lesson:l?.title??''})
 const mapTags=buildDialogueTags({learning:state,economy,stages,lessons,day,activeStage:stage,dueCount:due.length,profileId:profile.id})
 const mapDialogue=resolveDialogue('map.arrival',mapTags,{stage:stage.title,landmark:stage.landmark})
 const playTags=buildDialogueTags({
   learning:state,economy,stages,lessons,day,activeLesson:l,role:scene?.role,streak,comeback,
   hasHintVisible:Boolean(scene?.hint),perfectSoFar:!hadMistakeRef.current&&!usedHintRef.current,profileId:profile.id,
 })
 const playDialogue=resolveDialogue('play.bark',playTags)
 const consolation=resolveDialogue('play.consolation',playTags).text
 const line=a?.phase==='story'?l?.story:a?.phase==='consequence'?(a.applied?l?.consequence:consolation):scene?.prompt
 useEffect(()=>{
   if((screen==='play'||screen==='schoolPlay')&&line&&!setting.quiet){
     if(a?.phase==='story'&&l){
       playSfx('panel-reveal',setting)
       const sv=storyVoiceId(l.id)
       if(sv){void playGirlVoice(sv,setting);return ()=>stopAllSpeech()}
     }
     if(a?.phase==='consequence'&&a.applied&&l){
       const cv=consequenceVoiceId(l.id)
       if(cv){void playGirlVoice(cv,setting);return ()=>stopAllSpeech()}
     }
     if(a?.phase==='activity'&&(scene?.role==='INTRODUCE'||scene?.role==='MODEL')&&!scene.audio){
       void playGirlVoice('coach-model',setting)
       return ()=>stopAllSpeech()
     }
     if(a?.phase==='activity'&&scene?.audio)voice(scene.audio)
   }
   return stopAllSpeech
 },[screen,a?.id,a?.phase,a?.index,line,setting.quiet,setting.muted,setting.voice])
 useEffect(()=>{if(screen!=='map'||setting.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const cur=document.querySelector('.trail .current'),old=cur?.previousElementSibling?.querySelector('.nodeSeal'),avatar=cur?.querySelector('.nodeSeal svg');if(!old||!avatar)return;const b=old.getBoundingClientRect(),c=avatar.getBoundingClientRect();const animation=avatar.animate([{transform:'translate('+(b.x-c.x)+'px,'+(b.y-c.y)+'px)'},{transform:'translate(0,0)'}],{duration:700,easing:'ease-out'});return ()=>animation.cancel()},[screen,stageIndex,done,setting.quiet])
 const listen=(...keys:string[])=>keys.some(k=>k.startsWith("en."))&&<button className="listen" aria-label="أعد الاستماع" onClick={()=>voice(...keys)}><Icon name="sound" size={19}/> استمع</button>
 const readAloud=(text:string,label='اقرأ لي')=>!setting.muted&&setting.voice>0&&<button type="button" className="readAloudBtn" aria-label={label} onClick={()=>speakArabicPrompt(text,setting)}><Icon name="sound" size={16}/> {label}</button>
 function openChest(){
   if(day!==localDay()){setDay(localDay());return}
   if(profile.opened?.includes(day)) return
   const nextEco=recordDayMetric(economy,day,'chests',1,15,XP_RATES.dailyChest,Math.round(15*GOLD_RATES.gemRewardMultiplier))
   if(updateProfile({opened:[...(profile.opened??[]),day],economy:saveEconomy(profile.id,nextEco)})){
     setChestPopup({
       title:'صندوق الكنز اليومي',
       rarityLabel:'نادر',
       variant:'daily',
       rewards:[
         {kind:'gems',amount:'+١٥',title:'جواهر ضوء'},
         {kind:'xp',amount:`+${num(XP_RATES.dailyChest)} XP`,title:'نقاط خبرة'},
         {kind:'star',amount:'+١ ★',title:'نجمة جديدة'},
       ],
     })
   }
 }
 function handleSolveRiddle(riddleDay:string){
   const cur=economy.solvedRiddles??[]
   if(cur.includes(riddleDay))return
   const nextEco=recordDayMetric({...economy,solvedRiddles:[...cur,riddleDay]},day,'workshops',1,8,XP_RATES.riddle,Math.round(8*GOLD_RATES.gemRewardMultiplier))
   updateEconomy(nextEco)
 }
 function handleWorkshopWin(){
   const nextEco=recordDayMetric(economy,day,'workshops',1,4,XP_RATES.workshop,Math.round(4*GOLD_RATES.gemRewardMultiplier))
   updateEconomy(nextEco)
 }
 function handleMiniGameComplete(result:GameResult){
   const {next,awardedGems,awardedXp}=recordMiniGameCompletion(economy,day,result)
   updateEconomy(next)
   return {awardedGems,awardedXp}
 }
 function handleActivitySfx(kind:ActivitySfxKind,stepNum?:number){
   if(kind==='count')playCrystalCount(stepNum??1,setting)
   else playSfx(kind,setting)
 }
 function handleToggleTheme(){
   stopAllSpeech()
   const playingNow=toggleThemeSong(setting)
   setThemeOn(playingNow)
 }
 const daily=<Daily key={profile.id+day} learning={state} day={day} opened={profile.opened??[]} onOpen={openChest}/>
 const brand=<span className="brand"><img src="./world/mowja-idle.webp" alt=""/><b>تِكّة</b></span>
 return <div className={'app '+(setting.quiet?'quiet':'')} data-motion={reducedMotion?'reduced':undefined} data-theme={economy.equipped.theme}>{splashing&&<SplashLoader reducedMotion={reducedMotion} onDone={()=>{try{sessionStorage.setItem('takka:splashed','1')}catch{/* ignore */}setSplashing(false)}}/>}<header className="top"><button className="brandBtn" onClick={()=>{playSfx('tap',setting);nav('home')}} aria-label="الرئيسية">{brand}</button><span className="region">عالم تِكّة</span><div className="topHud"><button type="button" className="gemBtn" aria-label={`المتجر والمهام، رصيدك ${num(economy.gems)} جوهرة`} onClick={()=>{playSfx('shop-open',setting);setShopOpen(true)}}><GemIcon size={22}/> <span>{num(economy.gems)}</span></button><button type="button" className="goldHeaderBtn" aria-label={`بيت موجة، رصيدك ${num(economy.gold??0)} ذهب`} onClick={()=>{playSfx('coin-collect',setting);nav('room')}}><GoldCoinIcon size={22}/> <span>{num(economy.gold??0)}</span></button></div></header>
 <main tabIndex={-1} ref={head}>
 {problem&&<div className="alert" role="alert">{problem} <button onClick={()=>{try{download(localStorage.getItem(SAVE_KEY)??JSON.stringify(save),'takka-recovery.json')}catch{download(JSON.stringify(save),'takka-recovery.json')}}}>تنزيل نسخة للاستعادة</button><button onClick={()=>location.reload()}>إعادة فتح</button></div>}
 {screen==='home'&&<><section className="hero"><Landscape chapter={1} variant="hero"/><div className="heroShade"/><div className="heroText"><span className="eyebrow"><Icon name="star" size={16}/> مغامرة تعليمية للأطفال</span><h1>تِكّة <em>والضوء</em></h1><p>العب وتعلّم مع موجة في جسر البلور ومكتبة الفوانيس وبستان السحاب. اجمع النجوم والأختام وارتقِ بمغامرتك.</p><div className="actions"><button className="primary heroCta" onClick={()=>{if(a&&l)begin(l);else map()}}>{a||done?'تابع المغامرة':'ابدأ المغامرة'} <Icon name="back"/></button></div><div className="heroAudio"><button type="button" className="audioPill" aria-pressed={themeOn} disabled={setting.muted||setting.quiet||!musicLevel(setting)} onClick={handleToggleTheme}><Icon name="sound" size={16}/> {themeOn?'إيقاف أغنية تكة':'أغنية تكة'}</button><button type="button" className="audioPill" onClick={()=>{triggerHop();void playGirlVoice('welcome',setting)}}><Icon name="star" size={16}/> ترحيب موجة</button></div></div><div className="heroFriend"><button type="button" className={'mowjaHouseCta takka-hoppable'+(!reducedMotion&&hopping?' is-hopping':'')} onClick={()=>{triggerHop();playSfx('panel-reveal',setting);nav('room')}}><Icon name="home" size={20}/> بيت موجة{hasPendingRoomAttention(economy,profile.id,day)&&<span className="mowjaRoomDot" aria-hidden="true"/>}</button></div><span className="sceneTag"><i/> جسر البلور</span></section>
 {schoolLessons.length>0&&<SchoolEntry grade={schoolGrade} state={school} lessons={schoolLessons} day={day} enter={()=>{playSfx('hero-hop',setting);nav('school')}}/>}
 <section className="panel homeBelow">
  <DialogueBanner resolution={homeDialogue} activeTags={homeTags} skin={economy.equipped.skin} pet={economy.equipped.pet} onSelectChoice={handleDialogueChoice}/>
  <div className="xpStrip" role="region" aria-label={`المستوى ${num(xpInfo.level)} — ${xpInfo.title}`}>
   <XpShieldIcon level={xpInfo.level} size={40}/>
   <div className="xpStrip__info">
    <div className="xpStrip__row"><strong>المستوى {num(xpInfo.level)} · {xpInfo.title}</strong><span>{num(xpInfo.currentXp)} / {num(xpInfo.nextLevelXp)} XP</span></div>
    <div className="questBar"><i style={{width:`${xpInfo.progressPct}%`}}/></div>
   </div>
  </div>
  {homeTab==='journey'&&<>
   {done===0&&!a&&<div className="worldWelcome"><img src="./world/empty-map.webp" alt="" width={553} height={520}/><div><strong>جاهز لأول مغامرة؟</strong><p>اختر صفّك ثم افتح الخريطة. موجة سيرشدك في كل محطة.</p><button type="button" className="primary" onClick={()=>{playSfx('tap',setting);map()}}>إلى الخريطة <Icon name="back"/></button></div></div>}
   <nav className="worldQuick" aria-label="وجهات سريعة">
    <button type="button" className="worldQuick__card worldQuick--games" onClick={()=>{playSfx('tap',setting);setHomeTab('workshops')}}><WorldIcon name="games" size={48}/><span><strong>الألعاب والورش</strong><small>مغامرات ومختبرات ممتعة</small></span></button>
    <button type="button" className="worldQuick__card worldQuick--school" onClick={()=>{playSfx('tap',setting);setHomeTab('schoolPortal')}}><WorldIcon name="lock" size={48}/><span><strong>المدرسة</strong><small>مناهج الصفوف ١ إلى ٦</small></span></button>
   </nav>
   <div className="sectionTitle"><h2>اختر صفّك</h2><span className="badge">{num(done)} من {num(lessons.length)} مستوى</span></div>
   <div className="gradeRail" role="group" aria-label="صفوف التأسيس">{grades.map((title,i)=>
    <button key={title} aria-pressed={grade===i+1} onClick={()=>{playSfx('tap',setting);chooseGrade(i+1)}}>{title}</button>
   )}</div>
   <div className="chapterGrid homeStages">{stages.filter(value=>value.grade===grade).map(value=>(
    <button key={value.index} className="chapterCard" onClick={()=>{selectStage(value);nav('map')}}>
     <span className="thumbnail"><Landscape chapter={value.chapter} stageIndex={value.index}/><AtlasSeal stage={value}/></span>
     <span><small>{num(stageCount(value,state.completed))} من ٥ مستويات</small><strong>{value.title}</strong></span><Icon name="back" size={16}/>
    </button>
   ))}</div>
   {daily}
   <button className="textButton" aria-expanded={help} aria-controls={help?"play-guide":undefined} onClick={()=>{playSfx('tap',setting);setHelp(!help)}}><Icon name="help"/> كيف نلعب؟</button>{help&&<PlayGuide settings={setting}/>}
  </>}
  {homeTab!=='journey'&&<button type="button" className="lightBtn worldBackTab" onClick={()=>{playSfx('tap',setting);setHomeTab('journey')}}><WorldIcon name="back" size={24}/> رجوع للمغامرة</button>}
  {homeTab==='workshops'&&<>
   <Balance key={profile.id} settings={setting}/>
   <Suspense fallback={<div className="panel" style={{padding:'28px',textAlign:'center'}}>جارٍ فتح الورش...</div>}><ValleyPlayHub key={profile.id+'-hub'} profileId={profile.id} day={day} openedCount={openedCount} doneCount={done} settings={setting} solvedRiddles={economy.solvedRiddles} economy={economy} onOpenShop={()=>{setShopInitialCat('drawing');setShopOpen(true)}} onSolveRiddle={handleSolveRiddle} onWorkshopWin={handleWorkshopWin} onCompleteMiniGame={handleMiniGameComplete}/></Suspense>
  </>}
  {homeTab==='schoolPortal'&&<Suspense fallback={<div className="panel" style={{padding:'28px',textAlign:'center'}}>جارٍ فتح المنهاج...</div>}><SchoolPortal settings={setting}/></Suspense>}
  {homeTab==='shop'&&<TakkaShopPanel profileId={profile.id} day={day} learning={profile.learning} openedChestsCount={openedCount} economy={economy} settings={setting} lessonsList={lessons} onUpdate={updateEconomy}/>}
 </section></>}
 {screen==='school'&&<SchoolDesk key={profile.id} profileId={profile.id} state={school} lessons={schoolLessons} grade={schoolGrade} day={day}
   changeGrade={value=>updateProfile({schoolGrade:value})} play={begin} home={()=>nav('home')} onSfx={kind=>playSfx(kind,setting)} onStageTwo={()=>{if(!setting.quiet)void playGirlVoice('stage-two-welcome',setting)}}/>}
 {screen==='map'&&<>
  <StageScene key={stage.index} stage={stage} cleared={completed===5} quiet={setting.quiet}/>
  <section className="panel pathPanel">
   <nav className="tabs atlasTabs" aria-label="مراحل الوادي">{stages.map(value=>(
    <button key={value.index} style={stageStyle(value)} aria-label={value.title} aria-current={stageIndex===value.index?'page':undefined} onClick={()=>selectStage(value)}>
     <AtlasSeal stage={value}/><span>{value.short}</span>
    </button>
   ))}</nav>
   <Lanterns state={state} day={day} due={due.length} settings={setting}/>
   {due.length>0&&!a&&<button className="reviewCard" onClick={()=>begin(due[0],'review')}><Icon name="repeat"/> أضئ فانوسًا · {due[0].title} · {num(due.length)} متبقّية</button>}
   <Passport stage={stage} count={completed} onNext={stages[stage.index+1]?()=>selectStage(stages[stage.index+1]):undefined}/>
   <DialogueBanner resolution={mapDialogue} compact skin={economy.equipped.skin} pet={economy.equipped.pet}/>
   <StageReviewGate stage={stage} completed={completed} includesPrevious={(stage.index+1)%2===0&&stage.index>0} onStartReview={()=>{playSfx('panel-reveal',setting);setStageReview(buildStageReviewRound(stage,stages,state))}} onReplayCutscene={()=>setCutsceneStage(stage)}/>
   <div className="atlasRoute" style={stageStyle(stage)}>
    <div className="sectionTitle"><div><span className="kicker">خريطة المغامرة</span><h2>مستويات المرحلة</h2></div><span className="badge">{num(completed)} / {num(stage.levels.length)}</span></div>
    <div className="stageLandmarkGoal">
      <span>الوجهة: <strong>{stage.landmark}</strong></span>
      <span>{completed===stage.levels.length?'مُضاء بالكامل ★':`متبقّي ${num(stage.levels.length-completed)} محطات`}</span>
    </div>
    {next&&stageFor(next).index!==stage.index&&!isSchool&&<div className="actions"><button type="button" className="lightBtn currentFrontierBtn" onClick={()=>selectStage(stageFor(next))}>انتقل إلى محطتي الحالية ({stageFor(next).short})</button></div>}
    <div className="atlasBoard">
     <svg className="atlasThread" aria-hidden="true" viewBox="0 0 100 85" preserveAspectRatio="none">
      <path className="atlasThreadBed" d={track}/><path className="atlasThreadEdge" d={track}/><path className="atlasThreadGlow" d={track} pathLength={100} strokeDasharray="100" strokeDashoffset={100-trailLitPercent(completed,stage.levels.length)}/><path className="atlasThreadLight" d={track}/>
     </svg>
     <ol className="trail">{stage.levels.map((station,i)=>{
      const ok=Object.hasOwn(state.completed,station.id)
      const available=station.prerequisite.every(id=>Object.hasOwn(state.completed,id))
      const current=available&&station.id===(a?.lessonId??stage.levels.find(missing)?.id)
      const beat=stopPacingBeat(i)
      return <li className={(current?'current ':'')+(ok?'done ':'')+(!available?'locked':'')} key={station.id}>
       <button className="node" disabled={!available||!!a&&!current} onClick={()=>begin(station,ok?'replay':'lesson')}>
        <span className="nodeSeal">{current?<Character hero="mowja" pose="walk" skin={economy.equipped.skin}/>:<Icon name={ok?'check':available?'lantern':'lock'}/>}</span>
        <span className="nodeLabel"><small>{num(i+1)} · {domainNames[station.domain]} <span className="nodeBeat">{beat.label}</span></small><strong>{station.title}</strong><span>{current?'أنت هنا':ok?'اكتملت المحطة':available?beat.guidance:'بعد المحطة السابقة'}</span></span>
       </button>
       {ok&&<button className="storyLink" onClick={event=>{recapTrigger.current=event.currentTarget;playSfx('panel-reveal',setting);preview(station);const sv=storyVoiceId(station.id);if(sv)void playGirlVoice(sv,setting);else voice(station.story)}}>اعرض الحكاية</button>}
      </li>
     })}</ol>
    </div>
   </div>
   {daily}
   {storyPreview&&<aside className="storyRecap" ref={recap} tabIndex={-1} aria-labelledby="story-recap-title">
    <StoryComic lesson={storyPreview} outcome={false} applied={false} quiet={setting.quiet} talking={talking}/>
    <h3 id="story-recap-title">{storyPreview.title}</h3><p>{storyPreview.story}</p>
    <button className="lightBtn" onClick={()=>{preview(null);stopAllSpeech();recapTrigger.current?.focus()}}>إغلاق</button>
   </aside>}
   {a&&l&&<button className="primary" onClick={()=>begin(l)}>تابع المحطة المحفوظة <Icon name="back"/></button>}
  </section>
 </>}
 {(screen==='play'||screen==='schoolPlay')&&l&&a&&<section className="play panel"><div className="playTop"><button className="backBtn" onClick={map}><Icon name="map"/> {isSchool?'دروس صفّي':'الخريطة'}</button><span>{isSchool?'معاينة صفّية':stageFor(l).title} · {domainNames[l.domain]}</span><div className="playTopTools"><div className="heartsRow" role="img" aria-label={`قلوب التشجيع المضيئة ${num(hearts)} من ٣`}>{[0,1,2].map(i=><HeartIcon key={i} filled={i<hearts} size={22}/>)}</div><button type="button" className="playMuteBtn" aria-pressed={setting.muted} aria-label={setting.muted?'تفعيل الصوت':'كتم الصوت'} onClick={()=>settings({muted:!setting.muted})}><Icon name="sound" size={16}/>{setting.muted?'صامت':'صوت'}</button></div></div>
 {a.phase==='activity'&&scene?<>
 {hearts<=0&&<div className="shieldNotice" role="status"><span>درع التعلّم الهادئ نشط — تواصل المحطة مع موجة دون إعادة أو خسارة!</span>{extraHearts>0&&<button type="button" className="lightBtn" onClick={()=>{if(consumeExtraHeart()){setHearts(3);playSfx('heart-restore',setting)}}}>جدّد قلوب التشجيع ({num(extraHearts)})</button>}</div>}
 <div className="progress" role="progressbar" aria-label="تقدّم المحطة" aria-valuemin={0} aria-valuemax={a.queue.length} aria-valuenow={a.index+1}><i style={{width:(a.index+1)/a.queue.length*100+'%'}}/></div>
 <div className="storySparks" role="group" aria-label="أضواء المغامرة"><div className="storySparks__dots" aria-hidden="true">{a.queue.map((id,idx)=><span key={id+'-'+idx} className={'storySparks__dot'+(idx<a.index||(idx===a.index&&a.feedback==='correct')?' lit':'')}/>)}</div>{streak>=2&&<span className="storySparks__streak">★ سلسلة {num(streak)}</span>}</div>
 <div className="teacher"><button type="button" className={'takka-hoppable'+(!reducedMotion&&hopping?' is-hopping':'')} aria-label={`شجّع ${heroNames[l.hero]}`} onClick={triggerHop}><Character hero={l.hero} pose={a.feedback==='try-again'?'encouraging':a.feedback==='correct'?'celebrating':scene.role==='MODEL'?'pointing':scene.role==='INTRODUCE'?'explaining':'listening'} talking={talking} skin={economy.equipped.skin} pet={economy.equipped.pet}/></button><div><small>{heroNames[l.hero]} · {roles[scene.role]}<LoadoutBadges equipped={economy.equipped}/></small><h1>{l.title}</h1></div>{listen(scene.prompt,...(scene.audio?[scene.audio]:[]))}</div>
 <DialogueBanner resolution={playDialogue} compact skin={economy.equipped.skin} pet={economy.equipped.pet}/>
 {(scene.role==='INTRODUCE'||scene.role==='MODEL')&&<div className="coachBanner"><div><strong>شرح خطوة بخطوة مع {heroNames[l.hero]}</strong><span>شاهد المثال أولاً ثم اضغط متابعة لتجرّب بنفسك.</span></div><button type="button" className="coachBtn" onClick={()=>{triggerHop();void playGirlVoice('coach-model',setting)}}><Icon name="sound" size={16}/> اشرح لي</button></div>}
 <p className="prompt"><MathText text={scene.prompt}/>{!scene.audio?.startsWith('en.')&&readAloud(scene.prompt,'اقرأ لي')}</p>{scene.role==='MODEL'&&(isSchool&&TeachingLab?<Suspense fallback={null}><TeachingLab lesson={l} onSfx={kind=>playSfx(kind,setting)}/></Suspense>:<MathModel lessonId={l.id}/>)}<ActivityView key={a.id+'-'+a.index} scene={scene} selection={a.selection} disabled={!!a.feedback} quiet={setting.quiet} onSelectionChange={v=>change(setSelection(state,l,v))} readChoiceText={false} onPlayAudio={id=>voice(id)} onSfx={handleActivitySfx}/>
 {scene.hint&&<aside className="hint"><MathText text={scene.hint}/> {listen(scene.hint)}{readAloud(scene.hint,'اقرأ التلميح')}</aside>}
 {a.feedback&&<aside role="status" className={'feedback '+(a.feedback==='correct'?'good':'teach')}>{a.feedback==='correct'&&!setting.quiet&&<span className="feedback__burst" aria-hidden="true">{activeSparks.map((sp,idx)=><i key={idx} className="feedback__spark" style={{'--sl':sp.sl,'--sx':sp.sx,'--sy':sp.sy,'--sc':sp.sc,'--sd':sp.sd} as CSSProperties}/>)}</span>}<strong>{a.feedback==='correct'?'أحسنت!':'لنتعلّم معًا'}</strong><p><MathText text={scene.explanation}/></p>{a.feedback==='try-again'&&<p>سيتبع ذلك مثال مساعد يقرّب الفكرة بهدوء.</p>}{scene.explanation&&listen(scene.explanation)}</aside>}
 <div className="controls">{a.feedback||!scene.hasAnswer?<button className="primary" onClick={step}>متابعة <Icon name="back"/></button>:<><button className="primary" disabled={!a.selection.length} onClick={()=>{let s=submitAnswer(state,l,day);const fb=s.active?.feedback;if(fb==='try-again'){const sc=currentScene(s,l);if(sc?.hasHint&&!sc.hint){s=useHint(s,l);usedHintRef.current=true}}if(change(s)){if(fb==='correct'){const nextStreak=streak+1;setStreak(nextStreak);playSfx(a.mode==='review'?'lantern-glow':nextStreak>=3?'streak-up':'correct',setting,{streak:nextStreak});let eco=recordDayMetric(economy,day,'correct',1,nextStreak>=3?2:0);eco=recordDayMetric(eco,day,domainToQuestMetric(l.domain),1);if(!scene.hint){noHintRunRef.current+=1;eco=recordDayMetric(eco,day,'noHintStreak',noHintRunRef.current)}else{noHintRunRef.current=0}if(!hadMistakeOnActivityRef.current&&!scene.hint){eco=rewardFirstTryCorrect(eco,day,`${l.id}:${a.queue[a.index]}`).next}if(hadMistakeOnActivityRef.current){setComeback(true);eco={...eco,comebacksTotal:(eco.comebacksTotal??0)+1}}if(a.mode==='review')eco=recordDayMetric(eco,day,'reviews',1,3);eco=awardGoldWithKey(eco,day,`ans:${l.id}:${a.queue[a.index]}`,a.mode==='review'?GOLD_RATES.reviewCorrect:GOLD_RATES.correct).next;eco=consumeStreakShieldIfNeeded(eco,profile.learning,day);updateEconomy(eco,isSchool?profile.learning:s);playRandomCheer(setting)}else if(fb==='try-again'){setComeback(false);hadMistakeRef.current=true;hadMistakeOnActivityRef.current=true;noHintRunRef.current=0;setStreak(0);setHearts(h=>Math.max(0,h-1));playSfx('try-again',setting);if(!setting.quiet)void playGirlVoice('coach-try-again',setting)}}}}>تحقّق <Icon name="check"/></button>{scene.hasHint&&!scene.hint&&<button className="lightBtn" onClick={()=>{usedHintRef.current=true;noHintRunRef.current=0;const s=useHint(state,l);if(change(s)){playSfx('hint',setting);const h=currentScene(s,l)?.hint;if(h)voice(h)}}}>ساعدني <Icon name="help"/></button>}</>}</div></>:<><StoryComic lesson={l} outcome={a.phase==='consequence'} applied={a.applied} quiet={setting.quiet} talking={talking}/><div className="storyBody"><span className="kicker">{a.phase==='story'?'من دفتر موجة':a.applied?'أثر مغامرتك':'استراحة تدريب'}</span><h1>{l.title}</h1><p>{line}</p><div className="actions"><button className="primary" onClick={step}>{a.phase==='story'?'انطلق':'العودة إلى الطريق'} <Icon name="back"/></button>{a.phase==='story'&&storyVoiceId(l.id)&&<button type="button" className="listen" onClick={()=>void playGirlVoice(storyVoiceId(l.id)!,setting)}><Icon name="sound" size={19}/> اسمع الحكاية</button>}{a.phase==='consequence'&&a.applied&&consequenceVoiceId(l.id)&&<button type="button" className="listen" onClick={()=>void playGirlVoice(consequenceVoiceId(l.id)!,setting)}><Icon name="sound" size={19}/> اسمع النتيجة</button>}{line&&listen(line)}{a.phase==='story'&&<button className="textButton" onClick={step}>تخطّ الحكاية</button>}</div></div></>}
 </section>}
 {screen==='family'&&<section className="panel family"><span className="kicker">دفتر الأسرة</span><h1>رحلة {profile.name}</h1><p>تبقى ملفات الأطفال على هذا الجهاز. لا نرسل أسماء أو نتائج إلى خادم.</p>
 <label>ملف الطفل <select value={profile.id} onChange={e=>{persist({...save,active:e.target.value});chooseGrade(null);msg('')}}>{save.profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><form onSubmit={e=>{e.preventDefault();if(save.profiles.length>=64)return msg('امتلأت قائمة الملفات.');const p=newProfile(pname);if(persist({...save,active:p.id,profiles:[...save.profiles,p]})){chooseGrade(null);name('');msg('أُضيف ملف مستقل.')}}}><label>اسم مستعار <input maxLength={32} value={pname} onChange={e=>name(e.target.value)} required/></label><button className="lightBtn">إضافة طفل</button></form>
 {schoolLessons.length>0&&<SchoolReport grade={schoolGrade} profileId={profile.id} state={school} lessons={schoolLessons} day={day}/>}
 {Workshop&&<Suspense fallback={<p>نجهّز دفتر المراجعة…</p>}><Workshop key={profile.id} initialGrade={schoolGrade}/></Suspense>}
 <h2>ماذا تعلّم؟</h2><p>اكتمال المحطة يعني أن الطفل شارك في أنشطتها. يظهر الإتقان بعد أدلة مستقلة في أيام مختلفة، تتضمّن استخدامًا جديدًا للمهارة.</p><div className="records">{lessons.map(x=>{const s=lessonStatus(state,x);const started=s.completed||a?.lessonId===x.id;return <details key={x.id}><summary>{x.title}<span>{s.mastered?'أتقنها':s.completed?'أكمل المحطة':started?'يتعلّم':'لم يبدأ'}</span></summary><p>{x.objective}</p>{s.completed&&<p>موعد التذكّر القادم · {new Intl.DateTimeFormat("ar",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(nextReviewDay(state,x)!+"T00:00:00Z"))}</p>}<p>أدلة مستقلة: {num(s.independent)} · تطبيق في سياق جديد: {num(s.transfer)} · محاولات بتلميح: {num(state.attempts.filter(e=>e.lessonId===x.id&&e.hinted).length)}</p></details>})}</div>
 <h2>الصوت والحركة</h2><label>صوت الراوية والكلمات <input type="range" min="0" max="1" step=".05" value={setting.voice} onChange={e=>settings({voice:+e.target.value})}/></label><label>الموسيقى الخلفية <input type="range" min="0" max="1" step=".05" value={musicLevel(setting)} onChange={e=>settings({music:+e.target.value})}/></label><label>المؤثرات <input type="range" min="0" max="1" step=".05" value={setting.effects} onChange={e=>settings({effects:+e.target.value})}/></label><label><input type="checkbox" checked={setting.muted} onChange={e=>settings({muted:e.target.checked})}/> كتم الصوت</label><label><input type="checkbox" checked={setting.quiet} onChange={e=>settings({quiet:e.target.checked})}/> وضع هادئ · إيقاف الحركة والصوت التلقائي</label>
 <div className="actions"><button type="button" className="lightBtn" disabled={setting.muted||setting.quiet||!musicLevel(setting)} onClick={handleToggleTheme}><Icon name="sound" size={18}/> {themeOn?'إيقاف أغنية تكة':'تشغيل أغنية تكة'}</button></div>
 <h2>النسخة الاحتياطية</h2><p>الاستعادة تضيف ملفات منفصلة وتُبقي الملفات الحالية، وتشمل الجواهر والخبرة والمقتنيات والمهام. خزّن النسخة في مكان خاص.</p><div className="actions"><button className="lightBtn" onClick={()=>download(JSON.stringify(save),'takka-valley-backup.json')}>تنزيل نسخة</button><button className="lightBtn" onClick={()=>file.current?.click()}>استعادة نسخة</button><input type="file" ref={file} hidden accept=".json,application/json" onChange={async e=>{const input=e.currentTarget, f=input.files?.[0];if(!f)return;try{if(f.size>MAX_BACKUP_BYTES)throw Error();const data=parseBackup(await f.text(),lessons,schoolLessons);if(persist(importCopies(save,data))){chooseGrade(null);msg('أضيفت الملفات المستعادة مع الجواهر والخبرة والمقتنيات.')}}catch{msg('تعذّرت الاستعادة. لم تتغيّر الملفات الحالية.')}input.value=''}}/></div><button className="primary" onClick={map}>إلى الرحلة <Icon name="back"/></button></section>}
 {message&&<div role="status" className="notice">{message}<button onClick={()=>msg('')} aria-label="إغلاق">×</button></div>}
 {screen==='room'&&<Suspense fallback={<div className="panel" style={{padding:'28px',textAlign:'center'}}>جارٍ فتح بيت موجة...</div>}><RoomScreen profileId={profile.id} day={day} learning={profile.learning} lessonsList={lessons} economy={economy} settings={setting} onUpdateEconomy={next=>updateEconomy(next)} onBackHome={()=>nav('home')} onGoMap={map} onOpenShop={initialCat=>{setShopInitialCat(initialCat);setShopOpen(true)}}/></Suspense>}
 </main>
 {screen!=='play'&&screen!=='schoolPlay'&&<nav className="worldNav" aria-label="التنقل الرئيسي">
  <button type="button" className="worldNav__item" aria-current={screen==='home'&&homeTab!=='workshops'?'page':undefined} onClick={()=>{playSfx('tap',setting);setHomeTab('journey');nav('home')}}><WorldIcon name="home" size={42}/><span>الرئيسية</span></button>
  <button type="button" className="worldNav__item" aria-current={screen==='map'?'page':undefined} onClick={()=>{playSfx('tap',setting);map()}}><WorldIcon name="map" size={42}/><span>المغامرة</span></button>
  <button type="button" className="worldNav__item" aria-current={screen==='home'&&homeTab==='workshops'?'page':undefined} onClick={()=>{playSfx('tap',setting);setHomeTab('workshops');nav('home')}}><WorldIcon name="games" size={42}/><span>الألعاب</span></button>
  <button type="button" className="worldNav__item" aria-current={shopOpen?'page':undefined} onClick={()=>{playSfx('shop-open',setting);setShopInitialCat(undefined);setShopOpen(true)}}>{readyBadgeCount>0&&<span className="worldNav__badge">{num(readyBadgeCount)}</span>}<WorldIcon name="shop" size={42}/><span>المتجر</span></button>
  <button type="button" className="worldNav__item" aria-current={screen==='family'?'page':undefined} onClick={()=>{playSfx('tap',setting);nav('family')}}><WorldIcon name="family" size={42}/><span>للأسرة</span></button>
 </nav>}
 {(screen==='home'||screen==='map'||screen==='school')&&<SideShopDock gems={economy.gems} gold={economy.gold??0} readyCount={readyBadgeCount} onOpen={()=>{playSfx('shop-open',setting);setShopInitialCat(undefined);setShopOpen(true)}}/>}
 {shopOpen&&<TakkaShopModal profileId={profile.id} day={day} learning={profile.learning} openedChestsCount={openedCount} economy={economy} settings={setting} lessonsList={lessons} initialCategory={shopInitialCat} onUpdate={updateEconomy} onClose={()=>{setShopOpen(false);setShopInitialCat(undefined)}}/>}
 {cutsceneStage&&<StoryCutscene stage={cutsceneStage} settings={setting} reducedMotion={reducedMotion} onClose={()=>setCutsceneStage(null)}/>}
 {chestPopup&&<ChestModal title={chestPopup.title} rarityLabel={chestPopup.rarityLabel} variant={chestPopup.variant} rewards={chestPopup.rewards} settings={setting} reducedMotion={reducedMotion} onClose={()=>setChestPopup(null)}/>}
 {stageReview&&<StageReviewModal round={stageReview} settings={setting} skin={economy.equipped.skin} pet={economy.equipped.pet} extraHearts={extraHearts} onUseExtraHeart={()=>{consumeExtraHeart();playSfx('heart-restore',setting)}} onComplete={()=>{
   const doneStages=Array.from(new Set([...(economy.stageReviewsDone??[]),stageReview.stageIndex]))
   const nextEco=recordDayMetric({...economy,stageReviewsDone:doneStages},day,'reviews',1,25,XP_RATES.stageReview,Math.round(25*GOLD_RATES.gemRewardMultiplier))
   updateEconomy(nextEco)
   setStageReview(null)
   setChestPopup({
     title:`كنز إتقان ${stageReview.stageTitle}`,
     rarityLabel:'أسطوري',
     variant:'weekly',
     rewards:[
       {kind:'gems',amount:'+٢٥',title:'جواهر المراجعة'},
       {kind:'xp',amount:`+${num(XP_RATES.stageReview)} XP`,title:'خبرة الإتقان'},
       {kind:'star',amount:'★',title:'ختم مراجعة المرحلة'},
     ],
   })
 }} onClose={()=>setStageReview(null)}/>}
 <footer><span>تِكّة · دفتر المغامرات</span><span><i className={offline?'ready':''}/>{offline?'جاهز دون إنترنت':'حفظ محلي'}</span></footer></div>
}
