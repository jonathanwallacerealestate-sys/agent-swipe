import { useState, useCallback } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import AgentCard from './AgentCard';
import { trackSwipe } from '../lib/analytics';

const SWIPE_THRESHOLD = 100;
const ROTATION_FACTOR = 15;

function SwipeableCard({ agent, onSwipe, isTop }) {
  const [expanded, setExpanded] = useState(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 0, 300], [-ROTATION_FACTOR, 0, ROTATION_FACTOR]);
  const likeOpacity = useTransform(x, [0, SWIPE_THRESHOLD], [0, 1]);
  const nopeOpacity = useTransform(x, [-SWIPE_THRESHOLD, 0], [1, 0]);

  const handleDragEnd = (_, info) => {
    if (Math.abs(info.offset.x) > SWIPE_THRESHOLD) {
      const direction = info.offset.x > 0 ? 'right' : 'left';
      const flyOut = info.offset.x > 0 ? 500 : -500;
      animate(x, flyOut, { duration: 0.3 });
      setTimeout(() => onSwipe(direction), 300);
    } else {
      animate(x, 0, { type: 'spring', stiffness: 500, damping: 30 });
    }
  };

  if (!isTop) {
    return (
      <motion.div
        className="absolute inset-3 top-4"
        style={{ scale: 0.95, y: 10 }}
      >
        <AgentCard agent={agent} />
      </motion.div>
    );
  }

  return (
    <motion.div
      className="absolute inset-3 cursor-grab active:cursor-grabbing touch-none"
      style={{ x, rotate, zIndex: 10 }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
    >
      {/* Like / Nope overlays */}
      <motion.div
        className="absolute inset-0 z-20 flex items-start justify-end p-8 pointer-events-none"
        style={{ opacity: likeOpacity }}
      >
        <div className="border-4 border-accept text-accept font-bold text-3xl px-6 py-2 rounded-xl rotate-[-20deg]">
          LIKE
        </div>
      </motion.div>
      <motion.div
        className="absolute inset-0 z-20 flex items-start justify-start p-8 pointer-events-none"
        style={{ opacity: nopeOpacity }}
      >
        <div className="border-4 border-reject text-reject font-bold text-3xl px-6 py-2 rounded-xl rotate-[20deg]">
          NOPE
        </div>
      </motion.div>

      <AgentCard
        agent={agent}
        expanded={expanded}
        onToggleExpand={() => setExpanded(!expanded)}
      />
    </motion.div>
  );
}

export default function SwipeDeck({ agents, onComplete }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [liked, setLiked] = useState([]);

  const handleSwipe = useCallback((direction) => {
    const agent = agents[currentIndex];
    trackSwipe(agent.id, direction);

    if (direction === 'right') {
      setLiked(prev => [...prev, agent]);
    }

    if (currentIndex + 1 >= agents.length) {
      // Delay to let animation complete
      setTimeout(() => {
        const finalLiked = direction === 'right' ? [...liked, agent] : liked;
        onComplete(finalLiked);
      }, 100);
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  }, [currentIndex, agents, liked, onComplete]);

  const handleButtonSwipe = (direction) => {
    handleSwipe(direction);
  };

  const progress = agents.length > 0 ? ((currentIndex) / agents.length) * 100 : 0;

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-cream">
      {/* Header */}
      <div className="px-5 pt-5 pb-2">
        <p className="text-sm text-slate text-center">
          {currentIndex + 1} of {agents.length} agents
        </p>
        {/* Progress bar */}
        <div className="h-1 bg-cream-dark rounded-full mt-2 overflow-hidden">
          <motion.div
            className="h-full bg-gold rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Card stack */}
      <div className="flex-1 relative mx-auto w-full max-w-md min-h-[500px]">
        {agents.slice(currentIndex, currentIndex + 2).reverse().map((agent, i, arr) => (
          <SwipeableCard
            key={agent.id}
            agent={agent}
            isTop={i === arr.length - 1}
            onSwipe={handleSwipe}
          />
        ))}

        {currentIndex >= agents.length && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-slate text-lg">All done!</p>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-center gap-6 py-6 px-4">
        {/* Skip / X button */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => handleButtonSwipe('left')}
          className="w-16 h-16 rounded-full bg-white shadow-lg border-2 border-reject/20 flex items-center justify-center hover:border-reject/50 transition-colors"
          aria-label="Skip this agent"
          disabled={currentIndex >= agents.length}
        >
          <svg className="w-7 h-7 text-reject" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </motion.button>

        {/* Like / Heart button */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => handleButtonSwipe('right')}
          className="w-20 h-20 rounded-full bg-gold shadow-lg flex items-center justify-center hover:bg-gold-light transition-colors"
          aria-label="Like this agent"
          disabled={currentIndex >= agents.length}
        >
          <svg className="w-9 h-9 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </motion.button>
      </div>

      {/* Keyboard hint (desktop only) */}
      <p className="hidden md:block text-center text-xs text-slate/50 pb-4">
        Use arrow keys: &#8592; skip &middot; &#8594; like
      </p>
    </div>
  );
}
