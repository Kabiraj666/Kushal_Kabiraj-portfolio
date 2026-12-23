import { useEffect, useRef } from 'react';
import { Terminal, Brain, Cpu, Code2, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO_DATA } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const containerRef = useRef<HTMLDivElement>(null);
  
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

  const highlights = [
    { icon: <Brain className="w-6 h-6 text-[#FF004C]" />, title: "Computer Vision & rPPG", desc: "Contactless vital signs extraction, face ROI mesh tracking, and optical signal analysis." },
    { icon: <Cpu className="w-6 h-6 text-[#00E5FF]" />, title: "Machine Learning & Algorithms", desc: "Data structures, problem solving on LeetCode, and time-complexity optimization." },
    { icon: <Code2 className="w-6 h-6 text-[#8B5CF6]" />, title: "Full-Stack Web Engineering", desc: "Building responsive web platforms deployed live on Render & Vercel edge networks." },
  ];

  return (
    <div ref={containerRef} className="py-16 md:py-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="flex items-center space-x-4 mb-12">
          <Terminal className="w-8 h-8 text-[#FF004C]" />
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            System.<span className="text-gradient-primary">About</span>
            <span className="font-mono font-normal text-[0.82em] text-neutral-400 tracking-widest ml-1">()</span>
          </h2>
          <div className="flex-1 h-[2px] bg-gradient-to-r from-[#FF004C]/60 to-transparent ml-4 cyber-scanline rounded-full" />
        </div>

        {/* Real Metrics Stats Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12 stagger-children">
          {PORTFOLIO_DATA.personal.metrics.map((m, idx) => (
            <div
              key={idx}
              className="glassmorphism p-5 rounded-2xl cyber-card border border-white/10 text-center hover:border-[#00E5FF]/40 transition-all group bg-[#0a0a10]/50"
            >
              <div className="text-3xl sm:text-4xl font-extrabold text-[#00E5FF] group-hover:scale-110 transition-transform font-mono" style={{ textShadow: '0 0 15px rgba(0,229,255,0.4)' }}>
                {m.value}
              </div>
              <p className="text-xs font-mono text-[#9CA3AF] mt-1.5 uppercase tracking-wider">{m.label}</p>
            </div>
          ))}
        </div>

        {/* Bio & Highlights Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div className="glassmorphism p-8 rounded-2xl cyber-card text-[#9CA3AF] leading-relaxed text-base sm:text-lg space-y-6 border border-white/10">
            <div className="flex items-center space-x-2 text-xs font-mono text-[#00E5FF]">
              <Sparkles className="w-4 h-4 text-[#00E5FF]" />
              <span>DEVELOPER PROFILE & ACADEMIC STANDING</span>
            </div>
            <p>
              I am a dedicated <span className="text-white font-semibold">B.Tech Computer Science student (3rd Year, 2026) specializing in Artificial Intelligence & Machine Learning</span> at Asansol Engineering College. I joined AEC in 2024 and have developed production-grade projects across Python, Java, C++, C, C#, and web environments.
            </p>
            <p>
              My core strengths focus on <span className="text-white font-semibold">Computer Vision, Data Structures and Algorithms (DSA)</span>, and Object-Oriented Software Design. I maintain a daily problem-solving habit on LeetCode to continuously refine time-complexity architectures.
            </p>
            <p>
              I thrive in high-impact collaborative engineering environments where I can leverage logical problem solving, communicate effectively, adapt quickly to novel frameworks, and ship functional software.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 stagger-children">
            {highlights.map((item, index) => (
              <div key={index} className="glassmorphism p-6 rounded-2xl border border-white/10 hover:border-[#FF004C]/40 transition-all flex items-start space-x-4 group cyber-card">
                <div className="p-3 bg-[#0c0c14] border border-white/10 rounded-xl group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-1.5 group-hover:text-[#00E5FF] transition-colors">{item.title}</h3>
                  <p className="text-sm text-[#9CA3AF] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
