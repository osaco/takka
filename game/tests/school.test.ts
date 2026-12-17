import {describe, expect, it} from 'vitest'
import {schoolLessons} from '../src/school-catalog'
import {lessons} from '../src/lessons'
import {samplesFor,schoolTracks,gradeNames} from '../src/school'
import {createLearningState,startSession,checkAnswer,advanceSession,dismissSession,nextReviewDay,setSelection,submitAnswer} from '../src/engine'
import {objectArtKeys} from '../src/ObjectArt'
import {empty,parseBackup,importCopies} from '../src/store'
import {validatePack} from '../tools/content-validator'
import workshop from '../src/content/workshop.json'
import stageTwo from '../../content/authoring/stage-two.json'
import extra from '../../content/authoring/grade-345.json'
import register from '../../content/authoring/grade-review.json'
import type {Lesson} from '../src/schema'

const all=[...schoolLessons,...workshop.map(w=>w.lesson as Lesson)]
const options={art:new Set(objectArtKeys),knownLessons:new Set(lessons.map(l=>l.id))}
describe('isolated grade preview',()=>{
 it('preserves the 50 free lessons and exposes only existing material',()=>{
   expect(lessons).toHaveLength(50)
   expect(schoolTracks).toHaveLength(24)
   for(let grade=1;grade<=6;grade++){
     const rows=samplesFor(schoolLessons,'a',grade,1)
     expect(rows.map(l=>l.domain)).toEqual(Array(10).fill(['math','ar']).flat())
     for(let i=0;i<18;i++){
       expect(rows[i+2].prerequisite).toEqual([rows[i].id])
       expect(startSession(createLearningState(),rows[i+2],'2026-12-14').active).toBeNull()
     }
     expect(samplesFor(schoolLessons,'a',grade,2)).toEqual([])
   }
   expect(workshop).toHaveLength(12)
   expect(workshop.every(w=>w.educationalReview==='pending'&&w.blockers.length>0)).toBe(true)
   expect(workshop.map(w=>w.originalJob).sort()).toEqual(schoolLessons.filter(l=>l.id.endsWith('s01-l01')).map(l=>l.id).sort())
   expect(register.map(r=>r.sourceJob)).toEqual(workshop.map(w=>w.originalJob))
 })
 it('validates both exercise sets with distinct keys, sources, visible objects and answer selection',()=>{
   const sources=gradeNames.map((name,i)=>({id:'ps-index-'+(i+1),title:'الصف '+name,url:'https://elearn.edu.ps/c'+(i+1)+'/',consulted:'2026-12-14',scope:'Index topic only'}))
   for(const {reference:{id,title,url,consulted,scope}} of workshop)sources.push({id,title,url,consulted,scope})
   expect(extra).toHaveLength(36)
   for(const {reference:id,source:{title,url,consulted,lessonTitle:scope},educationalReview} of [...extra,...stageTwo]){
     expect(educationalReview).toBe('pending')
     sources.push({id,title,url,consulted,scope})
   }
   expect(new Set(all.map(l=>l.id)).size).toBe(all.length)
   expect(new Set(all.flatMap(l=>l.activities.map(a=>a.id))).size).toBe(1320)
   const knownLessons=new Set(options.knownLessons)
   for(const batch of [schoolLessons.slice(0,60),schoolLessons.slice(60),all.slice(120)]){
     const refs=sources.filter(s=>batch.some(l=>l.source===s.id))
     const {errors}=validatePack({format:'takka-content-v1',packId:'grade-preview',sources:refs,lessons:batch,attribution:{author:'Takka',origin:'Internal preview'}},{...options,knownLessons})
     expect(errors).toEqual([])
     for(const l of batch)knownLessons.add(l.id)
   }
   expect(all.flatMap(l=>l.activities)).toHaveLength(1320)
   for(const l of all)for(const a of l.activities){
     if(a.answer.length)expect(checkAnswer(a,a.answer.map(id=>a.items.findIndex(item=>item.id===id))),a.id).toBe(true)
     for(const token of [...a.items,...a.display??[]]) if(token.count)expect(token.art).toBeTruthy()
   }
 })
 it('reserves four distinct delayed tasks per new level, alternating recall and transfer',()=>{
   for(const lesson of schoolLessons.slice(24)){
     let state=createLearningState()
     const today='2026-12-14'
     for(const id of [...lesson.prerequisite,lesson.id])state.completed[id]=today
     expect(startSession(state,lesson,today,'review').active).toBeNull()
     const seen=new Set<string>()
     for(const role of ['REVIEW','TRANSFER','REVIEW','TRANSFER']){
       const day=nextReviewDay(state,lesson)!
       if(!seen.size)expect(day).toBe('2026-12-15')
       state=startSession(state,lesson,day,'review')
       const task=lesson.activities.find(a=>a.id===state.active!.queue[0])!
       expect(task.role).toBe(role)
       seen.add(task.id)
       state=setSelection(state,lesson,task.answer.map(id=>task.items.findIndex(i=>i.id===id)))
       state=submitAnswer(state,lesson,day)
       expect(state.active?.feedback).toBe('correct')
       state=dismissSession(advanceSession(state,lesson,day))
       expect(nextReviewDay(state,lesson)!>day).toBe(true)
     }
     expect(seen.size).toBe(4)
   }
 })
 it('restores simultaneous lessons to a new profile and rejects unknown grades and workshop sessions',()=>{
   const save=empty(),p=save.profiles[0]
   p.schoolGrade=2
   p.school=startSession(createLearningState(),schoolLessons[2],'2026-12-14')
   p.learning=startSession(p.learning,lessons[0],'2026-12-14')
   const raw=JSON.stringify(save)
   const restored=importCopies(save,parseBackup(raw,lessons,schoolLessons))
   expect(restored.profiles[1].school).toEqual(p.school)
   expect(restored.profiles[1].learning).toEqual(p.learning)
   expect(restored.active).not.toEqual(p.id)
   expect(()=>parseBackup(raw,lessons)).toThrow()
   p.schoolGrade=7
   expect(()=>parseBackup(JSON.stringify(save),lessons,schoolLessons)).toThrow()
   p.schoolGrade=2
   p.school=startSession(createLearningState(),workshop[0].lesson as Lesson,'2026-12-14')
   expect(()=>parseBackup(JSON.stringify(save),lessons,schoolLessons)).toThrow()
 })
})
