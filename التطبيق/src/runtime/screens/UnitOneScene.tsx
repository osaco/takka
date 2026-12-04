import { resolveAsset } from '@content/registry';
import type { UnitItem } from '@content/unit-one';

const counting: Record<string, [string, number, string]> = {
  'U1.math.01.q1': ['book', 3, 'كم كتابًا هنا؟'],
  'U1.math.01.q2': ['square', 5, 'أي عدد يطابق مجموعة المربعات؟'],
  'U1.math.01.q3': ['circle', 4, 'ضع علامة على كل دائرة. كم علامة تحتاج؟'],
  'U1.math.01.q4': ['pencil', 6, 'كم قلمًا في الحمولة؟'],
  'U1.math.01.q5': ['cup', 5, 'كم كوبًا في المجموعتين معًا؟'],
  'U1.math.02.q5': ['box', 7, 'كم صندوقًا هنا؟'],
  'U1.math.01.r1': ['square', 7, 'المس كل بطاقة مرة. كم لمسة تحتاج؟'],
  'U1.math.01.r2': ['square', 5, 'لوّن القطع من الكيسين. كم قطعة على اللوحة؟'],
  'U1.math.01.r3': ['circle', 6, 'عُدّ النقاط في الصفوف. كم نقطة؟'],
};

const comparisons: Record<string, [string, number, number]> = {
  'U1.math.02.q1': ['bike', 6, 4],
  'U1.math.02.q2': ['book', 3, 5],
  'U1.math.02.q3': ['star', 4, 4],
  'U1.math.02.r1': ['seat', 4, 6],
  'U1.math.02.r3': ['circle', 5, 5],
};

const pictureItems: Record<string, string> = {
  'U1.english.01.q3': 'beach', 'U1.english.02.q4': 'pencil',
  'U1.english.02.r2': 'bag', 'U1.english.01.r2': 'school',
  'U1.science.01.q1': 'stone', 'U1.science.01.q2': 'plants',
  'U1.science.01.q3': 'footsteps', 'U1.science.01.q4': 'cloud',
  'U1.science.01.q5': 'box', 'U1.science.02.q5': 'door-ball',
  'U1.science.01.r1': 'drop', 'U1.science.01.r2': 'star-bag',
  'U1.science.01.r3': 'shadow',
};

const scenes: Record<string, string[]> = {
  'U1.science.02.q1': ['spoon', 'pencil', 'cup'],
  'U1.science.02.q2': ['eraser', 'ribbon', 'glass'],
  'U1.science.02.q3': ['circle', 'square', 'triangle'],
  'U1.science.02.r1': ['box', 'glass', 'wood'],
  'U1.science.02.r2': ['ball', 'paper', 'cup'],
  'U1.science.02.r3': ['circle', 'triangle', 'square'],
};

const prompts: Record<string, string> = {
  'U1.math.02.q1': 'أي طريق فيه دراجات أكثر؟',
  'U1.math.02.q2': 'أي جانب فيه كتب أقل؟',
  'U1.math.02.q3': 'قارن عدد النجوم في الصفين.',
  'U1.math.02.r1': 'أي طريق فيه مقاعد أكثر؟',
  'U1.math.02.r3': 'قارن عدد الحبات في الصف والدائرة.',
  'U1.religion.02.q2': 'رتّب ما تفعله عند الباب.',
  'U1.science.01.q1': 'أي وصف تقدر تتحقّق منه بالنظر إلى الصورة؟',
  'U1.science.01.q2': 'تأمّل الشتلتين. أيّ معلومة تراها في الرسم؟',
  'U1.science.01.q3': 'تأمّل الشاطئ. أيّ جملة تصف ما تراه؟',
  'U1.science.02.q2': 'أي غرض من الثلاثة ينطوي بسهولة؟',
  'U1.science.02.q5': 'شوف الرسم. أيّ وصف تقدر تتحقّق منه؟',
  'U1.science.01.r1': 'أي شيء نعرفه من الصورة وحدها؟',
  'U1.science.01.r2': 'أي جملة تصف ما تراه في الصورة؟',
};

const vocabulary: Record<string, string> = {
  'بيت': 'home', 'باب البيت': 'home', 'البيت': 'home', 'غرفة منزل': 'home',
  'مدرسة': 'school', 'باب المدرسة': 'school', 'مكان التعلّم': 'school', 'المدرسة': 'school',
  'مشهد الصف': 'school', 'شاطئ': 'beach', 'الشاطئ': 'beach', 'مشهد الشاطئ': 'beach',
  'مكان السباحة': 'beach', 'كتاب': 'book', 'قلم رصاص': 'pencil', 'قلم حبر': 'pen',
  'حقيبة': 'bag', 'حقيبة مغلقة': 'bag', 'مشهد المطبخ': 'cup',
  'صف داخل مدرسة': 'school', 'ساحة رمل بجوار الماء': 'beach',
};

const names: Record<string, string> = {
  home: 'بيت', school: 'مدرسة', beach: 'رمل وموج', book: 'كتاب', pencil: 'قلم رصاص',
  pen: 'قلم حبر', bag: 'حقيبة', stone: 'حجر عليه نقطتان بيضاوان',
  plants: 'نبتتان، الأولى على اليمين بأربع أوراق والثانية على اليسار بورقتين',
  footsteps: 'آثار أقدام على الرمل', cloud: 'سحابة رمادية', box: 'صندوق مغلق',
  'door-ball': 'باب أزرق قربه كرة حمراء', drop: 'قطرة على نافذة', 'star-bag': 'حقيبة عليها نجمة',
  shadow: 'كرسي وظلّه', circle: 'دائرة', square: 'مربع', cup: 'كوب', bike: 'دراجة', star: 'نجمة', seat: 'مقعد',
  spoon: 'ملعقة معدنية', eraser: 'ممحاة', ribbon: 'شريط قماش', glass: 'لوح زجاج',
  triangle: 'مثلث', wood: 'لوح خشب', ball: 'كرة', paper: 'ورقة مثنية',
};

export function UnitPicture({ kind, decorative = true }: { kind: string; decorative?: boolean }) {
  const asset = kind === 'home' ? 'dar' : ['box', 'cup', 'ball'].includes(kind) ? kind : null;
  const src = asset && resolveAsset(`svg/ar/${asset}.svg`);
  return <span className="unit-picture" data-picture={kind} aria-hidden={decorative || undefined}
    role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : names[kind]}>
    {src && <img src={src} alt="" />}
    {!src && <><i /><i /><i /><i /></>}
  </span>;
}

export const optionPicture = (item: UnitItem, option: string) =>
  item.subject === 'english' ? vocabulary[option] : undefined;

export const visiblePrompt = (item: UnitItem) => counting[item.itemId]?.[2] ?? prompts[item.itemId] ?? item.prompt;
export const usesScreenDirections = (item: UnitItem) =>
  Boolean(comparisons[item.itemId]) && item.options.some(option => option.text === 'اليسار');

export function UnitOneScene({ item, marked, settled, onMark }: {
  item: UnitItem;
  marked: readonly string[];
  settled: boolean;
  onMark: (id: string) => void;
}) {
  const count = counting[item.itemId];
  const comparison = comparisons[item.itemId];
  const picture = pictureItems[item.itemId];
  const scene = scenes[item.itemId];

  function pieces(kind: string, amount: number, group: string) {
    return Array.from({ length: amount }, (_, index) => {
      const id = `${group}-${index}`;
      const selected = marked.includes(id);
      return <button key={id} type="button" className="unit-piece" disabled={settled}
        aria-label={`${names[kind]} ${index + 1}`} aria-pressed={selected}
        onClick={() => onMark(id)}>
        <UnitPicture kind={kind} />
        {selected && <span aria-hidden="true">✓</span>}
      </button>;
    });
  }

  if (comparison) {
    const [kind, left, right] = comparison;
    const fork = usesScreenDirections(item);
    return <div className="unit-scene unit-comparison" dir="ltr" data-layout={kind}>
      {[left, right].map((amount, index) => <div key={index} dir="rtl" data-spread={index === 0}>
        <strong>{(fork ? ['يسار الشاشة', 'يمين الشاشة'] : kind === 'star'
          ? ['المتباعدة', 'المتقاربة'] : ['الصف', 'الدائرة'])[index]}</strong>
        <div className="unit-pieces">{pieces(kind, amount, String(index))}</div>
      </div>)}
    </div>;
  }
  if (scene) return <div className="unit-scene unit-object-row">{scene.map(kind =>
    <div key={kind}><UnitPicture kind={kind} /><span>{names[kind]}</span></div>,
  )}</div>;
  if (count) {
    const [kind, amount] = count;
    return <div className="unit-scene" role="group" aria-label="لمس العناصر للعدّ">
      {item.itemId === 'U1.math.01.q5' ?
        <div className="unit-comparison"><div className="unit-pieces">{pieces(kind, 2, 'first')}</div><div className="unit-pieces">{pieces(kind, 3, 'second')}</div></div> :
        <div className={item.itemId === 'U1.math.01.r3' ? 'unit-pieces unit-dot-rows' : 'unit-pieces'}>{pieces(kind, amount, 'count')}</div>}
    </div>;
  }
  if (picture) return <div className="unit-scene unit-scene-picture"><UnitPicture kind={picture} decorative={false} /></div>;
  return null;
}
