/**
 * Agent Swipe — API Server (Railway)
 *
 * Handles lead processing server-side so API keys stay private.
 * Deploy to Railway with auto-deploy on push to main.
 *
 * Routes:
 *   POST /api/lead        — Process a new lead (FUB + Gmail + Sheets)
 *   GET  /api/health       — Health check
 *
 * Environment variables (set in Railway dashboard):
 *   FUB_API_KEY            — Follow Up Boss API key
 *   FUB_DEFAULT_AGENT_ID   — Jonathan's FUB agent ID
 *   GMAIL_FROM             — Sender email for notifications
 *   MAKE_WEBHOOK_URL       — Optional: forward to Make.com for Gmail/Sheets
 *   ALLOWED_ORIGIN         — Frontend URL for CORS (e.g. https://agent-swipe.jonathanwallace.ca)
 *   PORT                   — Server port (Railway sets this automatically)
 */

import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;

// CORS: allow the frontend origin
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || '*',
  methods: ['POST', 'GET'],
}));

app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Lead submission
app.post('/api/lead', async (req, res) => {
  try {
    const lead = req.body;

    // Validate required fields
    if (!lead.leadName || (!lead.leadEmail && !lead.leadPhone)) {
      return res.status(400).json({ error: 'Name and at least one contact method required.' });
    }

    const results = { fub: null, make: null };

    // 1. Create contact in Follow Up Boss
    if (process.env.FUB_API_KEY) {
      try {
        const fubPayload = {
          person: {
            firstName: lead.leadName.split(' ')[0],
            lastName: lead.leadName.split(' ').slice(1).join(' ') || '',
            emails: lead.leadEmail ? [{ value: lead.leadEmail }] : [],
            phones: lead.leadPhone ? [{ value: lead.leadPhone }] : [],
            tags: buildFubTags(lead),
            assignedTo: process.env.FUB_DEFAULT_AGENT_ID || undefined,
            // Ad attribution (gclid/fbclid from Faris playbook)
            ...(lead.gclid && { customGclid: lead.gclid }),
            ...(lead.fbclid && { customFbclid: lead.fbclid }),
          },
          source: 'Agent Swipe',
          message: buildFubMessage(lead),
          type: lead.intent === 'sell' ? 'Seller' : 'Buyer',
        };

        const fubRes = await fetch('https://api.followupboss.com/v1/events', {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${Buffer.from(process.env.FUB_API_KEY + ':').toString('base64')}`,
            'Content-Type': 'application/json',
            'X-System': 'AgentSwipe',
            'X-System-Key': 'agent-swipe-v1',
          },
          body: JSON.stringify(fubPayload),
        });

        results.fub = { ok: fubRes.ok, status: fubRes.status };
        if (!fubRes.ok) {
          console.error('FUB error:', await fubRes.text());
        }
      } catch (err) {
        console.error('FUB request failed:', err.message);
        results.fub = { ok: false, error: err.message };
      }
    }

    // 2. Forward to Make.com for Gmail + Sheets
    if (process.env.MAKE_WEBHOOK_URL) {
      try {
        const makeRes = await fetch(process.env.MAKE_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify({
            ...lead,
            timestamp: new Date().toISOString(),
          }),
        });

        results.make = { ok: makeRes.ok, status: makeRes.status };
      } catch (err) {
        console.error('Make.com forward failed:', err.message);
        results.make = { ok: false, error: err.message };
      }
    }

    console.log(`Lead processed: ${lead.leadName} → ${lead.selectedAgentName} (ghost: ${lead.isGhostAgent})`);
    res.json({ ok: true, results });

  } catch (err) {
    console.error('Lead processing error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

function buildFubTags(lead) {
  const tags = ['Website Match Quiz', 'CASL Consent'];

  if (lead.intent) tags.push(lead.intent === 'buy' ? 'Buyer' : lead.intent === 'sell' ? 'Seller' : 'Buyer/Seller');
  if (lead.area) tags.push(`Area: ${lead.area}`);
  if (lead.isGhostAgent && lead.selectedAgentName) {
    tags.push(`Matched: ${lead.selectedAgentName}`);
  }
  // Ad attribution tags for filtering in FUB
  if (lead.gclid) tags.push('Google Ads');
  if (lead.fbclid) tags.push('Meta Ads');
  if (lead.utm_source) tags.push(`Source: ${lead.utm_source}`);

  return tags;
}

function buildFubMessage(lead) {
  let msg = lead.message || '';

  // Append attribution data so it's visible in FUB notes
  const attribution = [];
  if (lead.selectedAgentName) attribution.push(`Matched agent: ${lead.selectedAgentName}`);
  if (lead.area) attribution.push(`Area: ${lead.area}`);
  if (lead.preferredContact) attribution.push(`Preferred contact: ${lead.preferredContact}`);
  if (lead.gclid) attribution.push(`Google Ads click: ${lead.gclid}`);
  if (lead.fbclid) attribution.push(`Meta click: ${lead.fbclid}`);
  if (lead.utm_campaign) attribution.push(`Campaign: ${lead.utm_campaign}`);
  if (lead.caslConsentTimestamp) attribution.push(`CASL consent: ${lead.caslConsentTimestamp}`);

  if (attribution.length > 0) {
    msg += (msg ? '\n\n' : '') + '--- Attribution ---\n' + attribution.join('\n');
  }

  return msg;
}

app.listen(PORT, () => {
  console.log(`Agent Swipe API running on port ${PORT}`);
});
