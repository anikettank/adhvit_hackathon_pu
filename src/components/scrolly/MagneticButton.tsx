import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/cn';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'glass' | 'amber';
  size?: 'md' | 'lg';
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className,
  variant = 'primary',
  size = 'lg',
  ...props
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.2;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 });

  const styles = {
    primary:
      'bg-[#BC6C29] text-white font-semibold shadow-card hover:bg-[#A35B20]',
    amber:
      'bg-[#29505B] text-white font-semibold shadow-card hover:bg-[#22434D]',
    glass:
      'border border-[#29505B]/25 bg-white/75 text-[#29505B] font-semibold backdrop-blur-md hover:border-[#BC6C29] hover:bg-white',
  };

  const sizes = {
    md: 'h-11 px-5 text-sm',
    lg: 'h-12 px-7 text-sm sm:text-base',
  };

  return (
    <motion.div
      animate={prefersReduced ? undefined : { x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className="inline-block"
    >
      <button
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-full transition-all duration-200 active:scale-[0.97]',
          styles[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    </motion.div>
  );
};
