import manifest from './voices.json'
import type { Settings } from './store'
type Clip={id:string;script:string;file:string}
const clips=manifest.filter(c=>c.language==="en-US") as Clip[], lookup=new Map(clips.flatMap(c=>[[c.id,c],[c.script,c]] as [string,Clip][]))
let playing:HTMLAudioElement|null=null, serial=0
export function stopVoice(){serial++;if(playing){playing.pause();playing=null}}
export async function speak(keys:string[],settings:Settings,onError?:()=>void){
 stopVoice();const token=serial;if(settings.muted||settings.voice<=0)return
 for(const key of keys.filter(key=>key.startsWith("en."))){if(serial!==token)return;const clip=lookup.get(key);if(!clip){onError?.();return}
 const player=new Audio(import.meta.env.BASE_URL+clip.file);playing=player;player.volume=settings.voice
 try{await new Promise<void>((resolve,reject)=>{player.onended=()=>resolve();player.onpause=()=>resolve();player.onerror=reject;player.play().catch(reject)})}catch{if(serial===token)onError?.();return}}
}
export function effect(settings:Settings){if(settings.muted||settings.quiet||!settings.effects)return;const p=new Audio(import.meta.env.BASE_URL+'audio/chime.wav');p.volume=settings.effects;p.play().catch(()=>{})}
export const hasVoice=(key:string)=>lookup.has(key)
