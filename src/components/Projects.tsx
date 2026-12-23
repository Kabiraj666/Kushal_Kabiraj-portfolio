import { useEffect, useRef, useState } from 'react';
import { Code, ExternalLink, Info } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import type { ProjectData } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

interface ProjectsProps {
  onSelectProject?: (project: ProjectData) => void;
}

export default function Projects({ onSelectProject }: ProjectsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<'All' | 'AI/ML' | 'Web' | 'Systems'>('All');

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(containerRef.current,
        { y: 80, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 85%",
            once: true
          }
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  // Mouse glow tracking scoped only to hovered card (eliminates global reflow thrashing)
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  const filteredProjects = PORTFOLIO_DATA.projects.filter(
    (p) => activeCategory === 'All' || p.category === activeCategory
  );

  return (
    <div ref={containerRef} className="py-16 md:py-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Heading */}
        <div className="flex items-center space-x-4 mb-8">
          <Code className="w-8 h-8 text-[#8B5CF6]" />
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            System.<span style={{ backgroundImage: 'linear-gradient(135deg, #ffffff 20%, #8B5CF6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Projects</span>
            <span className="font-mono font-normal text-[0.82em] text-neutral-400 tracking-widest ml-1">()</span>
          </h2>
          <div className="flex-1 h-[2px] bg-gradient-to-r from-[#8B5CF6]/60 to-transparent ml-4 cyber-scanline rounded-full" />
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {(['All', 'AI/ML', 'Web', 'Systems'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-full text-xs font-mono font-bold transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#8B5CF6] text-white shadow-[0_0_20px_rgba(139,92,246,0.4)] scale-105'
                  : 'bg-[#0a0a10] text-[#9CA3AF] border border-white/10 hover:border-[#8B5CF6]/50 hover:text-white'
              }`}
            >
              {cat} Projects
            </button>
          ))}
        </div>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              onMouseMove={handleCardMouseMove}
              className="relative group rounded-2xl glassmorphism overflow-hidden cursor-pointer cyber-card flex flex-col justify-between border border-white/10 hover:border-[#8B5CF6]/50 transition-all"
              style={{ background: 'rgba(13, 13, 13, 0.4)' }}
            >
              {/* Mouse glow border */}
              <div
                className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition duration-300"
                style={{ background: `radial-gradient(400px circle at var(--mouse-x) var(--mouse-y), rgba(139, 92, 246, 0.25), transparent 40%)` }}
              />

              <div>
                {/* Project Thumbnail */}
                <div 
                  className="h-44 overflow-hidden relative shrink-0"
                  onClick={() => onSelectProject && onSelectProject(project)}
                >
                  <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#0D0D0D] via-transparent to-transparent opacity-80" />
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-[10px] font-mono text-[#00E5FF]">
                    {project.category}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-grow relative z-10">
                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {project.tags.map((tag, i) => (
                      <span key={i} className="px-2 py-0.5 text-[10px] font-mono rounded bg-[#050505] text-[#00E5FF] border border-[#00E5FF]/20">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h3 
                    onClick={() => onSelectProject && onSelectProject(project)}
                    className="text-lg font-bold text-white mb-1 group-hover:text-[#00E5FF] transition-colors"
                  >
                    {project.title}
                  </h3>
                  <p className="text-xs font-mono text-[#8B5CF6] mb-2">{project.subtitle}</p>
                  <p className="text-[#9CA3AF] text-xs leading-relaxed line-clamp-3 mb-3">
                    {project.description}
                  </p>
                </div>
              </div>

              {/* Action Footer */}
              <div className="p-6 pt-0 relative z-10">
                <div className="grid grid-cols-2 gap-2 pt-4 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => onSelectProject && onSelectProject(project)}
                    className="flex items-center justify-center gap-1 py-2 rounded-lg bg-white/5 border border-white/10 hover:border-[#00E5FF]/50 text-xs font-bold text-white hover:text-[#00E5FF] transition-all cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>Details</span>
                  </button>

                  <a
                    href={project.demoUrl}
                    target={project.demoUrl !== '#' ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="neon-btn flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-bold text-white cursor-pointer"
                  >
                    <span>Demo</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
