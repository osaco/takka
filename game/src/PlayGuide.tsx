import {useState} from 'react'
import {Character,ObjectArt} from './Art'
import {Icon} from './Icon'

export function PlayGuide(){
 const [picked,pick]=useState(false),[finished,finish]=useState(false)
 return <section id="play-guide" className="playGuide" aria-label="تجربة طريقة اللعب">
 <Character hero="mowja" pose={finished?'celebrating':'pointing'}/>
 <div><p aria-live="polite">{finished?'هيك بتلعب! صرت جاهز للرحلة.':picked?'الآن اضغط علامة الصحّ.':'جرّب لمس البلّورة.'}</p>
 <div className="guideActions">
 <button type="button" className="guideCrystal" aria-label="اختر البلّورة" aria-pressed={picked} disabled={finished} onClick={()=>pick(!picked)}><ObjectArt art="crystal"/>{picked&&<Icon name="check" size={16}/>}</button>
 <Icon name="back" size={16}/>
 {finished?<button className="lightBtn" onClick={()=>{pick(false);finish(false)}}><Icon name="repeat"/>أعد التجربة</button>:<button className="primary" disabled={!picked} onClick={()=>finish(true)}><Icon name="check"/>تحقّق</button>}
 </div></div></section>
}
