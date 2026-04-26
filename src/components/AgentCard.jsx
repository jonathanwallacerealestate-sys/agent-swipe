import { useState } from 'react';

function AgentAvatar({ agent }) {
  const [imgError, setImgError] = useState(false);

  const initials = agent.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();

  // Color based on agent ID hash
  const colors = [
    'from-navy to-navy-light',
    'from-[#1e3a5f] to-[#2a4a6f]',
    'from-[#2d3748] to-[#4a5568]',
    'from-[#1a365d] to-[#2c5282]',
    'from-[#234e52] to-[#285e61]',
    'from-[#2d3748] to-[#1a202c]',
    'from-[#322659] to-[#44337a]',
    'from-[#1a202c] to-[#2d3748]',
  ];
  const colorIdx = agent.id.charCodeAt(0) % colors.length;

  if (imgError || !agent.photo) {
    return (
      <div className={`w-full h-full bg-gradient-to-br ${colors[colorIdx]} flex items-center justify-center`}>
        <span className="text-5xl font-bold text-white/80 font-display">{initials}</span>
      </div>
    );
  }

  return (
    <img
      src={agent.photo}
      alt={agent.name}
      className="w-full h-full object-cover object-top"
      onError={() => setImgError(true)}
    />
  );
}

export default function AgentCard({ agent, expanded = false, onToggleExpand }) {
  return (
    <div className="w-full h-full bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col select-none">
      {/* Photo area */}
      <div className="relative h-[55%] min-h-[220px] overflow-hidden bg-navy">
        <AgentAvatar agent={agent} />

        {/* Gradient overlay at bottom of photo */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Name & title overlay */}
        <div className="absolute bottom-4 left-5 right-5">
          <h2 className="text-white font-display text-2xl font-bold leading-tight">{agent.name}</h2>
          <p className="text-white/80 text-sm mt-0.5">{agent.title}</p>
        </div>

        {/* Years badge */}
        <div className="absolute top-4 right-4 bg-gold/90 text-navy text-xs font-bold px-3 py-1.5 rounded-full">
          {agent.yearsInBusiness} years
        </div>
      </div>

      {/* Info area */}
      <div className="flex-1 p-5 flex flex-col overflow-y-auto no-scrollbar">
        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-3">
          {agent.tags.map(tag => (
            <span key={tag} className="bg-gold/10 text-gold-dark text-xs font-semibold px-3 py-1 rounded-full">
              {tag}
            </span>
          ))}
        </div>

        {/* Bio */}
        <p className="text-navy/80 text-sm leading-relaxed mb-3">
          {expanded ? agent.longBio : agent.shortBio}
        </p>

        {expanded && (
          <>
            {/* Areas */}
            <div className="mb-3">
              <p className="text-xs text-slate font-semibold uppercase tracking-wide mb-1">Areas served</p>
              <p className="text-sm text-navy/70">{agent.areas.join(' \u00b7 ')}</p>
            </div>
          </>
        )}

        {/* Personal line */}
        <p className="text-gold italic text-sm mt-auto pt-2">"{agent.personalLine}"</p>

        {/* Expand toggle */}
        <button
          onClick={(e) => { e.stopPropagation(); onToggleExpand?.(); }}
          className="text-xs text-slate mt-2 hover:text-navy transition-colors self-start"
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      </div>
    </div>
  );
}
