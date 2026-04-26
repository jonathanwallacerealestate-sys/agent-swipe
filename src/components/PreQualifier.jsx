import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const AREAS = [
  'Midland', 'Penetanguishene', 'Tiny', 'Tay',
  'Wasaga Beach', 'Orillia', 'Barrie', 'Springwater',
];

export default function PreQualifier({ onComplete }) {
  const [step, setStep] = useState(0);
  const [intent, setIntent] = useState('');
  const [area, setArea] = useState('');

  const handleIntentSelect = (value) => {
    setIntent(value);
    setStep(1);
  };

  const handleAreaSelect = (value) => {
    setArea(value);
    // Small delay so the user sees their selection
    setTimeout(() => onComplete(intent === 'both' ? '' : intent, value), 300);
  };

  const handleSkipArea = () => {
    onComplete(intent === 'both' ? '' : intent, '');
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 min-h-screen bg-cream">
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="intent"
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -50, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-md"
          >
            <p className="text-sm text-gold font-semibold tracking-widest uppercase mb-3 text-center">
              Step 1 of 2
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-navy mb-8 text-center">
              What are you looking to do?
            </h2>

            <div className="flex flex-col gap-3">
              {[
                { value: 'buy', label: 'Buy a home', icon: '&#x1F3E0;' },
                { value: 'sell', label: 'Sell my home', icon: '&#x1F4B0;' },
                { value: 'both', label: 'Both', icon: '&#x1F504;' },
              ].map((opt) => (
                <motion.button
                  key={opt.value}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleIntentSelect(opt.value)}
                  className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 text-left transition-all
                    ${intent === opt.value
                      ? 'border-gold bg-gold/10'
                      : 'border-cream-dark bg-white hover:border-gold/50'
                    }`}
                >
                  <span className="text-2xl" dangerouslySetInnerHTML={{ __html: opt.icon }} />
                  <span className="font-semibold text-navy text-lg">{opt.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="area"
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -50, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-md"
          >
            <p className="text-sm text-gold font-semibold tracking-widest uppercase mb-3 text-center">
              Step 2 of 2
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-navy mb-8 text-center">
              Which area interests you most?
            </h2>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {AREAS.map((name) => (
                <motion.button
                  key={name}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleAreaSelect(name)}
                  className={`p-4 rounded-2xl border-2 font-medium text-sm transition-all
                    ${area === name
                      ? 'border-gold bg-gold/10 text-navy'
                      : 'border-cream-dark bg-white text-navy hover:border-gold/50'
                    }`}
                >
                  {name}
                </motion.button>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setStep(0)}
                className="text-slate text-sm hover:text-navy transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleSkipArea}
                className="flex-1 text-center text-gold font-semibold text-sm hover:text-gold-dark transition-colors"
              >
                Not sure yet, show me everyone
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
