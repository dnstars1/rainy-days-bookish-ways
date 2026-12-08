import { useState } from 'react'
import './GenreSunburst.css'

export interface GenreNode {
  name: string
  value: number
  children?: GenreNode[]
}

const colours: Record<string, string> = {
  Fiction: '#C65D28', 'Non-fiction': '#58734D', Unclassified: '#817970',
  'Crime, Mystery & Thriller': '#A63A32', 'Literary & Contemporary Fiction': '#C65D28',
  Romance: '#E9B44C', 'Fantasy & Science Fiction': '#69452C',
  'Humour & Comedy': '#D68A4B', Classics: '#B78A4B', 'Other Fiction': '#B5A28D',
  'Historical Fiction': '#986650', Horror: '#76575B',
  'Lifestyle, Arts & Culture': '#58734D', 'Health & Wellbeing': '#78936B',
  'Psychology & Self-development': '#9BA77A', 'Biography & Memoirs': '#45645C',
  'Business & Finance': '#A8AD80', 'History, Society & Politics': '#687D55',
  'Religion & Spirituality': '#8A9B87', 'Science & Nature': '#547E75',
  'Other Non-fiction': '#B5BFA2',
}
const colour = (name: string) => colours[name] ?? '#817970'
const format = (n: number) => n.toLocaleString('en-GB', { maximumFractionDigits: 2 })
const percent = (n: number, total: number) => `${(100 * n / total).toFixed(1)}%`
const point = (r: number, a: number) => `${160 + r * Math.cos(a)} ${160 + r * Math.sin(a)}`

// Split a complete circle into two arcs: a single SVG arc cannot draw 360 degrees.
function sector(inner: number, outer: number, start: number, end: number) {
  const arc = (r: number, a: number, b: number, sweep: number) => {
    const span = Math.abs(b - a)
    if (span >= 2 * Math.PI - 1e-9) {
      return `A ${r} ${r} 0 0 ${sweep} ${point(r, (a+b)/2)} A ${r} ${r} 0 0 ${sweep} ${point(r,b)}`
    }
    return `A ${r} ${r} 0 ${span > Math.PI ? 1 : 0} ${sweep} ${point(r,b)}`
  }
  return `M ${point(outer,start)} ${arc(outer,start,end,1)} L ${point(inner,end)} ${arc(inner,end,start,0)} Z`
}

export default function GenreSunburst({ data }: { data: GenreNode }) {
  // A new hierarchy resets interaction state when global filters change.
  return <SunburstView key={JSON.stringify(data)} data={data} />
}

function SunburstView({ data }: { data: GenreNode }) {
  const [focus, setFocus] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const categories = (data.children ?? []).filter(n => n.value > 0)
  const visible = categories.filter(n => !focus || n.name === focus)
  const total = visible.reduce((sum, n) => sum + n.value, 0)
  if (!total) return <p className="genre-empty" role="status">No audiobook loans match this selection.</p>

  const segments: { id: string; node: GenreNode; parent: string; inner: number; outer: number; start: number; end: number; category: boolean }[] = []
  let angle = -Math.PI / 2
  for (const cat of visible) {
    const end = angle + 2 * Math.PI * cat.value / total
    segments.push({ id: cat.name, node: cat, parent: cat.name, inner: 64, outer: 101, start: angle, end, category: true })
    let childAngle = angle
    for (const genre of cat.children ?? []) {
      if (genre.value <= 0) continue
      const childEnd = childAngle + 2 * Math.PI * genre.value / total
      segments.push({ id: `${cat.name}/${genre.name}`, node: genre, parent: cat.name, inner: 105, outer: 151, start: childAngle, end: childEnd, category: false })
      childAngle = childEnd
    }
    angle = end
  }
  const active = segments.find(s => s.id === (hover ?? selected))
  const reset = () => { setFocus(null); setSelected(null); setHover(null) }
  const activate = (s: typeof segments[number]) => {
    setHover(null)
    if (s.category) { setFocus(focus === s.parent ? null : s.parent); setSelected(null) }
    else setSelected(selected === s.id ? null : s.id)
  }
  const description = (s: typeof segments[number]) => `${s.node.name}: ${format(s.node.value)} ${s.category ? 'loans' : 'weighted loans'}, ${percent(s.node.value,total)} of ${focus ?? 'selected loans'}`
  return <div className="genre-sunburst">
    <div className="genre-toolbar"><span>{focus ?? 'All categories'}</span><button type="button" onClick={reset} disabled={!focus && !selected}>Reset</button></div>
    <svg viewBox="0 0 320 320" className="genre-chart" role="group" aria-label="Interactive audiobook genre sunburst">
      {segments.map(s => <path key={s.id} d={sector(s.inner,s.outer,s.start,s.end)} fill={colour(s.node.name)}
        className="genre-segment" opacity={active && active.id !== s.id && !(s.category && s.parent === active.parent) && !(active.category && s.parent === active.parent) ? 0.3 : 1}
        role="button" tabIndex={0} aria-label={description(s)} aria-pressed={s.category ? focus === s.parent : selected === s.id}
        onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(s.id)} onBlur={() => setHover(null)}
        onClick={() => activate(s)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(s) } }}><title>{description(s)}</title></path>)}
      <text x="160" y="157" textAnchor="middle" className="genre-centre-value">{active ? percent(active.node.value,total) : format(total)}</text>
      <text x="160" y="176" textAnchor="middle" className="genre-centre-label">{active ? 'of visible loans' : 'Audiobook loans'}</text>
    </svg>
    <div className="genre-detail" aria-live="polite">{active ? <><strong>{active.node.name}</strong><span>{format(active.node.value)} {active.category ? 'loans' : 'weighted loans'} · {percent(active.node.value,total)}</span></> : <span>Select a category to focus, or a genre to explore.</span>}</div>
    <div className="genre-legend">{visible.map(cat => <div key={cat.name}>
      {segments.filter(s => s.parent === cat.name).map(s => <button key={s.id} type="button" className={`genre-legend-row ${s.category ? 'genre-category' : ''}`} aria-pressed={s.category ? focus === s.parent : selected === s.id} onClick={() => activate(s)} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(s.id)} onBlur={() => setHover(null)}>
        <span className="genre-swatch" style={{ background: colour(s.node.name) }}/><span>{s.node.name}</span><span>{percent(s.node.value,total)}</span>
      </button>)}
    </div>)}</div>
    <p className="genre-note">Each loan contributes one unit, divided equally across its genres. Percentages refer to the visible selection.</p>
  </div>
}
