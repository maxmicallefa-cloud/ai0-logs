import { supabase } from '../lib/supabase.js'
import { useState } from 'react'

const GH_SVG = (
  <svg width="20" height="20" viewBox="0 0 16 16" fill="#fff" style={{ flexShrink: 0 }}>
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
  </svg>
)

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  async function handleGitHub() {
    setLoading(true)
    setErr('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: window.location.origin },
    })
    if (error) { setErr(error.message); setLoading(false) }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1.5rem' }}>
      <div style={{ background: 'var(--bg)', border: '0.5px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '2rem', width: '100%', maxWidth: 400 }}>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.5rem' }}>
          <div style={{ width: 36, height: 36, borderRadius: 'var(--radius)', background: 'var(--bg2)', border: '0.5px solid var(--border2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="ti ti-shield-lock" style={{ fontSize: 18, color: 'var(--text2)' }} />
          </div>
          <div>
            <p style={{ fontSize: 15, fontWeight: 500 }}>AI0 Logs</p>
            <p style={{ fontSize: 12, color: 'var(--text2)' }}>SuperAdmin access only</p>
          </div>
        </div>

        {err && <div className="err-box"><i className="ti ti-alert-circle" style={{ verticalAlign: -2, marginRight: 4 }} />{err}</div>}

        <button className="btn-github" onClick={handleGitHub} disabled={loading}>
          {GH_SVG}
          {loading ? 'Redirecting…' : 'Continue with GitHub'}
        </button>

        <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: '1rem', textAlign: 'center' }}>
          Access is granted only to <span style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>maxmicallefa@gmail.com</span>
        </p>
      </div>
    </div>
  )
}
