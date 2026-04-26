import { motion } from 'framer-motion';

export default function EntryScreen({ onStart }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-navy min-h-screen"
    >
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        </div>

        <p className="text-gold/70 text-sm font-semibold tracking-widest uppercase mb-4">
          Official Realty Group
        </p>

        <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
          Find the right agent<br />for your move
        </h1>

        <p className="text-white/70 text-lg max-w-md mx-auto mb-10 leading-relaxed">
          Swipe through our team and connect with the agent who fits your needs. It takes about 60 seconds.
        </p>
      </motion.div>

      <motion.button
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        whileTap={{ scale: 0.97 }}
        onClick={onStart}
        className="bg-gold text-navy font-bold text-lg px-10 py-4 rounded-full shadow-lg hover:bg-gold-light transition-colors"
      >
        Get started
      </motion.button>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-white/40 text-xs mt-8"
      >
        Georgian Bay &middot; Midland &middot; Penetanguishene &middot; Tiny &middot; Tay
      </motion.p>
    </motion.div>
  );
}
