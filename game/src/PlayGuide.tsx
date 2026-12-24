import {useState} from 'react'
import {Character,ObjectArt} from './Art'
import {playSfx} from './audio-director'
import {Icon} from './Icon'
import type {Settings} from './store'

export function PlayGuide({settings}:{settings?:Settings}){
 const [picked,pick]=useState(false),[finished,finish]=useState(false)
 return <section id="play-guide" className="playGuide" aria-label="تجربة طريقة اللعب">
 <Character hero="mowja" pose={finished?'celebrating':picked?'pointing':'explaining'}/>
 <div><p aria-live="polite">{finished?'هيك بتلعب! صرت جاهزًا للرحلة — وزر «ساعدني» متاح دائمًا بلا عقوبة.':picked?'الآن اضغط زر «تحقّق» لتثبيت اختيارك.':'خطوة ١ من ٢: جرّب لمس البلّورة.'}</p>
 <div className="guideActions">
 <button type="button" className="guideCrystal" aria-label="اختر البلّورة" aria-pressed={picked} disabled={finished} onClick={()=>{const next=!picked;pick(next);if(settings)playSfx(next?'crystal-1':'tap',settings)}}><ObjectArt art="crystal"/>{picked&&<Icon name="check" size={16}/>}</button>
 <Icon name="back" size={16}/>
 {finished?<button className="lightBtn" onClick={()=>{pick(false);finish(false);if(settings)playSfx('tap',settings)}}><Icon name="repeat"/>أعد التجربة</button>:<button className="primary" disabled={!picked} onClick={()=>{finish(true);if(settings)playSfx('correct',settings)}}><Icon name="check"/>تحقّق</button>}
 </div></div></section>
}
