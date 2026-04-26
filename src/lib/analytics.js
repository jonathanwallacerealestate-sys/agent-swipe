export function trackEvent(eventName, params = {}) {
  // Google Analytics 4
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, params);
  }
  // Console fallback for dev
  if (import.meta.env.DEV) {
    console.log(`[Analytics] ${eventName}`, params);
  }
}

export function trackSwipe(agentId, direction) {
  trackEvent('agent_swipe', {
    agent_id: agentId,
    direction,
  });
}

export function trackLeadSubmit(agentId, intent) {
  trackEvent('lead_submit', {
    agent_id: agentId,
    intent,
  });
}
