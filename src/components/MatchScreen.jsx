import { useState } from 'react';
import { motion } from 'framer-motion';

function MiniAgentCard({ agent, isSelected, onSelect }) {
  const initials = agent.name.split(' ').map(n => n[0]).join('');

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={() => onSelect(agent)}
      className={`flex items-center gap-4 p-4 rounded-2xl border-2 text-left w-full transition-all
        ${isSelected
          ? 'border-gold bg-gold/10 shadow-md'
          : 'border-cream-dark bg-white hover:border-gold/40'
        }`}
    >
      <div className="w-14 h-14 rounded-full bg-navy flex-shrink-0 overflow-hidden">
        <img
          src={agent.photo}
          alt=""
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.parentElement.innerHTML = `<span class="flex items-center justify-center w-full h-full text-white font-bold text-lg">${initials}</span>`;
          }}
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-navy truncate">{agent.name}</p>
        <p className="text-sm text-slate truncate">{agent.tags.join(' \u00b7 ')}</p>
      </div>
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-6 h-6 rounded-full bg-gold flex items-center justify-center flex-shrink-0"
        >
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </motion.div>
      )}
    </motion.button>
  );
}

export default function MatchScreen({ shortlist, onSelect }) {
  const [selected, setSelected] = useState(shortlist.length === 1 ? shortlist[0] : null);

  const handleSelect = (agent) => {
    setSelected(agent);
  };

  const handleContinue = () => {
    if (selected) onSelect(selected);
  };

  return (
    <div className="flex-1 flex flex-col items-center p-6 min-h-screen bg-cream">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-md pt-8"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, delay: 0.1 }}
            className="text-5xl mb-4"
          >
            &#127881;
          </motion.div>

          <h1 className="font-display text-3xl font-bold text-navy mb-2">
            {shortlist.length === 1 ? "It's a match" : `${shortlist.length} matches`}
          </h1>
          <p className="text-slate">
            {shortlist.length === 1
              ? `You liked ${shortlist[0].name}. Ready to connect?`
              : 'Pick the agent you want to connect with.'}
          </p>
        </div>

        <div className="flex flex-col gap-3 mb-8">
          {shortlist.map(agent => (
            <MiniAgentCard
              key={agent.id}
              agent={agent}
              isSelected={selected?.id === agent.id}
              onSelect={handleSelect}
            />
          ))}
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleContinue}
          disabled={!selected}
          className={`w-full py-4 rounded-full font-bold text-lg transition-all
            ${selected
              ? 'bg-gold text-navy shadow-lg hover:bg-gold-light'
              : 'bg-cream-dark text-slate cursor-not-allowed'
            }`}
        >
          Connect with {selected?.name?.split(' ')[0] || '...'}
        </motion.button>
      </motion.div>
    </div>
  );
}
