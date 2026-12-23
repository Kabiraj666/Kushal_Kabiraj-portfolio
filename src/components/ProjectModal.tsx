import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, CheckCircle2, Layers } from 'lucide-react';
import type { ProjectData } from '../data/portfolioData';
import { useScrollLock } from '../utils/useScrollLock';

interface ProjectModalProps {
  project: ProjectData | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  useScrollLock(Boolean(project));
  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-hidden">
          
          {/* Backdrop Click */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 cursor-pointer"
          />

          {/* Container Modal Card */}
          <motion.div
            initial={{ y: 100, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 80, opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 320 }}
            className="w-full max-w-3xl max-h-[92vh] bg-[#08080c] border border-white/15 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col relative z-10"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-6 bg-[#0c0c14] border-b border-white/10 flex items-start justify-between shrink-0">
              <div>
                <div className="inline-flex items-center space-x-2 text-xs font-mono text-[#00E5FF] mb-2 px-3 py-1 bg-[#00E5FF]/10 rounded-full border border-[#00E5FF]/30">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{project.category} PROJECT</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">{project.title}</h3>
                <p className="text-xs sm:text-sm font-mono text-[#9CA3AF] mt-1">{project.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-[#888] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content with Lenis scroll protection */}
            <div 
              data-lenis-prevent
              className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-8 overscroll-contain custom-scrollbar"
            >
              {/* Preview Banner */}
              <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video max-h-[280px]">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {/* Problem & Solution Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glassmorphism p-5 rounded-2xl border-l-4 border-[#FF004C]">
                  <h4 className="font-bold text-white text-base mb-2 flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-[#FF004C]" />
                    <span>Problem Statement</span>
                  </h4>
                  <p className="text-sm text-[#9CA3AF] leading-relaxed">{project.problem}</p>
                </div>
                <div className="glassmorphism p-5 rounded-2xl border-l-4 border-[#00E5FF]">
                  <h4 className="font-bold text-white text-base mb-2 flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-[#00E5FF]" />
                    <span>Engineering Solution</span>
                  </h4>
                  <p className="text-sm text-[#9CA3AF] leading-relaxed">{project.solution}</p>
                </div>
              </div>

              {/* Architecture Pipeline (if available) */}
              {project.architectureSteps && (
                <div className="glassmorphism p-6 rounded-2xl border border-white/10">
                  <h4 className="font-bold text-white text-lg mb-4 font-mono flex items-center space-x-2">
                    <span className="text-[#00E5FF]">&gt;</span>
                    <span>System Architecture Flow</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 relative">
                    {project.architectureSteps.map((step, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-white/5 border border-white/10 text-center relative flex flex-col items-center justify-center">
                        <div className="w-7 h-7 rounded-full bg-[#00E5FF]/20 text-[#00E5FF] font-bold text-xs flex items-center justify-center mb-2">
                          {idx + 1}
                        </div>
                        <p className="text-xs font-bold text-white mb-1">{step.title}</p>
                        <p className="text-[11px] text-[#888] leading-tight">{step.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Key Features */}
              <div>
                <h4 className="font-bold text-white text-lg mb-3">Key Capabilities & Features</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start space-x-2 p-3 rounded-xl bg-white/5 border border-white/5 text-sm text-[#d1d5db]">
                      <CheckCircle2 className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech Stack Tags */}
              <div>
                <h4 className="font-mono text-xs text-[#888] uppercase tracking-wider mb-2">Technologies Used</h4>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag, idx) => (
                    <span key={idx} className="px-3 py-1 rounded-full text-xs font-mono bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer Links */}
            <div className="p-4 px-6 bg-[#0c0c14] border-t border-white/10 flex items-center justify-between shrink-0">
              <div className="flex space-x-3">
                {project.demoUrl && project.demoUrl !== '#' && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="neon-btn px-5 py-2.5 rounded-lg text-sm font-bold text-white flex items-center space-x-2"
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                {project.gitUrl && (
                  <a
                    href={project.gitUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-lg text-sm font-bold border border-white/20 hover:border-white text-white flex items-center space-x-2 bg-white/5 transition-all"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
                    <span>GitHub Repository</span>
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-mono text-neutral-400 hover:text-white hover:bg-white/5 border border-white/10 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
