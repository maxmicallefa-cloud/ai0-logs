import { useState, useEffect, useCallback } from 'react'
import { supabase, SUPER_EMAIL } from './lib/supabase.js'
import { logViaEdge } from './lib/logger.js'
import Login from './components/Login.jsx'
import Locked from './components/Locked.jsx'
import Stats from './components/Stats.jsx'
import EventsTab from './components/EventsTab.jsx'
import DevicesTab from './components/DevicesTab.jsx'
import SessionsTab from './components/SessionsTab.jsx'

const PAGE_SIZE = 10

export default function App() {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(false)

  // data
  const [logs, setLogs] = useState([])
  const [devices, setDevices] = useState([])
  const [sessions, setSessions] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  // ui
  const [tab, setTab] = useState('logs')
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterUser, setFilterUser] = useState('all')
  const [page, setPage] = useState(0)
  const [selLog, setSelLog] = useState(null)
  const [selDev, setSelDev] = useState(null)

  const isSuper = session?.user?.email === SUPER_EMAIL

  // ── Auth ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s)
      setReady(true)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, s) => {
      setSession(s)
      if (event === 'SIGNED_IN' && s?.user?.email === SUPER_EMAIL) {
        const result = await logViaEdge({
          accessToken: s.access_token,
          user_email: s.user.email,
          event_type: 'login',
          description: 'Signed in via GitHub',
        })
        if (result.sessions) setSessions(result.sessions)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  // ── Load data ─────────────────────────────────────────────────────────────
  const loadLogs = useCallback(async (opts = {}) => {
    const p       = opts.page       ?? page
    const s       = opts.search     ?? search
    const fType   = opts.filterType ?? filterType
    const fUser   = opts.filterUser ?? filterUser

    setLoading(true)
    let q = supabase.from('audit_logs').select('*', { count: 'exact' }).order('created_at', { ascending: false })
    if (fType !== 'all')  q = q.eq('event_type', fType)
    if (fUser !== 'all')  q = q.eq('user_email', fUser)
    if (s)                q = q.or(`user_email.ilike.%${s}%,description.ilike.%${s}%,ip_address.ilike.%${s}%`)
    q = q.range(p * PAGE_SIZE, (p + 1) * PAGE_SIZE - 1)

    const { data, error, count } = await q
    if (!error) { setLogs(data || []); setTotal(count || 0) }
    setLoading(false)
  }, [page, search, filterType, filterUser])

  const loadDevices = useCallback(async () => {
    const { data } = await supabase.from('user_devices').select('*').order('last_seen', { ascending: false })
    setDevices(data || [])
  }, [])

  useEffect(() => {
    if (isSuper) { loadLogs(); loadDevices() }
  }, [isSuper])

  async function handleFilter(patch) {
    const next = { search, filterType, filterUser, ...patch }
    setSearch(next.search)
    setFilterType(next.filterType)
    setFilterUser(next.filterUser)
    setPage(0)
    setSelLog(null)
    await loadLogs({ page: 0, ...next })
  }

  async function handlePage(p) {
    setPage(p)
    await loadLogs({ page: p })
  }

  async function handleLogout() {
    await logViaEdge({
      accessToken: session.access_token,
      user_email: session.user.email,
      event_type: 'logout',
      description: 'Session ended',
    })
    await supabase.auth.signOut()
  }

  // ── Guards ────────────────────────────────────────────────────────────────
  if (!ready) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', color: 'var(--text2)', fontSize: 14 }}>
      <i className="ti ti-loader" style={{ fontSize: 22, marginRight: 8 }} />Loading…
    </div>
  )

  if (!session) return <Login />
  if (!isSuper) return <Locked onLogout={() => supabase.auth.signOut()} />

  const user = session.user
  const avatarUrl = user.user_metadata?.avatar_url

  const logins      = logs.filter(l => l.event_type === 'login').length
  const fails       = logs.filter(l => l.event_type === 'failed_login').length
  const activeDevs  = devices.filter(d => d.is_active).length

  // ── Dashboard ─────────────────────────────────────────────────────────────
  return (
    <div style={{ maxWidth: 1020, margin: '0 auto', padding: '2rem 1.5rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 500 }}>
            <i className="ti ti-clipboard-list" style={{ marginRight: 8, verticalAlign: -3 }} />
            Audit Logs
            <span className="badge b-live" style={{ fontSize: 10, verticalAlign: 'middle', marginLeft: 8 }}>
              <i className="ti ti-circle-filled" style={{ fontSize: 8 }} /> Live
            </span>
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 3 }}>
            {avatarUrl && <img src={avatarUrl} className="avatar" alt="" />}
            {user.email}&nbsp;
            <span className="badge b-super">SuperAdmin</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-sm" onClick={() => { loadLogs(); loadDevices() }}>
            <i className="ti ti-refresh" /> Refresh
          </button>
          <button className="btn-sm" onClick={handleLogout}>
            <i className="ti ti-logout" style={{ fontSize: 13, verticalAlign: -1 }} /> Sign out
          </button>
        </div>
      </div>

      <Stats totalLogs={total} logins={logins} fails={fails} activeDevices={activeDevs} />

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '0.5px solid var(--border)', marginBottom: '1rem' }}>
        {[
          { key: 'logs',     icon: 'ti-list',    label: 'Events'  },
          { key: 'devices',  icon: 'ti-devices', label: 'Devices' },
          { key: 'sessions', icon: 'ti-key',     label: 'Sessions'},
        ].map(t => (
          <div key={t.key}
            onClick={() => { setTab(t.key); setSelLog(null); setSelDev(null) }}
            style={{
              padding: '8px 16px', fontSize: 13, fontWeight: 500, cursor: 'pointer',
              color: tab === t.key ? 'var(--text)' : 'var(--text2)',
              borderBottom: tab === t.key ? '2px solid var(--text)' : '2px solid transparent',
              marginBottom: -0.5,
            }}>
            <i className={`ti ${t.icon}`} style={{ marginRight: 4, verticalAlign: -1 }} />{t.label}
          </div>
        ))}
      </div>

      {tab === 'logs' && (
        <EventsTab
          logs={logs} total={total} page={page} pageSize={PAGE_SIZE}
          loading={loading} search={search} filterType={filterType} filterUser={filterUser}
          selLog={selLog}
          onFilter={handleFilter} onPage={handlePage} onSelect={setSelLog}
        />
      )}
      {tab === 'devices' && (
        <DevicesTab devices={devices} selDev={selDev} onSelect={setSelDev} />
      )}
      {tab === 'sessions' && (
        <SessionsTab sessions={sessions} />
      )}
    </div>
  )
}
