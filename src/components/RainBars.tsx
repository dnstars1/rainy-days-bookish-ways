type RainPoint = { rainfall_mm: number; loans: number }
export default function RainBars({ data }: { data: { points: RainPoint[] } }) {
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
