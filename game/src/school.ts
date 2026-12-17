import type { Lesson } from './schema'
import { gradeAccess } from './grade-access'

export const gradeNames = ['الأول','الثاني','الثالث','الرابع','الخامس','السادس']
export const edition = 'ps-index-preview-1'
export const schoolTracks = gradeNames.flatMap((name,i) => [1,2].flatMap(term =>
  (['math','ar'] as const).map(subject => ({
    grade:i+1, name, term, subject, edition,
    indexURL:'https://elearn.edu.ps/c'+(i+1)+'/',
    // A route key identifies the game slot, not an official unit or textbook sequence.
    prefix:'ps-g0'+(i+1)+'-'+subject+'-t'+term+'-',
    review:'needs_source' as const, published:false,
  }))))

export function samplesFor(lessons:Lesson[], profileId:string, grade:number, term:number){
  const tracks=schoolTracks.filter(t=>t.grade===grade && t.term===term)
  if(!gradeAccess({profileId,grade,edition,tier:'sample'}).allowed)return []
  return lessons.filter(l=>tracks.some(t=>t.subject===l.domain && l.id.startsWith(t.prefix)))
}

export const atHome = [
  ['ضَع ملعقة واحدة بجوار طبقين. اسأل عن المجموعة التي تمثّل واحدًا.','ابحثا عن الراء في أسماء أشياء من البيت مثل كرسي وستارة.'],
  ['قارنا ٣٩ و٤١ ثم ٤١ و٤٨. أيّ منزلة حسمت المقارنة؟','اقرآ سطرين معًا. اطلب منه أن يشير إلى الكلمة التي تثبت جوابه.'],
  ['اكتبا ٢٠٣٥ ثم ٢٣٠٥. كم تساوي ٣ في كل منهما؟','اكتبا ثلاث خطوات من الصباح على قصاصات واخلطاها ثم أعيدا ترتيبها.'],
  ['اكتبا عددًا من ست منازل وغطّيا منزلة الصفر. ماذا يحدث إذا حذفناه؟','اقرآ فقرة قصيرة واختارا عنوانًا ودليلًا عليه من الفقرة.'],
  ['رتّبا ١٢ ثم ١٣ حبّة في صفوف متساوية. ناقشا عدد الترتيبات الممكنة.','اختارا كلمتين مثل الشَّمس والْقمر. أين الشدّة وأين السكون؟'],
  ['قارنا ناتج جمع ٣ إلى ضعف ٤ بناتج مضاعفة مجموع ٣ و٤.','اكتبا «أحمد» و«اسم» وأدخلا الواو قبل كل كلمة. متى بقي صوت الهمزة؟'],
]

const secondPractice = [
  ['ضعوا تفاحة واحدة ثم استبدلوها بملعقة. ماذا تغيّر وماذا بقي واحدًا؟','اكتبوا ر على ورقة شفافة. ضعوا نقطة فوقها ثم ارفعوها. ماذا أصبح الحرف؟'],
  ['اكتبوا ٣٧ و٣٩، ثم بدّلوا مكانيهما. أين تتجه فتحة علامة المقارنة؟','اكتبوا جملتين عن شخصين يحملان شيئين مختلفين. من يحمل كلّ شيء؟'],
  ['في ٤٠٧٣، اسألوا عن منزلة ٧ ثم عن قيمته. انقلوا الرقم إلى المئات وكرّروا.','احكوا حدثين بعبارة «قبل أن»، ثم أعيدوا الحكاية بترتيب وقوعهما.'],
  ['اكتبوا ٢٠١٠٣٠. فكّكوه إلى مجموع قيم ثم أعيدوا تركيبه في ستّ خانات.','اقرؤوا فقرة قصيرة. ما الجملة التي تلخّصها كلها؟ وما التفصيل الذي يمكن حذفه؟'],
  ['رتّبوا ١٨ حبّة في صفوف متساوية بكل الطرق الممكنة. سجّلوا أزواج العوامل.','اكتبوا الْقِطَّة والشَّجَرَة. أين تقع الشدة في كل كلمة بالنسبة إلى اللام؟'],
  ['جرّبوا إضافة عددين ثم مضاعفة المجموع، وقارنوا ذلك بمضاعفة العدد الثاني فقط.','قارنوا أَكَلَ وإِبْرَة. اشرحوا سبب وضع الهمزة فوق الألف وتحتها.'],
]

export function homePractice(lesson:Lesson,gradeIndex:number){
  if(lesson.id.includes('-s02-')||/l0[345]$/.test(lesson.id)){
    const model=lesson.activities.find(a=>a.role==='MODEL')!
    return 'راجعوا مثال «'+lesson.title+'» معًا. '+model.prompt+' ثم اطلبوا من الطفل أن يصنع مثالًا آخر ويشرح اختياره.'
  }
  const tasks=lesson.id.endsWith('l02')?secondPractice:atHome
  return tasks[gradeIndex]?.[lesson.domain==='math'?0:1]
}
