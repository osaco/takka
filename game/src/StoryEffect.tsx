import type { ReactNode } from 'react'
import './story-effect.css'

const gold = '#ffe09b'
const quartz = '#dda3e4'
const jade = '#91d7b6'
const mist = '#a5c4dc'
const ink = '#4b4567'
const paper = '#fff1c5'

function Spark({ x, y }: { x: number; y: number }) {
  return <path fill={gold} stroke="none" d="M0-6 2-2 6 0 2 2 0 6-2 2-6 0-2-2Z" transform={'translate(' + x + ' ' + y + ')'} />
}

function Arrow({ x, y }: { x: number; y: number }) {
  return <path fill="none" stroke={gold} strokeWidth="4" d="M-11 0h22m-7-7 7 7-7 7" transform={'translate(' + x + ' ' + y + ')'} />
}

function Crystal({ x, y }: { x: number; y: number }) {
  return <>
    <path d="M0-12 9-3 7 6 0 12-8 4-8-4Z" fill={quartz} transform={'translate(' + x + ' ' + y + ')'} />
    <path d="M0-8 1-1 7-2M1-1 0 8" stroke="#fff1f1" strokeWidth="1.3" fill="none" transform={'translate(' + x + ' ' + y + ')'} />
  </>
}

function Lantern({ x, y, alternating = false }: { x: number; y: number; alternating?: boolean }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path d="M-4-11v-3q4-8 8 0v3M-7-11H7l3 5-2 14H-8l-2-14Z" fill={alternating ? '#a58cd2' : '#d58573'} />
      <path d="M-5-5H5L4 5h-8Z" fill={alternating ? '#efe0ff' : gold} />
      <path d="M-8 9H8" stroke={ink} strokeWidth="2.5" />
    </g>
  )
}

function Book({ x, y }: { x: number; y: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path d="M-19-9Q-5-12 0-5Q5-12 19-9v20Q8 9 0 15Q-8 9-19 11Z" fill="#b49acf" />
      <path d="M-16-11Q-6-13 0-7q7-6 16-4V7Q5 7 0 12Q-5 7-16 7Z" fill={paper} />
      <path d="M0-7v18m-10-14 5 1m10 0 5-1" fill="none" stroke="#947a7f" strokeWidth="1.2" />
    </g>
  )
}

function LetterTile({ x, y, letter }: { x: number; y: number; letter: string }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <rect x="-15" y="-17" width="30" height="34" rx="5" fill={paper} />
      <text x="0" y="5" fill="#413351" stroke="none" textAnchor="middle" fontSize="24" className="story-effect__glyph">{letter}</text>
    </g>
  )
}

function Drop({ x, y }: { x: number; y: number }) {
  return <path transform={'translate(' + x + ' ' + y + ')'} d="M0-6 4 0q2 5-4 6q-6-1-4-6Z" fill="#a1dafa" />
}

function Cup({ x, y, water = false }: { x: number; y: number; water?: boolean }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path d="M-10-6H10L8 10H-8Z" fill={water ? mist : '#cf8e7f'} />
      <ellipse cy="-6" rx="10" ry="3.6" fill={water ? '#96dbed' : '#876575'} />
      {water && <path d="M10-3h4q5 1 4 5q-1 4-9 3" fill="none" />}
    </g>
  )
}

function Sprig({ x, y }: { x: number; y: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path d="M0 10V-8" stroke="#517b68" strokeWidth="2.4" />
      <path d="M0-1q-13 0-13-12Q0-12 0-1Zm0 0q-1-14 13-16q1 14-13 16Z" fill={jade} />
    </g>
  )
}

function Tray(){return <path fill="#a67d66" d="m30 66 22-21h83l16 20-8 32H39Z M30 66l15 7h92l14-8"/>}
const effects = {
  'read-words-with-al': <><path fill="#b08367" d="M27 88h126v8H27z"/><Lantern x={52} y={72}/><LetterTile x={105} y={70} letter="ال"/></>,
  'group-ten': <><Book x={130} y={72}/>{[60,74,88].map(x=><circle key={x} cx={x} cy="95" r="4" fill={jade}/>)}{Array.from({length:10},(_,i)=><Spark key={i} x={42+i%5*13} y={58+Math.floor(i/5)*19}/>)}</>,
  'read-place-words': <><path d="M39 89h101m-91 0v10m80-10v10" stroke="#bb966f" strokeWidth="5"/><path d="M62 69h56v20H62z" fill="#ad7558"/><Book x={90} y={53}/></>,
  'share-equally': <>{[55,121].map(x=><g key={x}><path d={`M${x-22} 73h44q-4 20-22 20t-22-20Z`} fill={jade}/>{[-12,0,12].map(dx=><circle key={dx} cx={x+dx} cy={71} r="5" fill={gold}/>)}</g>)}</>,
  'understand-short-note': <><path fill={paper} d="m30 62 38-6 7 26-39 6Z"/><path d="m40 68 19-4m-17 11 13-3" fill="none"/><Lantern x={111} y={75}/><g className="story-effect__spark"><Spark x={93} y={51}/><Spark x={133} y={48}/><Spark x={144} y={70}/></g></>,
  'assemble-five': <><Tray/>{[54,72,90,108,126].map((x,i)=><Crystal key={x} x={x} y={63+i%2*6}/>)}</>,
  'read-ba-family-words': <><Tray/><path d="M65 52h50v36H65z" fill={paper}/><text x="90" y="77" textAnchor="middle" stroke="none" fill={ink} fontSize="22">باب</text></>,
  'measure-with-units': <><path fill="#c19873" d="m29 49 115-2 6 19-122 4Z"/>{[34,62,90,118].map((x,i)=><rect key={x} x={x} y="70" width="28" height="21" fill={i%2?jade:quartz}/>)}</>,
  'read-ta-tha': <><path d="M38 93h104" stroke={gold} strokeWidth="5"/><LetterTile x={63} y={71} letter="ت"/><LetterTile x={119} y={71} letter="ث"/></>,
  'subtract-count': <><Tray/><Crystal x={77} y={63}/><path fill={paper} d="m102 68 36 4-4 25-36-4Z"/><text x="117" y="89" textAnchor="middle" stroke="none" fill={ink} fontSize="22">١</text></>,
  'count-to-five': <>
    <path d="M23 108h134v10H23Z" fill="#655471" />
    <path d="M29 109V88h31v21m63 0V86h29v23" fill="#c18a9d" />
    <path className="story-effect__lift" d="M57 100V85l14-15h42l13 15v15Z" fill="#e2a1af" />
    <path className="story-effect__lift" d="M57 85h69m-55-6h44" fill="none" stroke="#ffe2cc" strokeWidth="2" />
    <path d="M56 41q36-15 72 0l-5 17H62Z" fill="#8e687f" />
    <g className="story-effect__light"><Crystal x={71} y={40} /><Crystal x={92} y={37} /><Crystal x={113} y={40} /></g>
    <g className="story-effect__spark"><Spark x={135} y={62} /><Spark x={48} y={64} /></g>
  </>,
  'find-ba': <>
    <path d="M32 101V53q0-12 14-12h88q13 0 13 12v48Z" fill="#8f74ae" />
    <rect x="45" y="52" width="44" height="47" rx="7" fill="#544768" />
    <g className="story-effect__drop"><LetterTile x={67} y={75} letter="ب" /></g>
    <g className="story-effect__light"><Arrow x={116} y={75} /><Spark x={124} y={47} /></g>
    <path d="M23 101h132v10H23Z" fill="#b091bd" />
  </>,
  'hear-home': <>
    <path d="M23 45q31-8 63-2q41 11 68-5v68q-35 8-74 0q-33-5-57 3Z" fill="#d8cc9e" />
    <path d="M29 87q20-9 24-15q10-5 15 5t15 9q11-2 18-17" fill="none" stroke="#698481" strokeWidth="3" />
    <path className="story-effect__trail" d="M37 94q17-6 24 1q14 10 28-8l18-24" fill="none" stroke="#86505f" strokeWidth="3.3" strokeDasharray="4 6" />
    <path d="M103 81V60l18-14 18 14v21Z" fill="#f5c289" />
    <path d="M99 60l22-20 23 20-4 5-19-15-19 15Z" fill="#cb7893" />
    <path d="M120 81V66h9v15" fill="#7b748e" />
    <g className="story-effect__spark"><Spark x={119} y={29} /></g>
  </>,
  'drying-water': <>
    <path d="M109 71q0-17 14-17q16 0 17 17" fill="none" stroke="#d4a5bc" strokeWidth="4" />
    <path d="M101 75q1-9 9-9h43q8 0 10 9l-5 35h-52Z" fill="#775e87" />
    <g className="story-effect__paper">
      <path d="M46 35h35l14 12v53H46Z" fill={paper} />
      <path d="M81 35v13h13M55 63h30M55 74h23M55 85h18" fill="none" stroke="#b29587" />
      <g className="story-effect__water"><Drop x={57} y={54} /><Drop x={73} y={68} /><Drop x={85} y={83} /></g>
    </g>
    <path d="M104 83q23 8 56 0l-2 27h-52Z" fill="#a2799a" />
    <circle cx="133" cy="94" r="3.9" fill={gold} />
    <g className="story-effect__spark"><Spark x={77} y={29} /></g>
  </>,
  'return-salam': <>
    <path d="M28 106V78q0-11 12-11q11-1 13 11v28Zm83 0V77q1-16 16-16q13 0 15 16v29Z" fill={jade} />
    <path d="M20 108h139" stroke="#e9b5a0" fill="none" strokeWidth="3" />
    <path d="M25 49q-1-12 12-13h26q13 0 13 12q-1 12-13 12H43l-10 7 1-8q-9-2-9-10Z" fill={paper} />
    <path className="story-effect__light" d="M87 45q-1-12 13-13h27q12 1 12 13q0 11-11 12l1 7-11-7h-18q-13 0-13-12Z" fill={gold} />
    <path d="M42 48h18m45-3h17" fill="none" stroke="#816a82" strokeWidth="3" strokeDasharray="1 7" />
    <g className="story-effect__spark"><Arrow x={153} y={90} /></g>
  </>,
  'repeat-pattern': <>
    <path d="M23 113V99h30V88h31V77h32V66h41v47Z" fill="#9284aa" />
    <path d="M25 99h29V88h31V77h32V66h40" fill="none" stroke="#e3b7ae" strokeWidth="3" />
    <g className="story-effect__light"><Lantern x={37} y={81} /></g>
    <g className="story-effect__light story-effect__light--second"><Lantern x={68} y={70} alternating /></g>
    <g className="story-effect__light story-effect__light--third"><Lantern x={100} y={59} /></g>
    <g className="story-effect__light story-effect__light--fourth"><Lantern x={132} y={48} alternating /></g>
  </>,
  'ba-through-word': <>
    <path d="M27 111V83h103v28Z" fill="#8775a5" />
    <g className="story-effect__drop">
      <LetterTile x={47} y={76} letter="بـ" />
      <LetterTile x={79} y={67} letter="ـبـ" />
      <LetterTile x={111} y={76} letter="ـب" />
    </g>
    <path d="M25 86q49 11 105 0v27H25Z" fill="#b58cb2" />
    <g className="story-effect__light"><Book x={145} y={52} /><Spark x={158} y={30} /></g>
  </>,
  'hear-door-window': <>
    <path d="M37 110V61q0-29 30-29q29 0 29 29v49Z" fill="#a88fc0" />
    <path d="M45 110V62q0-21 22-21q21 0 21 21v48Z" fill="#e3ae7f" />
    <path d="M57 55q18-9 21 8v43H53V66Z" fill="#f1c98d" />
    <circle cx="79" cy="82" r="3.2" fill="#716184" />
    <path d="M108 50h36v30h-36Z" fill={mist} />
    <path d="M126 51v28m-16-14h32" fill="none" />
    <g className="story-effect__light"><Lantern x={113} y={95} /><Spark x={106} y={42} /></g>
    <path d="M27 111h127" fill="none" stroke="#f4cc94" strokeWidth="3" />
  </>,
  'light-and-shadow': <>
    <path d="M130 33h29v73h-29Z" fill="#cfb0c4" />
    <path d="M135 41h17v57h-17Z" fill="#ffe1a4" />
    <path d="M40 68l48-22v47L40 79Z" fill="#f6dd9b" stroke="none" />
    <path d="M25 65q0-13 14-15l10 20H25Z" fill="#e9ae72" />
    <path d="M28 72v29m-10 1h27" fill="none" stroke="#f3c58a" strokeWidth="3" />
    <path className="story-effect__lift" d="M85 58h11v44H85Z" fill="#806b90" />
    <g className="story-effect__light">
      <path d="M136 63h15v25h-15Z" fill="#746789" stroke="none" />
      <path d="M141 75l3-3 3 3m-3-3v9" fill="none" stroke="#f1cf9d" strokeWidth="1.4" />
    </g>
    <path d="M14 107h150" fill="none" stroke="#eabca4" strokeWidth="3" />
  </>,
  'show-gratitude': <>
    <path d="M32 110V54q2-16 19-16h74q18 0 20 16v56Z" fill="#ac91b4" />
    <path d="M41 109V58q0-12 15-12h63q16 0 16 12v51Z" fill="#5e5779" />
    <path d="M54 48v51m65-51v51" fill="none" stroke="#e4bd96" strokeWidth="2.5" />
    <g className="story-effect__lift"><path d="M44 90h88v12H44Z" fill="#9cc6b8" /><Book x={88} y={72} /></g>
    <g className="story-effect__spark"><Spark x={152} y={39} /></g>
  </>,
  'compare-groups': <>
    <path d="M20 99h141v12H20Z" fill="#b593aa" />
    <Cup x={41} y={86} /><Cup x={72} y={86} /><Cup x={103} y={86} /><Cup x={138} y={86} water />
    <g className="story-effect__drop"><ellipse cx="41" cy="76" rx="4.2" ry="2.7" fill={gold} /></g>
    <g className="story-effect__drop story-effect__light--second"><ellipse cx="72" cy="76" rx="4.2" ry="2.7" fill={gold} /></g>
    <g className="story-effect__drop story-effect__light--third"><ellipse cx="103" cy="76" rx="4.2" ry="2.7" fill={gold} /></g>
    <g className="story-effect__spark"><Spark x={135} y={53} /></g>
  </>,
  'read-ba-vowels': <>
    <path d="M27 86h124v21H27Z" fill="#a17d9b" />
    <path d="M37 106v9m103-9v9" stroke="#e8c9aa" strokeWidth="3" />
    <g className="story-effect__drop"><LetterTile x={50} y={67} letter="بَ" /></g>
    <g className="story-effect__drop story-effect__light--second"><LetterTile x={83} y={67} letter="بِ" /></g>
    <Book x={125} y={73} />
    <g className="story-effect__spark"><Spark x={81} y={38} /></g>
  </>,
  'hear-plant-words': <>
    <path d="M22 107q72-16 136 0v8H22Z" fill="#648f7d" />
    <path d="M45 103V70m45 35V67m44 37V68" stroke="#dabca2" strokeWidth="3" />
    <g className="story-effect__drop">
      <rect x="29" y="53" width="32" height="26" rx="4" fill={paper} />
      <path d="M37 69q1-11 16-9q2 12-11 12Z" fill={jade} />
    </g>
    <g className="story-effect__drop story-effect__light--second">
      <rect x="74" y="49" width="32" height="26" rx="4" fill={paper} />
      <path d="M90 66q-10-10-1-10q3-3 6 0q7 1-5 10Z" fill="#e998a8" />
    </g>
    <g className="story-effect__drop story-effect__light--third">
      <rect x="118" y="53" width="32" height="26" rx="4" fill={paper} />
      <path d="M134 57l-7 13h14Z" fill={jade} /><path d="M134 70v4" />
    </g>
  </>,
  'plants-need-water': <>
    <path d="M25 103q35-13 80 0v10H25Z" fill="#a87979" />
    <g className="story-effect__rustle"><Sprig x={51} y={92} /><Sprig x={81} y={91} /></g>
    <path d="M27 48l20-11 11 17-17 14Z" fill={mist} />
    <path d="M52 51l14-1 5 7-13 6Z" fill={mist} />
    <path d="M28 52q-14-10-5-19q8-5 17 9" fill="none" stroke="#d9e3ed" strokeWidth="3" />
    <g className="story-effect__drops"><Drop x={68} y={62} /><Drop x={74} y={71} /><Drop x={66} y={80} /></g>
    <g className="story-effect__light"><Book x={127} y={92} /></g>
  </>,
  'kind-to-animals': <>
    <path d="M23 88q18-13 40 0q-2 17-20 17q-17-2-20-17Z" fill="#bd8a7c" />
    <path d="M28 88q14-8 30 0q-14 9-30 0Z" fill="#73596f" />
    <path d="M33 86q-5-10 6-15q5-3 9 2q7-2 9 5q0 7-8 9Z" fill={mist} />
    <path d="M56 77l6 3-6 3Z" fill={gold} /><circle cx="51" cy="77" r="1.1" fill={ink} />
    <path d="M117 100V67q0-19 16-19t16 19v33Z" fill="#ac8cbd" />
    <path d="M123 99V68q0-12 10-12t10 12v31Z" fill={gold} />
    <path className="story-effect__trail" d="M65 108q15-17 27-13q12 5 24-6" fill="none" stroke={paper} strokeWidth="3.5" strokeDasharray="3 6" />
    <g className="story-effect__spark"><Spark x={153} y={40} /><Spark x={118} y={37} /></g>
  </>,
} satisfies Record<string, ReactNode>

export const storyEffectIds = Object.keys(effects)

export function StoryEffect({ lessonId }: { lessonId: string }) {
  if (!Object.prototype.hasOwnProperty.call(effects, lessonId)) return null
  return (
    <svg className="story-effect" viewBox="0 0 180 132" aria-hidden="true" focusable="false" data-effect={lessonId}>
      <path d="M17 91Q13 49 49 33q14-8 42-8q35 1 53 16q26 19 22 46q-6 32-74 34Q26 121 17 91Z" fill="#1f2d4c" opacity=".91" />
      <path d="M21 88Q18 49 53 36q42-16 76 2q28 14 32 37" fill="none" stroke="#a4849a" strokeWidth="1.25" opacity=".75" />
      <g stroke={ink} strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round">
        {effects[lessonId as keyof typeof effects]}
      </g>
    </svg>
  )
}
