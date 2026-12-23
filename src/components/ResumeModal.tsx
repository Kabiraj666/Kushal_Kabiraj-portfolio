import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, FileText, Briefcase, GraduationCap, Code, Mail, Phone, MapPin, Award } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { useScrollLock } from '../utils/useScrollLock';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ResumeModal({ isOpen, onClose }: ResumeModalProps) {
  useScrollLock(isOpen);
  const handlePrintDownload = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-hidden">
          
          {/* Backdrop Click to Close */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 cursor-pointer"
          />

          {/* Modal Container Card with Smooth Slide-Up Animation */}
          <motion.div
            initial={{ y: 100, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 80, opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 320 }}
            className="w-full max-w-4xl max-h-[92vh] bg-[#08080c] border border-white/15 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col relative z-10"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-6 bg-[#0c0c14] border-b border-white/10 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-[#00E5FF]/10 border border-[#00E5FF]/30">
                  <FileText className="w-6 h-6 text-[#00E5FF]" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white">Kushal Kabiraj &mdash; Resume</h3>
                  <p className="text-xs font-mono text-[#9CA3AF]">AI/ML Developer & B.Tech CSE (AIML) 3rd Year</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 sm:space-x-3">
                <button
                  type="button"
                  onClick={handlePrintDownload}
                  className="neon-btn px-3.5 py-2 rounded-xl text-xs font-bold text-white flex items-center space-x-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Download PDF</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl text-[#888] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Resume Content Body with Lenis scroll protection */}
            <div 
              data-lenis-prevent
              className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-8 overscroll-contain print:bg-white print:text-black custom-scrollbar"
            >
              {/* Header Contact Strip */}
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{PORTFOLIO_DATA.personal.name}</h2>
                  <p className="text-sm font-mono text-[#00E5FF] mt-1">{PORTFOLIO_DATA.personal.title}</p>
                </div>
                <div className="space-y-1 text-xs font-mono text-[#9CA3AF]">
                  <div className="flex items-center space-x-2"><Mail className="w-3.5 h-3.5 text-[#00E5FF]" /><span>{PORTFOLIO_DATA.personal.email}</span></div>
                  <div className="flex items-center space-x-2"><Phone className="w-3.5 h-3.5 text-[#00E5FF]" /><span>{PORTFOLIO_DATA.personal.phone}</span></div>
                  <div className="flex items-center space-x-2"><MapPin className="w-3.5 h-3.5 text-[#00E5FF]" /><span>{PORTFOLIO_DATA.personal.location}</span></div>
                </div>
              </div>

              {/* Education */}
              <div>
                <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2 font-mono border-b border-white/10 pb-2">
                  <GraduationCap className="w-5 h-5 text-[#00E5FF]" />
                  <span>EDUCATION & ACADEMIC STANDING</span>
                </h3>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col sm:flex-row justify-between items-start gap-2">
                  <div>
                    <h4 className="font-bold text-white text-base">{PORTFOLIO_DATA.personal.institution}</h4>
                    <p className="text-sm text-[#00E5FF] font-mono">{PORTFOLIO_DATA.personal.education}</p>
                    <p className="text-xs text-[#9CA3AF] mt-1">Focusing on Machine Learning, Computer Vision, Data Structures, and Software Engineering.</p>
                  </div>
                  <span className="text-xs font-mono text-[#FF004C] px-3 py-1 bg-[#FF004C]/10 rounded border border-[#FF004C]/30 shrink-0">
                    2024 - 2026 (3rd Year)
                  </span>
                </div>
              </div>

              {/* Technical Skills */}
              <div>
                <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2 font-mono border-b border-white/10 pb-2">
                  <Code className="w-5 h-5 text-[#00E5FF]" />
                  <span>TECHNICAL COMPETENCIES</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-xs font-mono text-[#00E5FF] uppercase mb-2">Programming & Frameworks</p>
                    <p className="text-sm text-white/90">Java, Python, C, C++, C#, HTML5, CSS3, JavaScript, React, Tailwind CSS</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-xs font-mono text-[#00E5FF] uppercase mb-2">Specializations & Concepts</p>
                    <p className="text-sm text-white/90">Computer Vision, Machine Learning, Data Structures & Algorithms (DSA), OOP, LeetCode Problem Solving</p>
                  </div>
                </div>
              </div>

              {/* Major Projects */}
              <div>
                <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2 font-mono border-b border-white/10 pb-2">
                  <Briefcase className="w-5 h-5 text-[#00E5FF]" />
                  <span>ENGINEERING PROJECTS</span>
                </h3>
                <div className="space-y-4">
                  {PORTFOLIO_DATA.projects.map((proj) => (
                    <div key={proj.id} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-white text-base">{proj.title}</h4>
                        <span className="text-xs font-mono text-[#00E5FF] px-2 py-0.5 rounded bg-[#00E5FF]/10">{proj.category}</span>
                      </div>
                      <p className="text-xs font-mono text-[#FF004C]">{proj.subtitle}</p>
                      <p className="text-sm text-[#9CA3AF] leading-relaxed pt-1">{proj.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications & Achievements */}
              <div>
                <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2 font-mono border-b border-white/10 pb-2">
                  <Award className="w-5 h-5 text-[#00E5FF]" />
                  <span>CERTIFICATIONS & ACHIEVEMENTS</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PORTFOLIO_DATA.certifications.map((c) => (
                    <div key={c.id} className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#d1d5db]">
                      <p className="font-bold text-white mb-0.5">{c.title}</p>
                      <p className="text-[#888] font-mono">{c.issuer} ({c.date})</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
