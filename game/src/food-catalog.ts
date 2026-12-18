import { lessonStatus } from './engine'
import type { LearningState } from './engine'
import type { Lesson } from './schema'

export type FoodReactionPose = 'eating' | 'happy' | 'celebrating'

export type FoodUnlockRule = {
  domain?: Lesson['domain']
  minMastered: number
  label: string
}

export type FoodDef = {
  id: string
  name: string
  description: string
  price: number
  fullness: number
  joy: number
  pose: FoodReactionPose
  reactionLine: string
  accent: string
  isTreat?: boolean
  unlockRule?: FoodUnlockRule
}

export type HouseRoomId = 'living' | 'kitchen' | 'bath' | 'bedroom'

export type RoomDecorDef = {
  id: string
  name: string
  description: string
  price: number
  gemPrice?: number
  room: HouseRoomId
  accent: string
  slotLabel: string
}

/**
 * 11 culturally grounded Palestinian/Levantine & coastal foods for Mowja.
 * Healthy variety with only 1 gentle treat (food-maamoul, max 1/day).
 */
export const FOOD_CATALOG: FoodDef[] = [
  {
    id: 'food-taboon',
    name: 'خبز طابون دافئ',
    description: 'رغيف طابون طازج برائحة القرية الدافئة.',
    price: 15,
    fullness: 18,
    joy: 6,
    pose: 'eating',
    reactionLine: 'ممم! خبز الطابون الدافئ لذيذ جدًا!',
    accent: '#e9b872',
  },
  {
    id: 'food-lettuce',
    name: 'خسّ أخضر طازج',
    description: 'أوراق خسّ مقرمشة تحبّها السلاحف كثيرًا.',
    price: 12,
    fullness: 14,
    joy: 5,
    pose: 'eating',
    reactionLine: 'قرمش قرمش! أوراق الخسّ منعشة!',
    accent: '#68d391',
  },
  {
    id: 'food-olives',
    name: 'زيتون الوادي',
    description: 'حبّات زيتون أخضر من بستان وادي الفوانيس.',
    price: 16,
    fullness: 16,
    joy: 8,
    pose: 'happy',
    reactionLine: 'يا سلام على زيتون الوادي الطيّب!',
    accent: '#74c69d',
  },
  {
    id: 'food-dates',
    name: 'تمر حلو',
    description: 'تمرات طريّة تمنح موجة نشاطًا وابتسامة.',
    price: 18,
    fullness: 18,
    joy: 10,
    pose: 'happy',
    reactionLine: 'التمر حلو ويعطيني طاقة للمغامرة!',
    accent: '#c07a44',
  },
  {
    id: 'food-watermelon',
    name: 'بطيخ صيفي',
    description: 'شريحة بطيخ حمراء باردة ومنعشة.',
    price: 20,
    fullness: 20,
    joy: 12,
    pose: 'celebrating',
    reactionLine: 'ياي! البطيخ البارد ينعشني في الصيف!',
    accent: '#ff6b81',
  },
  {
    id: 'food-orange',
    name: 'برتقال الساحل',
    description: 'برتقالة يافاوية عصيرية مليئة بالفيتامين.',
    price: 22,
    fullness: 20,
    joy: 12,
    pose: 'happy',
    reactionLine: 'رائحة البرتقال تذكّرني بمنارة الساحل!',
    accent: '#ffa94d',
    unlockRule: { domain: 'ar', minMastered: 2, label: 'تُفتح بإتقان مهارتين في اللغة العربية' },
  },
  {
    id: 'food-figs',
    name: 'تين البستان',
    description: 'حبّات تين ناضجة قطفتها موجة من البستان.',
    price: 25,
    fullness: 22,
    joy: 14,
    pose: 'happy',
    reactionLine: 'تين البستان رائع! شكرًا على هذه الوجبة!',
    accent: '#9c6ade',
    unlockRule: { domain: 'science', minMastered: 2, label: 'تُفتح بإتقان مهارتين في العلوم' },
  },
  {
    id: 'food-falafel',
    name: 'فلافل صغيرة مقرمشة',
    description: 'أقراص فلافل ذهبية صغيرة ولذيذة.',
    price: 26,
    fullness: 26,
    joy: 15,
    pose: 'celebrating',
    reactionLine: 'واو! فلافل مقرمشة! هذه من أكلاتي المفضّلة!',
    accent: '#d99b43',
    unlockRule: { domain: 'math', minMastered: 3, label: 'تُفتح بإتقان ٣ مهارات في الرياضيات' },
  },
  {
    id: 'food-zaatar',
    name: 'منقوشة زعتر',
    description: 'منقوشة زعتر وزيت زيتون مخبوزة بحب.',
    price: 30,
    fullness: 28,
    joy: 16,
    pose: 'happy',
    reactionLine: 'أطيب منقوشة زعتر في كل الوادي!',
    accent: '#52b788',
    unlockRule: { domain: 'ar', minMastered: 4, label: 'تُفتح بإتقان ٤ مهارات في اللغة العربية' },
  },
  {
    id: 'food-sardine',
    name: 'سردينة بحرية صغيرة',
    description: 'سمكة ساحلية صغيرة تحلم بها موجة دائمًا.',
    price: 38,
    fullness: 32,
    joy: 20,
    pose: 'celebrating',
    reactionLine: 'سمكة ساحلية! يا فرحتي بهذه الوجبة الرائعة!',
    accent: '#63b3ed',
    unlockRule: { domain: 'math', minMastered: 4, label: 'تُفتح بإتقان ٤ مهارات في الرياضيات' },
  },
  {
    id: 'food-maamoul',
    name: 'قطعة معمول بالتمر',
    description: 'حلوى لطيفة للمناسبات (حدّها قطعة واحدة يوميًا).',
    price: 48,
    fullness: 16,
    joy: 26,
    pose: 'celebrating',
    reactionLine: 'معمول بالتمر! حلوى مميّزة بعد يوم مليء بالتعلّم!',
    accent: '#f6c453',
    isTreat: true,
    unlockRule: { minMastered: 6, label: 'تُفتح بإتقان ٦ مهارات في أي مجال' },
  },
]

/**
 * 11 Gold-purchasable room decor items for Mowja's cozy home.
 * Total cost = 9,500 gold (~50 days for a diligent child after daily food spend).
 */
export const ROOM_DECOR_CATALOG: RoomDecorDef[] = [
  // 11 Standard Gold room decor items (Total = 9,500 gold)
  { id: 'room-rug', name: 'سجادة الوادي المنسوجة', description: 'سجادة دافئة بألوان فلسطينية تفرش أرضية الصالون.', price: 450, room: 'living', accent: '#e07a5f', slotLabel: 'الصالون' },
  { id: 'room-lantern', name: 'فانوس القراءة الدافئ', description: 'فانوس لطيف ينشر نورًا ذهبيًا هادئًا بجانب موجة.', price: 540, room: 'bedroom', accent: '#f6c453', slotLabel: 'غرفة النوم' },
  { id: 'room-olive-plant', name: 'شتلة زيتون صغيرة', description: 'نبتة زيتون خضراء تزيّن زاوية الصالون بالحياة.', price: 620, room: 'living', accent: '#52b788', slotLabel: 'الصالون' },
  { id: 'room-cushion', name: 'وسادة القمر المريحة', description: 'وسادة ناعمة ترتاح عليها موجة وقت القيلولة.', price: 700, room: 'bedroom', accent: '#a78bfa', slotLabel: 'غرفة النوم' },
  { id: 'room-bookshelf', name: 'رفّ حكايات موجة', description: 'رفّ خشبي مرتّب يحمل كتب المغامرات والقصص.', price: 780, room: 'living', accent: '#d4a373', slotLabel: 'الصالون' },
  { id: 'room-clock', name: 'ساعة عدّود الخشبية', description: 'ساعة ظريفة أهداها عدّود لمطبخ موجة.', price: 840, room: 'kitchen', accent: '#f4a261', slotLabel: 'المطبخ' },
  { id: 'room-sea-window', name: 'نافذة تطلّ على البحر', description: 'نافذة مشرقة تكشف أمواج الساحل ومنارته.', price: 920, room: 'bath', accent: '#60a5fa', slotLabel: 'الحمّام' },
  { id: 'room-painting', name: 'لوحة جسر البلّور', description: 'لوحة فنية مؤطّرة لأول فصل في رحلتك.', price: 980, room: 'living', accent: '#7bead6', slotLabel: 'الصالون' },
  { id: 'room-tea-tray', name: 'صينية الميرمية الدافئة', description: 'صينية ضيافة عربية لطيفة في المطبخ.', price: 1080, room: 'kitchen', accent: '#81c784', slotLabel: 'المطبخ' },
  { id: 'room-hammock', name: 'أرجوحة السحاب', description: 'أرجوحة معلّقة هادئة تحبّها موجة وقت الاسترخاء.', price: 1240, room: 'bedroom', accent: '#93c5fd', slotLabel: 'غرفة النوم' },
  { id: 'room-star-mobile', name: 'نجوم السقف المضيئة', description: 'نجوم معلّقة تتلألأ بلطف فوق سرير موجة.', price: 1350, room: 'bedroom', accent: '#fde047', slotLabel: 'غرفة النوم' },

  // 5 Special Luxury Furniture Items (Dual-currency: Gold + Gems)
  { id: 'room-kitchen-table', name: 'طاولة المطبخ الدافئة', description: 'طاولة خشبية جميلة لتقديم وجبات موجة اللذيذة.', price: 280, gemPrice: 40, room: 'kitchen', accent: '#d99b43', slotLabel: 'المطبخ' },
  { id: 'room-cozy-bed', name: 'سرير القمر الخشبي', description: 'سرير مريح بغطاء ناعم وألوان الساحل الهادئة.', price: 300, gemPrice: 50, room: 'bedroom', accent: '#818cf8', slotLabel: 'غرفة النوم' },
  { id: 'room-bubble-tub', name: 'حوض فقاعات الساحل', description: 'حوض دافئ مليء بفقاعات الصابون الملوّنة.', price: 320, gemPrice: 55, room: 'bath', accent: '#38bdf8', slotLabel: 'الحمّام' },
  { id: 'room-velvet-sofa', name: 'أريكة الصالون المريحة', description: 'أريكة ناعمة لاستقبال نقطة وعدّود في الصالون.', price: 350, gemPrice: 60, room: 'living', accent: '#f472b6', slotLabel: 'الصالون' },
  { id: 'room-golden-chandelier', name: 'ثريا الفوانيس الملكية', description: 'ثريا فاخرة تنير بيت موجة بوهج الفوانيس الذهبي.', price: 450, gemPrice: 80, room: 'living', accent: '#fbbf24', slotLabel: 'الصالون' },
]

export function findFood(id: string): FoodDef | undefined {
  return FOOD_CATALOG.find(f => f.id === id)
}

export function findRoomDecor(id: string): RoomDecorDef | undefined {
  return ROOM_DECOR_CATALOG.find(d => d.id === id)
}

export function isFoodUnlocked(
  food: FoodDef,
  learning: LearningState,
  lessonsList: Lesson[],
): { unlocked: boolean; current: number; required: number; label: string } {
  if (!food.unlockRule) {
    return { unlocked: true, current: 0, required: 0, label: '' }
  }
  const { domain, minMastered, label } = food.unlockRule
  const pool = domain ? lessonsList.filter(l => l.domain === domain) : lessonsList
  const current = pool.filter(l => lessonStatus(learning, l).mastered).length
  return {
    unlocked: current >= minMastered,
    current,
    required: minMastered,
    label,
  }
}
