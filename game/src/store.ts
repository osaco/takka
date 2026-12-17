import { createLearningState, isLearningState } from './engine'
import type { LearningState } from './engine'
import type { Lesson } from './schema'
import { isEconomyState } from './gems-store'
import type { EconomyState } from './gems-store'
export const SAVE_KEY = import.meta.env?.MODE === 'grades' ? 'takka2.grades.preview.v1' : 'takka2.valley.profiles.v1'
export type Settings = {voice:number; effects:number; music?:number; quiet:boolean; muted:boolean}
export type Profile = {id:string; name:string; learning:LearningState; opened?:string[]; school?:LearningState; schoolGrade?:number; economy?:EconomyState}
export type Save = {format:'takka-valley'; version:1; revision:number; active:string; profiles:Profile[]; settings:Settings}
function id() {
 // Some browsers only expose randomUUID on HTTPS. LAN previews still need independent profiles.
 if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
 return Array.from(crypto.getRandomValues(new Uint8Array(16)), b=>b.toString(16).padStart(2,'0')).join('')
}
export function newProfile(name:string):Profile {return {id:id(),name:name.trim().slice(0,32)||'مستكشف',learning:createLearningState()}}
export function empty():Save {const p=newProfile('مستكشف');return {format:'takka-valley',version:1,revision:0,active:p.id,profiles:[p],settings:{voice:0.85,effects:0.35,music:0.35,quiet:false,muted:false}}}
function record(x:unknown):x is Record<string,unknown> {return !!x&&typeof x==='object'&&!Array.isArray(x)}
function unit(x:unknown){return typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1}
export function valid(x:unknown,lessons:readonly Lesson[],school:readonly Lesson[]=[]):x is Save {
 if(!record(x)||x.format!=='takka-valley'||x.version!==1||!Number.isSafeInteger(x.revision)||Number(x.revision)<0||!Array.isArray(x.profiles)||!x.profiles.length||x.profiles.length>64||!record(x.settings))return false
 const s=x.settings;if(!unit(s.voice)||!unit(s.effects)||(s.music!==undefined&&!unit(s.music))||typeof s.quiet!=='boolean'||typeof s.muted!=='boolean')return false
 const ids=new Set<string>()
 for(const p of x.profiles){
   if(record(p) && p.schoolGrade!==undefined && (typeof p.schoolGrade!=='number'||!Number.isInteger(p.schoolGrade)||p.schoolGrade<1||p.schoolGrade>6))return false
   if(record(p) && p.school!==undefined && (!school.length||!isLearningState(p.school,school)))return false
   if(record(p) && p.economy!==undefined && !isEconomyState(p.economy))return false
   if(record(p)&&p.opened!==undefined){
     if(!Array.isArray(p.opened)||new Set(p.opened).size!==p.opened.length||
       p.opened.some(day=>typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||
         !Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)) return false
   }
   if(!record(p)||typeof p.id!=='string'||!/^[-a-zA-Z0-9]{1,80}$/.test(p.id)||ids.has(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>32||!isLearningState(p.learning,lessons))return false;ids.add(p.id)}
 return typeof x.active==='string'&&ids.has(x.active)
}
export const MAX_BACKUP_BYTES = 4_000_000
function checkSize(text:string){if(text.length>MAX_BACKUP_BYTES||new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)throw Error('الملف كبير جدًا.')}
function decodeSave(text:string, lessons:readonly Lesson[],school:readonly Lesson[]){const data:unknown=JSON.parse(text);if(!valid(data,lessons,school))throw Error('هذا الملف لا يحتوي نسخة صالحة لهذه المنطقة.');return data}
export function parseBackup(text:string, lessons:readonly Lesson[],school:readonly Lesson[]=[]){checkSize(text);return decodeSave(text,lessons,school)}
export function loadSave(db:Pick<Storage,'getItem'>,lessons:readonly Lesson[],school:readonly Lesson[]=[]){const raw=db.getItem(SAVE_KEY);return raw===null?empty():decodeSave(raw,lessons,school)}
export function commitSave(db:Pick<Storage,'getItem'|'setItem'>, prev:Save, next:Save):Save {
 const raw=db.getItem(SAVE_KEY)
 if(raw!==null){const old=JSON.parse(raw);if(old.format!=='takka-valley'||old.revision!==prev.revision||old.active!==prev.active)throw Error('تغيّر الحفظ في نافذة أخرى. أعد فتح اللعبة.')}
 else if(prev.revision!==0) throw Error('تغيّر الحفظ. أعد فتح اللعبة.')
 const result={...next,revision:prev.revision+1};const encoded=JSON.stringify(result);checkSize(encoded);db.setItem(SAVE_KEY,encoded);return result
}
export function importCopies(prev:Save, incoming:Save):Save {
 if(prev.profiles.length+incoming.profiles.length>64)throw Error('لا تتسع القائمة لملفات إضافية.')
 const copies=incoming.profiles.map(p=>({...p,id:id(),name:(p.name.slice(0,23)+' · نسخة')}))
 const merged={...prev,profiles:[...prev.profiles,...copies],active:copies[incoming.profiles.findIndex(p=>p.id===incoming.active)].id};checkSize(JSON.stringify({...merged,revision:prev.revision+1}));return merged
}
export function localDay(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
