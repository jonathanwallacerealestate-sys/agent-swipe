import { useState, useCallback, useEffect } from 'react';
import agents from './data/agents.json';
import EntryScreen from './components/EntryScreen';
import PreQualifier from './components/PreQualifier';
import SwipeDeck from './components/SwipeDeck';
import MatchScreen from './components/MatchScreen';
import LeadCaptureForm from './components/LeadCaptureForm';
import { captureAdClickIds, trackFunnelStep } from './lib/analytics';

const SCREENS = {
  ENTRY: 'entry',
  PREQUAL: 'prequal',
  SWIPE: 'swipe',
  MATCH: 'match',
  LEAD: 'lead',
  DONE: 'done',
};

export default function App() {
  const [screen, setScreen] = useState(SCREENS.ENTRY);
  const [filters, setFilters] = useState({ intent: '', area: '' });
  const [shortlist, setShortlist] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);

  // Capture gclid/fbclid/UTM params on first load (Faris does this on every page)
  useEffect(() => {
    captureAdClickIds();
  }, []);

  // Track funnel steps for analytics
  useEffect(() => {
    trackFunnelStep(screen);
  }, [screen]);

  // Filter agents based on pre-qualifier answers
  const getFilteredAgents = useCallback(() => {
    let filtered = [...agents];

    if (filters.intent) {
      filtered = filtered.filter(a => a.intent.includes(filters.intent));
    }
    if (filters.area) {
      filtered = filtered.filter(a => a.areas.includes(filters.area));
    }

    // If filters remove everyone, show all (graceful fallback)
    if (filtered.length === 0) filtered = [...agents];

    // Shuffle so it feels fresh each time
    for (let i = filtered.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
    }

    return filtered;
  }, [filters]);

  const handlePreQualComplete = (intent, area) => {
    setFilters({ intent, area });
    setScreen(SCREENS.SWIPE);
  };

  const handleSwipeComplete = (liked) => {
    setShortlist(liked);
    if (liked.length === 0) {
      // Zero shortlist: fall back to Jonathan
      const jonathan = agents.find(a => a.id === 'jonathan');
      setSelectedAgent(jonathan);
      setScreen(SCREENS.LEAD);
    } else if (liked.length === 1) {
      setSelectedAgent(liked[0]);
      setScreen(SCREENS.MATCH);
    } else {
      setScreen(SCREENS.MATCH);
    }
  };

  const handleAgentSelected = (agent) => {
    setSelectedAgent(agent);
    setScreen(SCREENS.LEAD);
  };

  const handleLeadSubmitted = () => {
    setScreen(SCREENS.DONE);
  };

  const handleRestart = () => {
    setScreen(SCREENS.ENTRY);
    setFilters({ intent: '', area: '' });
    setShortlist([]);
    setSelectedAgent(null);
  };

  return (
    <div className="min-h-full flex flex-col bg-cream">
      {screen === SCREENS.ENTRY && (
        <EntryScreen onStart={() => setScreen(SCREENS.PREQUAL)} />
      )}

      {screen === SCREENS.PREQUAL && (
        <PreQualifier onComplete={handlePreQualComplete} />
      )}

      {screen === SCREENS.SWIPE && (
        <SwipeDeck
          agents={getFilteredAgents()}
          onComplete={handleSwipeComplete}
        />
      )}

      {screen === SCREENS.MATCH && (
        <MatchScreen
          shortlist={shortlist}
          onSelect={handleAgentSelected}
        />
      )}

      {screen === SCREENS.LEAD && (
        <LeadCaptureForm
          agent={selectedAgent}
          intent={filters.intent}
          area={filters.area}
          isGhostAgent={!selectedAgent?.isLive}
          onSubmitted={handleLeadSubmitted}
        />
      )}

      {screen === SCREENS.DONE && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="text-5xl mb-6">&#10003;</div>
          <h1 className="font-display text-3xl font-bold text-navy mb-4">You're all set</h1>
          <p className="text-slate max-w-md mb-2">
            {selectedAgent?.isLive
              ? `${selectedAgent.name} will be in touch shortly to set up a time to chat.`
              : `One of our agents will reach out shortly to get things started.`}
          </p>
          <p className="text-slate max-w-md mb-8">
            Check your email for a confirmation with next steps.
          </p>
          <button
            onClick={handleRestart}
            className="text-gold font-semibold hover:text-gold-dark transition-colors"
          >
            Start over
          </button>
        </div>
      )}
    </div>
  );
}
