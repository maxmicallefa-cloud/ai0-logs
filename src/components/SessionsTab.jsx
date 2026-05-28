import { fmtFull } from '../lib/utils.js'

export default function SessionsTab({ sessions }) {
  return (
    <div className="tbl-wrap">
      <table>
        <thead>
          <tr>
            <th>Session ID</th>
            <th style={{ width: 175 }}>Created</th>
            <th style={{ width: 175 }}>Last active</th>
            <th style={{ width: 70 }}>AAL</th>
          </tr>
        </thead>
        <tbody>
          {sessions.length === 0 && (
            <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text2)' }}>
              No sessions yet — populated after first login via the Edge Function
            </td></tr>
          )}
          {sessions.map(s => (
            <tr key={s.id}>
              <td style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text2)' }}>{s.id}</td>
              <td style={{ fontSize: 12, color: 'var(--text2)' }}>{fmtFull(s.created_at)}</td>
              <td style={{ fontSize: 12, color: 'var(--text2)' }}>{fmtFull(s.updated_at)}</td>
              <td><span className="chip c-action" style={{ fontSize: 10 }}>{s.aal || 'aal1'}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
