import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Certifications from './components/Certifications';
import Contact from './components/Contact';
import Footer from './components/Footer';
import LoadingScreen from './components/LoadingScreen';
import BackgroundEffects from './components/BackgroundEffects';
import AIAssistant from './components/AIAssistant';
import CommandPalette from './components/CommandPalette';
import ProjectModal from './components/ProjectModal';
import ResumeModal from './components/ResumeModal';
import type { ProjectData } from './data/portfolioData';
import './App.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function MainLayout() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);

  // Modals & Assistant States
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(null);

  // Initialize Lenis smooth scroll & sync with GSAP
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    (window as any).lenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const updateGsap = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateGsap);
    gsap.ticker.lagSmoothing(500, 33);

    return () => {
      gsap.ticker.remove(updateGsap);
      lenis.destroy();
      delete (window as any).lenis;
    };
  }, []);

  // Lightweight GPU-accelerated Custom Cursor (sleeps when idle)
  useEffect(() => {
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    if (isTouchDevice) return;

    const cursor = cursorRef.current;
    const trail = trailRef.current;
    if (!cursor || !trail) return;

    let mouseX = -100;
    let mouseY = -100;
    let trailX = -100;
    let trailY = -100;
    let rafId: number | null = null;

    const render = () => {
      cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

      trailX += (mouseX - trailX) * 0.22;
      trailY += (mouseY - trailY) * 0.22;
      trail.style.transform = `translate3d(${trailX}px, ${trailY}px, 0) translate(-50%, -50%)`;

      if (Math.abs(mouseX - trailX) > 0.3 || Math.abs(mouseY - trailY) > 0.3) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (rafId === null) {
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  // Keyboard shortcut for Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // ── Global 3D Spatial Scroll-Reveal Observer ──────────────────────────────
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -30px 0px' }
    );

    const timer = setTimeout(() => {
      document.querySelectorAll(
        '.reveal, .reveal-3d, .reveal-left, .reveal-right, .reveal-scale, .reveal-flip, .reveal-fast, .stagger-children'
      ).forEach((el) => observer.observe(el));
    }, 100);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  const handleTriggerAI = () => {
    setIsAIOpen(true);
  };

  return (
    <>
      <div ref={cursorRef} className="cyber-cursor hidden md:block" />
      <div ref={trailRef} className="cyber-cursor-trail hidden md:block" />

      {/* Global Fixed Background Layer */}
      <BackgroundEffects />

      {/* Kushal AI Assistant Drawer */}
      <AIAssistant
        isOpen={isAIOpen}
        onOpenChange={setIsAIOpen}
        onSelectProject={(p) => setSelectedProject(p)}
        onOpenResume={() => setIsResumeModalOpen(true)}
      />

      {/* Command Palette (Ctrl+K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />

      {/* Project Detail Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      {/* Interactive Resume Modal */}
      <ResumeModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
      />

      {/* Scrollable Content Layer */}
      <div className="relative z-10 text-white min-h-screen">
        <Navbar
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenAI={handleTriggerAI}
        />
        <main>
          {/* Hero */}
          <section id="home">
            <Hero
              onOpenAI={handleTriggerAI}
              onOpenResume={() => setIsResumeModalOpen(true)}
            />
          </section>

          {/* About — 3D spatial reveal */}
          <section id="about" className="reveal-3d">
            <About />
          </section>

          {/* Skills — 3D scale perspective reveal */}
          <section id="skills" className="reveal-scale">
            <Skills />
          </section>

          {/* Projects & Real Deployments */}
          <section id="projects" className="reveal-flip">
            <Projects onSelectProject={(p) => setSelectedProject(p)} />
          </section>

          {/* Experience / Journey Timeline */}
          <section id="experience" className="reveal-left">
            <Experience />
          </section>

          {/* Certifications & Achievements */}
          <section id="certifications" className="reveal">
            <Certifications />
          </section>

          {/* Contact */}
          <section id="contact" className="reveal-right">
            <Contact />
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      {isLoading ? (
        <LoadingScreen onComplete={() => setIsLoading(false)} />
      ) : (
        <MainLayout />
      )}
    </>
  );
}

export default App;
