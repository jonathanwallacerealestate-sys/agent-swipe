import { useState } from 'react';
import { motion } from 'framer-motion';
import { submitLead } from '../lib/webhook';
import { trackLeadSubmit } from '../lib/analytics';

export default function LeadCaptureForm({ agent, intent, area, isGhostAgent, onSubmitted }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    preferredContact: 'email',
    message: '',
    caslConsent: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Capture ad click IDs from URL (gclid for Google Ads, fbclid for Meta)
  const getAdClickIds = () => {
    if (typeof window === 'undefined') return {};
    const params = new URLSearchParams(window.location.search);
    return {
      gclid: params.get('gclid') || sessionStorage.getItem('jw_gclid') || '',
      fbclid: params.get('fbclid') || sessionStorage.getItem('jw_fbclid') || '',
      utm_source: params.get('utm_source') || sessionStorage.getItem('jw_utm_source') || '',
      utm_medium: params.get('utm_medium') || sessionStorage.getItem('jw_utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || sessionStorage.getItem('jw_utm_campaign') || '',
    };
  };

  const update = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Basic validation
    if (!form.name.trim()) return setError('Please enter your name.');
    if (!form.email.trim() && !form.phone.trim()) return setError('Please provide an email or phone number.');
    if (!form.caslConsent) return setError('Please provide consent to be contacted.');

    setSubmitting(true);

    const adIds = getAdClickIds();

    const payload = {
      leadName: form.name.trim(),
      leadPhone: form.phone.trim(),
      leadEmail: form.email.trim(),
      preferredContact: form.preferredContact,
      message: form.message.trim(),
      selectedAgentId: agent?.id || 'unknown',
      selectedAgentName: agent?.name || 'Unknown',
      intent: intent || 'unknown',
      area: area || 'Not specified',
      isGhostAgent: isGhostAgent,
      caslConsent: true,
      caslConsentTimestamp: new Date().toISOString(),
      ...adIds,
    };

    const result = await submitLead(payload);

    if (result.ok) {
      trackLeadSubmit(agent?.id, intent);
      onSubmitted();
    } else {
      setError('Something went wrong. Please try again or call us directly.');
      setSubmitting(false);
    }
  };

  const initials = agent?.name?.split(' ').map(n => n[0]).join('') || '?';

  return (
    <div className="flex-1 flex flex-col items-center p-6 min-h-screen bg-cream">
      <motion.form
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onSubmit={handleSubmit}
        className="w-full max-w-md pt-6"
      >
        {/* Agent preview */}
        <div className="flex items-center gap-4 mb-8 p-4 bg-white rounded-2xl border border-cream-dark">
          <div className="w-14 h-14 rounded-full bg-navy flex-shrink-0 overflow-hidden">
            <img
              src={agent?.photo}
              alt=""
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentElement.innerHTML = `<span class="flex items-center justify-center w-full h-full text-white font-bold text-lg">${initials}</span>`;
              }}
            />
          </div>
          <div>
            <p className="font-semibold text-navy">{agent?.name}</p>
            <p className="text-sm text-slate">will be in touch</p>
          </div>
        </div>

        <h2 className="font-display text-2xl font-bold text-navy mb-2">Almost there</h2>
        <p className="text-slate text-sm mb-6">
          Share your details and {agent?.name?.split(' ')[0] || 'your agent'} will reach out to schedule a conversation.
        </p>

        {/* Form fields */}
        <div className="flex flex-col gap-4 mb-6">
          <div>
            <label className="block text-sm font-semibold text-navy mb-1.5">Your name *</label>
            <input
              type="text"
              value={form.name}
              onChange={update('name')}
              placeholder="First and last name"
              className="w-full px-4 py-3 rounded-xl border border-cream-dark bg-white text-navy placeholder:text-slate/50 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all"
              autoComplete="name"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy mb-1.5">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={update('email')}
              placeholder="you@email.com"
              className="w-full px-4 py-3 rounded-xl border border-cream-dark bg-white text-navy placeholder:text-slate/50 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all"
              autoComplete="email"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy mb-1.5">Phone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={update('phone')}
              placeholder="705-555-1234"
              className="w-full px-4 py-3 rounded-xl border border-cream-dark bg-white text-navy placeholder:text-slate/50 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all"
              autoComplete="tel"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy mb-1.5">Preferred contact method</label>
            <div className="flex gap-3">
              {['email', 'phone', 'text'].map(method => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, preferredContact: method }))}
                  className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium capitalize transition-all
                    ${form.preferredContact === method
                      ? 'border-gold bg-gold/10 text-navy'
                      : 'border-cream-dark bg-white text-slate hover:border-gold/40'
                    }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy mb-1.5">
              Anything you want us to know? <span className="font-normal text-slate">(optional)</span>
            </label>
            <textarea
              value={form.message}
              onChange={update('message')}
              placeholder="Timeline, budget, neighbourhood preferences..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-cream-dark bg-white text-navy placeholder:text-slate/50 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all resize-none"
            />
          </div>
        </div>

        {/* CASL Consent (required in Canada) */}
        <label className="flex items-start gap-3 mb-6 cursor-pointer">
          <input
            type="checkbox"
            checked={form.caslConsent}
            onChange={(e) => setForm(prev => ({ ...prev, caslConsent: e.target.checked }))}
            className="mt-1 w-5 h-5 rounded border-cream-dark text-gold focus:ring-gold/20 flex-shrink-0"
          />
          <span className="text-xs text-slate leading-relaxed">
            I consent to receive electronic messages from Official Realty Group / Jonathan Wallace Real Estate
            including property updates, market insights, and promotional communications.
            I understand I can unsubscribe at any time. *
          </span>
        </label>

        {error && (
          <p className="text-red-600 text-sm mb-4 text-center">{error}</p>
        )}

        <motion.button
          whileTap={{ scale: 0.97 }}
          type="submit"
          disabled={submitting}
          className={`w-full py-4 rounded-full font-bold text-lg transition-all
            ${submitting
              ? 'bg-slate/30 text-slate cursor-wait'
              : 'bg-gold text-navy shadow-lg hover:bg-gold-light'
            }`}
        >
          {submitting ? 'Sending...' : 'Send my info'}
        </motion.button>

        <p className="text-center text-xs text-slate/60 mt-4">
          Your information is shared only with {agent?.name?.split(' ')[0] || 'your agent'} and never sold.
        </p>
      </motion.form>
    </div>
  );
}
