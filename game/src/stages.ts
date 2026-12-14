import {lessons} from './lessons'
import {chapters,descriptions} from './copy'
import type {Lesson} from './schema'

const destinations = [
  {title:chapters[0], short:'الجسر', chapter:1, description:descriptions[0], seal:'البلّورة'},
  {title:chapters[1], short:'المكتبة', chapter:2, description:descriptions[1], seal:'الفانوس'},
  {title:chapters[2], short:'البستان', chapter:3, description:descriptions[2], seal:'البرعم'},
  {title:'ورشة جسر البلّور', short:'الورشة', chapter:1, description:'نعود من البستان إلى الورشة لنُصلح أدوات الجسر مع عدّود.', seal:'العجلة'},
  {title:'مرصد مكتبة الفوانيس', short:'المرصد', chapter:2, description:'نصعد إلى المرصد فوق المكتبة ونُكمل رحلة الضوء.', seal:'النجمة'},
  {title:'موسم الزيتون',short:'الزيتون',chapter:3,description:'نفرش الشِّباك، ونجمع الزيتون، ونرافق الجرار حتى السوق.',seal:'الغصن'},
  {title:'بيّارة البرتقال',short:'البيّارة',chapter:1,description:'نفتح ممرّ البيّارة ونوزّع ثمار البرتقال على الجيران.',seal:'البرتقالة'},
  {title:'سوق البلد',short:'السوق',chapter:2,description:'في سوق نابلس خيط غامض. نتتبّع الأدلّة ونجهّز البسطة.',seal:'القوس'},
  {title:'عين الماء',short:'العين',chapter:3,description:'نجد طريق النبع ونقسم الماء ليصل إلى الغراس والبستان.',seal:'القطرة'},
  {title:'منارة الساحل',short:'المنارة',chapter:1,description:'نقرأ سجلّ الحارس، ونحلّ لغز المنارة، ونضيء طريق العودة.',seal:'الشعاع'},
] as const

export const stages = destinations.map((stage,i) => ({...stage,index:i,grade:Math.max(1,i-3),levels:lessons.slice(i*5,i*5+5)}))
export type Stage = (typeof stages)[number]
export function stageFor(lesson:Lesson){return stages.find(s=>s.levels.some(l=>l.id===lesson.id))!}
export function stageCount(stage:Stage, completed:Readonly<Record<string,string>>){return stage.levels.filter(l=>Object.hasOwn(completed,l.id)).length}
