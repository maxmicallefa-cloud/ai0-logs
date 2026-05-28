import { SUPABASE_URL } from './supabase.js'
import { getDeviceName, getBrowser, getOS } from './utils.js'

export async function logViaEdge({ accessToken, ...payload }) {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/log-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        device_name: getDeviceName(),
        browser: getBrowser(),
        os: getOS(),
        user_agent: navigator.userAgent,
        ...payload,
      }),
    })
    return await res.json()
  } catch (e) {
    console.warn('Edge fn error:', e.message)
    return {}
  }
}
