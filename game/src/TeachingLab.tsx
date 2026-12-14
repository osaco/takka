import type {Lesson} from './schema'
import {GradeArabicLab} from './GradeArabicLab'
import {GradeMathLab} from './GradeMathLab'

export default function TeachingLab({lesson}:{lesson:Lesson}){
  const grade=Number(/^ps-g0([1-6])-/.exec(lesson.id)?.[1])
  return lesson.domain==='ar'?<GradeArabicLab grade={grade}/>:<GradeMathLab grade={grade}/>
}
