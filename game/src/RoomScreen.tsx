import { useEffect, useState } from 'react'
import { playMowjaHouseVoice, playSfx, stopGirlVoice } from './audio-director'
import { playCareSfx } from './care-audio'
import {
  bathMowja,
  careStatusInfo,
  dailyCareGoalsFor,
  defaultQuickQuestionProvider,
  feedMowja,
  GOLD_RATES,
  MAX_BATHS_PER_DAY,
  MAX_FEEDS_PER_DAY,
  MAX_NAPS_PER_DAY,
  MAX_PLACED_DECOR,
  MAX_QUICK_QUESTIONS_PER_DAY,
  MAX_TAPS_PER_DAY,
  napMowja,
  petMowja,
  purchaseShopItem,
  recordQuickQuestionWin,
  syncCareForDay,
  toggleRoomDecor,
} from './care-store'
import { Character } from './Character'
import type { Pose } from './Character'
import type { LearningState } from './engine'
import { findRoomDecor, FOOD_CATALOG, isFoodUnlocked, ROOM_DECOR_CATALOG } from './food-catalog'
import type { HouseRoomId } from './food-catalog'
import { SHOP_ITEMS } from './gems-store'
import type { EconomyState, ShopCategory } from './gems-store'
import { QuickQuestion } from './QuickQuestion'
import type { Lesson } from './schema'
import { GemIcon, GoldCoinIcon, HeartIcon, ShopItemArt } from './ShopArt'
import { buildDialogueTags } from './dialogue-engine'
import { resolveDialogue } from './dialogue-scripts'
import { stages } from './stages'
import type { Settings } from './store'
import './room.css'

const n = (i: number) => i.toLocaleString('ar-EG')

const DECOR_SLOTS = ['slot-1', 'slot-2', 'slot-3', 'slot-4', 'slot-5', 'slot-6'] as const

const HOUSE_ROOMS: { id: HouseRoomId; label: string; iconId: string; welcome: string }[] = [
  { id: 'living', label: 'الصالون', iconId: 'room-velvet-sofa', welcome: 'أهلًا بك في صالون موجة الدافئ! المسني لنلعب معًا.' },
  { id: 'kitchen', label: 'المطبخ', iconId: 'food-taboon', welcome: 'مرحبًا في مطبخ موجة! ماذا سنأكل اليوم؟' },
  { id: 'bath', label: 'الحمّام', iconId: 'room-bubble-tub', welcome: 'وقت الفقاعات المنعشة في حمّام الساحل!' },
  { id: 'bedroom', label: 'غرفة النوم', iconId: 'room-cozy-bed', welcome: 'غرفة نوم هادئة تحت نجوم وادي الفوانيس.' },
]

export function RoomScreen({
  profileId,
  day,
  learning,
  lessonsList,
  economy,
  settings,
  onUpdateEconomy,
  onBackHome,
  onGoMap,
  onOpenShop,
}: {
  profileId: string
  day: string
  learning: LearningState
  lessonsList: Lesson[]
  economy: EconomyState
  settings: Settings
  onUpdateEconomy: (next: EconomyState) => void
  onBackHome: () => void
  onGoMap: () => void
  onOpenShop: (initialCategory?: ShopCategory) => void
}) {
  const care = syncCareForDay(economy.care, day)
  const status = careStatusInfo(care)
  const goals = dailyCareGoalsFor(profileId, day)
  const foodInv = economy.food ?? {}
  const decor = economy.decor ?? { owned: [], placed: [] }

  const [activeRoom, setActiveRoom] = useState<HouseRoomId>('living')
  const [drawer, setDrawer] = useState<'none' | 'food' | 'decor' | 'quick'>('none')
  const [pose, setPose] = useState<Pose>(status.mood)
  const roomTags = buildDialogueTags({ learning, economy, stages, lessons: lessonsList, day, roomId: activeRoom, profileId })
  const roomGreeting = resolveDialogue('room.greeting', roomTags)
  const [bubble, setBubble] = useState<string>(roomGreeting.text)
  const [burstText, setBurstText] = useState<string | null>(null)
  const [hopTick, setHopTick] = useState(0)
  const [roomFx, setRoomFx] = useState<'none' | 'eat' | 'bubbles' | 'sleep'>('none')

  useEffect(() => {
    if (!economy.care || economy.care.lastCareDay !== care.lastCareDay || economy.care.fedDay !== care.fedDay) {
      onUpdateEconomy({ ...economy, care })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day])

  useEffect(() => {
    const timer = window.setTimeout(() => playMowjaHouseVoice('welcome', settings), 220)
    return () => {
      window.clearTimeout(timer)
      stopGirlVoice(settings)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function showBurst(msg: string) {
    setBurstText(msg)
    window.setTimeout(() => setBurstText(cur => (cur === msg ? null : cur)), 1700)
  }

  function triggerFx(fx: 'eat' | 'bubbles' | 'sleep', ms = 1800) {
    setRoomFx(fx)
    if (fx !== 'sleep') {
      window.setTimeout(() => setRoomFx(cur => (cur === fx ? 'none' : cur)), ms)
    }
  }

  function switchRoom(roomId: HouseRoomId) {
    playSfx('tap', settings)
    setActiveRoom(roomId)
    setRoomFx('none')
    const nextTags = buildDialogueTags({ learning, economy, stages, lessons: lessonsList, day, roomId, profileId })
    const resolved = resolveDialogue('room.greeting', nextTags)
    setBubble(resolved.text)
    setPose(roomId === 'bedroom' ? 'sleepy' : resolved.mood)
    if (roomId === 'kitchen') setDrawer('food')
    else setDrawer('none')
  }

  function handlePet() {
    const res = petMowja(economy, day, profileId)
    onUpdateEconomy(res.next)
    setPose(res.pose)
    setBubble(res.line)
    setHopTick(t => t + 1)
    setRoomFx('none')
    if (res.reaction === 'hop') playSfx('hero-hop', settings)
    else playCareSfx('giggle', settings)
    playMowjaHouseVoice('tickle', settings)
    if (res.joyGained > 0 || res.goalGold > 0) {
      const parts: string[] = []
      if (res.joyGained > 0) parts.push(`+${n(res.joyGained)} سعادة`)
      if (res.goalGold > 0) parts.push(`+${n(res.goalGold)} ذهب`)
      showBurst(parts.join(' · '))
    }
  }

  function handleFeed(foodId: string) {
    const res = feedMowja(economy, foodId, day, profileId, learning, lessonsList)
    setPose(res.pose)
    setBubble(res.reactionLine)
    if (!res.ok) {
      onUpdateEconomy(res.next)
      playSfx('tap', settings)
      return
    }
    onUpdateEconomy(res.next)
    setHopTick(t => t + 1)
    playCareSfx('chomp', settings)
    window.setTimeout(() => playMowjaHouseVoice('eat', settings), 320)
    triggerFx('eat', 1600)
    const parts = [`+${n(res.bonusXp)} XP`]
    if (res.goalGold > 0) parts.push(`+${n(res.goalGold)} ذهب`)
    showBurst(parts.join(' · '))
  }

  function handleBath() {
    const res = bathMowja(economy, day)
    onUpdateEconomy(res.next)
    setPose('happy')
    setBubble(res.line)
    playCareSfx('bubbles', settings)
    window.setTimeout(() => playMowjaHouseVoice('bath', settings), 260)
    triggerFx('bubbles', 2000)
    if (res.joyGained > 0) showBurst(`+${n(res.joyGained)} سعادة`)
  }

  function handleNap() {
    if (roomFx === 'sleep') {
      setRoomFx('none')
      setPose('happy')
      setBubble('صباح النشاط! موجة مستعدّة للّعب والتعلّم!')
      playCareSfx('giggle', settings)
      playMowjaHouseVoice('wake', settings)
      return
    }
    const res = napMowja(economy, day)
    onUpdateEconomy(res.next)
    setPose('sleepy')
    setBubble(res.line)
    playCareSfx('lullaby', settings)
    window.setTimeout(() => playMowjaHouseVoice('sleep', settings), 240)
    triggerFx('sleep')
    if (res.joyGained > 0) showBurst(`+${n(res.joyGained)} راحة وسعادة`)
  }

  function handleQuickBuyFood(foodId: string) {
    const shopItem = SHOP_ITEMS.find(i => i.id === foodId)
    if (!shopItem) return
    const res = purchaseShopItem(economy, shopItem)
    if (!res.ok) {
      playSfx('try-again', settings)
      setBubble(
        res.reason === 'inventory-full'
          ? 'السلة مليئة بهذا الصنف اللذيذ!'
          : 'اجمع قليلًا من الذهب من الدروس أو سؤال موجة السريع!',
      )
      return
    }
    onUpdateEconomy(res.next)
    playSfx('unlock', settings)
    setBubble(`أضفنا ${shopItem.name} إلى سلة الطعام!`)
  }

  function handleToggleDecor(decorId: string) {
    const res = toggleRoomDecor(economy, decorId, day, profileId)
    onUpdateEconomy(res.next)
    playCareSfx('place-decor', settings)
    if (res.placed) playMowjaHouseVoice('decor', settings)
    setPose(res.placed ? 'happy' : 'curious')
    setBubble(res.placed ? 'يا سلام! الغرفة أصبحت أجمل وأدفأ!' : 'أعدنا القطعة إلى الصندوق بهدوء.')
    if (res.goalGold > 0) showBurst(`+${n(res.goalGold)} ذهب`)
  }

  function handleQuickCorrect() {
    const res = recordQuickQuestionWin(economy, day, profileId)
    onUpdateEconomy(res.next)
    setPose('celebrating')
    setBubble('إجابة رائعة! حصلت على ذهب جديد لبيتي!')
    const totalG = res.goldAwarded + res.goalGold
    if (totalG > 0) showBurst(`+${n(totalG)} ذهب`)
  }

  const quickActivity =
    drawer === 'quick' && care.quickToday < MAX_QUICK_QUESTIONS_PER_DAY
      ? defaultQuickQuestionProvider.getQuestion(profileId, day, care.quickToday, learning, lessonsList)
      : null

  const roomPlacedDecor = decor.placed
    .filter(id => findRoomDecor(id)?.room === activeRoom)
    .slice(0, 6)

  const currentRoomCatalog = ROOM_DECOR_CATALOG.filter(d => d.room === activeRoom)
  const ownedInRoom = currentRoomCatalog.filter(d => decor.owned.includes(d.id))

  const themeClass = `roomScreen--${economy.equipped.theme || 'theme-sunset'}`
  const currentRoomLabel = HOUSE_ROOMS.find(r => r.id === activeRoom)?.label ?? 'بيت موجة'

  return (
    <section className={`roomScreen ${themeClass}`} dir="rtl" aria-label="بيت موجة">
      <header className="roomTopBar">
        <button
          type="button"
          className="roomNavBtn"
          onClick={() => {
            playSfx('tap', settings)
            onBackHome()
          }}
        >
          ← العودة للوادي
        </button>

        <div className="roomTitleGroup">
          <h1>بيت موجة · {currentRoomLabel}</h1>
          <span className="roomMoodPill">{status.label}</span>
        </div>

        <div className="roomWallet">
          <span className="roomCurrency roomCurrency--gold" role="group" aria-label={`رصيدك ${n(economy.gold ?? 0)} ذهب`}>
            <GoldCoinIcon size={18} /> {n(economy.gold ?? 0)}
          </span>
          <span className="roomCurrency roomCurrency--gem" role="group" aria-label={`رصيدك ${n(economy.gems)} جوهرة`}>
            <GemIcon size={16} /> {n(economy.gems)}
          </span>
          <button
            type="button"
            className="roomNavBtn roomNavBtn--shop"
            onClick={() => {
              playSfx('panel-reveal', settings)
              onOpenShop('roomDecor')
            }}
          >
            متجر الأثاث
          </button>
        </div>
      </header>

      {/* 4-Room House Switcher (Talking-Tom style in Takka's cozy identity) */}
      <nav className="houseRoomTabs" role="tablist" aria-label="غرف بيت موجة">
        {HOUSE_ROOMS.map(rm => (
          <button
            key={rm.id}
            type="button"
            role="tab"
            aria-selected={activeRoom === rm.id}
            className={'houseRoomTab' + (activeRoom === rm.id ? ' is-active' : '')}
            onClick={() => switchRoom(rm.id)}
          >
            <ShopItemArt id={rm.iconId} size={28} />
            <span>{rm.label}</span>
          </button>
        ))}
      </nav>

      {/* Friendly Care Meters (Hard floor 30 — zero punishment) */}
      <section className="roomMeters" aria-label="حالة موجة">
        <div className="roomMeter">
          <div className="roomMeter__label">
            <span>الشبع والراحة</span>
            <strong>{n(care.fullness)}٪</strong>
          </div>
          <div className="roomMeter__track">
            <i className="roomMeter__fill roomMeter__fill--fullness" style={{ width: `${care.fullness}%` }} />
          </div>
        </div>
        <div className="roomMeter">
          <div className="roomMeter__label">
            <span className="roomMeter__heartLabel"><HeartIcon size={15} filled /> السعادة</span>
            <strong>{n(care.joy)}٪</strong>
          </div>
          <div className="roomMeter__track">
            <i className="roomMeter__fill roomMeter__fill--joy" style={{ width: `${care.joy}%` }} />
          </div>
        </div>
      </section>

      {/* Main Cozy House Stage with room-specific architecture */}
      <section className={`roomStage roomStage--${activeRoom}${roomFx === 'sleep' ? ' is-night' : ''}`}>
        <div className="roomBackdrop" aria-hidden="true">
          <div className="roomBackdrop__wall" />
          <div className="roomBackdrop__floor" />
        </div>

        {/* Placed Room Furniture Layer for active room */}
        <div className="roomDecorLayer" aria-hidden="true">
          {roomPlacedDecor.map((decorId, idx) => (
            <span key={decorId} className={`roomDecorItem roomDecorItem--${DECOR_SLOTS[idx]}`}>
              <ShopItemArt id={decorId} size={62} />
            </span>
          ))}
        </div>

        {/* Visual FX overlays (bubbles in bath, zZz in bedroom, yum sparkles in kitchen) */}
        {roomFx === 'bubbles' && (
          <div className="roomFxOverlay roomFxOverlay--bubbles" aria-hidden="true">
            <span /><span /><span /><span /><span />
          </div>
        )}
        {roomFx === 'sleep' && (
          <div className="roomFxOverlay roomFxOverlay--sleep" aria-hidden="true">
            <b>z</b><b>Z</b><b>z</b>
          </div>
        )}
        {roomFx === 'eat' && (
          <div className="roomFxOverlay roomFxOverlay--eat" aria-hidden="true">
            <span>همم!</span>
          </div>
        )}

        {/* Plain Speech Bubble — NO read-aloud button on character chatter */}
        <div className="roomBubble" role="status" aria-live="polite">
          <p>{bubble}</p>
        </div>

        {burstText && <div className="roomBurst" aria-live="polite">{burstText}</div>}

        {/* Big Tappable Mowja */}
        <button
          type="button"
          className="roomHeroBtn"
          data-hop={hopTick % 2}
          aria-label="المس موجة للعب والضحك"
          onClick={handlePet}
        >
          <Character
            hero="mowja"
            pose={pose}
            skin={economy.equipped.skin}
            pet={economy.equipped.pet}
            className="roomHeroSvg"
          />
          <span className="roomHeroHint">المسني للّعب!</span>
        </button>

        {care.fedToday >= MAX_FEEDS_PER_DAY && (
          <div className="roomAdventureBanner">
            <span>موجة شبعانة ومرتاحة الآن ومستعدّة لمغامرة جديدة!</span>
            <button
              type="button"
              className="roomActionPrimary"
              onClick={() => {
                playSfx('tap', settings)
                onGoMap()
              }}
            >
              انطلق إلى الخريطة
            </button>
          </div>
        )}
      </section>

      {/* Room-Aware Action Bar (>= 48px touch targets) */}
      <nav className="roomActions" aria-label="أنشطة الغرفة">
        {activeRoom === 'kitchen' && (
          <button
            type="button"
            className={'roomActionBtn' + (drawer === 'food' ? ' is-active' : '')}
            onClick={() => {
              playSfx('panel-reveal', settings)
              setDrawer(d => (d === 'food' ? 'none' : 'food'))
            }}
          >
            <ShopItemArt id="food-taboon" size={34} />
            <strong>سلة الطعام</strong>
            <small>{n(care.fedToday)} / {n(MAX_FEEDS_PER_DAY)} وجبات</small>
          </button>
        )}

        {activeRoom === 'bath' && (
          <button
            type="button"
            className="roomActionBtn"
            onClick={handleBath}
          >
            <ShopItemArt id="room-bubble-tub" size={34} />
            <strong>حمّام الفقاعات</strong>
            <small>{n(care.bathsToday ?? 0)} / {n(MAX_BATHS_PER_DAY)} اليوم</small>
          </button>
        )}

        {activeRoom === 'bedroom' && (
          <button
            type="button"
            className={'roomActionBtn' + (roomFx === 'sleep' ? ' is-active' : '')}
            onClick={handleNap}
          >
            <ShopItemArt id="room-cozy-bed" size={34} />
            <strong>{roomFx === 'sleep' ? 'أيقظ موجة' : 'قيلولة هادئة'}</strong>
            <small>{n(care.napsToday ?? 0)} / {n(MAX_NAPS_PER_DAY)} اليوم</small>
          </button>
        )}

        {activeRoom === 'living' && (
          <button
            type="button"
            className="roomActionBtn"
            onClick={handlePet}
          >
            <ShopItemArt id="sparks-gold" size={34} />
            <strong>العب معي</strong>
            <small>{n(care.tapsToday)} / {n(MAX_TAPS_PER_DAY)} لمسات</small>
          </button>
        )}

        {activeRoom !== 'kitchen' && (
          <button
            type="button"
            className={'roomActionBtn' + (drawer === 'food' ? ' is-active' : '')}
            onClick={() => {
              playSfx('panel-reveal', settings)
              setActiveRoom('kitchen')
              setDrawer('food')
            }}
          >
            <ShopItemArt id="food-taboon" size={34} />
            <strong>أطعمني</strong>
            <small>{n(care.fedToday)} / {n(MAX_FEEDS_PER_DAY)} وجبات</small>
          </button>
        )}

        <button
          type="button"
          className={'roomActionBtn' + (drawer === 'decor' ? ' is-active' : '')}
          onClick={() => {
            playSfx('panel-reveal', settings)
            setDrawer(d => (d === 'decor' ? 'none' : 'decor'))
          }}
        >
          <ShopItemArt id="room-lantern" size={34} />
          <strong>أثاث {currentRoomLabel}</strong>
          <small>{n(roomPlacedDecor.length)} / {n(currentRoomCatalog.length)} قطع</small>
        </button>

        <button
          type="button"
          className={'roomActionBtn' + (drawer === 'quick' ? ' is-active' : '')}
          onClick={() => {
            playSfx('panel-reveal', settings)
            setDrawer(d => (d === 'quick' ? 'none' : 'quick'))
          }}
        >
          <GoldCoinIcon size={30} />
          <strong>سؤال موجة</strong>
          <small>{n(care.quickToday)} / {n(MAX_QUICK_QUESTIONS_PER_DAY)} اليوم</small>
        </button>
      </nav>

      {/* Food Drawer */}
      {drawer === 'food' && (
        <section className="roomDrawer" aria-label="سلة طعام موجة">
          <div className="roomDrawer__head">
            <div>
              <h3>سلة طعام المطبخ</h3>
              <small>اختر وجبة طيّبة ({n(care.fedToday)}/{n(MAX_FEEDS_PER_DAY)} اليوم) — أو اشترِ بالذهب مباشرة</small>
            </div>
            <button type="button" className="roomPillBtn roomPillBtn--ghost" onClick={() => setDrawer('none')}>إغلاق</button>
          </div>
          <div className="roomGrid">
            {FOOD_CATALOG.map(food => {
              const unlock = isFoodUnlocked(food, learning, lessonsList)
              const qty = foodInv[food.id] ?? 0
              const canBuy = (economy.gold ?? 0) >= food.price
              return (
                <article key={food.id} className={'roomCard' + (!unlock.unlocked ? ' is-locked' : '')}>
                  <span className="roomCard__art"><ShopItemArt id={food.id} size={46} /></span>
                  <strong>{food.name}</strong>
                  <small className="roomCard__meta">+{n(food.fullness)} شبع · +{n(food.joy)} سعادة</small>
                  {!unlock.unlocked ? (
                    <span className="roomLockNote">{unlock.label} ({n(unlock.current)}/{n(unlock.required)})</span>
                  ) : (
                    <div className="roomCard__btns">
                      {qty > 0 ? (
                        <button
                          type="button"
                          className="roomActionPrimary"
                          disabled={care.fedToday >= MAX_FEEDS_PER_DAY}
                          onClick={() => handleFeed(food.id)}
                        >
                          أطعم ({n(qty)})
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="roomGoldBuyBtn"
                          disabled={!canBuy}
                          onClick={() => handleQuickBuyFood(food.id)}
                        >
                          <GoldCoinIcon size={14} /> اشترِ ({n(food.price)})
                        </button>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      )}

      {/* Room Furniture Drawer (filtered to active room + quick link to Furniture Shop) */}
      {drawer === 'decor' && (
        <section className="roomDrawer" aria-label={`أثاث ${currentRoomLabel}`}>
          <div className="roomDrawer__head">
            <div>
              <h3>أثاث {currentRoomLabel} ({n(ownedInRoom.length)} / {n(currentRoomCatalog.length)})</h3>
              <small>يمكنك شراء الأثاث بالذهب أو بالذهب + الجواهر من المتجر (حدّ البيت {n(MAX_PLACED_DECOR)} قطعة)</small>
            </div>
            <div className="roomQuickCard__headBtns">
              <button
                type="button"
                className="roomPillBtn"
                onClick={() => {
                  playSfx('tap', settings)
                  onOpenShop('roomDecor')
                }}
              >
                متجر الأثاث
              </button>
              <button type="button" className="roomPillBtn roomPillBtn--ghost" onClick={() => setDrawer('none')}>إغلاق</button>
            </div>
          </div>
          {ownedInRoom.length === 0 ? (
            <div className="roomEmptyBox">
              <p>لم تشترِ أثاثًا لغرفة «{currentRoomLabel}» بعد! تصفّح المتجر واختر ما يعجبك بالذهب والجواهر.</p>
              <button type="button" className="roomActionPrimary" onClick={() => onOpenShop('roomDecor')}>
                تصفّح متجر الأثاث
              </button>
            </div>
          ) : (
            <div className="roomGrid">
              {ownedInRoom.map(d => {
                const isPlaced = decor.placed.includes(d.id)
                return (
                  <article key={d.id} className={'roomCard' + (isPlaced ? ' is-placed' : '')}>
                    <span className="roomCard__art"><ShopItemArt id={d.id} size={46} /></span>
                    <strong>{d.name}</strong>
                    <small className="roomCard__meta">{d.slotLabel}</small>
                    <button
                      type="button"
                      className={isPlaced ? 'roomPillBtn roomPillBtn--ghost' : 'roomActionPrimary'}
                      onClick={() => handleToggleDecor(d.id)}
                    >
                      {isPlaced ? 'موضوعة ✓ (إزالة)' : 'ضع في الغرفة'}
                    </button>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* Quick Question Drawer */}
      {drawer === 'quick' && (
        <div className="roomDrawer">
          {care.quickToday >= MAX_QUICK_QUESTIONS_PER_DAY ? (
            <div className="roomEmptyBox">
              <p>أجبت عن جميع أسئلة موجة السريعة لهذا اليوم ({n(MAX_QUICK_QUESTIONS_PER_DAY)}/{n(MAX_QUICK_QUESTIONS_PER_DAY)})! عمل رائع!</p>
              <button type="button" className="roomActionPrimary" onClick={() => setDrawer('none')}>حسنًا</button>
            </div>
          ) : quickActivity ? (
            <QuickQuestion
              activity={quickActivity}
              doneToday={care.quickToday}
              maxPerDay={MAX_QUICK_QUESTIONS_PER_DAY}
              rewardGold={GOLD_RATES.quickQuestion}
              settings={settings}
              onCorrect={handleQuickCorrect}
              onSkip={() => setDrawer('none')}
            />
          ) : (
            <div className="roomEmptyBox">
              <p>لا توجد أسئلة جاهزة الآن، لنكمل محطة على الخريطة أولًا!</p>
              <button type="button" className="roomActionPrimary" onClick={onGoMap}>افتح الخريطة</button>
            </div>
          )}
        </div>
      )}

      {/* Mowja's 2 Daily Mini-Goals (separate from QUEST_POOL) */}
      <section className="roomGoals" aria-label="أهداف العناية اليومية">
        <div className="roomGoals__head">
          <h3>أهداف العناية اليومية</h3>
          <small>كل هدف يمنحك +{n(GOLD_RATES.careGoal)} ذهب (+{n(GOLD_RATES.careGoalsAllBonus)} إضافي عند إكمال الاثنين)</small>
        </div>
        <div className="roomGoals__list">
          {goals.map(g => {
            const done = care.goalsDone.includes(g.id)
            return (
              <div key={g.id} className={'roomGoalChip' + (done ? ' is-done' : '')}>
                <span>{done ? '✓' : '○'} {g.title}</span>
                <span className="roomGoldBadge"><GoldCoinIcon size={13} /> +{n(g.goldReward)}</span>
              </div>
            )
          })}
        </div>
      </section>
    </section>
  )
}
