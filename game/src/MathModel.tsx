import type { ReactNode } from 'react'
import './math-model.css'

const numeral = (value: number) => value.toLocaleString('ar-EG', { useGrouping: false })
const range = (count: number) => Array.from({ length: count }, (_, index) => index)

function Label({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return <text x={x} y={y} textAnchor="middle" dominantBaseline="middle">{children}</text>
}

function Dots({ count, columns, x, y, step = 13, color = 'orange' }: {
  count: number; columns: number; x: number; y: number; step?: number; color?: string
}) {
  return range(count).map(index => (
    <circle key={index} className={color} cx={x + index % columns * step} cy={y + Math.floor(index / columns) * step} r={step * 0.3} />
  ))
}

function PlaceValue({ rows }: { rows: [number, number][] }) {
  return rows.map(([tens, ones], row) => {
    const y = rows.length === 1 ? 39 : 23 + row * 43
    return <g key={row} className={row === 1 || rows.length === 1 ? 'appear' : undefined}>
      {range(tens).map(index => <g key={index}>
        <rect className={row === 1 ? 'violet' : 'green'} x={71 + index * 38} y={y} width="31" height="29" rx="5" />
        <Dots count={10} columns={5} x={76 + index * 38} y={y + 11} step={5.2} color="white" />
      </g>)}
      <Dots count={ones} columns={5} x={203} y={y + 14} color={row === 1 ? 'violet' : 'green'} />
      <Label x={41} y={y + 14}>{numeral(tens * 10 + ones)}</Label>
    </g>
  })
}

function Groups({ count, size, color, remaining = 0 }: {
  count: number; size: number; color: string; remaining?: number
}) {
  return <>
    {range(count).map(index => <g key={index} className="appear" style={{ animationDelay: `${index * 110}ms` }}>
      <rect className="group" x={21 + index * 76} y="24" width="65" height="58" rx="10" />
      <Dots count={size} columns={size === 12 ? 4 : 5} x={31 + index * 76} y={size === 12 ? 39 : 53} step={11} color={color} />
      <Label x={53 + index * 76} y={100}>{numeral(size)}</Label>
    </g>)}
    {remaining > 0 && <g className="appear">
      <Dots count={remaining} columns={remaining} x={263} y={53} color="rose" />
      <Label x={269} y={100}>باقٍ {numeral(remaining)}</Label>
    </g>}
  </>
}

function FractionBar({ parts, selected, size }: { parts: number; selected: number; size: number }) {
  const width = 248 / parts
  return range(parts).map(index => <g key={index}>
    <rect className={index < selected ? 'blue appear' : 'group'} x={36 + index * width} y="32" width={width - 5} height="45" rx="8" />
    <g className={index < selected ? 'on-dark' : undefined}><Label x={33.5 + (index + 0.5) * width} y={55}>{numeral(size)}</Label></g>
  </g>)
}

const diagrams: Record<string, { description: string; drawing: ReactNode }> = {
  'olive-tens': {
    description: 'سلّتان في كلّ منهما عشر حبّات، وثلاث حبّات مفردة. المجموع ٢٣.',
    drawing: <PlaceValue rows={[[2, 3]]} />,
  },
  'olive-sum': {
    description: 'نجمع ١٣ و١٢. عشرتان وخمسة آحاد تساوي ٢٥.',
    drawing: <><PlaceValue rows={[[1, 3], [1, 2]]} /><Label x={160} y={106}>١٣ + ١٢ = ٢٥</Label></>,
  },
  'olive-left': {
    description: 'من ٣٥ نحذف عشرة وآحادين تساوي ١٢، فيبقى ٢٣.',
    drawing: <>
      <PlaceValue rows={[[3, 5]]} />
      <g className="removed appear">
        <path d="M148 39l29 29m0-29-29 29M237 49l10 8m0-8-10 8m13-8 10 8m0-8-10 8" />
      </g>
      <Label x={160} y={96}>٣٥ − ١٢ = ٢٣</Label>
    </>,
  },
  'orange-rows': {
    description: 'ثلاث مجموعات، في كلّ منها أربع برتقالات. المجموع ١٢.',
    drawing: <Groups count={3} size={4} color="orange" />,
  },
  'orange-factor': {
    description: 'أربع قفزات مقدار كلّ منها ٣. نبدأ من صفر ونصل إلى ١٢.',
    drawing: <>
      <path className="axis" d="M25 70H295" />
      {range(5).map(index => <g key={index}>
        {index > 0 && <path className="jump appear" style={{ animationDelay: `${index * 130}ms` }}
          d={`M${25 + (index - 1) * 67.5} 64q33.75 -55 67.5 0m-8 -5 8 5 1 -9`} />}
        <circle className="violet" cx={25 + index * 67.5} cy="70" r="4" />
        <Label x={25 + index * 67.5} y={91}>{numeral(index * 3)}</Label>
      </g>)}
    </>,
  },
  'orange-share': {
    description: 'نوزّع ١٥ برتقالة على ثلاث مجموعات بالتساوي. نصيب كلّ مجموعة ٥.',
    drawing: <Groups count={3} size={5} color="orange" />,
  },
  'market-divide': {
    description: 'نضع ٣٦ صابونة على ثلاثة رفوف بالتساوي. في كلّ رفّ ١٢ صابونة.',
    drawing: <Groups count={3} size={12} color="blue" />,
  },
  'market-rest': {
    description: 'من ١٤ خرزة نكوّن ثلاث مجموعات من أربع خرزات، وتبقى خرزتان.',
    drawing: <Groups count={3} size={4} color="violet" remaining={2} />,
  },
  'market-perimeter': {
    description: 'للمستطيل ضلعان طولهما ٤ وضلعان طولهما ٢. المحيط ١٢.',
    drawing: <>
      <rect className="group" x="102" y="29" width="116" height="58" rx="3" />
      <path className="outline appear" d="M102 29H218V87H102Z" />
      <Label x={160} y={16}>٤</Label><Label x={160} y={101}>٤</Label>
      <Label x={88} y={58}>٢</Label><Label x={232} y={58}>٢</Label>
    </>,
  },
  'spring-cycle': {
    description: 'مضاعفات ٢ هي ٢ و٤ و٦، ومضاعفات ٣ تبدأ بـ٣ و٦. أول مضاعف مشترك موجب هو ٦.',
    drawing: <>
      <rect className="group appear" x="259" y="18" width="36" height="86" rx="12" />
      <path className="axis" d="M54 40H277M54 80H277" />
      {[2, 3].map((interval, lane) => <g key={interval}>
        <Label x={25} y={40 + lane * 40}>×{numeral(interval)}</Label>
        {range(6 / interval).map(index => {
          const value = (index + 1) * interval
          const x = 54 + value * 37
          const y = 40 + lane * 40
          return <g key={value}>
            <circle className={lane === 0 ? 'green' : 'blue'} cx={x} cy={y} r="11" />
            <g className="on-dark"><Label x={x} y={y}>{numeral(value)}</Label></g>
          </g>
        })}
      </g>)}
    </>,
  },
  'spring-part': {
    description: 'نقسّم ١٢ إلى ثلاثة أجزاء متساوية. ثلث ١٢ يساوي ٤.',
    drawing: <FractionBar parts={3} selected={1} size={4} />,
  },
  'spring-parts': {
    description: 'نقسّم ١٢ إلى أربعة أجزاء متساوية، ونأخذ ثلاثة أجزاء. ثلاثة أرباع ١٢ تساوي ٩.',
    drawing: <FractionBar parts={4} selected={3} size={3} />,
  },
  'coast-unit': {
    description: 'ثمن ثلاث قطع متساوية ١٥ شيكلًا. ثمن القطعة الواحدة ٥ شواكل.',
    drawing: <>
      <FractionBar parts={3} selected={1} size={5} />
      <Label x={160} y={94}>المجموع ١٥ شيكلًا</Label>
    </>,
  },
  'coast-ratio': {
    description: 'في كلّ مجموعة قطعتان خضراوان وثلاث زرقاء. في مجموعتين أربع خضراء وستّ زرقاء.',
    drawing: range(2).map(index => <g key={index} className={index === 1 ? 'appear' : undefined}>
      <rect className="group" x={40 + index * 126} y="26" width="112" height="60" rx="10" />
      <Dots count={2} columns={2} x={80 + index * 126} y={44} step={16} color="green" />
      <Dots count={3} columns={3} x={80 + index * 126} y={68} step={16} color="blue" />
    </g>),
  },
  'coast-percent': {
    description: '٢٥ من كلّ ١٠٠ تعني ربع الكميّة. ربع ٤٠ يساوي ١٠.',
    drawing: <>
      <FractionBar parts={4} selected={1} size={10} />
      <Label x={65} y={94}>٢٥٪</Label>
      <Label x={197} y={94}>المجموع ٤٠</Label>
    </>,
  },
}

export function MathModel({ lessonId }: { lessonId: string }) {
  const diagram = diagrams[lessonId]
  if (!Object.hasOwn(diagrams, lessonId)) return null

  return <svg className="math-model" viewBox="0 0 320 116" role="img" lang="ar" aria-label={diagram.description}>
    {diagram.drawing}
  </svg>
}
