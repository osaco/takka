import { useEffect, useState } from 'react'
import { playRandomCheer, playSfx, speakArabicPrompt } from './audio-director'
import {
  careStatusInfo,
  dailyCareGoalsFor,
  defaultQuickQuestionProvider,
  feedMowja,
  GOLD_RATES,
  MAX_FEEDS_PER_DAY,
  MAX_PLACED_DECOR,
  MAX_QUICK_QUESTIONS_PER_DAY,
  MAX_TAPS_PER_DAY,
  petMowja,
  purchaseShopItem,
  recordQuickQuestionWin,
  syncCareForDay,
  toggleRoomDecor,
} from './care-store'
import { Character } from './Character'
import type { Pose } from './Character'
import type { LearningState } from './engine'
import { FOOD_CATALOG, isFoodUnlocked, ROOM_DECOR_CATALOG } from './food-catalog'
import { SHOP_ITEMS } from './gems-store'
import type { EconomyState, ShopCategory } from './gems-store'
import { QuickQuestion } from './QuickQuestion'
import type { Lesson } from './schema'
import { GemIcon, GoldCoinIcon, HeartIcon, ShopItemArt } from './ShopArt'
import type { Settings } from './store'
import './room.css'

const n = (i: number) => i.toLocaleString('ar-EG')

const DECOR_SLOTS = ['slot-1', 'slot-2', 'slot-3', 'slot-4', 'slot-5', 'slot-6'] as const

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

  const [drawer, setDrawer] = useState<'none' | 'food' | 'decor' | 'quick'>('none')
  const [pose, setPose] = useState<Pose>(status.mood)
  const [bubble, setBubble] = useState<string>(status.subtitle)
  const [burstText, setBurstText] = useState<string | null>(null)
  const [hopTick, setHopTick] = useState(0)

  // Sync care state on mount/day change if needed
  useEffect(() => {
    if (!economy.care || economy.care.lastCareDay !== care.lastCareDay || economy.care.fedDay !== care.fedDay) {
      onUpdateEconomy({ ...economy, care })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day])

  function showBurst(msg: string) {
    setBurstText(msg)
    window.setTimeout(() => setBurstText(cur => (cur === msg ? null : cur)), 1700)
  }

  function handlePet() {
    const res = petMowja(economy, day, profileId)
    onUpdateEconomy(res.next)
    setPose(res.pose)
    setBubble(res.line)
    setHopTick(t => t + 1)
    playSfx(res.reaction === 'hop' ? 'hero-hop' : 'tap', settings)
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
    playSfx('correct', settings)
    if (!settings.quiet) playRandomCheer(settings)
    const parts = [`+${n(res.bonusXp)} XP`]
    if (res.goalGold > 0) parts.push(`+${n(res.goalGold)} ذهب`)
    showBurst(parts.join(' · '))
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
    playSfx(res.placed ? 'lantern-glow' : 'tap', settings)
    setPose(res.placed ? 'happy' : 'curious')
    setBubble(res.placed ? 'يا سلام! الغرفة أصبحت أجمل وأدفأ!' : 'أعدنا القطعة إلى الصندوق بهدوء.')
    if (res.goalGold > 0) showBurst(`+${n(res.goalGold)} ذهب`)
  }

  function handleQuickCorrect() {
    const res = recordQuickQuestionWin(economy, day, profileId)
    onUpdateEconomy(res.next)
    setPose('celebrating')
    setBubble('إجابة رائعة! حصلت على ذهب جديد لغرفتي!')
    const totalG = res.goldAwarded + res.goalGold
    if (totalG > 0) showBurst(`+${n(totalG)} ذهب`)
  }

  const quickActivity =
    drawer === 'quick' && care.quickToday < MAX_QUICK_QUESTIONS_PER_DAY
      ? defaultQuickQuestionProvider.getQuestion(profileId, day, care.quickToday, learning, lessonsList)
      : null

  const themeClass = `roomScreen--${economy.equipped.theme || 'theme-sunset'}`

  return (
    <main className={`roomScreen ${themeClass}`} dir="rtl" aria-label="غرفة موجة">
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
          <h1>غرفة موجة</h1>
          <span className="roomMoodPill">{status.label}</span>
        </div>

        <div className="roomWallet">
          <span className="roomCurrency roomCurrency--gold" aria-label={`رصيدك ${n(economy.gold ?? 0)} ذهب`}>
            <GoldCoinIcon size={18} /> {n(economy.gold ?? 0)}
          </span>
          <span className="roomCurrency roomCurrency--gem" aria-label={`رصيدك ${n(economy.gems)} جوهرة`}>
            <GemIcon size={16} /> {n(economy.gems)}
          </span>
          <button
            type="button"
            className="roomNavBtn roomNavBtn--shop"
            onClick={() => {
              playSfx('panel-reveal', settings)
              onOpenShop('food')
            }}
          >
            المتجر
          </button>
        </div>
      </header>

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

      {/* Main Cozy Room Stage */}
      <section className="roomStage">
        {/* Placed Room Decor SVG Layer */}
        <div className="roomDecorLayer" aria-hidden="true">
          {decor.placed.slice(0, MAX_PLACED_DECOR).map((decorId, idx) => (
            <span key={decorId} className={`roomDecorItem roomDecorItem--${DECOR_SLOTS[idx]}`}>
              <ShopItemArt id={decorId} size={58} />
            </span>
          ))}
        </div>

        {/* Speech Bubble + Read Aloud */}
        <div className="roomBubble" role="status" aria-live="polite">
          <p>{bubble}</p>
          <button
            type="button"
            className="roomSpeakBtn"
            aria-label="اقرأ كلام موجة"
            onClick={() => {
              playSfx('tap', settings)
              speakArabicPrompt(bubble, settings)
            }}
          >
            اقرأ لي
          </button>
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

        {/* Full-for-today gentle jump back to learning map */}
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

      {/* 4 Primary Action Buttons (>= 48px touch targets) */}
      <nav className="roomActions" aria-label="أنشطة غرفة موجة">
        <button
          type="button"
          className={'roomActionBtn' + (drawer === 'food' ? ' is-active' : '')}
          onClick={() => {
            playSfx('panel-reveal', settings)
            setDrawer(d => (d === 'food' ? 'none' : 'food'))
          }}
        >
          <ShopItemArt id="food-taboon" size={34} />
          <strong>أطعمني</strong>
          <small>{n(care.fedToday)} / {n(MAX_FEEDS_PER_DAY)} وجبات</small>
        </button>

        <button
          type="button"
          className="roomActionBtn"
          onClick={handlePet}
        >
          <ShopItemArt id="sparks-gold" size={34} />
          <strong>العب معي</strong>
          <small>{n(care.tapsToday)} / {n(MAX_TAPS_PER_DAY)} لمسات</small>
        </button>

        <button
          type="button"
          className={'roomActionBtn' + (drawer === 'decor' ? ' is-active' : '')}
          onClick={() => {
            playSfx('panel-reveal', settings)
            setDrawer(d => (d === 'decor' ? 'none' : 'decor'))
          }}
        >
          <ShopItemArt id="room-lantern" size={34} />
          <strong>زيّن الغرفة</strong>
          <small>{n(decor.placed.length)} / {n(MAX_PLACED_DECOR)} قطع</small>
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
              <h3>سلة طعام موجة</h3>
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

      {/* Decor Drawer */}
      {drawer === 'decor' && (
        <section className="roomDrawer" aria-label="ديكور غرفة موجة">
          <div className="roomDrawer__head">
            <div>
              <h3>ديكور غرفة موجة ({n(decor.owned.length)} / {n(ROOM_DECOR_CATALOG.length)})</h3>
              <small>ضع حتى {n(MAX_PLACED_DECOR)} قطع معًا داخل الغرفة</small>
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
                متجر الديكور
              </button>
              <button type="button" className="roomPillBtn roomPillBtn--ghost" onClick={() => setDrawer('none')}>إغلاق</button>
            </div>
          </div>
          {decor.owned.length === 0 ? (
            <div className="roomEmptyBox">
              <p>لم تشترِ قطع ديكور بعد! اجمع الذهب من الدروس والأسئلة السريعة وزيّن غرفة موجة.</p>
              <button type="button" className="roomActionPrimary" onClick={() => onOpenShop('roomDecor')}>
                تصفّح ديكور الغرفة بالذهب
              </button>
            </div>
          ) : (
            <div className="roomGrid">
              {ROOM_DECOR_CATALOG.filter(d => decor.owned.includes(d.id)).map(d => {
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
    </main>
  )
}
