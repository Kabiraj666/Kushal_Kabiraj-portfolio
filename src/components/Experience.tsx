import { useEffect, useRef } from 'react';
import { Briefcase } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Container fades in
      gsap.fromTo(containerRef.current, 
        { opacity: 0 },
        { opacity: 1, duration: 1, scrollTrigger: { trigger: containerRef.current, start: "top 80%", once: true } }
      );
      
      // Items slide from left stagger
      itemsRef.current.forEach((item, i) => {
        gsap.fromTo(item,
          { x: -50, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.8, delay: i * 0.2, ease: "power3.out", scrollTrigger: { trigger: containerRef.current, start: "top 75%", once: true }}
        );
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const experiences = [
    {
      role: "Advanced AI & Web Engineering",
      company: "Production Projects & Research Focus",
      period: "2025 - 2026 (Present)",
      description: "Building production-grade web systems and cognitive AI tools. Implemented complete move logic for Online Chess Game on Vercel, developed NeuroGuess AI prediction core, and exploring contactless rPPG biosignal estimation using OpenCV.",
      tags: ["Computer Vision", "NeuroGuess AI", "Online Chess", "Vercel / Render", "React / Vite"]
    },
    {
      role: "B.Tech CSE (AIML) — 3rd Year Major",
      company: "Asansol Engineering College",
      period: "2024 - Present",
      description: "Pursuing Bachelor of Technology in Computer Science & Engineering with Artificial Intelligence & Machine Learning specialization. Conducting in-depth study of Data Structures & Algorithms, Machine Learning models, and daily algorithmic problem solving.",
      tags: ["B.Tech CSE", "AI / ML Specialization", "LeetCode DSA", "Academic Standing"]
    },
    {
      role: "Programming Foundations & Core Systems",
      company: "1st & 2nd Year Core Laboratories",
      period: "2024 - 2025",
      description: "Built strong foundations across Java, Python, C, C++, and C#. Engineered the Student Result System in Java OOP with File I/O persistence and the multi-mode KTC Nexus scientific web calculator.",
      tags: ["Java OOP", "C / C++", "Python", "File I/O", "OOP Architecture"]
    }
  ];

  return (
    <div ref={containerRef} className="py-16 md:py-20 relative z-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center justify-center space-x-4 mb-16">
          <Briefcase className="w-8 h-8 text-[#FF004C]" />
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            System.<span className="text-gradient-primary">Timeline</span>
            <span className="font-mono font-normal text-[0.82em] text-neutral-400 tracking-widest ml-1">()</span>
          </h2>
        </div>

        <div className="space-y-10 stagger-children relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-[#FF004C] before:to-transparent">
          {experiences.map((exp, index) => (
            <div key={index} ref={el => { itemsRef.current[index] = el; }} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              
              <div className="flex items-center justify-center w-9 h-9 rounded-full border border-[#FF004C]/60 bg-[#07070c] shadow-[0_0_0_4px_rgba(255,0,76,0.08)] shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                <div className="w-2.5 h-2.5 bg-[#FF004C] rounded-full" />
              </div>

              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] glassmorphism p-6 rounded-2xl cyber-card border border-white/10 group-hover:border-[#FF004C]/50 transition-colors bg-[#08080d]/80">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2">
                  <h3 className="font-bold text-lg text-white group-hover:text-[#00E5FF] transition-colors">{exp.role}</h3>
                  <span className="text-xs font-mono text-[#FF004C] mt-1 sm:mt-0 px-2 py-0.5 bg-[#FF004C]/10 rounded border border-[#FF004C]/20">{exp.period}</span>
                </div>
                <div className="text-[#00E5FF] text-sm font-medium mb-3">{exp.company}</div>
                <p className="text-[#9CA3AF] text-xs leading-relaxed mb-4">
                  {exp.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/5">
                  {exp.tags.map((tag, tIdx) => (
                    <span key={tIdx} className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 text-gray-300 border border-white/10">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
