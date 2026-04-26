/**
 * Lead submission — routes through Railway API server
 * so API keys (FUB, Calendly) stay server-side.
 *
 * VITE_API_URL = Railway deployment URL (e.g. https://agent-swipe-api.up.railway.app)
 * Falls back to Make.com webhook if no API URL is set.
 */
const API_URL = import.meta.env.VITE_API_URL || '';
const MAKE_WEBHOOK_URL = import.meta.env.VITE_MAKE_WEBHOOK_URL || '';

export async function submitLead(payload) {
  // Prefer Railway API server
  if (API_URL) {
    try {
      const res = await fetch(`${API_URL}/api/lead`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!res.ok) throw new Error(`API returned ${res.status}`);
      return { ok: true };
    } catch (err) {
      console.error('API submission failed:', err);
      return { ok: false, error: err.message };
    }
  }

  // Fallback: direct to Make.com
  if (MAKE_WEBHOOK_URL) {
    try {
      const res = await fetch(MAKE_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          ...payload,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!res.ok) throw new Error(`Webhook returned ${res.status}`);
      return { ok: true };
    } catch (err) {
      console.error('Make.com submission failed:', err);
      return { ok: false, error: err.message };
    }
  }

  // Dev mode: log and simulate success
  console.warn('No API_URL or MAKE_WEBHOOK_URL configured. Lead payload:', payload);
  return { ok: true, simulated: true };
}
