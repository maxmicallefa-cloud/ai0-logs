import { fmt, fmtFull, chipClass } from '../lib/utils.js'
import { SUPER_EMAIL } from '../lib/supabase.js'

function Chip({ type }) {
  return <span className={`chip ${chipClass(type)}`}>{type}</span>
}

function Detail({ log, onClose }) {
  const geo = log.metadata?.geo || {}
  return (
    <div className="detail">
      <div className="detail-header">
        <span><i className="ti ti-file-description" style={{ marginRight: 5, verticalAlign: -2 }} />Event detail</span>
        <button className="btn-sm" onClick={onClose}><i className="ti ti-x" style={{ fontSize: 13 }} /></button>
      </div>
      <div className="dg">
        <div className="dr"><span className="dk">Event ID</span><span className="dv" style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>{log.id}</span></div>
        <div className="dr"><span className="dk">Timestamp</span><span className="dv">{fmtFull(log.created_at)}</span></div>
        <div className="dr"><span className="dk">Type</span><span className="dv"><Chip type={log.event_type} /></span></div>
        <div className="dr"><span className="dk">User</span><span className="dv">{log.user_email || '—'}</span></div>
        <div className="dr"><span className="dk">IP address</span><span className="dv" style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>{log.ip_address || '—'}</span></div>
        <div className="dr"><span className="dk">Location</span><span className="dv">{[geo.city, geo.regionName, geo.country].filter(Boolean).join(', ') || '—'}</span></div>
        <div className="dr"><span className="dk">ISP / org</span><span className="dv">{geo.isp || geo.org || '—'}</span></div>
        <div className="dr"><span className="dk">Device</span><span className="dv">{log.device_name || '—'}</span></div>
        <div className="dr" style={{ gridColumn: 'span 2' }}><span className="dk">User agent</span><span className="dv" style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>{log.user_agent || '—'}</span></div>
        <div className="dr"><span className="dk">Description</span><span className="dv">{log.description || '—'}</span></div>
      </div>
    </div>
  )
}

export default function EventsTab({ logs, total, page, pageSize, loading, search, filterType, filterUser, selLog, onFilter, onPage, onSelect }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const selected = selLog ? logs.find(l => l.id === selLog) : null

  return (
    <>
      <div style={{ display: 'flex', gap: 8, marginBottom: '1rem', flexWrap: 'wrap' }}>
        <input
          style={{ flex: 1, minWidth: 160, padding: '7px 10px', fontSize: 13, border: '0.5px solid var(--border2)', borderRadius: 'var(--radius)', background: 'var(--bg2)', color: 'var(--text)', outline: 'none' }}
          placeholder="Search user, IP, location…"
          value={search}
          onChange={e => onFilter({ search: e.target.value })}
        />
        <select style={{ padding: '7px 10px', fontSize: 13, border: '0.5px solid var(--border2)', borderRadius: 'var(--radius)', background: 'var(--bg2)', color: 'var(--text)' }}
          value={filterType} onChange={e => onFilter({ filterType: e.target.value })}>
          <option value="all">All types</option>
          <option value="login">Login</option>
          <option value="logout">Logout</option>
          <option value="action">Action</option>
          <option value="failed_login">Failed</option>
        </select>
        <select style={{ padding: '7px 10px', fontSize: 13, border: '0.5px solid var(--border2)', borderRadius: 'var(--radius)', background: 'var(--bg2)', color: 'var(--text)' }}
          value={filterUser} onChange={e => onFilter({ filterUser: e.target.value })}>
          <option value="all">All users</option>
          <option value={SUPER_EMAIL}>SuperAdmin</option>
        </select>
      </div>

      <div className="tbl-wrap">
        <table>
          <thead>
            <tr>
              <th style={{ width: 95 }}>Time</th>
              <th style={{ width: 90 }}>Type</th>
              <th style={{ width: 160 }}>User</th>
              <th>Description</th>
              <th style={{ width: 115 }}>IP</th>
              <th style={{ width: 140 }}>Location</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text2)' }}>
                <i className="ti ti-loader" style={{ fontSize: 18, marginRight: 6 }} />Loading…
              </td></tr>
            )}
            {!loading && logs.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text2)' }}>No events found</td></tr>
            )}
            {!loading && logs.map(l => {
              const geo = l.metadata?.geo || {}
              const loc = [geo.city, geo.country].filter(Boolean).join(', ') || '—'
              return (
                <tr key={l.id} className="clickable" onClick={() => onSelect(l.id)}>
                  <td style={{ color: 'var(--text2)', fontSize: 12 }}>{fmt(l.created_at)}</td>
                  <td><Chip type={l.event_type} /></td>
                  <td style={{ fontSize: 12, color: 'var(--text2)' }}>
                    <span className={`chip ${l.user_email === SUPER_EMAIL ? 'c-super' : 'c-std'}`} style={{ fontSize: 10 }}>
                      {l.user_email === SUPER_EMAIL ? 'admin' : 'user'}
                    </span>{' '}
                    {(l.user_email || 'unknown').split('@')[0]}
                  </td>
                  <td>{l.description || '—'}</td>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text2)' }}>{l.ip_address || '—'}</td>
                  <td style={{ fontSize: 12, color: 'var(--text2)' }}>{loc}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="pager">
          <span>{total} events · page {page + 1} of {totalPages}</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => onPage(page - 1)} disabled={page === 0}>← Prev</button>
            <button onClick={() => onPage(page + 1)} disabled={page >= totalPages - 1}>Next →</button>
          </div>
        </div>
      </div>

      {selected && <Detail log={selected} onClose={() => onSelect(null)} />}
    </>
  )
}
