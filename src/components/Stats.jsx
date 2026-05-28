export default function Stats({ totalLogs, logins, fails, activeDevices }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: '1.5rem' }}>
      {[
        { n: totalLogs,     l: 'Total events',    color: null },
        { n: logins,        l: 'Logins',          color: null },
        { n: fails,         l: 'Failed attempts', color: 'var(--danger)' },
        { n: activeDevices, l: 'Active devices',  color: 'var(--success)' },
      ].map(({ n, l, color }) => (
        <div key={l} style={{ background: 'var(--bg2)', borderRadius: 'var(--radius)', padding: '.85rem 1rem' }}>
          <div style={{ fontSize: 24, fontWeight: 500, color: color || 'var(--text)' }}>{n}</div>
          <div style={{ fontSize: 11, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '.04em', marginTop: 2 }}>{l}</div>
        </div>
      ))}
    </div>
  )
}
