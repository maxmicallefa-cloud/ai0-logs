export function getDeviceName() {
  const ua = navigator.userAgent
  if (/iPhone/.test(ua)) return 'iPhone'
  if (/iPad/.test(ua)) return 'iPad'
  if (/Android/.test(ua)) return 'Android device'
  if (/Macintosh/.test(ua)) return 'Mac'
  if (/Windows/.test(ua)) return 'Windows PC'
  if (/Linux/.test(ua)) return 'Linux PC'
  return 'Unknown device'
}

export function getBrowser() {
  const ua = navigator.userAgent
  if (/Edg\//.test(ua)) return 'Edge ' + (/Edg\/([\d]+)/.exec(ua) || [, '?'])[1]
  if (/Chrome\//.test(ua)) return 'Chrome ' + (/Chrome\/([\d]+)/.exec(ua) || [, '?'])[1]
  if (/Firefox\//.test(ua)) return 'Firefox ' + (/Firefox\/([\d]+)/.exec(ua) || [, '?'])[1]
  if (/Safari\//.test(ua)) return 'Safari'
  return 'Unknown'
}

export function getOS() {
  const ua = navigator.userAgent
  if (/Windows/.test(ua)) return 'Windows'
  if (/Mac OS X/.test(ua)) return 'macOS'
  if (/iPhone OS/.test(ua)) return 'iOS'
  if (/Android/.test(ua)) return 'Android'
  if (/Linux/.test(ua)) return 'Linux'
  return 'Unknown'
}

export function fmt(ts) {
  if (!ts) return '—'
  const d = Date.now() - new Date(ts).getTime()
  if (d < 60000) return 'just now'
  if (d < 3600000) return Math.floor(d / 60000) + 'm ago'
  if (d < 86400000) return Math.floor(d / 3600000) + 'h ago'
  return Math.floor(d / 86400000) + 'd ago'
}

export function fmtFull(ts) {
  return ts ? new Date(ts).toLocaleString() : '—'
}

export function chipClass(type) {
  return { login: 'c-login', logout: 'c-logout', action: 'c-action', failed_login: 'c-fail' }[type] || 'c-action'
}
