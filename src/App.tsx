import BestsellerComparison from './components/BestsellerComparison'
import { useEffect, useState, type ReactNode } from 'react'
import GenreSunburst, { type GenreNode } from './components/GenreSunburst'

type GenreData = { schema_version: number; by_year: Record<string, Record<string, GenreNode>> }

const palette = {
  orange: '#C65D28',
  mustard: '#E9B44C',
  red: '#A63A32',
  brown: '#69452C',
  green: '#58734D',
  grey: '#EAE7E2',
  ink: '#35291F',
  cream: '#FBF8F1',
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function Icon({ name, size = 20 }: { name: 'book' | 'library' | 'calendar' | 'cloud' | 'headphones' | 'spark'; size?: number }) {
  const paths: Record<string, ReactNode> = {
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z" /></>,
    library: <><path d="M4 19V9M9 19V9M15 19V9M20 19V9" /><path d="m3 6 9-3 9 3v2H3zM2 21h20" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    cloud: <><path d="M17.5 18H7a4 4 0 1 1 1.4-7.75A5.5 5.5 0 0 1 19 12.5 2.75 2.75 0 0 1 17.5 18Z" /><path d="m8 21 1-1M13 21l1-1M18 21l1-1" /></>,
    headphones: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><path d="M18 19h1a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2h-2v5h1ZM6 19H5a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2h2v5H6Z" /></>,
    spark: <><path d="m12 3 1.2 4.2L17 9l-3.8 1.8L12 15l-1.2-4.2L7 9l3.8-1.8z" /><path d="m19 15 .6 2.1L22 18l-2.4.9L19 21l-.6-2.1L16 18l2.4-.9z" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Leaf({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 42 42" aria-hidden="true"><path d="M36 5C21 6 9 14 7 30c9 2 22-1 29-25Z" fill="currentColor" /><path d="M8 32c7-8 14-14 25-23" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
}

function SelectFilter({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <label className="filter">
      <span>{label}</span>
      <span className="select-wrap">
        <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
        <svg viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1 5 5 5-5" /></svg>
      </span>
    </label>
  )
}

function Kpi({ icon, value, label, note, tone }: { icon: 'book' | 'library' | 'calendar'; value: string; label: string; note: string; tone: string }) {
  return (
    <article className="kpi">
      <div className="kpi-icon" style={{ background: `${tone}18`, color: tone }}><Icon name={icon} /></div>
      <div>
        <p className="kpi-label">{label}</p>
        <strong>{value}</strong>
        <p className="kpi-note">{note}</p>
      </div>
    </article>
  )
}

function Card({ title, kicker, children, className = '', action }: { title: string; kicker: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <article className={`chart-card ${className}`}>
      <div className="card-head">
        <div>
          <p className="kicker">{kicker}</p>
          <h2>{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </article>
  )
}

function Legend({ items }: { items: { color: string; label: string; line?: boolean }[] }) {
  return <div className="legend">{items.map((item) => <span key={item.label}><i style={{ background: item.color, height: item.line ? 2 : undefined, borderRadius: item.line ? 0 : undefined }} />{item.label}</span>)}</div>
}

type MonthlyLoan = { year: number; month: number; libby: number; borrowbox: number; total: number }
type LoanData = { date_min: string; date_max: string; total_loans: number; years: number[]; monthly: MonthlyLoan[] }

type AuthorMetric = 'total_loans' | 'unique_titles'
type AuthorPlatform = 'All platforms' | 'Libby' | 'BorrowBox'
interface AuthorStats {
  author: string
  total_loans: number
  unique_titles: number
  libby_loans: number
  borrowbox_loans: number
  libby_unique_titles: number
  borrowbox_unique_titles: number
  shared_titles: number
}
type AuthorRankings = Record<AuthorMetric, AuthorStats[]>
interface AuthorData {
  years: number[]
  platforms: AuthorPlatform[]
  rankings: Record<string, Record<AuthorPlatform, AuthorRankings>>
}

// Plot 4 - Battle of the Libraries

type LibraryPlatform = 'Libby' | 'BorrowBox'

interface LibraryStats {
  total_loans: number
  unique_titles: number
  unique_authors: number
  repeat_loans: number
  repeat_loan_rate: number | null
  loans_per_month: number | null
  recorded_months: number
  loan_share: number | null
  first_loan: string | null
  last_loan: string | null
  missing_authors: number
  excluded_author_records: number
}

interface LibraryScorecard {
  total_loans: number
  platforms: Record<LibraryPlatform, LibraryStats>
}

interface LibraryData {
  years: number[]
  all_time: LibraryScorecard
  by_year: Record<string, LibraryScorecard>
  definitions: Record<string, string>
}

// Plot 5 — rainfall and borrowing data

type RainfallPlatform = 'All platforms' | 'Libby' | 'BorrowBox'
type RainfallSeason = 'Winter' | 'Spring' | 'Summer' | 'Autumn'
type RainfallStatus = 'empty' | 'insufficient' | 'constant' | 'small_sample' | 'descriptive'

interface RainfallPoint {
  month: string
  year: number
  season: RainfallSeason
  rainfall_mm: number
  loans: number
}

interface RainfallRegression {
  slope: number
  intercept: number
  r_squared: number
  change_per_50mm: number
  endpoints: { rainfall_mm: number; loans: number }[]
}

interface RainfallSelection {
  n: number
  total_loans: number
  first_month: string | null
  last_month: string | null
  points: RainfallPoint[]
  pearson: number | null
  spearman: number | null
  regression: RainfallRegression | null
  show_correlation: boolean
  show_line: boolean
  warning: string | null
  status: RainfallStatus
  insight: string
}

type RainfallSelections = Record<string, Record<RainfallPlatform, RainfallSelection>>

interface RainfallData {
  schema_version: number
  years: string[]
  platforms: RainfallPlatform[]
  source: { provider: string; station: string; location: string; series_id: string; unit: string; borrowing: string }
  notes: string[]
  by_year: RainfallSelections
  common_period: RainfallSelections
}

// Plot 5 — descriptive statistics from the Python-generated JSON.
function RainfallStatistics({ data }: { data: RainfallSelection }) {
  const format = (value: number | null) => {
    if (!data.show_correlation || value === null || !Number.isFinite(value)) return '—'
    if (Math.abs(value) < 0.0005) return '0.000'
    return `${value > 0 ? '+' : ''}${value.toFixed(3)}`
  }
  const metrics = [
    { label: 'Pearson (r)', value: format(data.pearson), detail: 'Linear association' },
    { label: 'Spearman (ρ)', value: format(data.spearman), detail: 'Rank association' },
    { label: 'Months (n)', value: String(data.n), detail: 'Comparable months' },
  ]
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(95px, 1fr))', gap: 8, marginBottom: 8 }}>
    {metrics.map(metric => <div key={metric.label} style={{ background: '#f1eae0', borderRadius: 6, padding: '9px 10px', minWidth: 0 }}>
      <div style={{ fontSize: 11, color: palette.brown }}>{metric.label}</div>
      <div style={{ fontSize: 21, fontWeight: 700, color: palette.brown, fontVariantNumeric: 'tabular-nums' }}
        aria-label={metric.value === '—' ? 'Not available' : undefined}>{metric.value}</div>
      <div style={{ fontSize: 10, color: '#746659' }}>{metric.detail}</div>
    </div>)}
  </div>
}

function RainfallInterpretation({ data }: { data: RainfallSelection }) {
  // Use the Python interpretation, but match the precision of the indicators.
  const insight = data.insight.replace(/ \(r = [-+]?\d+\.\d+\)/, '')
  return <div role="status">
    <p className="insight"><span>{insight}</span>{data.show_correlation && ' Correlation does not establish causation; seasonality and other factors may influence borrowing.'}</p>
    {data.warning && <p className="insight">{data.warning}</p>}
    {data.n > 0 && <p style={{ fontSize: 10, color: '#746659', margin: '6px 0' }}>
      {data.n} comparable {data.n === 1 ? 'month' : 'months'} · {data.total_loans} loans · {data.first_month} to {data.last_month}<br />
      SEPA · Nigg Headworks, Aberdeen. Coverage varies by platform.
    </p>}
  </div>
}

// Plot 5 — seasonal scatter plot (one point per comparable month)
function RainfallScatter({ data }: { data: RainfallSelection }) {
  const [hovered, setHovered] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const [pinned, setPinned] = useState<string | null>(null)
  useEffect(() => { setHovered(null); setFocused(null); setPinned(null) }, [data])
  const active = data.points.find(p => p.month === (hovered ?? focused ?? pinned))
  const endpoints = data.show_line ? data.regression?.endpoints : undefined
  const line = endpoints?.length === 2 ? endpoints : null
  if (data.n === 0) return <div><RainfallStatistics data={data} /><RainfallInterpretation data={data} /></div>

  const colours: Record<RainfallSeason, string> = {
    Winter: palette.brown, Spring: palette.green,
    Summer: palette.mustard, Autumn: palette.orange,
  }
  const seasons: RainfallSeason[] = ['Winter', 'Spring', 'Summer', 'Autumn']
  const left = 48, right = 382, top = 27, bottom = 207
  // Fixed minimum domains for comparison; expand if future data exceed them.
  const xMax = Math.max(200, Math.ceil(Math.max(...data.points.map(p => p.rainfall_mm)) / 50) * 50)
  const yMax = Math.max(20, Math.ceil(Math.max(...data.points.map(p => p.loans)) / 20) * 20)
  const x = (mm: number) => left + mm / xMax * (right - left)
  const y = (loans: number) => bottom - loans / yMax * (bottom - top)
  const ticks = [0, 1, 2, 3, 4]

  return (
    <div>
      <RainfallStatistics data={data} />
      <svg className="chart-svg" viewBox="0 0 400 250" role="group"
        aria-label={`Monthly rainfall versus audiobook loans, ${data.n} comparable months, ${data.first_month} to ${data.last_month}`}>
        {ticks.map(i => {
          const value = yMax * i / 4
          return <g key={`y-${i}`}>
            <line x1={left} x2={right} y1={y(value)} y2={y(value)} className="grid-line" />
            <text x={left - 9} y={y(value) + 4} textAnchor="end" className="axis">{value}</text>
          </g>
        })}
        {ticks.map(i => {
          const value = xMax * i / 4
          return <g key={`x-${i}`}>
            <line x1={x(value)} x2={x(value)} y1={top} y2={bottom} className="grid-line" />
            <text x={x(value)} y={bottom + 17} textAnchor="middle" className="axis">{value}</text>
          </g>
        })}
        <path d={`M${left} ${top} V${bottom} H${right}`} fill="none" stroke="#a59482" />
        {line && <svg x={left} y={top} width={right - left} height={bottom - top}
          viewBox={`${left} ${top} ${right - left} ${bottom - top}`} overflow="hidden" aria-hidden="true">
          <line x1={x(line[0].rainfall_mm)} y1={y(line[0].loans)}
            x2={x(line[1].rainfall_mm)} y2={y(line[1].loans)}
            stroke={palette.brown} strokeWidth="1.5" strokeDasharray="5 4" pointerEvents="none" />
        </svg>}
        {data.points.map(point => (
          <circle key={point.month} cx={x(point.rainfall_mm)} cy={y(point.loans)}
            r="5.5" fill={colours[point.season]} fillOpacity="0.9"
            stroke={active?.month === point.month ? '#35291F' : '#fffdfa'}
            strokeWidth={active?.month === point.month ? 2 : 1}
            tabIndex={0} role="button" aria-pressed={pinned === point.month}
            aria-label={`${point.month}, ${point.season}, ${point.rainfall_mm.toFixed(1)} mm rainfall, ${point.loans} audiobook loans`}
            style={{ cursor: 'pointer' }}
            onPointerEnter={e => { if (e.pointerType !== 'touch') setHovered(point.month) }}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setFocused(point.month)} onBlur={() => setFocused(null)}
            onClick={() => { setPinned(v => v === point.month ? null : point.month); setHovered(null); setFocused(null) }}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPinned(v => v === point.month ? null : point.month); setFocused(point.month) }
              if (e.key === 'Escape') { setPinned(null); setHovered(null); setFocused(null) }
            }} />
        ))}
        <text x={(left + right) / 2} y="245" textAnchor="middle" className="axis-label">Monthly rainfall (mm)</text>
        <text transform={`translate(13 ${(top + bottom) / 2}) rotate(-90)`} textAnchor="middle" className="axis-label">Audiobook loans</text>
        {active && (() => {
          const tx = Math.max(left, Math.min(right - 145, x(active.rainfall_mm) + 9))
          const ty = y(active.loans) < top + 66 ? y(active.loans) + 10 : y(active.loans) - 66
          const month = new Date(`${active.month}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
          return <g pointerEvents="none" aria-hidden="true">
            <rect x={tx} y={ty} width="145" height="58" rx="5" fill="#fffdfa" stroke="#a59482" />
            <text x={tx + 8} y={ty + 14} fontSize="10" fontWeight="600" fill="#35291F">{month} · {active.season}</text>
            <text x={tx + 8} y={ty + 31} fontSize="10" fill="#69452C">Rainfall: {active.rainfall_mm.toFixed(1)} mm</text>
            <text x={tx + 8} y={ty + 47} fontSize="10" fill="#69452C">Audiobook loans: {active.loans}</text>
          </g>
        })()}
      </svg>
      <div className="legend" style={{ justifyContent: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
        {seasons.map(season => <span key={season}><i style={{ background: colours[season], borderRadius: '50%' }} />{season}</span>)}
        {line && <span><i style={{ width: 20, height: 0, borderTop: `2px dashed ${palette.brown}` }} />Linear fit</span>}
      </div>
      <p style={{ fontSize: 11, color: '#796b5e', margin: '4px 0' }}>Hover, tap or use Tab to inspect a month. Escape clears the selection.</p>
      <RainfallInterpretation data={data} />
    </div>
  )
}

function BorrowingChart({ data, year, platform }: { data: LoanData; year: string; platform: string }) {
  const rows = data.monthly.filter(row => year === 'All years' ? `${row.year}-${String(row.month).padStart(2, '0')}` >= data.date_min.slice(0,7) && `${row.year}-${String(row.month).padStart(2, '0')}` <= data.date_max.slice(0,7) : row.year === Number(year))
  const values = rows.map(row => ({
    ...row,
    libby: platform === 'BorrowBox' ? 0 : row.libby,
    borrowbox: platform === 'Libby' ? 0 : row.borrowbox,
  }))
  const peak = Math.max(1, ...values.map(row => row.libby + row.borrowbox))
  const axisMax = Math.max(5, Math.ceil(peak / 5) * 5)
  const scale = 192 / axisMax
  const yearTotal = values.reduce((sum, row) => sum + row.libby + row.borrowbox, 0)
  const peakMonth = values.reduce((best, row) => row.libby + row.borrowbox > best.libby + best.borrowbox ? row : best, values[0])
  return (
    <div>
      <Legend items={[
        ...(platform !== 'BorrowBox' ? [{ color: palette.orange, label: 'Libby' }] : []),
        ...(platform !== 'Libby' ? [{ color: palette.mustard, label: 'BorrowBox' }] : []),
      ]} />
      <svg className="chart-svg tall" viewBox="0 0 620 260" role="img" aria-label={`Monthly audiobook loans in ${year}; ${yearTotal} loans for ${platform}`}>
        {[0, 1, 2, 3, 4].map(i => {
          const tick = axisMax * i / 4
          return <g key={i}><line x1="48" y1={220 - i * 48} x2="608" y2={220 - i * 48} className="grid-line" /><text x="39" y={224 - i * 48} textAnchor="end" className="axis">{Number.isInteger(tick) ? tick : tick.toFixed(1)}</text></g>
        })}
        {values.map((row, i) => {
          const step = 550 / Math.max(1, values.length)
          const width = Math.min(26, step * .75)
          const x = 50 + i * step
          const h1 = row.libby * scale
          const h2 = row.borrowbox * scale
          return <g key={`${row.year}-${row.month}`}>
            <title>{`${months[row.month - 1]} ${row.year}: ${row.libby} Libby, ${row.borrowbox} BorrowBox; ${row.libby + row.borrowbox} total`}</title>
            <rect x={x} y={220 - h1} width={width} height={h1} rx="2" fill={palette.orange} />
            <rect x={x} y={220 - h1 - h2} width={width} height={h2} rx="2" fill={palette.mustard} />
            {(year !== 'All years' || row.month === 1 || i === 0) && <text x={x + width/2} y="242" textAnchor="middle" className="axis">{year === 'All years' ? row.year : months[row.month - 1]}</text>}
          </g>
        })}
        <text transform="translate(12 150) rotate(-90)" className="axis-label">Audiobook loans</text>
      </svg>
      <p className="insight"><span>{yearTotal} loans in {year}</span> {peakMonth && peakMonth.libby + peakMonth.borrowbox > 0 ? `Peak month: ${months[peakMonth.month - 1]} ${peakMonth.year} (${peakMonth.libby + peakMonth.borrowbox} loans).` : 'No loans recorded.'}</p>
    </div>
  )
}

function Heatmap({ data, platform, year }: { data: LoanData; platform: string; year: string }) {
  const visibleYears = data.years.filter(y => year === 'All years' || String(y) === year)
  const first = new Date(`${data.date_min}T00:00:00`)
  const last = new Date(`${data.date_max}T00:00:00`)
  const getCount = (row: MonthlyLoan) => platform === 'Libby' ? row.libby : platform === 'BorrowBox' ? row.borrowbox : row.total
  const observed = data.monthly.filter(row => {
    const date = new Date(row.year, row.month - 1, 1)
    return visibleYears.includes(row.year) && date <= last && new Date(row.year, row.month, 0) >= first
  })
  const maxCount = Math.max(1, ...observed.map(getCount))
  const intensity = (count: number) => count === 0 ? 0 : Math.min(5, Math.ceil(count / maxCount * 5))
  const mostActive = observed.reduce<MonthlyLoan | null>((best, row) => !best || getCount(row) > getCount(best) ? row : best, null)
  return (
    <div>
      <div className="heatmap" role="group" aria-label={`Monthly audiobook borrowing heatmap, ${visibleYears[0]} to ${visibleYears[visibleYears.length - 1]}, ${platform}`}>
        <div />
        {months.map(m => <span className="heat-month" key={m}>{m}</span>)}
        {visibleYears.map(year => <div className="heat-row-wrap" key={year} style={{ display: 'contents' }}>
          <span className="heat-year">{year}</span>
          {months.map((month, index) => {
            const date = new Date(year, index, 1)
            const withinHistory = date <= last && new Date(year, index + 1, 0) >= first
            const record = data.monthly.find(row => row.year === year && row.month === index + 1)
            const count = record ? getCount(record) : 0
            return <span key={month} className={`heat-cell ${withinHistory ? `heat-${intensity(count)}` : 'heat-unavailable'}`}
              role="img" aria-label={`${month} ${year}: ${withinHistory ? `${count} ${platform === 'All platforms' ? 'total' : platform} loans` : 'outside recorded period'}`}
              title={`${month} ${year}: ${withinHistory ? `${count} loans (${platform})` : 'Outside recorded period'}`} />
          })}
        </div>)}
      </div>
      <div className="heat-scale"><span>0 loans</span>{[0, 1, 2, 3, 4, 5].map(i => <i key={i} className={`heat-${i}`} title={i === 0 ? 'Zero loans' : `Relative intensity ${i} of 5`} />)}<span>More (max {maxCount})</span><i className="heat-unavailable" title="Outside recorded period"/><span>No data period</span></div>
      <p className="insight"><span>Most active month</span> {mostActive && getCount(mostActive) > 0 ? `${months[mostActive.month - 1]} ${mostActive.year}: ${getCount(mostActive)} loans (${platform}).` : 'No loans recorded.'} Shading is relative to the highest monthly count for the selected platform.</p>
    </div>
  )
}

type RainPoint = { rainfall_mm: number; loans: number }
function RainBars({ data }: { data: { points: RainPoint[] } }) {
  const groups = [
    { label: 'Dry', colour: '#E9B44C', values: [] as number[] },
    { label: 'Moderately dry', colour: '#B7A15C', values: [] as number[] },
    { label: 'Moderately rainy', colour: '#C65D28', values: [] as number[] },
    { label: 'Rainy', colour: '#69452C', values: [] as number[] },
  ]
  for (const p of data.points) {
    const i = p.rainfall_mm <= 38.75 ? 0 : p.rainfall_mm <= 59.7 ? 1 : p.rainfall_mm <= 82.6 ? 2 : 3
    groups[i].values.push(p.loans)
  }
  if (!data.points.length) return <p className="insight">No comparable months for this selection.</p>
  const mean = (v: number[]) => v.length ? v.reduce((a,b) => a+b,0)/v.length : null
  const overall = mean(data.points.map(p => p.loans))!
  const bars = groups.map(g => ({...g, average: mean(g.values)}))
  const max = Math.max(10, Math.ceil(Math.max(...bars.map(g => g.average ?? 0), overall)/5)*5)
  const y = (v: number) => 170-v/max*145
  const available = bars.filter(g => g.average !== null)
  const highest = Math.max(...available.map(g => g.average!))
  const winners = available.filter(g => g.average === highest)
  return <div>
    <svg className="chart-svg" viewBox="0 0 400 225" role="img" aria-label={'Mean monthly audiobook loans by rainfall category. '+bars.map(g=>`${g.label}: ${g.average === null ? 'no data' : g.average.toFixed(2)+' loans'}, ${g.values.length} months`).join('; ')}>
      {[0,1,2,3,4,5].map(i => <g key={i}><line x1="43" x2="390" y1={y(max*i/5)} y2={y(max*i/5)} stroke="#ded3c4"/><text x="36" y={y(max*i/5)+3} textAnchor="end" className="axis-label">{Number((max*i/5).toFixed(1))}</text></g>)}
      <text transform="translate(11 98) rotate(-90)" textAnchor="middle" className="axis-label">Mean monthly loans</text>
      {bars.map((g,i) => { const x=87+i*86; return <g key={g.label}>
        <title>{g.label}: {g.average === null ? 'No comparable months' : `${g.average.toFixed(2)} average loans; ${g.values.length} months; ${g.values.reduce((a,b)=>a+b,0)} total loans`}</title>
        {g.average !== null && <rect x={x-24} y={y(g.average)} width="48" height={170-y(g.average)} rx="3" fill={g.colour}/>}
        <text x={x} y={g.average === null ? 160 : y(g.average)-7} textAnchor="middle" fontSize="12" fontWeight="600" fill="#69452C">{g.average === null ? '—' : g.average.toFixed(2)}</text>
        <text x={x} y="187" textAnchor="middle" className="axis-label">{g.label.split(' ')[0]}</text>
        <text x={x} y="199" textAnchor="middle" className="axis-label">{g.label.split(' ')[1] || ''}</text>
        <text x={x} y="215" textAnchor="middle" className="axis-label">n = {g.values.length}</text>
      </g>})}
      <line x1="43" x2="390" y1={y(overall)} y2={y(overall)} stroke="#69452C" strokeDasharray="4 4" pointerEvents="none"/>
    </svg>
    <p className="insight">Dashed line: overall average {overall.toFixed(2)} loans/month. {data.points.length} comparable months.</p>
    <p className="insight">{available.length < 2 ? 'Only one rainfall category is represented.' : winners.length > 1 ? 'Multiple categories share the highest average.' : `${winners[0].label} months have the highest observed average (${highest.toFixed(2)} loans).`} {available.some(g=>g.values.length<3) ? 'Some categories contain fewer than three months; interpret cautiously. ' : ''}Association does not establish causation.</p>
    <p className="insight">Fixed rainfall quartiles from February 2023–July 2026. Source: SEPA, Nigg Headworks.</p>
  </div>
}


function Authors({ data, year, platform }: { data: AuthorData; year: string; platform: AuthorPlatform }) {
  const [metric, setMetric] = useState<AuthorMetric>('total_loans')
  const [activeAuthor, setActiveAuthor] = useState<string | null>(null)
  const authors = data.rankings[year === 'All years' ? 'all' : year]?.[platform]?.[metric] ?? []
  const maxValue = Math.max(1, ...authors.map(author => author[metric]))
  const unique = metric === 'unique_titles'
  const unit = unique ? 'unique titles' : 'loans'
  const legend = unique
    ? [{ color: palette.green, label: 'Unique titles' }]
    : [
        ...(platform !== 'BorrowBox' ? [{ color: palette.orange, label: 'Libby' }] : []),
        ...(platform !== 'Libby' ? [{ color: palette.mustard, label: 'BorrowBox' }] : []),
      ]
  const leader = authors[0]
  const leaders = leader ? authors.filter(author => author[metric] === leader[metric]) : []
  const details = (author: AuthorStats) => `${author.author}: ${author.total_loans} loans (${author.libby_loans} Libby, ${author.borrowbox_loans} BorrowBox); ${author.unique_titles} unique titles (${author.libby_unique_titles} Libby, ${author.borrowbox_unique_titles} BorrowBox, ${author.shared_titles} shared).`

  return <div className="authors-panel">
    <div role="group" aria-label="Author ranking metric" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
      {(['total_loans', 'unique_titles'] as const).map(option => <button
        key={option} type="button" aria-pressed={metric === option}
        onClick={() => { setMetric(option); setActiveAuthor(null) }}
        style={{ border: `1px solid ${palette.brown}`, borderRadius: 16, padding: '6px 12px', fontSize: 12, cursor: 'pointer', background: metric === option ? palette.brown : 'transparent', color: metric === option ? '#fff' : palette.brown }}>
        {option === 'total_loans' ? 'Total loans' : 'Unique titles'}
      </button>)}
    </div>
    <Legend items={legend} />
    {authors.length === 0 ? <p className="insight" role="status">No author records for the selected filters.</p> : <>
      <div aria-label={`Top authors by ${unit}, ${year}, ${platform}`} style={{ display: 'grid', gap: 8, paddingTop: 12 }}>
        {authors.map((author) => <button key={author.author} type="button"
          aria-label={details(author)} aria-pressed={activeAuthor === author.author}
          title={details(author)} onClick={() => setActiveAuthor(current => current === author.author ? null : author.author)}
          style={{ display: 'grid', gridTemplateColumns: 'minmax(90px, 42%) minmax(0, 1fr) 26px', alignItems: 'center', gap: 8, width: '100%', background: 'transparent', border: 0, padding: '2px 0', textAlign: 'left', cursor: 'pointer', color: palette.ink }}>
          <span style={{ fontSize: 11, overflowWrap: 'anywhere' }}>{author.author}</span>
          <span aria-hidden="true" style={{ display: 'flex', height: 17, background: '#F3EEE8', borderRadius: 4, overflow: 'hidden' }}>
            {unique ? <span style={{ width: `${author.unique_titles / maxValue * 100}%`, background: palette.green }} /> : <>
              <span style={{ width: `${author.libby_loans / maxValue * 100}%`, background: palette.orange }} />
              <span style={{ width: `${author.borrowbox_loans / maxValue * 100}%`, background: palette.mustard }} />
            </>}
          </span>
          <strong style={{ textAlign: 'right', fontSize: 11 }}>{author[metric]}</strong>
        </button>)}
      </div>
      <div aria-live="polite" style={{ fontSize: 11, marginTop: 8, color: palette.brown }}>
        {authors.find(author => author.author === activeAuthor) ? details(authors.find(author => author.author === activeAuthor)!) : 'Hover over a bar or select an author for details.'}
      </div>
      <p className="insight" aria-live="polite"><span>{leaders.length === 1 ? leader.author : `${leaders.length} authors tied for first`}</span> {leaders.length === 1 ? 'leads' : 'lead'} with {leader[metric]} {unit}.</p>
    </>}
    <p style={{ fontSize: 10, color: palette.brown, marginTop: 7 }}>{unique ? 'Titles borrowed on both platforms are counted once per author.' : 'Repeated borrowing is included. Each co-author receives one credit per loan.'}</p>
  </div>
}

function Libraries({ data }: { data: LibraryScorecard }) {
  const libby = data.platforms.Libby
  const borrowbox = data.platforms.BorrowBox

  const metrics = [
    { label: 'Total loans', key: 'total_loans', decimals: 0, suffix: '' },
    { label: 'Unique titles', key: 'unique_titles', decimals: 0, suffix: '' },
    { label: 'Unique authors', key: 'unique_authors', decimals: 0, suffix: '' },
    { label: 'Repeat-loan rate', key: 'repeat_loan_rate', decimals: 2, suffix: '%' },
    { label: 'Loans per month', key: 'loans_per_month', decimals: 2, suffix: '' },
  ] as const

  const formatValue = (value: number | null, decimals: number, suffix: string) =>
    value === null ? 'N/A' : `${value.toFixed(decimals)}${suffix}`

  return (
    <div className="battle">
      <div className="battle-head">
        <span className="libby">LIBBY</span>
        <span>vs</span>
        <span className="borrowbox">BORROWBOX</span>
      </div>
      {metrics.map(({ label, key, decimals, suffix }) => {
        const left = libby.recorded_months > 0 ? libby[key] : null
        const right = borrowbox.recorded_months > 0 ? borrowbox[key] : null
        const max = Math.max(left ?? 0, right ?? 0) || 1
        return (
          <div className="battle-row" key={key}>
            <div><b>{formatValue(left, decimals, suffix)}</b><i style={{ width: `${(left ?? 0) / max * 100}%` }} /></div>
            <span>{label}</span>
            <div><b>{formatValue(right, decimals, suffix)}</b><i style={{ width: `${(right ?? 0) / max * 100}%` }} /></div>
          </div>
        )
      })}
      <p className="battle-win"><Icon name="spark" size={17} /> {data.total_loans} recorded loans across both platforms</p>
    </div>
  )
}

export default function App() {
  const [genreData, setGenreData] = useState<GenreData | null>(null)
  const [genreError, setGenreError] = useState<string | null>(null)
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/genre_distribution.json`)
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json() })
      .then((data: GenreData) => {
        if (data.schema_version !== 1 || !data.by_year?.All?.All) throw new Error('Invalid genre distribution data')
        setGenreData(data)
      })
      .catch(error => setGenreError(String(error)))
  }, [])
  const [rainfallData, setRainfallData] = useState<RainfallData | null>(null)
  const [rainfallError, setRainfallError] = useState<string | null>(null)
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/rainfall_dashboard.json`)
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then((data: RainfallData) => {
        if (data.schema_version !== 1 || !Array.isArray(data.years) ||
            !Array.isArray(data.platforms) || !data.by_year?.['All years'] ||
            !data.common_period?.['All years']) {
          throw new Error('Invalid rainfall dashboard data')
        }
        for (const scope of [data.by_year, data.common_period]) {
          for (const year of data.years) {
            for (const platform of ['All platforms', 'Libby', 'BorrowBox'] as const) {
              const selection = scope[year]?.[platform]
              if (!selection || !Array.isArray(selection.points) || selection.n !== selection.points.length) {
                throw new Error(`Invalid rainfall selection: ${year}, ${platform}`)
              }
            }
          }
        }
        setRainfallData(data)
      })
      .catch(error => setRainfallError(String(error)))
  }, [])
  const [year, setYear] = useState('All years')
  const [loanData, setLoanData] = useState<LoanData | null>(null)
  const [loanError, setLoanError] = useState<string | null>(null)
  const [authorData, setAuthorData] = useState<AuthorData | null>(null)
  const [authorError, setAuthorError] = useState<string | null>(null)

  const [libraryData, setLibraryData] = useState<LibraryData | null>(null)

  const [libraryError, setLibraryError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/author_rankings.json`)
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json() })
      .then((data: AuthorData) => {
        if (!data.rankings) throw new Error('Missing author rankings')
        setAuthorData(data)
      })
      .catch(error => setAuthorError(String(error)))
  }, [])
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/monthly_loans.json`)
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json() })
      .then((data: LoanData) => setLoanData(data))
      .catch(error => setLoanError(String(error)))
  }, [])

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/library_comparison.json`)
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        return response.json()
      })
      .then((data: LibraryData) => {
        if (!data.by_year || !Array.isArray(data.years)) {
          throw new Error('Invalid library comparison data')
        }

        setLibraryData(data)
      })
      .catch(error => {
        setLibraryError(String(error))
      })
  }, [])
  
  const [platform, setPlatform] = useState('All platforms')
  const selectedRainfallData = rainfallData?.by_year[year]?.[platform as RainfallPlatform]
  const selectedGenreData = genreData?.by_year[year === 'All years' ? 'All' : year]?.[platform === 'All platforms' ? 'All' : platform]

  const selectedLibraryData = year === 'All years' ? libraryData?.all_time : libraryData?.by_year[year]
  const selectedMonths = loanData?.monthly.filter(r => year === 'All years' || String(r.year) === year) ?? []
  const libbyTotal = selectedMonths.reduce((sum,r) => sum+r.libby,0)
  const borrowboxTotal = selectedMonths.reduce((sum,r) => sum+r.borrowbox,0)
  const selectedTotal = platform === 'Libby' ? libbyTotal : platform === 'BorrowBox' ? borrowboxTotal : libbyTotal+borrowboxTotal
  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span><Icon name="headphones" size={16} /></span> Personal listening dashboard</div>
          <h1>Rainy Days, <em>Bookish Ways</em></h1>
          <p>My audiobook journey through Scotland’s changing weather</p>
          <div className="updated"><span /> Daria Starinska </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="rain-cloud"><Icon name="cloud" size={51} /></div>
          <Leaf className="leaf leaf-one" /><Leaf className="leaf leaf-two" /><Leaf className="leaf leaf-three" />
          <div className="book-stack"><i /><i /><i /></div>
          <div className="mug"><span /></div>
        </div>
      </header>

      <main>
        <section className="filter-bar" aria-label="Dashboard filters">
          <div className="filter-title"><span className="sliders">☷</span><div><strong>Explore the story</strong><small>Year filters all plots; library comparison always shows both platforms.</small></div></div>
          <SelectFilter label="Year range" value={year} options={['All years', ...(loanData ? loanData.years.map(String).reverse() : [])]} onChange={setYear} />
          <SelectFilter label="Platform" value={platform} options={['All platforms', 'Libby', 'BorrowBox']} onChange={setPlatform} />
        </section>

        <section className="kpi-grid" aria-label="Key listening statistics">
          <Kpi icon="book" value={loanData ? String(selectedTotal) : "—"} label="Total audiobooks borrowed" note={`${year} · ${platform}`} tone={palette.orange} />
          <Kpi icon="library" value={loanData ? String(libbyTotal) : "—"} label="Libby loans" note={year} tone={palette.green} />
          <Kpi icon="library" value={loanData ? String(borrowboxTotal) : "—"} label="BorrowBox loans" note={year} tone={palette.mustard} />
          <Kpi icon="calendar" value={loanData ? String(new Set(selectedMonths.filter(r => (platform === 'Libby' ? r.libby : platform === 'BorrowBox' ? r.borrowbox : r.total) > 0).map(r=>r.year)).size) : "—"} label="Years with loans" note={`${year} · ${platform}`} tone={palette.red} />
        </section>

        <section className="story-strip">
          <span className="story-icon"><Icon name="cloud" /></span>
          <p><strong>Your rainy-day reading story:</strong> Explore how audiobook borrowing varies over time, across libraries and with monthly rainfall.</p>
        </section>

        <section className="dashboard-grid">
          <Card title="Borrowing Through Time" kicker="Monthly rhythm" action={<span className="card-badge">{year} · {platform}</span>}>{loanData ? <BorrowingChart data={loanData} year={year} platform={platform} /> : <p className="insight">{loanError ? `Could not load borrowing data: ${loanError}` : "Loading borrowing data…"}</p>}</Card>
          <Card title="Does Rain Mean More Books?" kicker="Weather correlation" action={<span className="card-badge">{year} · {platform}</span>}>
            {selectedRainfallData ? <RainfallScatter data={selectedRainfallData} /> : <p className="insight" role="status">{rainfallError ? `Could not load rainfall data: ${rainfallError}` : rainfallData ? 'No rainfall data for this selection.' : 'Loading rainfall data…'}</p>}
          </Card>
          <Card title="My Borrowing Calendar" kicker="Monthly borrowing heatmap" action={<span className="card-badge">{year} · {platform}</span>}>{loanData ? <Heatmap data={loanData} platform={platform} year={year} /> : <p className="insight">{loanError ? `Could not load borrowing data: ${loanError}` : "Loading borrowing data…"}</p>}</Card>
          <Card title="Rainy vs Dry Months" kicker="Average monthly loans" action={<span className="card-badge">{year} · {platform}</span>}>{selectedRainfallData ? <RainBars data={selectedRainfallData} /> : <p className="insight" role="status">{rainfallError ? `Could not load rainfall data: ${rainfallError}` : rainfallData ? "No rainfall data for this selection." : "Loading rainfall data…"}</p>}</Card>
          <Card title="My Favourite Authors" kicker="Top 10 authors" action={<span className="card-badge">{year} · {platform}</span>}>
            {authorData ? <Authors data={authorData} year={year} platform={platform as AuthorPlatform} /> : <p className="insight" role="status">{authorError ? `Could not load author data: ${authorError}` : 'Loading author data…'}</p>}
          </Card>
          <Card title="My Audiobook DNA" kicker="Genre distribution" action={<span className="card-badge">{year} · {platform}</span>}>{selectedGenreData ? <GenreSunburst key={`${year}/${platform}`} data={selectedGenreData} /> : <p className="insight" role="status">{genreError ? `Could not load genre data: ${genreError}` : genreData ? "No genre data for this selection." : "Loading genre data…"}</p>}</Card>
          <Card title="Battle of the Libraries" kicker="Platform face-off" action={<span className="card-badge">{year}</span>}>{libraryData ? selectedLibraryData ? <Libraries data={selectedLibraryData} /> : <p className="insight">No library data for {year}.</p> : <p className="insight" role="status">{libraryError ? `Could not load library data: ${libraryError}` : 'Loading library data…'}</p>}</Card>
          <Card title="Popular vs Personal" kicker="Following the crowd or finding my own favourites?" action={<span className="card-badge">{year} · {platform}</span>}><BestsellerComparison year={year === 'All years' ? 'All' : year} platform={platform} /></Card>
        </section>
      </main>

      <footer>
        <div className="footer-brand"><span><Icon name="book" /></span><div><strong>Rainy Days, Bookish Ways</strong><small>A personal data story</small></div></div>
        <div><strong>Data sources</strong><p>Libby & BorrowBox loan histories · SEPA monthly rainfall, Nigg Headworks, Aberdeen · Bestseller.co.uk UK book sales rankings</p></div>
        <div><strong>Methodology</strong><p>Rainfall categories use fixed quartiles from the shared reference period. Counts represent borrowing events, not listening completions.</p></div>
        <p className="footer-note">Made with tea, curiosity & a love of stories.</p>
      </footer>
    </div>
  )
}
