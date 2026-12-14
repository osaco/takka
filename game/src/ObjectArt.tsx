import type { ReactNode } from 'react'
import {schoolObjects} from './SchoolObjects'

type Art = { label: string; drawing: ReactNode }

const soot = '#514266'
const twig = '#865f57'
const cream = '#fff0be'
const green = '#61bd8d'
const pink = '#e9889e'
const gold = '#f3bd6e'
const blue = '#75bed7'
const violet = '#ae9bd9'

function House({ type }: { type: 1 | 2 | 3 }) {
  if (type === 2) return <>
    <path d="M20 51V36Q20 27 28 22l20-9 20 9q8 5 8 14v38H20Z" fill="#f0ae85" />
    <path d="M14 43Q16 28 27 20L48 9l21 11q11 8 13 23q-16-3-34-20q-17 17-34 20Z" fill="#7775b1" />
    <path d="M43 74V51q0-7 7-7t7 7v23" fill="#97678c" />
    <circle cx="31" cy="51" r="5" fill={cream} /><circle cx="66" cy="51" r="5" fill={cream} />
    <path d="M13 75h70" fill="none" />
  </>
  if (type === 3) return <>
    <path d="M21 40H75L75 72H21Z" fill="#b7d5a0" />
    <path d="M18 45l9-22h42l10 22Z" fill="#b66f80" />
    <path d="M49 72V51h15v21" fill="#8c7aa9" />
    <path d="M29 52h13v11H29Z" fill={cream} />
    <path d="M17 74h62m-43-49v-8h7v8" fill="none" />
  </>
  return <>
    <path d="M22 43v31h52V43L48 23Z" fill="#f2cc8e" />
    <path d="M15 47l32-28q2-1 4 1l30 27-6 6-27-23-27 23Z" fill={pink} />
    <path d="M44 74V56q0-8 7-8t7 8v18" fill="#6c8d93" />
    <path d="M28 49h10v11H28Zm35 0h6v10h-6Z" fill={cream} />
    <path d="M14 75h68" fill="none" />
  </>
}

function Door({ type }: { type: 1 | 2 | 3 }) {
  const outline = type === 2 ? 'M27 77V36q0-21 21-21t21 21v41Z' : 'M27 77V19h42v58Z'
  return <>
    <path d="M20 81h56" fill="none" strokeWidth="4" />
    <path d={outline} fill={[gold, '#7ab999', '#b186ba'][type - 1]} strokeWidth="4" />
    {type === 1 && <path d="M36 26h23v18H36Zm0 30h23v13H36Z" fill="#d89564" />}
    {type === 2 && <path d="M38 72V35q0-11 10-11t10 11v37Z" fill="#90c8a1" />}
    {type === 3 && <><path d="M35 28h26v24H35Z" fill={blue} /><path d="M48 28v24m-13-12h26" /></>}
    <circle cx="61" cy="58" r="3.5" fill={cream} />
  </>
}

function Window({ type }: { type: 1 | 2 | 3 }) {
  const outline = type === 2 ? 'M23 70V43a25 25 0 0 1 50 0v27Z' : 'M23 23h50v47H23Z'
  return <>
    <path d={outline} fill={type === 3 ? '#eed3a0' : blue} stroke={type === 2 ? '#805b76' : soot} strokeWidth="4" />
    {type === 3 && <path d="M28 51q8-15 15-16q6 1 12 12q7-4 13-2v20H28Z" fill="#9cb98a" stroke="none" />}
    <path d="M24 48h48m-24-24v45M18 73h60" strokeWidth="4" fill="none" />
    <path d="M31 39l8-9m13 30 8-8" stroke="#f5ead6" strokeWidth="2.5" fill="none" />
  </>
}

function Leaf({ type }: { type: 1 | 2 | 3 }) {
  if (type === 2) return <>
    <path d="M34 70q-18-7-14-22q1-7 14-7q-2-15 11-16q5-9 17-11q0 10 4 14q9 1 8 10q1 7-6 11q10 5 4 12q-6 11-23 8Z" fill="#a6b76e" />
    <path d="M31 81q4-12 27-48M41 62l-11-9m16-1 13-3" fill="none" stroke="#52694c" />
  </>
  if (type === 3) return <>
    <path d="M38 70Q17 60 27 40Q40 22 72 19q5 34-17 49q-8 6-17 2Z" fill="#d99179" />
    <path d="M29 80l34-49M45 57l-10-11m16 3 12-2" fill="none" stroke="#905365" />
  </>
  return <>
    <path d="M32 68Q13 58 25 39q12-18 47-16q3 25-13 41q-10 10-27 4Z" fill={green} />
    <path d="M27 80q5-25 34-47M43 53l-9-9m8 12 18-4" fill="none" stroke="#327e68" />
  </>
}

function Flower({ type }: { type: 1 | 2 | 3 }) {
  return <>
    <path d="M48 77V42m-1 21Q32 48 23 56q5 15 23 13m2-8q14-17 25-10-4 15-24 17" fill="#84bc83" stroke="#4d815e" />
    {type === 2 ? <path d="M48 50Q21 47 22 22q11 5 19 12q-2-14 6-20q10 8 9 18q8-7 19-12q0 26-27 30Z" fill="#b294db" /> : <>
      <path d="M47 25q-14-19-21-2q-4 7 4 14q-14 9-4 18q8 7 20-3q12 12 22 4q8-8-3-18q12-10 3-18q-9-7-19 5Z" fill={type === 3 ? gold : pink} />
      <circle cx="47.5" cy="39" r="9" fill={type === 3 ? '#8d674f' : cream} />
    </>}
  </>
}

function Tree({ type }: { type: 1 | 2 | 3 }) {
  return <>
    <path d="M43 77l2-28h8l2 28Z" fill="#ac785a" stroke={twig} />
    {type === 2
      ? <path d="M25 61l9-14h-6l10-13h-5L48 13l15 21h-5l10 13h-6l9 14Z" fill="#558c83" stroke="#40606a" />
      : <path d="M27 57q-13-2-12-13q-1-10 13-14q-1-12 12-13q6-4 12 0q12-4 18 7q10 0 13 10q6 15-7 20q-5 7-25 6Z" fill={type === 3 ? '#d5a176' : green} stroke="#557b62" />}
    <path d="M16 79h66" fill="none" stroke="#7f826c" />
  </>
}

function Paper({ wet }: { wet: boolean }) {
  return <>
    <path d={wet ? 'M24 22Q42 12 68 22l9 15q-8 14 0 39q-32 11-56-1q7-27 3-53Z' : 'M23 18h36l15 15v43H23Z'} fill={wet ? '#c9d9e2' : '#f5e3b7'} />
    {wet
      ? <>
        <path d="M28 57q8-7 18-1q10 7 22 3m-39 8q9-7 20-1q9 6 19 2m-35-34q4-7 8 0q4 7-4 8q-8-1-4-8Z" fill="none" stroke="#596b86" />
        <path d="M47 46q3-6 6 0q3 5-3 6q-6-1-3-6Z" fill="#597a91" />
      </>
      : <path d="M59 18v15h15M33 49h28M33 60h19" fill="none" />}
  </>
}

function Soil({ wet }: { wet: boolean }) {
  return <>
    <path d="M12 69q8-12 18-11q6-16 18-14q14 1 18 13q11-2 18 12Z" fill={wet ? '#805f73' : '#c28e6c'} />
    {wet
      ? <>
        <path d="M34 56q5-5 12-5m5 8q8-2 15 2" fill="none" stroke="#ede0d0" />
        <path d="M41 32l6-11l6 11q1 6-6 7q-7-1-6-7Z" fill="#a9cbdc" stroke="#57687f" />
      </>
      : <path d="M32 63l6-4 5 5 8-7m7 4 5-2 4 4m-46-2 7 3m13-27-4-5m15 4 3-6" stroke="#774e53" fill="none" />}
    <path d="M14 72h68" stroke="#676051" />
  </>
}

function Beam({ blocked }: { blocked: boolean }) {
  return <>
    <path d="M12 74h72M79 19v53" fill="none" />
    <path d={blocked ? 'M24 39l22-10v35L24 53Z' : 'M24 39l54-20v50L24 53Z'} fill="#fae8a4" stroke="none" />
    <path d="M15 42v18m-7 10h17" fill="none" />
    <path d="M8 49q1-12 12-14l10 19H8Z" fill={gold} />
    {blocked ? <>
      <path d="M45 29h8v44h-8Z" fill="#7f7088" />
      <path d="M79 39v21" fill="none" stroke="#6c6280" strokeWidth="5" />
    </> : <path d="M79 29v29" fill="none" stroke="#f5c369" strokeWidth="5" />}
  </>
}

function Seedling({ drooped }: { drooped: boolean }) {
  return <>
    <path d="M14 73q34-13 68 0" fill="none" stroke="#c28e6c" strokeWidth="6" />
    {drooped ? <>
      <path d="M46 70q4-24 23-20q8 2 9 9" fill="none" stroke="#52765f" strokeWidth="3" />
      <path d="M66 51q14-7 16 15q-15-1-16-15Z" fill="#afa17b" />
      <path d="M57 54q-5-18-17-15q3 10 17 15Z" fill="#afa17b" />
    </> : <>
      <path d="M47 70V40" fill="none" stroke="#397d64" strokeWidth="3" />
      <path d="M47 57q-23 0-23-21q23 2 23 21Zm0-5q0-19 22-26q3 20-22 26Z" fill={green} />
    </>}
  </>
}

const objects = {
  crystal: { label: 'بلّورة', drawing: <>
    <path d="M50 16l17 18 4 22-24 25-23-26 4-23Z" fill="#c49cec" />
    <path d="M50 16l-12 23 9 42 24-25-22 3 18-25Z" fill="#ae77c8" stroke="none" />
    <path d="M28 32l10 7 29-5M38 39l9 42" stroke="#f5d6fb" fill="none" />
    <path d="M72 20l5-5m1 15 7-2m-64 5-6-4" fill="none" stroke="#b782b0" />
  </> },
  ring: { label: 'حلقة', drawing: <>
    <path d="M49 21a27 27 0 1 0 0 54a27 27 0 1 0 0-54Zm0 12a15 15 0 1 1 0 30a15 15 0 1 1 0-30Z" fill={gold} fillRule="evenodd" />
    <path d="M28 42q3-10 12-13" fill="none" stroke={cream} strokeWidth="4" />
  </> },
  seed: { label: 'بذرة', drawing: <>
    <path d="M47 68q-17-1-19-16q0-19 33-26q15 26-4 38q-6 4-10 4Z" fill="#bc8768" />
    <path d="M39 59q6-12 20-22m-13 9-1-7" fill="none" stroke="#7b5251" />
  </> },
  drop: { label: 'قطرة', drawing: <>
    <path d="M47 18q4 12 17 27q13 19-2 28q-14 9-28 1q-17-10-3-29Z" fill={blue} />
    <path d="M35 57q-2 8 5 12" fill="none" stroke="#d8f2ec" strokeWidth="4" />
  </> },
  leaf: { label: 'ورقة شجر', drawing: <Leaf type={1} /> },
  'leaf-2': { label: 'ورقة شجر', drawing: <Leaf type={2} /> },
  'leaf-3': { label: 'ورقة شجر', drawing: <Leaf type={3} /> },
  flower: { label: 'زهرة', drawing: <Flower type={1} /> },
  'flower-2': { label: 'زهرة', drawing: <Flower type={2} /> },
  'flower-3': { label: 'زهرة', drawing: <Flower type={3} /> },
  tree: { label: 'شجرة', drawing: <Tree type={1} /> },
  'tree-2': { label: 'شجرة', drawing: <Tree type={2} /> },
  'tree-3': { label: 'شجرة', drawing: <Tree type={3} /> },
  home: { label: 'بيت', drawing: <House type={1} /> },
  'home-2': { label: 'بيت', drawing: <House type={2} /> },
  'home-3': { label: 'بيت', drawing: <House type={3} /> },
  door: { label: 'باب', drawing: <Door type={1} /> },
  'door-2': { label: 'باب', drawing: <Door type={2} /> },
  'door-3': { label: 'باب', drawing: <Door type={3} /> },
  window: { label: 'نافذة', drawing: <Window type={1} /> },
  'window-2': { label: 'نافذة', drawing: <Window type={2} /> },
  'window-3': { label: 'نافذة', drawing: <Window type={3} /> },
  sun: { label: 'شمس', drawing: <>
    <circle cx="48" cy="48" r="20" fill="#ffd587" stroke="#b77558" />
    <path d="M48 13v8m0 54v8M13 48h8m54 0h8M23 23l6 6m38 38 6 6m-50 0 6-6m38-38 6-6" stroke="#cc8c5c" strokeWidth="4" />
  </> },
  rain: { label: 'مطر', drawing: <>
    <path d="M24 53Q12 49 15 38q3-10 15-9q5-15 19-14q15 2 17 15q16-1 17 12q0 11-13 11Z" fill="#adb9d8" />
    <path d="M31 63l-5 10m26-10-5 10m26-10-5 10" stroke="#3f86a8" strokeWidth="4" />
  </> },
  cloud: { label: 'سحابة', drawing: <path d="M24 68q-16-2-15-14q1-12 15-14q5-15 20-15q18-1 24 17q16-3 18 10q1 16-19 16Z" fill="#c4d0e5" /> },
  book: { label: 'كتاب', drawing: <>
    <path d="M15 25q23-8 33 3q13-11 33-3v44q-21-5-33 6q-14-11-33-6Z" fill="#a291cc" />
    <path d="M20 23q17-4 28 6q11-10 28-6v39q-17-2-28 8q-11-10-28-8Z" fill={cream} />
    <path d="M48 29v41m-22-34q8-1 15 4m14 0q8-5 15-4m-44 9q8-1 15 4m14 0q8-5 15-4" fill="none" stroke="#9e857c" />
  </> },
  lamp: { label: 'مصباح', drawing: <>
    <path d="M43 23a6 6 0 1 1 11 0m-17 2h24l7 12-5 34H35l-6-34Z" fill="#916887" />
    <path d="M38 38h22l-3 26H42Z" fill="#ffd577" />
    <path d="M48 44q8 7 3 13q-7 4-8-3q1-4 5-10Z" fill="#fff1b8" stroke="none" />
    <path d="M24 75h49M18 49h-6m72 0h-6" fill="none" />
  </> },
  pebble: { label: 'حصاة', drawing: <>
    <path d="M22 61q-6-10 5-19q9-13 31-12q15 3 20 17q5 12-8 18q-26 8-48-4Z" fill="#a59bb7" />
    <path d="M30 47q11-10 28-10" fill="none" stroke="#dbcee1" strokeWidth="3" />
  </> },
  water: { label: 'ماء', drawing: <>
    <path d="M14 48q10-10 22 0t23 0t23 0v23H14Z" fill={blue} />
    <path d="M23 60q7-5 14 0m7 3q7 5 14 0m5-5q7-5 12 0" fill="none" stroke="#e0f3e6" />
  </> },
  paper: { label: 'ورقة', drawing: <Paper wet={false} /> },
  'paper-wet': { label: 'ورقة مبلّلة', drawing: <Paper wet /> },
  'paper-dry': { label: 'ورقة جافّة', drawing: <Paper wet={false} /> },
  'soil-wet': { label: 'تربة رطبة', drawing: <Soil wet /> },
  'soil-dry': { label: 'تربة جافّة', drawing: <Soil wet={false} /> },
  'beam-open': { label: 'مصباح وبينَه وبين الجدار فراغ', drawing: <Beam blocked={false} /> },
  'beam-blocked': { label: 'بطاقة بين المصباح والجدار', drawing: <Beam blocked /> },
  seedling: { label: 'شتلة أوراقها مرفوعة', drawing: <Seedling drooped={false} /> },
  'seedling-drooped': { label: 'شتلة أوراقها متدلّية', drawing: <Seedling drooped /> },
  cup: { label: 'كوب', drawing: <>
    <path d="M65 39q16-6 15 7q0 10-15 10" fill="none" stroke="#735c8d" strokeWidth="4" />
    <path d="M24 30h44l-5 28q-1 10-18 10q-15 0-17-10Z" fill={violet} />
    <ellipse cx="46" cy="30" rx="22" ry="5" fill="#dfd1eb" /><path d="M36 43l2 12" fill="none" stroke="#e7d1f3" strokeWidth="3" />
  </> },
  box: { label: 'صندوق', drawing: <>
    <path d="M20 37l28-16 28 16v29L47 80 20 65Z" fill="#d3a079" />
    <path d="M20 37l27 15 29-15-28-16Z" fill="#edc289" />
    <path d="M47 52v28m-9-52 28 15v13l-9 5V47L29 33Z" stroke={twig} fill="#c18276" />
  </> },
  nest: { label: 'عش', drawing: <>
    <path d="M16 47q32-22 64 0q-5 27-32 28q-29-2-32-28Z" fill="#c28e68" />
    <path d="M17 47q31-12 62 0q-33 19-62 0Z" fill="#8c655c" />
    <path d="M21 55q16 9 37 7m-25 4 27 3m-5-14 21-2" fill="none" stroke="#edd096" />
  </> },
  feather: { label: 'ريشة', drawing: <>
    <path d="M31 67q-10-15 6-34q11-15 38-17q0 28-15 40l-7-2-3 9q-10 5-19 4Z" fill={violet} />
    <path d="M23 78l42-49M38 61l-4-13m13 4 13-2" fill="none" />
  </> },
  apple: { label: 'تفّاحة', drawing: <>
    <path d="M47 35q-19-12-28 5q-7 16 8 31q12 10 21 2q12 8 23-2q13-14 7-30q-8-15-31-6Z" fill={pink} />
    <path d="M47 34q-2-11 3-17" fill="none" stroke={twig} strokeWidth="3" />
    <path d="M50 29q3-13 19-13q-3 13-19 13Z" fill={green} />
    <path d="M27 51q1-7 7-10" fill="none" stroke="#fbc8b2" strokeWidth="4" />
  </> },
  bird: { label: 'طائر', drawing: <>
    <path d="M26 54l-13-13q13 0 23 4q12-7 16-19q9-11 21-4q8 7 3 20q-2 22-25 26q-21 0-25-14Z" fill={blue} />
    <path d="M77 32l10 5-11 4Z" fill={gold} />
    <circle cx="69" cy="31" r="2.5" fill={soot} />
    <path d="M37 53q12-13 24-6q-7 10-21 12m11 9-4 9m12-11-3 11" fill="none" />
  </> },
  bridge: { label: 'جسر', drawing: <>
    <path d="M13 63q14-4 24-18q11-16 23 0q10 14 23 18v11H13Z" fill={pink} />
    <path d="M36 73q6-23 13-22q9 0 14 22" fill="#d0e7e1" />
    <path d="M14 52q12-2 22-17q11-16 24 0q10 14 23 17M18 52v12m11-20v13m43-13v12m7-7v12" fill="none" stroke="#756384" strokeWidth="3" />
  </> },
  hand: { label: 'يد', drawing: <path d="M34 76 18 55q-4-7 2-10q4-2 10 4l6 7V23q0-6 5-6q5 0 5 6v21-24q0-5 5-5q5 0 5 5v23-19q0-4 5-4q5 0 5 5v20-12q1-5 6-4q5 1 5 6v23q0 10-10 19Z" fill="#daa17d" /> },
  circle: { label: 'دائرة', drawing: <circle cx="48" cy="48" r="25" fill={gold} strokeWidth="3" /> },
  square: { label: 'مربّع', drawing: <path d="M24 24h48v48H24Z" fill={blue} strokeWidth="3" strokeLinejoin="miter" /> },
  triangle: { label: 'مثلّث', drawing: <path d="M48 21 78 72H18Z" fill={pink} strokeWidth="3" strokeLinejoin="miter" /> },
  ...schoolObjects,
} satisfies Record<string, Art>

export const objectArtKeys = Object.keys(objects)

function findObject(art?: string): Art | undefined {
  if (!art || !Object.prototype.hasOwnProperty.call(objects, art)) return undefined
  return objects[art as keyof typeof objects]
}

export function objectLabel(art?: string) {
  return findObject(art)?.label
}

export function ObjectArt({ art, className = '' }: { art?: string; className?: string }) {
  const object = findObject(art)
  if (!object) return null
  return (
    <svg className={'takka-object ' + className} viewBox="0 0 96 96" aria-hidden="true" focusable="false" width="96" height="96">
      <g stroke={soot} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {object.drawing}
      </g>
    </svg>
  )
}
