import { useState, useEffect } from 'react';
import { Search, X, Folder, Cpu, Briefcase, Mail, ArrowRight } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { useScrollLock } from '../utils/useScrollLock';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [searchTerm, setSearchTerm] = useState('');
  useScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open triggered from parent or global listener
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const navigateTo = (targetId: string) => {
    onClose();
    if ((window as any).lenis) {
      (window as any).lenis.scrollTo(targetId, { offset: -30, duration: 1.2 });
    } else {
      document.querySelector(targetId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const filteredProjects = PORTFOLIO_DATA.projects.filter(p =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredSkills = PORTFOLIO_DATA.skills.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-2xl bg-[#08080c] border border-white/15 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden">
        
        {/* Search Header */}
        <div className="p-4 border-b border-white/10 flex items-center space-x-3 bg-[#0c0c14]">
          <Search className="w-5 h-5 text-[#00E5FF]" />
          <input
            type="text"
            autoFocus
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search projects, skills, or certifications..."
            className="flex-1 bg-transparent text-white placeholder-[#666] focus:outline-none text-base font-mono"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#888] hover:text-white rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Results */}
        <div data-lenis-prevent className="max-h-[60vh] overflow-y-auto p-4 space-y-6 overscroll-contain custom-scrollbar">
          
          {/* Quick Section Shortcuts */}
          <div>
            <p className="text-xs font-mono text-[#888] tracking-widest uppercase mb-3">Quick Navigation</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: 'Projects', target: '#projects', icon: Folder },
                { label: 'Skills', target: '#skills', icon: Cpu },
                { label: 'Timeline', target: '#experience', icon: Briefcase },
                { label: 'Contact', target: '#contact', icon: Mail },
              ].map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => navigateTo(item.target)}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#00E5FF]/50 hover:bg-[#00E5FF]/10 text-white flex items-center space-x-2 text-xs font-mono transition-all cursor-pointer"
                >
                  <item.icon className="w-4 h-4 text-[#00E5FF]" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Projects Results */}
          {filteredProjects.length > 0 && (
            <div>
              <p className="text-xs font-mono text-[#00E5FF] tracking-widest uppercase mb-3">Projects ({filteredProjects.length})</p>
              <div className="space-y-2">
                {filteredProjects.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => navigateTo('#projects')}
                    className="p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#00E5FF]/40 flex items-center justify-between cursor-pointer transition-all group"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-[#00E5FF] transition-colors">{p.title}</h4>
                      <p className="text-xs text-[#888] line-clamp-1">{p.subtitle}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#888] group-hover:text-[#00E5FF] group-hover:translate-x-1 transition-all" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills Results */}
          {filteredSkills.length > 0 && (
            <div>
              <p className="text-xs font-mono text-[#FF004C] tracking-widest uppercase mb-3">Skills & Technologies ({filteredSkills.length})</p>
              <div className="flex flex-wrap gap-2">
                {filteredSkills.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => navigateTo('#skills')}
                    className="px-3 py-1.5 rounded-lg text-xs font-mono bg-white/5 border border-white/10 hover:border-[#FF004C] hover:text-[#FF004C] transition-all cursor-pointer"
                  >
                    {s.name} ({s.category})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
