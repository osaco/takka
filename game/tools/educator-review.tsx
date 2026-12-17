import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {lessons} from '../src/lessons'
import {ObjectArt,objectLabel} from '../src/ObjectArt'
import {domainNames,roles} from '../src/copy'
import type {Item} from '../src/schema'
import sources from '../../content/authoring/sources.json'

const out=process.argv[2]
if(!out)throw Error('Pass a new output HTML path')
const revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
function tile(i:Item){return <span className="tile" key={i.id}>{Array.from({length:i.count??1},(_,n)=><ObjectArt art={i.art} key={n}/>)}<span>{i.text}</span>{i.art&&<small>{objectLabel(i.art)}</small>}</span>}
const clips=new Map<string,string>()
for(const l of lessons)for(const a of l.activities)if(a.audio&&!clips.has(a.audio)){if(!/^en\.[a-z]+$/.test(a.audio))throw Error('Unexpected listening ID');clips.set(a.audio,readFileSync(new URL('../public/audio/'+a.audio+'.mp3',import.meta.url)).toString('base64'))}
const markup=renderToStaticMarkup(<main><h1>دفتر تدقيق الأنشطة · تِكّة</h1><p>راجع الهدف والصور، وسجّل جوابك بالأرقام حسب مواضع الخيارات. في نشاط الترتيب اكتب الأرقام بالترتيب. بعدها اكشف مفتاح النشاط وقارن. اكتب أي تعديل مقترح. لا تضع أسماء أطفال. نزّل ملاحظاتك قبل إغلاق الصفحة.</p><button id="export">تنزيل ملاحظاتي</button><p role="status" id="status"></p>{lessons.map(l=><section key={l.id}><h2>{domainNames[l.domain]} · {l.title}</h2><p>{l.objective}</p><p>مصادر الهدف: {l.source.split(';').map(id=>{const s=sources.find(s=>s.id===id);if(!s)throw Error(id);return <a key={id} href={s.url}>{s.title} </a>})}</p>{l.activities.map(a=><article key={a.id} data-id={a.id}><h3>{roles[a.role]} · {a.prompt}</h3><code>{a.id}</code>{a.audio&&<audio controls preload="none" src={'data:audio/mpeg;base64,'+clips.get(a.audio)}/>}<div>{a.display?.map(tile)}</div><ol>{a.items.map(i=><li key={i.id}>{tile(i)}</li>)}</ol>{!!a.answer.length&&<><label>جوابي قبل كشف المفتاح <input className="verdict"/></label><details><summary>كشف مفتاح الإجابة</summary><p>{a.answer.map(id=>1+a.items.findIndex(i=>i.id===id)).join('، ')}</p><p>{a.explanation}</p></details></>}<label>ملاحظة المراجع <textarea rows={2}/></label></article>)}</section>)}</main>)
const script=`document.querySelector('#export').onclick=()=>{const rows=[...document.querySelectorAll('article')].map(a=>({activity:a.dataset.id,independentAnswer:a.querySelector('input')?.value.trim()||'',note:a.querySelector('textarea').value.trim()})).filter(r=>r.independentAnswer||r.note);const url=URL.createObjectURL(new Blob([JSON.stringify({revision:'${revision}',rows},null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='takka-educator-feedback.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);document.querySelector('#status').textContent='عدد الأنشطة المدرجة في الملف: '+rows.length}`
writeFileSync(out,'<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>دفتر تدقيق تكة</title><style>body{font:1rem/1.7 system-ui;background:#fffaf0;color:#192c40;max-width:54em;margin:auto;padding:1rem}article{background:white;border:1px solid #ddd1b9;border-radius:1rem;padding:1rem;margin:1rem 0}label,a,audio{display:block}textarea,input{max-width:95%;font:inherit}svg{width:42px;height:42px}small{margin:0 .5em}summary,button{cursor:pointer;padding:.5rem}a{overflow-wrap:anywhere}</style>'+markup+'<script>'+script+'</script></html>',{flag:'wx'})
