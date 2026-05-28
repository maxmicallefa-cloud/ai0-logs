export default function Locked({ onLogout }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '1rem', padding: '2rem' }}>
      <i className="ti ti-lock" style={{ fontSize: 40, color: 'var(--text3)' }} />
      <p style={{ fontSize: 15, fontWeight: 500 }}>Access restricted</p>
      <p style={{ fontSize: 13, color: 'var(--text2)', textAlign: 'center', maxWidth: 320 }}>
        This page is only available to the AI0 SuperAdmin. You are signed in with an account that does not have access.
      </p>
      <button className="btn-sm" onClick={onLogout}>
        <i className="ti ti-logout" style={{ fontSize: 13, verticalAlign: -1, marginRight: 4 }} />
        Sign out
      </button>
    </div>
  )
}
