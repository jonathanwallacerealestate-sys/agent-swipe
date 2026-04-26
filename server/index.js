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
          },
          source: 'Agent Swipe',
          message: lead.message || '',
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
  const tags = ['Website Match Quiz'];

  if (lead.intent) tags.push(lead.intent === 'buy' ? 'Buyer' : lead.intent === 'sell' ? 'Seller' : 'Buyer/Seller');
  if (lead.area) tags.push(`Area: ${lead.area}`);
  if (lead.isGhostAgent && lead.selectedAgentName) {
    tags.push(`Matched: ${lead.selectedAgentName}`);
  }

  return tags;
}

app.listen(PORT, () => {
  console.log(`Agent Swipe API running on port ${PORT}`);
});
