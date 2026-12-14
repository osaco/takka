import {gradeMath} from './content/grade-math'
import {gradeArabic} from './content/grade-ar'

// Only loaded by the grades preview build. These samples have no book or teacher approval.
export const schoolLessons = gradeMath.flatMap((math, index) => [math, gradeArabic[index]])
