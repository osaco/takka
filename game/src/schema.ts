export type Role = 'INTRODUCE'|'MODEL'|'GUIDED'|'INDEPENDENT'|'APPLY'|'REMEDIATE'|'REVIEW'|'TRANSFER'
export type Kind = 'show'|'choose'|'listen'|'count'|'build'|'match'|'sort'|'order'|'pattern'|'mark'|'error'|'compare'|'word'|'path'|'story'|'observe'|'move'
export type Item = {id:string; text?:string; art?:string; count?:number; voice?:string}
export type Activity = {id:string; family:string; role:Role; kind:Kind; prompt:string; explanation:string; hint:string; items:Item[]; display?:Item[]; answer:string[]; audio?:string; target?:number}
export type Lesson = {id:string; title:string; objective:string; domain:'ar'|'math'|'en'|'science'|'islam'; chapter:1|2|3; hero:'mowja'|'nuqta'|'addoud'; story:string; consequence:string; prerequisite:string[]; source:string; activities:Activity[]}
