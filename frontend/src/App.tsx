import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Result, ResultStatus } from '../../shared/results'
import { isResult } from './isResult'
import UserDetails from './UserDetails'
import './App.css'

type Filter = 'ALL' | ResultStatus
type RequestState = { phase: 'loading' | 'failed' } | { phase: 'ready', results: Result[] }

async function fetchResults(signal: AbortSignal): Promise<Result[]> {
  const response = await fetch(import.meta.env.VITE_RESULTS_URL || 'http://localhost:52863/results', { signal })
  if (!response.ok) throw new Error('Request failed')
  const rows: unknown = await response.json()
  if (!Array.isArray(rows) || !rows.every(isResult)) throw new Error('Unexpected results format')
  return rows
}

function ResultRow({ result, onDetails }: { result: Result, onDetails: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const findings = useRef<HTMLTableCellElement>(null)
  useEffect(() => {
    if (expanded) findings.current?.scrollIntoView({ block: 'nearest' })
  }, [expanded])
  const { id, userId, outOfRangeResults } = result
  const tone = result.kind === 'invalid' ? 'error' : result.status === 'IN RANGE' ? 'in' : 'out'
  return (
    <>
      <tr className="result-row" onClick={() => setExpanded(open => !open)}>
        <th scope="row">
          <button className="expand" aria-label={`Findings for result ${id}`} aria-expanded={expanded}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
              <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.7"/>
            </svg>
            <span title={String(id)}>{id}</span>
          </button>
        </th>
        <td title={String(userId)}>{userId}</td>
        <td>
          <div className="status-cell">
            <span className={`badge ${tone}`}>{result.kind === 'valid' ? result.status : 'DATA ERROR'}</span>
            <button className="details" aria-haspopup="dialog" aria-label={`Details for user ${userId}`}
              onClick={event => { event.stopPropagation(); onDetails() }}>
              Details
            </button>
          </div>
        </td>
      </tr>
      {expanded && (
        <tr>
          <td ref={findings} colSpan={3} className="findings">
            {result.kind === 'invalid' && <p className="reason">{result.error}</p>}
            {result.kind === 'valid' && !outOfRangeResults.length && <p className="reason">All measurements are in range.</p>}
            {outOfRangeResults.length > 0 && <ul aria-label={`Out-of-range measurements for result ${id}`}>
              {outOfRangeResults.map(({ code, value, units, min, max, direction }, index) => (
                <li key={index}>
                  <strong>{code}</strong>
                  <span>{value} {units}</span>
                  <span>{direction === 'HIGH' ? 'Above' : 'Below'} the reference range ({min}–{max} {units})</span>
                </li>
              ))}
            </ul>}
          </td>
        </tr>
      )}
    </>
  )
}

function Overview({ children }: { children?: ReactNode }) {
  return (
    <div className="overview">
      <h1>Hormone <em>results</em></h1>
      {children}
    </div>
  )
}

function Results({ results }: { results: Result[] }) {
  const [filter, setFilter] = useState<Filter>('ALL')
  const [search, setSearch] = useState('')
  const [userId, setUserId] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => { list.current?.scrollTo(0, 0) }, [filter, search])
  useEffect(() => { if (userId !== null) dialog.current?.showModal() }, [userId])

  const groups = {
    ALL: results,
    'IN RANGE': results.filter(row => row.kind === 'valid' && row.status === 'IN RANGE'),
    'NOT IN RANGE': results.filter(row => row.kind === 'valid' && row.status === 'NOT IN RANGE'),
  }
  const errors = results.length - groups['IN RANGE'].length - groups['NOT IN RANGE'].length
  const visible = groups[filter].filter(row => String(row.userId).includes(search.trim()))
  const filters = [
    { key: 'ALL', text: 'Total results', tone: 'total' },
    { key: 'IN RANGE', text: 'In range', tone: 'in' },
    { key: 'NOT IN RANGE', text: 'Not in range', tone: 'out' },
  ] as const

  return (
    <>
      <Overview>
        <fieldset className="filters">
          <legend className="sr-only">Quick status filters</legend>
          {filters.map(({ key, text, tone }) => (
            <label key={key}>
              <input type="radio" name="status" checked={filter === key} value={key} onChange={() => setFilter(key)} />
              <span className={`card ${tone}`}>
                <strong>{groups[key].length}</strong>
                <span>{text}</span>
                {key === 'ALL' && errors > 0 && <small>{errors} data {errors === 1 ? 'error' : 'errors'}</small>}
              </span>
            </label>
          ))}
        </fieldset>
      </Overview>
      <div className="toolbar">
        <label className="search">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="6"/><path d="m13 13 5 5"/>
          </svg>
          <input type="search" inputMode="numeric" placeholder="Search by user ID" aria-label="Search by user ID"
            value={search} onChange={event => setSearch(event.target.value)} />
        </label>
        <label className="filter">
          <span>Filter by status</span>
          <select aria-label="Filter by status" value={filter} onChange={event => setFilter(event.target.value as Filter)}>
            <option value="ALL">All users</option>
            <option value="NOT IN RANGE">Not in range</option>
            <option value="IN RANGE">In range</option>
          </select>
        </label>
        <p className="count" role="status">Showing <strong>{visible.length}</strong> of <strong>{results.length}</strong> results</p>
      </div>
      <div ref={list} className="result-list" role="region" aria-label="Results list" tabIndex={0}>
        <table aria-label="Hormone results">
          <thead>
            <tr><th scope="col">Result ID</th><th scope="col">User ID</th><th scope="col">Status</th></tr>
          </thead>
          <tbody>{visible.map(row => (
            <ResultRow key={row.id} result={row} onDetails={() => setUserId(row.userId)} />
          ))}</tbody>
        </table>
        {!visible.length && <div className="notice">
          {results.length ? <>
            <p>No results match your search or filter.</p>
            <button onClick={() => { setFilter('ALL'); setSearch('') }}>Clear filters</button>
          </> : <p role="status">No hormone results available.</p>}
        </div>}
      </div>
      <dialog ref={dialog} aria-labelledby="user-heading" onClose={() => setUserId(null)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
        {userId !== null && <UserDetails userId={userId} results={results.filter(row => row.userId === userId)} />}
      </dialog>
    </>
  )
}

function App() {
  const [state, setState] = useState<RequestState>({ phase: 'loading' })

  useEffect(() => {
    if (state.phase !== 'loading') return
    const controller = new AbortController()
    const { signal } = controller
    fetchResults(signal).then(results => {
      if (!signal.aborted) setState({ phase: 'ready', results })
    }).catch(() => {
      if (!signal.aborted) setState({ phase: 'failed' })
    })
    return () => controller.abort()
  }, [state.phase])

  return (
    <>
      <header>
        <nav className="container" aria-label="Main">
          <a className="wordmark" href="https://hertilityhealth.com/" target="_blank" rel="noopener noreferrer"
            aria-label="Hertility website (opens in new tab)">
            Hertility
          </a>
          <span>Admin dashboard</span>
        </nav>
      </header>
      <main className="container">
        {state.phase !== 'ready' && <Overview />}
        {state.phase === 'loading' && (
          <div className="skeleton" role="status" aria-label="Loading results" />
        )}
        {state.phase === 'failed' && (
          <div className="notice" role="alert">
            Unable to load hormone results.
            <button onClick={() => setState({ phase: 'loading' })}>Retry</button>
          </div>
        )}
        {state.phase === 'ready' && <Results results={state.results} />}
      </main>
    </>
  )
}

export default App
