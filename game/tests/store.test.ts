import {describe,it,expect} from 'vitest'
import {lessons} from '../src/lessons'
import {createLearningState,startSession} from '../src/engine'
import {empty,SAVE_KEY,newProfile,parseBackup,valid,commitSave,importCopies,loadSave,localDay} from '../src/store'
const memory=()=>{const m=new Map<string,string>();return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v)}}}
describe('device profiles and backup',()=>{
it('reads a new namespace without touching legacy values',()=>{const db=memory();db.setItem('takka-world','historic child');const s=loadSave(db,lessons);commitSave(db,s,s);expect(db.getItem('takka-world')).toBe('historic child');expect(valid(loadSave(db,lessons),lessons)).toBe(true)})
it('does not replace malformed or conflicting saves',()=>{const db=memory(),s=empty();db.setItem(SAVE_KEY,'broken');expect(()=>loadSave(db,lessons)).toThrow();expect(()=>commitSave(db,s,s)).toThrow();expect(db.getItem(SAVE_KEY)).toBe('broken');const blank=memory();commitSave(blank,s,s);expect(()=>commitSave(blank,s,s)).toThrow()})
it('leaves originals intact when importing a checkpoint as a new profile',()=>{const s=empty(),p=newProfile('ندى');p.learning=startSession(createLearningState(),lessons[0],'2026-12-06');const incoming={...s,profiles:[p],active:p.id};const next=importCopies(s,parseBackup(JSON.stringify(incoming),lessons));expect(next.profiles[0]).toEqual(s.profiles[0]);expect(next.active).not.toBe(p.id);expect(next.profiles[1].learning).toEqual(p.learning);expect(valid(next,lessons)).toBe(true)})
it('rejects duplicate profile IDs, unknown versions and truncated backups',()=>{const s=empty();for(const x of [{...s,profiles:[...s.profiles,...s.profiles]},{...s,version:7},{...s,active:'missing'},{...s,settings:{...s.settings,voice:99}}])expect(()=>parseBackup(JSON.stringify(x),lessons)).toThrow();expect(()=>parseBackup('{',lessons)).toThrow()})
it('does not update memory or corrupt old data when a write fails',()=>{const s=empty();expect(()=>commitSave({getItem:()=>null,setItem:()=>{throw Error('quota')}},s,s)).toThrow('quota');expect(s.revision).toBe(0)})
it('uses the local calendar for review eligibility',()=>{expect(localDay(new Date(2026,11,6,0,1))).toBe('2026-12-06')})
})

it('keeps a restorable checkpoint when a combined save exceeds the import byte limit',()=>{const db=memory(),s=empty(),prev=commitSave(db,s,s),raw=db.getItem(SAVE_KEY);const oversized={...prev,extra:'م'.repeat(2_000_000)};expect(JSON.stringify(oversized).length).toBeLessThan(4_000_000);expect(()=>commitSave(db,prev,oversized)).toThrow();expect(db.getItem(SAVE_KEY)).toEqual(raw);expect(()=>parseBackup(JSON.stringify(oversized),lessons)).toThrow();expect(parseBackup(raw!,lessons)).toEqual(prev)})
