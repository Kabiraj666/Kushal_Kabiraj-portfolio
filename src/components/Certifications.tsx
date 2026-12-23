import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Award, CheckCircle2, Shield, X } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import type { CertificationData } from '../data/portfolioData';
import { useScrollLock } from '../utils/useScrollLock';

export default function Certifications() {
  const [selectedCert, setSelectedCert] = useState<CertificationData | null>(null);
  const [activeTab, setActiveTab] = useState<'All' | 'AI/ML' | 'Development' | 'Academic'>('All');
  useScrollLock(Boolean(selectedCert));

  const filteredCerts = PORTFOLIO_DATA.certifications.filter(
    (c) => activeTab === 'All' || c.category === activeTab
  );

  return (
    <div className="py-16 md:py-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="flex items-center space-x-4 mb-8">
          <Award className="w-8 h-8 text-[#00E5FF]" />
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            System.<span className="text-gradient-accent">Certifications</span>
            <span className="font-mono font-normal text-[0.82em] text-neutral-400 tracking-widest ml-1">()</span>
          </h2>
          <div className="flex-1 h-[2px] bg-gradient-to-r from-[#00E5FF]/60 to-transparent ml-4 cyber-scanline rounded-full" />
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-10">
          {(['All', 'AI/ML', 'Development', 'Academic'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-full text-xs font-mono font-bold transition-all cursor-pointer ${
                activeTab === tab
                  ? 'bg-[#00E5FF] text-black shadow-[0_0_20px_rgba(0,229,255,0.4)] scale-105'
                  : 'bg-[#0a0a10] text-[#9CA3AF] border border-white/10 hover:border-[#00E5FF]/50 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Certifications Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCerts.map((cert) => (
            <div
              key={cert.id}
              onClick={() => setSelectedCert(cert)}
              className="glassmorphism p-6 rounded-2xl cyber-card border border-white/10 hover:border-[#00E5FF]/50 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-xl bg-[#00E5FF]/10 border border-[#00E5FF]/30 group-hover:scale-110 transition-transform">
                    <Shield className="w-6 h-6 text-[#00E5FF]" />
                  </div>
                  {cert.verified && (
                    <span className="inline-flex items-center space-x-1.5 text-[10px] font-mono text-[#00E5FF] px-2.5 py-1 bg-[#00E5FF]/[0.07] rounded-full border border-[#00E5FF]/25 uppercase tracking-wider">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{cert.category}</span>
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-bold text-white group-hover:text-[#00E5FF] transition-colors mb-1">
                  {cert.title}
                </h3>
                <p className="text-xs font-mono text-[#FF004C] mb-3">{cert.issuer} • {cert.date}</p>
                <p className="text-sm text-[#9CA3AF] leading-relaxed mb-4">{cert.description}</p>
              </div>

              <div className="pt-4 border-t border-white/5 flex flex-wrap gap-1.5">
                {cert.skills.map((s, idx) => (
                  <span key={idx} className="px-2.5 py-0.5 rounded text-[11px] font-mono bg-white/5 text-[#d1d5db]">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Certification Detail Modal (portal so section transforms never clip it) */}
      {selectedCert && createPortal(
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setSelectedCert(null)}
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar bg-[#08080c] border border-white/15 rounded-2xl p-6 shadow-[0_24px_80px_rgba(0,0,0,0.9)] relative"
          >
            <button
              type="button"
              onClick={() => setSelectedCert(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-2 rounded-xl text-[#888] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                <Award className="w-6 h-6 text-[#00E5FF]" />
              </div>
              <div>
                <span className="text-xs font-mono text-[#00E5FF]">{selectedCert.category} Track</span>
                <h3 className="text-xl font-bold text-white">{selectedCert.title}</h3>
              </div>
            </div>

            <p className="text-sm font-mono text-[#FF2E63] mb-4">{selectedCert.issuer} &middot; {selectedCert.date}</p>
            <p className="text-sm text-[#9CA3AF] leading-relaxed mb-6">{selectedCert.description}</p>

            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 mb-6">
              <h4 className="text-xs font-mono text-neutral-400 uppercase tracking-wider mb-2.5">Core Competencies</h4>
              <div className="flex flex-wrap gap-2">
                {selectedCert.skills.map((sk, i) => (
                  <span key={i} className="px-3 py-1 rounded-full text-xs font-mono bg-[#00E5FF]/[0.08] text-[#00E5FF] border border-[#00E5FF]/25">
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="px-5 py-2 rounded-lg bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
