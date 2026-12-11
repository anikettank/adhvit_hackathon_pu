import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { cn } from '@/utils/cn';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export const Reveal: React.FC<RevealProps> = ({ children, className, delay = 0, y = 26 }) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  highlightWords?: string[];
}

export const SplitText: React.FC<SplitTextProps> = ({
  text,
  className,
  delay = 0.05,
  highlightWords = [],
}) => {
  const prefersReduced = useReducedMotion();
  const words = text.split(' ');

  return (
    <span className={cn('inline-flex flex-wrap gap-x-[0.26em] gap-y-1', className)}>
      {words.map((word, index) => {
        const clean = word.replace(/[.,!?]/g, '');
        const isHighlighted = highlightWords.includes(clean);
        return (
          <span key={`${word}-${index}`} className="inline-block overflow-hidden py-0.5">
            <motion.span
              initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: prefersReduced ? 0 : delay + index * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={cn('inline-block', isHighlighted && 'gradient-brand-text')}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
};

interface ParallaxProps {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}

export const Parallax: React.FC<ParallaxProps> = ({ children, offset = 40, className }) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={prefersReduced ? undefined : { y }}>{children}</motion.div>
    </div>
  );
};
