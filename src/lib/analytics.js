/**
 * Analytics & Ad Attribution
 *
 * Implements lessons from faristeam.ca competitive analysis:
 * - GA4 event tracking
 * - Meta Pixel conversion events
 * - gclid/fbclid/UTM capture and persistence
 * - Hotjar session replay (loaded via index.html)
 */

// ==================== AD CLICK ID CAPTURE ====================
// Faris captures gclid in hidden form fields on every form.
// We capture on first page load and persist in sessionStorage
// so the value survives navigation through the swipe flow.

export function captureAdClickIds() {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);

  const keys = ['gclid', 'fbclid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  keys.forEach(key => {
    const val = params.get(key);
    if (val) {
      sessionStorage.setItem(`jw_${key}`, val);
    }
  });
}

// ==================== GA4 EVENTS ====================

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

  // Meta Pixel custom event
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('trackCustom', 'AgentSwipe', {
      agent_id: agentId,
      direction,
    });
  }
}

export function trackLeadSubmit(agentId, intent) {
  trackEvent('lead_submit', {
    agent_id: agentId,
    intent,
  });

  // GA4 conversion event
  trackEvent('generate_lead', {
    agent_id: agentId,
    intent,
    currency: 'CAD',
  });

  // Meta Pixel Lead event (standard event for conversion optimization)
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'Lead', {
      content_name: `Agent Swipe - ${agentId}`,
      content_category: intent,
    });
  }
}

export function trackFunnelStep(step, data = {}) {
  trackEvent('funnel_step', { step, ...data });

  // Meta Pixel ViewContent for funnel tracking
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'ViewContent', {
      content_name: `Agent Swipe - ${step}`,
      ...data,
    });
  }
}
