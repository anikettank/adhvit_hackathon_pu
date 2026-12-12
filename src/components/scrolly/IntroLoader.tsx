import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export const IntroLoader: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => !prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(false), 600);
    return () => window.clearTimeout(timer);
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3, ease: 'easeOut' } }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#D8E1E3] dark:bg-[#0F1E23]"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.28 }}
            className="flex flex-col items-center gap-3"
          >
            <img
              src="/logo.svg"
              alt="Share Dish"
              className="h-16 w-16 rounded-full shadow-card"
            />
            <p className="font-display text-sm font-extrabold tracking-[0.22em] uppercase text-[#29505B] dark:text-[#D8E1E3]">
              Share<span className="text-[#BC6C29]">Dish</span>
            </p>
            <div className="h-0.5 w-32 overflow-hidden rounded-full bg-[#29505B]/15 dark:bg-white/15">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
                className="h-full w-full bg-gradient-to-r from-[#BC6C29] to-[#29505B]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
