import type { Result } from '../../shared/results'

export default function UserDetails({ userId, results }: { userId: number, results: Result[] }) {
  return (
    <section className="user-details">
      <div className="dialog-heading">
        <div>
          <p>All measurements</p>
          <h2 id="user-heading">User {userId}</h2>
        </div>
        <form method="dialog"><button aria-label="Close details">×</button></form>
      </div>
      <div className="measurements" tabIndex={0}>
        {results.map(result => (
          <section key={result.id}>
            <h3>Result {result.id}</h3>
            {result.kind === 'invalid' && <p className="reason">{result.error}</p>}
            <ul>
              {result.hormoneResults.map(({ code, value, units }, index) => {
                const finding = result.outOfRangeResults.find(item =>
                  item.code === code && item.value === value && item.units === units)
                return (
                  <li key={index}>
                    <strong>{code}</strong>
                    <span>{value} {units}</span>
                    {finding ? <span className="badge out">{finding.direction}</span>
                      : result.kind === 'valid' && <span className="badge in">IN RANGE</span>}
                    {finding && <small>Reference range {finding.min}–{finding.max} {units}</small>}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}
