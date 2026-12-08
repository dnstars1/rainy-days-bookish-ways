import { useEffect, useState } from 'react'
import './BestsellerComparison.css'

type Category = 'title_match' | 'author_only' | 'no_confirmed_match'
type Book = { year: number; rank: number; title: string; author: string; loans: number }
type Selection = { total_loans: number; title_match: number; author_only: number; no_confirmed_match: number; percentages: Record<Category, number | null>; combined_overlap_pct: number | null; missing_public_authors: number; shared_work_year_pairs: number; matched_books: Book[] }
type Dataset = { schema_version: number; by_year: Record<string, Record<string, Selection>> }
const categories: { key: Category; label: string; colour: string }[] = [
  { key: 'title_match', label: 'Bestseller titles', colour: '#C65D28' },
  { key: 'author_only', label: 'Author only', colour: '#E9B44C' },
  { key: 'no_confirmed_match', label: 'No confirmed match', colour: '#58734D' },
]
const pct = (value: number | null) => value === null ? '—' : `${value.toFixed(1)}%`

export default function BestsellerComparison({ year, platform }: { year: string; platform: string }) {
  const [data, setData] = useState<Dataset | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    fetch(`${import.meta.env.BASE_URL}data/bestseller_comparison.json`, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json() })
      .then((value: Dataset) => { if (value.schema_version !== 1 || !value.by_year) throw new Error('Unsupported bestseller data'); setData(value) })
      .catch((e: Error) => { if (e.name !== 'AbortError') setError(e.message) })
    return () => controller.abort()
  }, [])
  const selection = data?.by_year[year]?.[platform === 'All platforms' ? 'All' : platform]
  if (!selection) return <p className="insight" role="status">{error ? `Could not load bestseller data: ${error}` : data ? 'No data for this selection.' : 'Loading bestseller data…'}</p>
  return <ComparisonView key={`${year}/${platform}`} data={selection} year={year} />
}

function ComparisonView({ data, year }: { data: Selection; year: string }) {
  const [active, setActive] = useState<Category | null>(null)
  const spines = categories.flatMap(category => Array.from({ length: data[category.key] }, () => category))
  const columns = 40
  const shelves = Math.ceil(spines.length / columns)
  const books = [...data.matched_books].sort((a,b) => a.rank - b.rank || a.year - b.year)
  return <div className="bestseller-comparison">
    {data.total_loans === 0 ? <p className="insight" role="status">No audiobook loans recorded for this selection. Overlap percentages are unavailable.</p> : <>
      <div className="bp-metrics">{categories.map(c => <button type="button" key={c.key} aria-pressed={active === c.key} onClick={() => setActive(active === c.key ? null : c.key)} style={{borderTopColor: c.colour}} title={`${c.label}: ${data[c.key]} loans; ${pct(data.percentages[c.key])}. Select to highlight.`}>
        <strong>{pct(data.percentages[c.key])}</strong><span>{c.label}</span><small>{data[c.key]} loans</small>
      </button>)}</div>
      <h3>My bookshelf</h3>
      <svg className="bp-shelf" viewBox={`0 0 480 ${shelves * 44 + 4}`} role="img" aria-label={`Bookshelf: ${data.title_match} bestseller loans, ${data.author_only} author-only loans, ${data.no_confirmed_match} loans with no confirmed match`}>
        {spines.map((c,i) => { const height = 28 + (i % 5) * 2; return <g key={i} opacity={active && active !== c.key ? 0.18 : 1} transform={`translate(${5 + (i % columns) * 11.75},${Math.floor(i / columns) * 44 + 38 - height})`}>
          <title>{c.label}: {data[c.key]} loans ({pct(data.percentages[c.key])})</title><rect width="9.5" height={height} rx="1.2" fill={c.colour}/><path d={`M2 7 H7.5 M2 ${height-6} H7.5`} stroke="#fff" strokeOpacity=".65" strokeWidth="1"/>
        </g> })}
        {Array.from({length:shelves},(_,i) => <rect key={i} x="1" y={38+i*44} width="478" height="4" rx="1" fill="#69452C"/>)}
      </svg>
      <p className="bp-note">One spine = one borrowing event. Select a percentage above to highlight its category.</p>
      <h3>Bestsellers on my bookshelf</h3>
      <p className="bp-note">Original public rank: 1 is highest. Each marker represents a matched book in its ranking year.</p>
      {books.length === 0 ? <p className="bp-note">No confirmed bestseller title matches for this selection.</p> : <div className="bp-ladder">
        <div className="bp-axis"><span>Book / loans</span><div>{[1,25,50,75,100].map(rank => <span key={rank} style={{left:`${(rank-1)/99*100}%`}}>{rank}</span>)}</div></div>
        {books.map(b => <div className="bp-rank-row" key={`${b.year}/${b.rank}`}>
          <div className="bp-book"><strong>{b.title}</strong><small>{b.author} · {b.loans} {b.loans === 1 ? 'loan' : 'loans'}</small></div>
          <div className="bp-track" tabIndex={0} aria-label={`${b.title}, ${b.author}, rank ${b.rank}, ${b.loans} loans, ${b.year}`} title={`${b.title} — ${b.author}; rank ${b.rank}; ${b.loans} loans (${b.year})`}>
            <svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">{[1,25,50,75,100].map(rank => <line key={rank} x1={(rank-1)/99*100} x2={(rank-1)/99*100} y1="0" y2="24" stroke="#69452C" strokeOpacity=".16" vectorEffect="non-scaling-stroke"/>)}<line x1="0" x2={(b.rank-1)/99*100} y1="12" y2="12" stroke="#C65D28" strokeWidth="2" vectorEffect="non-scaling-stroke"/></svg>
            <span className="bp-marker" style={{left:`${(b.rank-1)/99*100}%`}}/><span className={`bp-rank-label ${b.rank > (year === 'All' ? 50 : 75) ? 'bp-rank-left' : ''}`} style={{left:`${(b.rank-1)/99*100}%`}}>#{b.rank}{year === 'All' ? ` (${b.year})` : ''}</span>
          </div>
        </div>)}
      </div>}
      <p className="insight"><span>{pct(data.combined_overlap_pct)} combined overlap</span> {data.title_match + data.author_only} of {data.total_loans} loans matched a title or author in the corresponding annual rankings.</p>
    </>}
    <p className="bp-note">Source: <a href="https://bestseller.co.uk/" target="_blank" rel="noreferrer">Bestseller.co.uk</a> (UK book sales rankings, not audiobook loans). {data.missing_public_authors} public records lack authors; incomplete metadata may underestimate overlap. {year === '2021' || year === '2026' || year === 'All' ? 'Personal coverage is partial in 2021 and 2026; 2026 rankings are provisional.' : ''}</p>
  </div>
}
