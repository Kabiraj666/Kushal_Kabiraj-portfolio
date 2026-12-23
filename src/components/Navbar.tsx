import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight, Search, Bot } from 'lucide-react';
import { useScrollLock } from '../utils/useScrollLock';

const navItems = [
  { name: 'Home', id: 'home' },
  { name: 'About', id: 'about' },
  { name: 'Skills', id: 'skills' },
  { name: 'Projects', id: 'projects' },
  { name: 'Timeline', id: 'experience' },
  { name: 'Certifications', id: 'certifications' },
];

interface NavbarProps {
  onOpenCommandPalette?: () => void;
  onOpenAI?: () => void;
}

export default function Navbar({ onOpenCommandPalette, onOpenAI }: NavbarProps) {
  const [activeSection, setActiveSection] = useState('home');
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useScrollLock(isOpen);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const allSections = [...navItems, { name: 'Contact', id: 'contact' }];
    const observers = allSections.map((item) => {
      const el = document.getElementById(item.id);
      if (!el) return null;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveSection(item.id);
          }
        },
        { threshold: 0.2, rootMargin: '-80px 0px -40% 0px' }
      );
      observer.observe(el);
      return { observer, el };
    });

    return () => {
      observers.forEach((obs) => {
        if (obs) obs.observer.unobserve(obs.el);
      });
    };
  }, []);

  const handleScrollTo = (id: string) => {
    setIsOpen(false);
    const el = document.getElementById(id);
    if (el) {
      if ((window as any).lenis) {
        (window as any).lenis.scrollTo(el, { offset: -20, duration: 1.2 });
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
          scrolled 
            ? 'py-3 bg-[#050508]/90 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.8)]' 
            : 'py-5 bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          
          {/* Logo */}
          <a 
            href="#home" 
            onClick={(e) => { e.preventDefault(); handleScrollTo('home'); }}
            className="text-base sm:text-lg font-black tracking-tight text-white flex items-center space-x-2 group font-mono"
          >
            <span>
              KUSHAL<span className="text-[#FF004C]">.</span>KABIRAJ
            </span>
            <span className="text-[10px] font-mono text-[#00E5FF] px-2 py-0.5 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 hidden sm:inline-block">
              AI OS
            </span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-6">
            
            {/* Section Links */}
            <ul className="flex items-center space-x-1">
              {navItems.map((item) => (
                <li key={item.id} className="relative">
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => { e.preventDefault(); handleScrollTo(item.id); }}
                    className={`text-xs font-mono font-semibold tracking-wider uppercase transition-all duration-300 px-3 py-1.5 rounded-lg block ${
                      activeSection === item.id 
                        ? 'text-white bg-white/10 font-bold' 
                        : 'text-[#9CA3AF] hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {item.name}
                    {activeSection === item.id && (
                      <motion.div
                        layoutId="activeNavIndicator"
                        className="absolute bottom-0 left-3 right-3 h-[2px] bg-[#00E5FF] shadow-[0_0_10px_#00E5FF]"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </a>
                </li>
              ))}
            </ul>

            {/* Right Action Tools */}
            <div className="flex items-center space-x-2 pl-4 border-l border-white/10">
              
              {/* Command Search Button */}
              {onOpenCommandPalette && (
                <button
                  type="button"
                  onClick={onOpenCommandPalette}
                  className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 hover:border-white/25 text-xs font-mono text-[#9CA3AF] hover:text-white transition-all cursor-pointer group"
                >
                  <Search className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white transition-colors" />
                  <span>Search</span>
                </button>
              )}

              {/* Ask AI Trigger */}
              {onOpenAI && (
                <button
                  type="button"
                  onClick={onOpenAI}
                  className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-mono font-medium text-neutral-200 hover:text-[#00E5FF] bg-white/[0.04] border border-white/10 hover:border-[#00E5FF]/40 rounded-lg transition-all cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5 text-[#00E5FF]" />
                  <span>Ask AI</span>
                </button>
              )}

              {/* Contact Button CTA */}
              <button
                onClick={() => handleScrollTo('contact')}
                className="neon-btn flex items-center space-x-1 px-3.5 py-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-white rounded-lg cursor-pointer"
              >
                <span>Contact</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

          {/* Mobile Actions & Menu Toggle */}
          <div className="lg:hidden flex items-center space-x-2">
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={() => { setIsOpen(false); onOpenCommandPalette(); }}
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-[#00E5FF] cursor-pointer"
                aria-label="Search Command Palette"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
            {onOpenAI && (
              <button
                type="button"
                onClick={() => { setIsOpen(false); onOpenAI(); }}
                className="p-2.5 rounded-xl bg-[#00E5FF]/10 border border-[#00E5FF]/40 text-[#00E5FF] cursor-pointer"
                aria-label="Ask AI Assistant"
              >
                <Bot className="w-4 h-4" />
              </button>
            )}
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="text-white hover:text-[#FF004C] transition-colors p-2.5 rounded-xl bg-white/5 border border-white/10 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            data-lenis-prevent
            className="fixed inset-0 top-[65px] z-40 bg-[#030306]/98 backdrop-blur-2xl lg:hidden flex flex-col justify-between p-6 pb-24 border-t border-white/10 overflow-y-auto overscroll-contain"
          >
            <ul className="flex flex-col space-y-3 font-mono text-sm uppercase tracking-wider">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => { e.preventDefault(); handleScrollTo(item.id); }}
                    className={`flex items-center justify-between p-3.5 rounded-xl border border-white/5 ${
                      activeSection === item.id ? 'text-[#00E5FF] bg-[#00E5FF]/10 border-[#00E5FF]/30 font-bold' : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    <span>{item.name}</span>
                    {activeSection === item.id && (
                      <span className="w-2 h-2 rounded-full bg-[#00E5FF] shadow-[0_0_10px_#00E5FF]" />
                    )}
                  </a>
                </li>
              ))}
            </ul>
            <div className="pt-6 space-y-3">
              <button
                onClick={() => handleScrollTo('contact')}
                className="w-full flex items-center justify-center space-x-2 py-3.5 font-mono font-bold uppercase tracking-widest text-white bg-gradient-to-r from-[#FF004C] to-[#00E5FF] rounded-xl shadow-[0_0_20px_rgba(0,229,255,0.4)] cursor-pointer"
              >
                <span>Contact Kushal</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
