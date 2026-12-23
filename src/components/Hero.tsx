import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, FileText, ArrowRight } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';

interface HeroProps {
  onOpenAI?: () => void;
  onOpenResume?: () => void;
}

export default function Hero({ onOpenAI, onOpenResume }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const titles = [
    "AI/ML Developer",
    "B.Tech CSE (AI & ML) Major",
    "Computer Vision & rPPG Dev",
    "Full-Stack Web Engineer",
    "Competitive Programmer"
  ];
  const [currentTitle, setCurrentTitle] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(120);

  useEffect(() => {
    const handleTyping = () => {
      const i = loopNum % titles.length;
      const fullText = titles[i];

      setCurrentTitle(isDeleting 
        ? fullText.substring(0, currentTitle.length - 1) 
        : fullText.substring(0, currentTitle.length + 1)
      );

      setTypingSpeed(isDeleting ? 40 : 80);

      if (!isDeleting && currentTitle === fullText) {
        setTimeout(() => setIsDeleting(true), 2200);
      } else if (isDeleting && currentTitle === '') {
        setIsDeleting(false);
        setLoopNum(loopNum + 1);
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [currentTitle, isDeleting, loopNum, typingSpeed]);

  return (
    <div ref={containerRef} className="relative pt-24 pb-12 lg:pt-32 lg:pb-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Text Column */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center space-x-2.5 bg-white/[0.04] border border-white/10 px-3.5 py-1.5 rounded-full mb-6 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-neutral-300 text-[11px] font-medium tracking-[0.14em] uppercase font-mono">
                Available for Internships &middot; B.Tech CSE (AI &amp; ML)
              </span>
            </div>
            
            <h1 className="text-4xl sm:text-6xl lg:text-[68px] font-bold mb-4 leading-[1.05] tracking-tight">
              Hello, I'm <br />
              <span className="text-gradient-primary">{PORTFOLIO_DATA.personal.name}</span>
            </h1>
            
            <h2 className="text-lg sm:text-2xl mb-6 h-[36px] text-[#FF2E63] font-mono tracking-normal font-medium">
              &gt; {currentTitle}<span className="animate-pulse">_</span>
            </h2>
            
            <p className="text-[#A1A1AA] text-base sm:text-[17px] mb-8 max-w-xl leading-relaxed glassmorphism p-5 rounded-2xl border-l-2 border-[#00E5FF]/70">
              Engineering computer vision pipelines, algorithmic systems, and full-stack web applications. 3rd Year B.Tech CSE (AI &amp; ML) at Asansol Engineering College.
            </p>
            
            {/* Primary, Secondary & Quiet Tertiary CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <a 
                href="#projects" 
                onClick={(e) => {
                  e.preventDefault();
                  if ((window as any).lenis) {
                    (window as any).lenis.scrollTo('#projects', { offset: -20, duration: 1.2 });
                  } else {
                    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="neon-btn px-6 py-3 rounded-xl font-semibold text-sm flex items-center space-x-2 group text-white cursor-pointer"
              >
                <span>Explore My Work</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>

              {onOpenAI && (
                <button
                  type="button"
                  onClick={onOpenAI}
                  className="px-5 py-3 rounded-xl font-medium text-sm border border-white/15 text-white hover:border-[#00E5FF]/60 hover:bg-[#00E5FF]/[0.08] transition-all bg-white/[0.04] backdrop-blur-md cursor-pointer flex items-center space-x-2"
                >
                  <Bot className="w-4 h-4 text-[#00E5FF]" />
                  <span>Talk to My AI</span>
                </button>
              )}

              {onOpenResume && (
                <button
                  type="button"
                  onClick={onOpenResume}
                  className="px-5 py-3 rounded-xl font-medium text-sm text-neutral-300 hover:text-white hover:bg-white/[0.06] border border-transparent hover:border-white/10 transition-all cursor-pointer flex items-center space-x-2"
                >
                  <FileText className="w-4 h-4 text-neutral-400" />
                  <span>Download Resume</span>
                </button>
              )}
            </div>
          </motion.div>

          {/* Right Profile Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
            className="lg:col-span-5 flex justify-center"
          >
            {/* Holographic Glowing Rings Behind */}
            <div className="relative w-full max-w-[360px] flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-[380px] h-[380px] rounded-full border border-[#FF004C]/20 animate-[spin_12s_linear_infinite]" />
                <div className="absolute w-[330px] h-[330px] rounded-full border border-[#00E5FF]/20 animate-[spin_18s_linear_infinite_reverse]" />
                <div className="absolute w-[280px] h-[280px] bg-[#FF004C] rounded-full filter blur-[90px] opacity-20 animate-pulse" />
              </div>

              {/* Futuristic Glass Profile Card */}
              <div className="relative z-10 w-full glassmorphism p-3.5 rounded-3xl cyber-card border border-white/10 hover:border-[#00E5FF]/60 hover:shadow-[0_0_35px_rgba(0,229,255,0.35)] transition-all duration-500 group cursor-pointer">
                
                {/* HUD Corner Accents */}
                <div className="absolute -top-1.5 -left-1.5 w-6 h-6 border-t-2 border-l-2 border-[#FF004C] rounded-tl-lg pointer-events-none" />
                <div className="absolute -top-1.5 -right-1.5 w-6 h-6 border-t-2 border-r-2 border-[#FF004C] rounded-tr-lg pointer-events-none" />
                <div className="absolute -bottom-1.5 -left-1.5 w-6 h-6 border-b-2 border-l-2 border-[#00E5FF] rounded-bl-lg pointer-events-none" />
                <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 border-b-2 border-r-2 border-[#00E5FF] rounded-br-lg pointer-events-none" />

                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden">
                  <img 
                    src="/profile.jpg" 
                    alt="Kushal Kabiraj" 
                    className="w-full h-full object-cover object-center grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08080c] via-transparent to-transparent opacity-70 pointer-events-none" />
                </div>
                
                <div className="mt-4 p-2 flex flex-col items-center text-center">
                  <span className="text-base font-bold text-white group-hover:text-[#00E5FF] transition-colors">{PORTFOLIO_DATA.personal.name}</span>
                  <span className="text-xs font-mono text-[#00E5FF] mt-0.5">{PORTFOLIO_DATA.personal.education}</span>
                </div>
              </div>
            </div>

          </motion.div>
        </div>
      </div>
    </div>
  );
}
