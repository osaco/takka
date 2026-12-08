import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {lessons} from '../src/lessons'
import {uiScripts} from '../src/copy'
const clips=new Map<string,{id:string;script:string;language:string;purpose:string;speaker:string;file:string;pronunciationReview:string}>()
function add(script:string|undefined,purpose:string,english=false){if(!script?.trim())return;const id=english?script:'ar.'+createHash('sha256').update(script).digest('hex').slice(0,16)
if(!clips.has(id))clips.set(id,{id,script:english?script.slice(3):script,language:english?'en-US':'ar',purpose,speaker:english?'English narrator':'Arabic narrator',file:'audio/'+id+'.mp3',pronunciationReview:'pending native-speaker listening review'})}
for(const script of [...uiScripts,'أنهيت التدريب. يمكننا العودة إلى هذه المحطة وتجربة المهمة مرة أخرى.'])add(script,'navigation')
for(const l of lessons){add(l.story,'dialogue');add(l.consequence,'dialogue');add(l.title,'path');for(const a of l.activities){add(a.prompt,'instruction');add(a.explanation,'feedback');add(a.hint,'hint');if(a.audio)add(a.audio,'pronunciation',true);for(const it of [...a.items,...(a.display??[])]){if(it.voice)add(it.voice,'pronunciation',true);if(it.text&&l.domain!=='ar'&&l.domain!=='en')add(it.text,'choice')}}}
writeFileSync(new URL('../src/voices.json',import.meta.url),JSON.stringify([...clips.values()],null,2)+'\n');console.log(clips.size,'distinct scripts')
