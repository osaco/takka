import { useState } from 'react'
import { Character } from './Art'
import { playGirlVoice, playSfx } from './audio-director'
import type { LearningState } from './engine'
import {
  ACHIEVEMENTS,
  achievementValue,
  activeDaysInWeek,
  aggregateMetricForPeriod,
  claimAchievementReward,
  claimDailyQuest,
  claimLevelReward,
  claimMonthlyChallenge,
  claimStreakReward,
  claimWeeklyChest,
  claimWeeklyQuest,
  claimableLevels,
  computeStreakDays,
  computeTotalXp,
  dailyQuestsFor,
  FIRST_TRY_DAILY_GEM_CAP,
  isoWeekKey,
  levelFromXp,
  levelRewardGems,
  MONTHLY_CHALLENGES,
  monthKey,
  SHOP_ITEMS,
  STREAK_MILESTONES,
  WEEKLY_CHEST_DAYS_TARGET,
  WEEKLY_CHEST_REWARD_GEMS,
  WEEKLY_QUESTS,
  XP_RATES,
} from './gems-store'
import type { EconomyState, ItemRarity, QuestDifficulty, ShopCategory, ShopItem } from './gems-store'
import { lessons as defaultLessons } from './lessons'
import type { Lesson } from './schema'
import { purchaseShopItem, toggleRoomDecor } from './care-store'
import { findFood, isFoodUnlocked } from './food-catalog'
import {
  AchievementArt,
  ChestArt,
  GemIcon,
  GoldCoinIcon,
  QuestsScrollIcon,
  ShopBoothIcon,
  ShopItemArt,
  TrophyIcon,
  XpShieldIcon,
} from './ShopArt'
import type { Settings } from './store'
import './takka-shop.css'

const n = (i: number) => i.toLocaleString('ar-EG')

const categoryLabels: Record<ShopCategory, string> = {
  skin: 'أزياء الأبطال',
  pet: 'المرافقون',
  boost: 'أدوات مساعدة',
  vfx: 'مؤثرات الفوز',
  theme: 'سمات الوادي',
  palette: 'ألوان الوادي',
  decor: 'زينة',
  drawing: 'صفحات رسم',
  food: 'طعام موجة',
  roomDecor: 'ديكور الغرفة',
}

const rarityLabels: Record<ItemRarity, string> = {
  common: 'عادي',
  rare: 'نادر',
  epic: 'أسطوري',
  legendary: 'خرافي',
}

const difficultyLabels: Record<QuestDifficulty, string> = {
  easy: 'سهل',
  medium: 'متوسط',
  hard: 'صعب',
}

export function LoadoutBadges({ equipped }: { equipped: EconomyState['equipped'] }) {
  const skin = SHOP_ITEMS.find(x => x.id === equipped.skin)
  const pet = SHOP_ITEMS.find(x => x.id === equipped.pet)
  const decor = SHOP_ITEMS.find(x => x.id === equipped.decor)
  if (!skin && !pet && !decor) return null
  return (
    <span className="loadoutBadges" aria-label="المقتنيات المجهّزة">
      {skin && (
        <span className="loadoutChip" title={skin.name}>
          <ShopItemArt id={skin.id} size={24} />
        </span>
      )}
      {pet && (
        <span className="loadoutChip loadoutChip--pet" title={pet.name}>
          <ShopItemArt id={pet.id} size={24} />
        </span>
      )}
      {decor && (
        <span className="loadoutChip" title={decor.name}>
          <ShopItemArt id={decor.id} size={24} />
        </span>
      )}
    </span>
  )
}

export function SideShopDock({
  gems,
  gold,
  readyCount,
  onOpen,
}: {
  gems: number
  gold?: number
  readyCount: number
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      className="sideShopDock"
      aria-label={`فتح المتجر والمهام، رصيدك ${n(gems)} جوهرة و${n(gold ?? 0)} ذهب`}
      onClick={onOpen}
    >
      <span className="sideShopDock__art">
        <ShopBoothIcon size={38} />
      </span>
      <span className="sideShopDock__label">المتجر</span>
      <span className="sideShopDock__currencies">
        <span className="sideShopDock__gems">
          <GemIcon size={14} /> {n(gems)}
        </span>
        {gold !== undefined && (
          <span className="sideShopDock__gold">
            <GoldCoinIcon size={14} /> {n(gold)}
          </span>
        )}
      </span>
      {readyCount > 0 && (
        <span className="sideShopDock__badge" aria-label={`${n(readyCount)} مكافآت جاهزة`}>
          {n(readyCount)}
        </span>
      )}
    </button>
  )
}

export function TakkaShopPanel({
  profileId,
  day,
  learning,
  openedChestsCount,
  economy,
  settings,
  lessonsList,
  initialCategory,
  onUpdate,
  onClose,
}: {
  profileId: string
  day: string
  learning: LearningState
  openedChestsCount: number
  economy: EconomyState
  settings: Settings
  lessonsList?: Lesson[]
  initialCategory?: ShopCategory
  onUpdate: (next: EconomyState) => void
  onClose?: () => void
}) {
  const [tab, setTab] = useState<'quests' | 'achievements' | 'shop'>('shop')
  const [cat, setCat] = useState<ShopCategory>(initialCategory ?? 'skin')
  const activeLessons = lessonsList ?? defaultLessons
  const quests = dailyQuestsFor(profileId, day)
  const stats = economy.dayStats[day] ?? { lessons: 0, correct: 0, reviews: 0, chests: 0, workshops: 0 }
  const claimedQuests = economy.claimedQuests[day] ?? []
  const wk = isoWeekKey(day)
  const mk = monthKey(day)
  const claimedWk = economy.claimedWeeklyQuests?.[wk] ?? []
  const claimedMk = economy.claimedMonthlyQuests?.[mk] ?? []
  const claimedAch = economy.claimedAchievements ?? []
  const totalXp = computeTotalXp(learning, economy)
  const lvl = levelFromXp(totalXp, economy.maxLevelReached ?? 1)
  const streakDays = computeStreakDays(learning, day, Boolean(economy.activeBoosts?.streakShield))
  const weekDaysActive = activeDaysInWeek(learning, day)
  const weeklyChestClaimed = (economy.claimedWeeklyChests ?? []).includes(wk)
  const pendingLevels = claimableLevels(lvl.level, economy)
  const claimedStreaks = economy.claimedStreakRewards ?? []

  // Live claimable badge counts for tabs
  const readyDaily = quests.filter(q => !claimedQuests.includes(q.id) && (stats[q.metric] ?? 0) >= q.target).length
  const readyWeekly = WEEKLY_QUESTS.filter(
    q => !claimedWk.includes(q.id) && aggregateMetricForPeriod(economy, q.metric, d => isoWeekKey(d) === wk) >= q.target,
  ).length
  const readyMonthly = MONTHLY_CHALLENGES.filter(
    q => !claimedMk.includes(q.id) && aggregateMetricForPeriod(economy, q.metric, d => monthKey(d) === mk) >= q.target,
  ).length
  const readyStreaks = STREAK_MILESTONES.filter(ms => !claimedStreaks.includes(ms.days) && streakDays >= ms.days).length
  const readyWeeklyChest = !weeklyChestClaimed && weekDaysActive >= WEEKLY_CHEST_DAYS_TARGET ? 1 : 0
  const readyQuestsBadge = readyDaily + readyWeekly + readyMonthly + pendingLevels.length + readyStreaks + readyWeeklyChest
  const readyAchBadge = ACHIEVEMENTS.filter(
    ach =>
      !claimedAch.includes(ach.id) &&
      achievementValue(ach.kind, learning, economy, openedChestsCount, lvl.level, { today: day, lessonsList: activeLessons }) >= ach.target,
  ).length

  function handleClaimDaily(q: typeof quests[number]) {
    const res = claimDailyQuest(economy, day, q)
    if (!res.claimed) return
    onUpdate(res.next)
    playSfx('quest-claim', settings)
    if (!settings.quiet) void playGirlVoice('quest-claim', settings)
  }

  function handleClaimWeekly(q: typeof WEEKLY_QUESTS[number]) {
    const res = claimWeeklyQuest(economy, day, q)
    if (!res.claimed) return
    onUpdate(res.next)
    playSfx('quest-claim', settings)
    if (!settings.quiet) void playGirlVoice('quest-claim', settings)
  }

  function handleClaimMonthly(q: typeof MONTHLY_CHALLENGES[number]) {
    const res = claimMonthlyChallenge(economy, day, q)
    if (!res.claimed) return
    onUpdate(res.next)
    playSfx('achievement-fanfare', settings)
    if (!settings.quiet) void playGirlVoice('quest-claim', settings)
  }

  function handleClaimAchievement(ach: typeof ACHIEVEMENTS[number], val: number) {
    const res = claimAchievementReward(economy, ach, val)
    if (!res.claimed) return
    onUpdate(res.next)
    playSfx('achievement-fanfare', settings)
    if (!settings.quiet) void playGirlVoice('quest-claim', settings)
  }

  function handleClaimLevel(targetLevel: number) {
    const res = claimLevelReward(economy, targetLevel, lvl.level)
    if (res.gems <= 0) return
    onUpdate(res.next)
    playSfx('level-up', settings)
    if (!settings.quiet) void playGirlVoice('quest-claim', settings)
  }

  function handleClaimStreak(days: number) {
    const res = claimStreakReward(economy, days, streakDays)
    if (res.gems <= 0) return
    onUpdate(res.next)
    playSfx('streak-milestone', settings)
    if (!settings.quiet) void playGirlVoice('quest-claim', settings)
  }

  function handleClaimWeeklyChest() {
    const res = claimWeeklyChest(economy, learning, day)
    if (res.gems <= 0) return
    onUpdate(res.next)
    playSfx('chest-burst', settings)
    if (!settings.quiet) void playGirlVoice('quest-claim', settings)
  }

  function buyOrEquip(item: ShopItem) {
    if (item.category === 'roomDecor') {
      const ownedDecor = (economy.decor?.owned ?? []).includes(item.id)
      if (!ownedDecor) {
        const res = purchaseShopItem(economy, item)
        if (!res.ok) {
          playSfx('shop-denied', settings)
          return
        }
        onUpdate(res.next)
        playSfx('shop-buy', settings)
        if (!settings.quiet) void playGirlVoice('shop-buy', settings)
        return
      }
      const toggled = toggleRoomDecor(economy, item.id, day, profileId)
      onUpdate(toggled.next)
      playSfx('shop-equip', settings)
      return
    }
    if (item.consumable) {
      const res = purchaseShopItem(economy, item)
      if (!res.ok) {
        playSfx('shop-denied', settings)
        return
      }
      onUpdate(res.next)
      playSfx('shop-buy', settings)
      if (!settings.quiet) void playGirlVoice('shop-buy', settings)
      return
    }
    const owned = economy.owned.includes(item.id)
    if (!owned) {
      const res = purchaseShopItem(economy, item)
      if (!res.ok) {
        playSfx('shop-denied', settings)
        return
      }
      onUpdate(res.next)
      playSfx('shop-buy', settings)
      if (!settings.quiet) void playGirlVoice('shop-buy', settings)
      return
    }
    if (item.category === 'boost' || item.category === 'drawing' || item.category === 'food') return
    const slot = item.category
    const isEquipped = economy.equipped[slot] === item.id
    const nextVal = isEquipped && (slot === 'skin' || slot === 'pet' || slot === 'decor') ? null : item.id
    onUpdate({ ...economy, equipped: { ...economy.equipped, [slot]: nextVal } })
    playSfx('shop-equip', settings)
  }

  return (
    <div className={onClose ? 'shopSheet shopSheet--drawer' : 'shopSheet shopSheet--inline'}>
      {/* Festive Market-Awning Header */}
      <header className="shopHeader">
        <div className="shopHeaderBrand">
          <span className="shopHeaderEmblem">
            <ShopBoothIcon size={40} />
          </span>
          <div>
            <small>متجر تِكّة · بلا مال حقيقي</small>
            <h2>كنوز الوادي والمهام</h2>
          </div>
        </div>
        <div className="shopHeaderStats">
          <span className="goldCounter" aria-label={`رصيدك ${n(economy.gold ?? 0)} ذهب`}>
            <GoldCoinIcon size={20} /> {n(economy.gold ?? 0)}
          </span>
          <span className="gemCounter" aria-label={`رصيدك ${n(economy.gems)} جوهرة`}>
            <GemIcon size={20} /> {n(economy.gems)}
          </span>
          {onClose && (
            <button
              type="button"
              className="shopClose"
              aria-label="إغلاق"
              onClick={() => {
                playSfx('modal-close', settings)
                onClose()
              }}
            >
              ×
            </button>
          )}
        </div>
      </header>

      <div className="shopBody">
        {/* Sunny Meadow Hero Preview Podium */}
        <div className="shopHeroPreview">
          <div className="shopHeroPreview__stage">
            <Character hero="mowja" pose="celebrating" skin={economy.equipped.skin} pet={economy.equipped.pet} />
          </div>
          <div className="shopHeroPreview__meta">
            <div className="shopHeroPreview__lvl">
              <XpShieldIcon level={lvl.level} size={46} />
              <div>
                <strong>
                  المستوى {n(lvl.level)} · {lvl.title}
                </strong>
                <small>
                  {lvl.badgeTierLabel} · {n(lvl.currentXp)} / {n(lvl.nextLevelXp)} XP (الإجمالي {n(lvl.totalXp)} XP)
                </small>
              </div>
            </div>
            <div className="questBar questBar--xp">
              <i style={{ width: `${lvl.progressPct}%` }} />
            </div>
            <div className="shopBoostPills">
              <span>
                قلوب احتياطية: <b>{n(economy.inventory?.['extra-heart'] ?? 0)}</b>
              </span>
              <span>
                جواهر المحاولة الأولى اليوم:{' '}
                <b>
                  {n(stats.firstTryGems ?? 0)}/{n(FIRST_TRY_DAILY_GEM_CAP)}
                </b>
              </span>
              {(economy.activeBoosts?.xpCharges ?? 0) > 0 && (
                <span className="boostActive">مضاعف XP ×٢ ({n(economy.activeBoosts!.xpCharges)})</span>
              )}
              {economy.activeBoosts?.streakShield && <span className="boostActive">درع السلسلة مفعّل</span>}
            </div>
          </div>
        </div>

        {/* 3 Chunky Tactile Navigation Tabs */}
        <div className="shopTabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'shop'}
            onClick={() => {
              playSfx('tab-switch', settings)
              setTab('shop')
            }}
          >
            <ShopBoothIcon size={24} />
            <span>المتجر الذهبي</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'quests'}
            onClick={() => {
              playSfx('tab-switch', settings)
              setTab('quests')
            }}
          >
            <QuestsScrollIcon size={22} />
            <span>المهام</span>
            {readyQuestsBadge > 0 && <b className="shopTabBadge">{n(readyQuestsBadge)}</b>}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'achievements'}
            onClick={() => {
              playSfx('tab-switch', settings)
              setTab('achievements')
            }}
          >
            <TrophyIcon size={22} />
            <span>
              الإنجازات ({n(claimedAch.length)}/{n(ACHIEVEMENTS.length)})
            </span>
            {readyAchBadge > 0 && <b className="shopTabBadge">{n(readyAchBadge)}</b>}
          </button>
        </div>

        {tab === 'quests' && (
          <div className="questList">
            {/* Weekly Emerald-Gold Chest Banner (Pin-3 styled!) */}
            <article
              className={
                'questCard milestoneCard weeklyChestCard' +
                (weeklyChestClaimed ? ' done' : weekDaysActive >= WEEKLY_CHEST_DAYS_TARGET ? ' ready' : '')
              }
            >
              <div className="weeklyChestArt">
                <ChestArt
                  state={weeklyChestClaimed ? 'open' : 'closed'}
                  variant="weekly"
                  size={74}
                />
              </div>
              <div className="questInfo">
                <strong>صندوق الأسبوع الذهبي (٥ أيام من ٧)</strong>
                <div className="questBar">
                  <i style={{ width: `${Math.min(100, Math.round((weekDaysActive / WEEKLY_CHEST_DAYS_TARGET) * 100))}%` }} />
                </div>
                <small>
                  {n(Math.min(weekDaysActive, WEEKLY_CHEST_DAYS_TARGET))} / {n(WEEKLY_CHEST_DAYS_TARGET)} أيام نشطة · +
                  {n(WEEKLY_CHEST_REWARD_GEMS)} جوهرة · +{n(XP_RATES.weeklyChest)} XP
                </small>
              </div>
              <button
                type="button"
                className="questClaimBtn"
                disabled={weeklyChestClaimed || weekDaysActive < WEEKLY_CHEST_DAYS_TARGET}
                onClick={handleClaimWeeklyChest}
              >
                {weeklyChestClaimed
                  ? 'تم الاستلام ✓'
                  : weekDaysActive >= WEEKLY_CHEST_DAYS_TARGET
                    ? `افتح +${n(WEEKLY_CHEST_REWARD_GEMS)}`
                    : 'واصل التدرّب'}
              </button>
            </article>

            {/* Level-up Rewards */}
            {pendingLevels.length > 0 && (
              <div className="milestoneGroup">
                <h3 className="questSubheading">مكافآت ترقية المستوى</h3>
                {pendingLevels.map(targetLvl => (
                  <article key={`lvl-${targetLvl}`} className="questCard ready">
                    <XpShieldIcon level={targetLvl} size={40} />
                    <div className="questInfo">
                      <strong>مكافأة بلوغ المستوى {n(targetLvl)}</strong>
                      <small>المكافأة: +{n(levelRewardGems(targetLvl))} جوهرة</small>
                    </div>
                    <button type="button" className="questClaimBtn" onClick={() => handleClaimLevel(targetLvl)}>
                      استلم +{n(levelRewardGems(targetLvl))}
                    </button>
                  </article>
                ))}
              </div>
            )}

            {/* Streak Milestones */}
            <div className="milestoneGroup">
              <h3 className="questSubheading">مكافآت السلسلة المتتالية (سلسلتك الحالية: {n(streakDays)} يوم)</h3>
              <div className="streakGrid">
                {STREAK_MILESTONES.map(ms => {
                  const done = claimedStreaks.includes(ms.days)
                  const ready = !done && streakDays >= ms.days
                  return (
                    <article key={ms.days} className={'streakPill' + (done ? ' done' : ready ? ' ready' : '')}>
                      <strong>{ms.title}</strong>
                      <small>
                        +{n(ms.gems)} جوهرة · +{n(ms.xp)} XP
                      </small>
                      <button
                        type="button"
                        className="questClaimBtn"
                        disabled={!ready || done}
                        onClick={() => handleClaimStreak(ms.days)}
                      >
                        {done ? 'تم ✓' : ready ? `استلم +${n(ms.gems)}` : `${n(Math.min(streakDays, ms.days))}/${n(ms.days)}`}
                      </button>
                    </article>
                  )
                })}
              </div>
            </div>

            {/* Daily Quests */}
            <h3 className="questSubheading">مهام اليوم ({n(quests.length)} مهام متدرّجة)</h3>
            {quests.map(q => {
              const progress = Math.min(q.target, stats[q.metric] ?? 0)
              const ready = progress >= q.target
              const done = claimedQuests.includes(q.id)
              return (
                <article key={q.id} className={'questCard' + (done ? ' done' : ready ? ' ready' : '')}>
                  <div className="questInfo">
                    <div className="questTitleRow">
                      <strong>{q.title}</strong>
                      <span className={'diffTag diffTag--' + q.difficulty}>{difficultyLabels[q.difficulty]}</span>
                    </div>
                    <div className="questBar">
                      <i style={{ width: `${Math.round((progress / q.target) * 100)}%` }} />
                    </div>
                    <small>
                      {n(progress)} / {n(q.target)} · +{n(q.reward)} جوهرة · +{n(q.xpReward)} XP
                    </small>
                  </div>
                  <button
                    type="button"
                    className="questClaimBtn"
                    disabled={!ready || done}
                    onClick={() => handleClaimDaily(q)}
                  >
                    {done ? 'تم ✓' : ready ? `استلم +${n(q.reward)}` : 'قيد التقدّم'}
                  </button>
                </article>
              )
            })}

            {/* Weekly Quests */}
            <h3 className="questSubheading">المهام الأسبوعية</h3>
            {WEEKLY_QUESTS.map(q => {
              const rawVal = aggregateMetricForPeriod(economy, q.metric, d => isoWeekKey(d) === wk)
              const progress = Math.min(q.target, rawVal)
              const ready = progress >= q.target
              const done = claimedWk.includes(q.id)
              return (
                <article key={q.id} className={'questCard' + (done ? ' done' : ready ? ' ready' : '')}>
                  <div className="questInfo">
                    <strong>{q.title}</strong>
                    <div className="questBar">
                      <i style={{ width: `${Math.round((progress / q.target) * 100)}%` }} />
                    </div>
                    <small>
                      {n(progress)} / {n(q.target)} · +{n(q.reward)} جوهرة · +{n(q.xpReward)} XP
                    </small>
                  </div>
                  <button
                    type="button"
                    className="questClaimBtn"
                    disabled={!ready || done}
                    onClick={() => handleClaimWeekly(q)}
                  >
                    {done ? 'تم ✓' : ready ? `استلم +${n(q.reward)}` : 'أسبوعي'}
                  </button>
                </article>
              )
            })}

            {/* Monthly Challenges */}
            <h3 className="questSubheading">التحدّيات الشهرية</h3>
            {MONTHLY_CHALLENGES.map(q => {
              const rawVal = aggregateMetricForPeriod(economy, q.metric, d => monthKey(d) === mk)
              const progress = Math.min(q.target, rawVal)
              const ready = progress >= q.target
              const done = claimedMk.includes(q.id)
              return (
                <article key={q.id} className={'questCard' + (done ? ' done' : ready ? ' ready' : '')}>
                  <div className="questInfo">
                    <strong>{q.title}</strong>
                    <div className="questBar">
                      <i style={{ width: `${Math.round((progress / q.target) * 100)}%` }} />
                    </div>
                    <small>
                      {n(progress)} / {n(q.target)} · +{n(q.reward)} جوهرة · +{n(q.xpReward)} XP
                    </small>
                  </div>
                  <button
                    type="button"
                    className="questClaimBtn"
                    disabled={!ready || done}
                    onClick={() => handleClaimMonthly(q)}
                  >
                    {done ? 'تم ✓' : ready ? `استلم +${n(q.reward)}` : 'شهري'}
                  </button>
                </article>
              )
            })}
          </div>
        )}

        {tab === 'achievements' && (
          <div className="questList">
            {ACHIEVEMENTS.map(ach => {
              const val = achievementValue(ach.kind, learning, economy, openedChestsCount, lvl.level, {
                today: day,
                lessonsList: activeLessons,
              })
              const progress = Math.min(ach.target, val)
              const ready = progress >= ach.target
              const done = claimedAch.includes(ach.id)
              return (
                <article key={ach.id} className={'questCard achCard' + (done ? ' done' : ready ? ' ready' : '')}>
                  <span className="achArt">
                    <AchievementArt tier={ach.tier} done={ready || done} size={50} />
                  </span>
                  <div className="questInfo">
                    <strong>{ach.title}</strong>
                    <span className="achDesc">{ach.description}</span>
                    <div className="questBar">
                      <i style={{ width: `${Math.round((progress / ach.target) * 100)}%` }} />
                    </div>
                    <small>
                      {n(progress)} / {n(ach.target)} · +{n(ach.gemReward)} جوهرة · +{n(ach.xpReward)} XP
                    </small>
                  </div>
                  <button
                    type="button"
                    className="questClaimBtn"
                    disabled={!ready || done}
                    onClick={() => handleClaimAchievement(ach, val)}
                  >
                    {done ? 'مُنجز ✓' : ready ? 'استلم ★' : 'قيد التقدّم'}
                  </button>
                </article>
              )
            })}
          </div>
        )}

        {tab === 'shop' && (
          <div className="shopCatalog">
            <div className="shopCats" role="group" aria-label="أقسام المتجر">
              {(Object.keys(categoryLabels) as ShopCategory[]).map(k => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={cat === k}
                  onClick={() => {
                    playSfx('tab-switch', settings)
                    setCat(k)
                  }}
                >
                  {categoryLabels[k]}
                </button>
              ))}
            </div>
            <div className="shopGrid">
              {SHOP_ITEMS.filter(x => x.category === cat).map(item => {
                const isGold = item.currency === 'gold'
                const isRoomDecor = item.category === 'roomDecor'
                const isFood = item.category === 'food'
                const foodDef = isFood ? findFood(item.id) : undefined
                const foodLock = foodDef
                  ? isFoodUnlocked(foodDef, learning, activeLessons)
                  : { unlocked: true, current: 0, required: 0, label: '' }
                const owned = isRoomDecor
                  ? (economy.decor?.owned ?? []).includes(item.id)
                  : !item.consumable && economy.owned.includes(item.id)
                const equipped = isRoomDecor
                  ? (economy.decor?.placed ?? []).includes(item.id)
                  : item.category !== 'boost' &&
                    item.category !== 'drawing' &&
                    item.category !== 'food' &&
                    item.category !== 'roomDecor' &&
                    economy.equipped[item.category] === item.id
                const goldNeed = isGold ? item.price : 0
                const gemNeed = isGold ? item.gemPrice ?? 0 : item.price
                const canBuy = (economy.gold ?? 0) >= goldNeed && economy.gems >= gemNeed && foodLock.unlocked
                const qty = isFood
                  ? economy.food?.[item.id] ?? 0
                  : item.id === 'extra-heart'
                    ? economy.inventory?.['extra-heart'] ?? 0
                    : item.id === 'xp-boost'
                      ? economy.activeBoosts?.xpCharges ?? 0
                      : 0
                return (
                  <article key={item.id} className={'shopItem rarity--' + item.rarity + (equipped ? ' equipped' : '')}>
                    <span className={'rarityTag rarityTag--' + item.rarity}>{rarityLabels[item.rarity]}</span>
                    <span
                      className="shopIcon"
                      style={{
                        background: `radial-gradient(circle at 35% 30%, #ffffff, ${item.accent}33 70%, ${item.accent}55 100%)`,
                      }}
                    >
                      <ShopItemArt id={item.id} size={62} />
                    </span>
                    <strong>{item.name}</strong>
                    <p>{item.description}</p>
                    {item.colors && (
                      <div className="paletteSwatches" aria-hidden="true">
                        {item.colors.map(c => (
                          <i key={c} style={{ background: c }} />
                        ))}
                      </div>
                    )}
                    {!foodLock.unlocked && <small className="itemQty itemQty--lock">{foodLock.label}</small>}
                    {item.consumable && qty > 0 && <small className="itemQty">لديك الآن: {n(qty)}</small>}
                    <button
                      type="button"
                      className={equipped ? 'shopBuyBtn is-equipped' : owned ? 'shopBuyBtn is-owned' : 'shopBuyBtn'}
                      disabled={(!owned && !canBuy) || (owned && item.category === 'drawing')}
                      onClick={() => buyOrEquip(item)}
                    >
                      {item.category === 'drawing' && owned ? (
                        'مفتوحة ✓'
                      ) : isRoomDecor && equipped ? (
                        'في الغرفة ✓'
                      ) : isRoomDecor && owned ? (
                        'ضع في الغرفة'
                      ) : equipped ? (
                        'مُجهّز ✓'
                      ) : owned ? (
                        'تجهيز'
                      ) : (
                        <span className="priceBtnInner">
                          {isGold ? (
                            <>
                              <GoldCoinIcon size={17} /> {n(item.price)}
                              {item.gemPrice ? (
                                <>
                                  <span style={{ margin: '0 2px' }}>+</span>
                                  <GemIcon size={16} /> {n(item.gemPrice)}
                                </>
                              ) : null}
                            </>
                          ) : (
                            <>
                              <GemIcon size={17} /> {n(item.price)}
                            </>
                          )}
                        </span>
                      )}
                    </button>
                  </article>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function TakkaShopModal(props: {
  profileId: string
  day: string
  learning: LearningState
  openedChestsCount: number
  economy: EconomyState
  settings: Settings
  lessonsList?: Lesson[]
  initialCategory?: ShopCategory
  onUpdate: (next: EconomyState) => void
  onClose: () => void
}) {
  return (
    <div className="shopOverlay shopOverlay--drawer" role="dialog" aria-modal="true" aria-label="متجر تِكّة وسجل المهام والإنجازات">
      <TakkaShopPanel {...props} />
    </div>
  )
}
