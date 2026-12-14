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
