import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const duration = 750; // Fast, snappy, and sleek loading duration
    const intervalTime = 16;
    const step = 100 / (duration / intervalTime);

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            onCompleteRef.current();
          }, 180);
          return 100;
        }
        return Math.min(prev + step + Math.random() * 3, 100);
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ 
          y: '-100%',
          transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] } 
        }}
        className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#030303] select-none overflow-hidden"
      >
        <div className="relative w-full max-w-md px-6">
          
          {/* Logo & Percentage Row */}
          <div className="overflow-hidden mb-5 flex justify-between items-baseline">
            <motion.h1 
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="text-4xl sm:text-5xl font-extrabold tracking-tighter text-white font-mono"
            >
              KUSHAL<span className="text-[#FF004C] inline-block animate-pulse">.</span>
            </motion.h1>
            
            {/* Red Monospace Percentage */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-lg sm:text-xl font-mono text-[#FF004C] font-bold tracking-wider"
              style={{ textShadow: '0 0 12px rgba(255, 0, 76, 0.6)' }}
            >
              {Math.floor(progress)}%
            </motion.div>
          </div>

          {/* Sleek Red Progress Bar */}
          <div className="w-full h-[2px] bg-neutral-900 rounded-full overflow-hidden relative">
            <motion.div
              className="h-full bg-gradient-to-r from-[#FF004C] via-[#FF2E63] to-[#FF004C] absolute left-0 top-0 shadow-[0_0_12px_rgba(255,0,76,0.9)]"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Bottom Tagline Row */}
          <div className="mt-4 flex justify-between items-center text-xs tracking-widest text-neutral-500 uppercase font-mono">
            <span className="font-semibold text-neutral-400">PORTFOLIO 2026</span>
            <span className="text-[#FF004C]/80 font-mono text-[11px] animate-pulse">LOADING EXPERIENCE</span>
          </div>

        </div>
      </motion.div>
    </AnimatePresence>
  );
}
