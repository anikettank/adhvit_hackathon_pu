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
            <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#29505B] p-2.5 text-[#FAF7F2] shadow-card dark:bg-[#BC6C29]">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="stroke-current">
                <path
                  d="M4 13.5C4 17.6421 7.58172 20 12 20C16.4183 20 20 17.6421 20 13.5H4Z"
                  fill="currentColor"
                  fillOpacity="0.22"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M8.5 10C8.5 7.5 10.2 5.5 12 4.5C13.8 5.5 15.5 7.5 15.5 10"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="9.5" r="1.4" fill="#BC6C29" stroke="none" />
              </svg>
            </div>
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
