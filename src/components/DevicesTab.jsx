import { fmtFull, fmt } from '../lib/utils.js'
import { SUPER_EMAIL } from '../lib/supabase.js'

function Detail({ dev, onClose }) {
  return (
    <div className="detail">
      <div className="detail-header">
        <span><i className="ti ti-device-laptop" style={{ marginRight: 5, verticalAlign: -2 }} />Device detail</span>
        <button className="btn-sm" onClick={onClose}><i className="ti ti-x" style={{ fontSize: 13 }} /></button>
      </div>
      <div className="dg">
        <div className="dr"><span className="dk">Device</span><span className="dv">{dev.device_name || '—'}</span></div>
        <div className="dr"><span className="dk">OS</span><span className="dv">{dev.os || '—'}</span></div>
        <div className="dr"><span className="dk">Browser</span><span className="dv">{dev.browser || '—'}</span></div>
        <div className="dr"><span className="dk">Last seen</span><span className="dv">{fmtFull(dev.last_seen)}</span></div>
        <div className="dr"><span className="dk">Status</span><span className="dv"><span className={`dot ${dev.is_active ? 'dot-g' : 'dot-r'}`} />{dev.is_active ? 'Active' : 'Inactive'}</span></div>
        <div className="dr"><span className="dk">Owner</span><span className="dv">{dev.user_email || '—'}</span></div>
        <div className="dr"><span className="dk">IP address</span><span className="dv" style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>{dev.ip_address || '—'}</span></div>
        <div className="dr"><span className="dk">Location</span><span className="dv">{dev.location || '—'}</span></div>
      </div>
    </div>
  )
}

export default function DevicesTab({ devices, selDev, onSelect }) {
  const selected = selDev ? devices.find(d => d.id === selDev) : null

  return (
    <>
      <div className="tbl-wrap">
        <table>
          <thead>
            <tr>
              <th style={{ width: 28 }} />
              <th>Device</th>
              <th style={{ width: 95 }}>OS</th>
              <th style={{ width: 100 }}>Browser</th>
              <th style={{ width: 160 }}>Owner</th>
              <th style={{ width: 120 }}>IP</th>
              <th style={{ width: 140 }}>Location</th>
              <th style={{ width: 80 }}>Status</th>
              <th style={{ width: 90 }}>Last seen</th>
            </tr>
          </thead>
          <tbody>
            {devices.length === 0 && (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text2)' }}>No devices found</td></tr>
            )}
            {devices.map(dv => (
              <tr key={dv.id} className="clickable" onClick={() => onSelect(dv.id)}>
                <td>
                  <i className={`ti ti-${/iphone|ipad/i.test(dv.device_name || '') ? 'device-mobile' : 'device-laptop'}`}
                    style={{ fontSize: 16, color: 'var(--text2)' }} />
                </td>
                <td>{dv.device_name || 'Unknown'}</td>
                <td style={{ color: 'var(--text2)', fontSize: 12 }}>{dv.os || '—'}</td>
                <td style={{ color: 'var(--text2)', fontSize: 12 }}>{dv.browser || '—'}</td>
                <td style={{ fontSize: 12 }}>
                  <span className={`chip ${dv.user_email === SUPER_EMAIL ? 'c-super' : 'c-std'}`} style={{ fontSize: 10 }}>
                    {dv.user_email === SUPER_EMAIL ? 'admin' : 'user'}
                  </span>{' '}
                  {(dv.user_email || '').split('@')[0]}
                </td>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text2)' }}>{dv.ip_address || '—'}</td>
                <td style={{ fontSize: 12, color: 'var(--text2)' }}>{dv.location || '—'}</td>
                <td><span className={`dot ${dv.is_active ? 'dot-g' : 'dot-r'}`} />{dv.is_active ? 'Active' : 'Inactive'}</td>
                <td style={{ fontSize: 12, color: 'var(--text2)' }}>{fmt(dv.last_seen)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && <Detail dev={selected} onClose={() => onSelect(null)} />}
    </>
  )
}
