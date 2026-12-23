import { useRef, useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Sphere, Ring, Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Brain, Cpu, X, CheckCircle2 } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import type { SkillItem } from '../data/portfolioData';
import { useScrollLock } from '../utils/useScrollLock';

// ── Brand / Tech SVG icons ──────────────────────────────────────────────────
const TechIcon = {
  Java: () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M8.851 18.56s-.917.534.653.714c1.902.218 2.874.187 4.969-.211 0 0 .552.346 1.321.646-4.699 2.013-10.633-.118-6.943-1.149M8.276 15.933s-1.028.761.542.924c2.032.209 3.636.227 6.413-.308 0 0 .384.389.987.602-5.679 1.661-12.007.13-7.942-1.218M13.116 11.475c1.158 1.333-.304 2.533-.304 2.533s2.939-1.518 1.589-3.418c-1.261-1.772-2.228-2.652 3.007-5.688 0 0-8.216 2.051-4.292 6.573M19.33 20.504s.679.559-.747.991c-2.712.822-11.288 1.069-13.669.033-.856-.373.75-.89 1.254-.998.527-.114.828-.093.828-.093-.953-.671-6.156 1.317-2.643 1.887 9.58 1.553 17.462-.7 14.977-1.82M9.292 13.21s-4.362 1.036-1.544 1.412c1.189.159 3.561.123 5.77-.062 1.806-.152 3.618-.477 3.618-.477s-.637.272-1.098.587c-4.429 1.165-12.986.623-10.522-.568 2.082-1.006 3.776-.892 3.776-.892M17.116 17.584c4.503-2.34 2.421-4.589.968-4.285-.355.074-.515.138-.515.138s.132-.207.385-.297c2.875-1.011 5.086 2.981-.928 4.562 0-.001.07-.062.09-.118M14.401 0s2.494 2.494-2.365 6.33c-3.896 3.077-.888 4.832-.001 6.836-2.274-2.053-3.943-3.858-2.824-5.539 1.644-2.469 6.197-3.665 5.19-7.627M9.734 23.924c4.322.277 10.959-.153 11.116-2.198 0 0-.302.775-3.572 1.391-3.688.694-8.239.613-10.937.168 0-.001.553.457 3.393.639"/>
    </svg>
  ),
  Python: () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09zm13.09 3.95l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.31.33-.25.35-.19.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09z"/>
    </svg>
  ),
  C: () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M16.5 9.4l-1.7-1a6.6 6.6 0 1 0 0 7.2l1.7-1A8 8 0 1 1 16.5 9.4z"/>
    </svg>
  ),
  CPP: () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.109-7.11a7.133 7.133 0 0 1 6.156 3.553l-3.076 1.78a3.567 3.567 0 0 0-3.08-1.78A3.555 3.555 0 0 0 8.444 12 3.555 3.555 0 0 0 12 15.555a3.57 3.57 0 0 0 3.08-1.778l3.078 1.78A7.135 7.135 0 0 1 12 19.11zm7.109-6.666h-.719v.722h-.722v-.722h-.719v-.722h.719v-.719h.722v.719h.719zm2.667 0h-.719v.722h-.722v-.722h-.719v-.722h.719v-.719h.722v.719h.719z"/>
    </svg>
  ),
  CSharp: () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.109-7.11a7.133 7.133 0 0 1 6.156 3.553l-3.076 1.78a3.567 3.567 0 0 0-3.08-1.78A3.555 3.555 0 0 0 8.444 12 3.555 3.555 0 0 0 12 15.555a3.57 3.57 0 0 0 3.08-1.778l3.078 1.78A7.135 7.135 0 0 1 12 19.11zm7.773-4.667h-.887v.888h-.889v-.888h-.887v-.889h.887v-.887h.889v.887h.887zm2.666 0h-.887v.888h-.889v-.888h-.887v-.889h.887v-.887h.889v.887h.887zm-.666-3.333H16v1.333h-1.333V11H13.333v-1.333H12V8.333h1.333V7H14.667v1.333H16V9.667h1.773z"/>
    </svg>
  ),
  HTML: () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z"/>
    </svg>
  ),
  JavaScript: () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z"/>
    </svg>
  ),
  FullStack: () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <rect x="2" y="2" width="20" height="6" rx="2"/>
      <rect x="2" y="10" width="20" height="6" rx="2"/>
      <rect x="2" y="18" width="20" height="4" rx="2"/>
      <circle cx="6" cy="5" r="1" fill="currentColor" stroke="none"/>
      <circle cx="6" cy="13" r="1" fill="currentColor" stroke="none"/>
    </svg>
  ),
  DSA: () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="12" cy="4" r="2" fill="currentColor" stroke="none"/>
      <circle cx="4" cy="20" r="2" fill="currentColor" stroke="none"/>
      <circle cx="20" cy="20" r="2" fill="currentColor" stroke="none"/>
      <line x1="12" y1="6" x2="5" y2="18.2"/>
      <line x1="12" y1="6" x2="19" y2="18.2"/>
      <line x1="6" y1="20" x2="18" y2="20"/>
    </svg>
  ),
  Lightbulb: () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6M10 22h4M12 2a7 7 0 0 1 4 12.74V17H8v-2.26A7 7 0 0 1 12 2z"/>
    </svg>
  ),
};

gsap.registerPlugin(ScrollTrigger);

// ── Skills Orbit Array with 10 UNIQUE Radii ─────────────────────────────────
const skillsOrbit = [
  { name: 'Java',            category: 'Programming', icon: <TechIcon.Java />,        color: '#f89820', radius: 1.7, speed:  0.40 },
  { name: 'Python',          category: 'AI / ML',     icon: <TechIcon.Python />,      color: '#4B8BBE', radius: 2.2, speed: -0.32 },
  { name: 'C Language',      category: 'Programming', icon: <TechIcon.C />,           color: '#00AEEF', radius: 2.7, speed:  0.28 },
  { name: 'C++',             category: 'Programming', icon: <TechIcon.CPP />,         color: '#659BD3', radius: 3.1, speed: -0.24 },
  { name: 'C#',              category: 'Programming', icon: <TechIcon.CSharp />,      color: '#9B4F96', radius: 3.5, speed:  0.22 },
  { name: 'HTML & CSS',      category: 'Web Dev',     icon: <TechIcon.HTML />,        color: '#E34F26', radius: 3.9, speed: -0.19 },
  { name: 'JavaScript',      category: 'Web Dev',     icon: <TechIcon.JavaScript />,  color: '#F7DF1E', radius: 4.3, speed:  0.17 },
  { name: 'Full-Stack Dev',  category: 'Web Dev',     icon: <TechIcon.FullStack />,   color: '#8B5CF6', radius: 4.7, speed: -0.15 },
  { name: 'OOP / DSA',       category: 'Core & DSA',  icon: <TechIcon.DSA />,         color: '#A78BFA', radius: 5.1, speed:  0.13 },
  { name: 'Problem Solving', category: 'Core & DSA',  icon: <TechIcon.Lightbulb />,   color: '#FF004C', radius: 5.5, speed: -0.11 },
];

const CosmicStarfield = () => {
  const count = 160;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    return pos;
  }, []);

  const pointsRef = useRef<THREE.Points>(null);
  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial transparent color="#00E5FF" size={0.035} sizeAttenuation depthWrite={false} opacity={0.5} blending={THREE.AdditiveBlending} />
    </Points>
  );
};

const CoreReactor = () => {
  const innerRef = useRef<THREE.Group>(null);
  const outerRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (innerRef.current) {
      innerRef.current.rotation.y = t * 0.6;
      innerRef.current.rotation.x = t * 0.4;
    }
    if (outerRef.current) {
      outerRef.current.rotation.z = -t * 0.5;
      outerRef.current.rotation.y = -t * 0.3;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      <Sphere args={[0.7, 32, 32]}>
        <meshStandardMaterial color="#FF004C" emissive="#FF004C" emissiveIntensity={0.8} roughness={0.2} metalness={0.8} />
      </Sphere>
      <Sphere args={[1.15, 32, 32]}>
        <meshBasicMaterial color="#FF004C" transparent opacity={0.15} blending={THREE.AdditiveBlending} />
      </Sphere>
      <group ref={innerRef}>
        <Ring args={[0.95, 0.99, 64]} rotation={[Math.PI / 3, 0, 0]}>
          <meshBasicMaterial color="#00E5FF" transparent opacity={0.7} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
        </Ring>
      </group>
      <group ref={outerRef}>
        <Ring args={[1.25, 1.29, 64]} rotation={[-Math.PI / 4, Math.PI / 6, 0]}>
          <meshBasicMaterial color="#8B5CF6" transparent opacity={0.5} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
        </Ring>
      </group>
      <Html center zIndexRange={[8, 0]}>
        <div style={{
          fontFamily: "'Sora', 'Plus Jakarta Sans', sans-serif", fontSize: 11, fontWeight: 700, color: '#ffffff',
          letterSpacing: '0.22em', textShadow: '0 0 12px #FF004C', pointerEvents: 'none',
          userSelect: 'none', background: 'rgba(6, 6, 10, 0.85)', padding: '3px 10px',
          borderRadius: 20, border: '1px solid rgba(255, 0, 76, 0.6)', boxShadow: '0 0 16px rgba(255,0,76,0.4)',
        }}>
          CORE
        </div>
      </Html>
    </group>
  );
};

const SkillPlanet = ({
  data,
  index,
  isHighlighted,
  isDimmed,
  onSelect,
}: {
  data: typeof skillsOrbit[number];
  index: number;
  isHighlighted: boolean;
  isDimmed: boolean;
  onSelect: (skillName: string) => void;
}) => {
  const groupRef   = useRef<THREE.Group>(null);
  const orbitTime  = useRef(0);
  const hoveredRef = useRef(false);
  const [hovered, setHovered] = useState(false);

  const initialAngle = (Math.PI * 2 / skillsOrbit.length) * index;

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!hoveredRef.current) orbitTime.current += delta;
    const angle = initialAngle + orbitTime.current * data.speed;
    groupRef.current.position.x = Math.cos(angle) * data.radius;
    groupRef.current.position.z = Math.sin(angle) * data.radius;
  });

  const activeVisual = hovered || isHighlighted;

  return (
    <group ref={groupRef}>
      <Sphere args={[isHighlighted ? 0.2 : 0.16, 24, 24]}>
        <meshStandardMaterial
          color={data.color}
          emissive={data.color}
          emissiveIntensity={isDimmed ? 0.08 : activeVisual ? 1.15 : 0.4}
          transparent={isDimmed}
          opacity={isDimmed ? 0.18 : 1}
          roughness={0.3}
          metalness={0.7}
        />
      </Sphere>

      <Html center distanceFactor={12} zIndexRange={isHighlighted ? [30, 10] : [18, 1]}>
        <div
          onClick={() => onSelect(data.name)}
          onPointerEnter={() => { hoveredRef.current = true; setHovered(true); }}
          onPointerLeave={() => { hoveredRef.current = false; setHovered(false); }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
            cursor: 'pointer',
            opacity: isDimmed ? 0.16 : 1,
            pointerEvents: isDimmed ? 'none' : 'auto',
            transition: 'opacity 0.28s ease',
          }}
        >
          <div style={{
            width: 44, height: 44, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: activeVisual ? `radial-gradient(circle at center, ${data.color}55 0%, #060609 85%)` : '#0a0a10',
            border: `2px solid ${data.color}`,
            boxShadow: activeVisual ? `0 0 28px ${data.color}dd, 0 0 46px ${data.color}55` : `0 0 10px ${data.color}66`,
            transform: hovered ? 'scale(1.18)' : isHighlighted ? 'scale(1.12)' : 'scale(1)',
            transition: 'all 0.28s ease',
          }}>
            <div style={{ color: data.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {data.icon}
            </div>
          </div>

          <div style={{
            marginTop: 4, padding: '2px 8px', borderRadius: 12,
            background: isHighlighted ? 'rgba(8, 8, 12, 0.96)' : 'rgba(8, 8, 12, 0.92)',
            border: `1px solid ${isHighlighted ? data.color : `${data.color}55`}`,
            whiteSpace: 'nowrap',
          }}>
            <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 10, fontWeight: isHighlighted ? 700 : 600, color: '#ffffff' }}>
              {data.name}
            </span>
          </div>
        </div>
      </Html>
    </group>
  );
};

export default function Skills() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasBoxRef = useRef<HTMLDivElement>(null);
  const [isCanvasVisible, setIsCanvasVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'All' | 'AI / ML' | 'Programming' | 'Web Dev' | 'Core & DSA'>('All');
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);
  useScrollLock(Boolean(selectedSkill));

  useEffect(() => {
    const el = canvasBoxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setIsCanvasVisible(entry.isIntersecting),
      { rootMargin: '150px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(containerRef.current,
        { y: 80, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: containerRef.current, start: 'top 85%', once: true } }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const handleSelectSkill = (skillName: string) => {
    const found = PORTFOLIO_DATA.skills.find(s => s.name.toLowerCase() === skillName.toLowerCase() || s.name.includes(skillName));
    if (found) setSelectedSkill(found);
  };

  const filteredSkills = PORTFOLIO_DATA.skills.filter(
    s => activeTab === 'All' || s.category === activeTab
  );

  const skillCategories = ['All', 'AI / ML', 'Programming', 'Web Dev', 'Core & DSA'] as const;

  const getCategoryCount = (tab: typeof skillCategories[number]) =>
    tab === 'All'
      ? PORTFOLIO_DATA.skills.length
      : PORTFOLIO_DATA.skills.filter(s => s.category === tab).length;

  return (
    <div ref={containerRef} className="py-16 md:py-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Heading */}
        <div className="flex items-center space-x-4 mb-8">
          <Brain className="w-8 h-8 text-[#00E5FF]" />
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            System.<span className="text-gradient-accent">Skills</span>
            <span className="font-mono font-normal text-[0.82em] text-neutral-400 tracking-widest ml-1">()</span>
          </h2>
          <div className="flex-1 h-px bg-gradient-to-r from-[#00E5FF]/50 to-transparent ml-4 cyber-scanline rounded-full" />
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-4" role="tablist" aria-label="Skill categories">
          {skillCategories.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#00E5FF] text-black shadow-[0_6px_20px_-6px_rgba(0,229,255,0.65)]'
                    : 'bg-white/[0.04] text-[#A1A1AA] border border-white/10 hover:border-[#00E5FF]/45 hover:text-white'
                }`}
              >
                <span>{tab}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  isActive ? 'bg-black/15 text-black' : 'bg-white/[0.06] text-neutral-400'
                }`}>
                  {getCategoryCount(tab)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Filtered Skills Bar (Instant feedback above the 3D canvas) */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 min-h-[38px] px-4 py-2 rounded-xl bg-white/[0.025] border border-white/[0.07]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider mr-1">
              {activeTab === 'All' ? 'All Skills:' : `${activeTab}:`}
            </span>
            {filteredSkills.map((sk) => (
              <button
                key={sk.name}
                type="button"
                onClick={() => setSelectedSkill(sk)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-mono text-white bg-white/[0.04] border border-white/10 hover:border-[#00E5FF]/50 hover:text-[#00E5FF] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: sk.color }} />
                <span>{sk.name}</span>
              </button>
            ))}
          </div>
          {activeTab !== 'All' && (
            <button
              type="button"
              onClick={() => setActiveTab('All')}
              className="text-[11px] font-mono text-[#00E5FF] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Reset Filter
            </button>
          )}
        </div>

        {/* 3D Solar System Canvas Container */}
        <div
          ref={canvasBoxRef}
          style={{ position: 'relative', height: 600, borderRadius: 28, overflow: 'hidden', isolation: 'isolate', zIndex: 0 }}
          className="mb-12 border border-white/10 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)]"
        >
          <div style={{
            position: 'absolute', inset: 0, borderRadius: 28,
            background: 'linear-gradient(180deg, rgba(8,8,12,0.95) 0%, rgba(4,4,6,0.98) 100%)',
          }} />

          <Canvas
            frameloop={isCanvasVisible && !selectedSkill ? 'always' : 'demand'}
            dpr={[1, 1.25]}
            gl={{ antialias: false, powerPreference: 'high-performance' }}
            style={{ position: 'absolute', inset: 0 }}
            camera={{ position: [0, 7.5, 9.5], fov: 46 }}
          >
            <ambientLight intensity={0.6} />
            <pointLight position={[10, 15, 10]} intensity={1.2} color="#00E5FF" />
            <pointLight position={[-10, -10, -10]} intensity={0.8} color="#FF004C" />
            <fog attach="fog" args={['#050505', 8, 28]} />

            <CosmicStarfield />

            <group position={[0, -0.2, 0]} rotation={[0.05, 0, 0]}>
              {skillsOrbit.map((skill, i) => {
                const isMatch = activeTab === 'All' || skill.category === activeTab;
                const isFiltered = activeTab !== 'All';
                return (
                  <Ring
                    key={skill.name}
                    args={[skill.radius - 0.015, skill.radius + 0.015, 64]}
                    rotation={[-Math.PI / 2 + 0.02 * (i % 2 === 0 ? 1 : -1), 0, 0]}
                  >
                    <meshBasicMaterial
                      color={skill.color}
                      transparent
                      opacity={!isFiltered ? 0.28 : isMatch ? 0.65 : 0.05}
                      side={THREE.DoubleSide}
                    />
                  </Ring>
                );
              })}

              <CoreReactor />

              {skillsOrbit.map((skill, i) => {
                const isMatch = activeTab === 'All' || skill.category === activeTab;
                const isFiltered = activeTab !== 'All';
                return (
                  <SkillPlanet
                    key={skill.name}
                    data={skill}
                    index={i}
                    isHighlighted={isFiltered && isMatch}
                    isDimmed={isFiltered && !isMatch}
                    onSelect={handleSelectSkill}
                  />
                );
              })}
            </group>
          </Canvas>
        </div>

        {/* Category Grid Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map((sk) => (
            <div
              key={sk.name}
              onClick={() => setSelectedSkill(sk)}
              className="glassmorphism p-6 rounded-2xl cyber-card border border-white/10 hover:border-[#00E5FF]/50 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30">{sk.category}</span>
                  <span className="text-xs font-mono font-bold text-[#FF004C]">{sk.level}%</span>
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-[#00E5FF] transition-colors mb-2">{sk.name}</h3>
                <p className="text-xs text-[#9CA3AF] leading-relaxed mb-4">{sk.description}</p>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#00E5FF] to-[#FF004C]" style={{ width: `${sk.level}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Skill Detail Modal (rendered via portal so 3D canvas & section transforms never overlap it) */}
      {selectedSkill && createPortal(
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setSelectedSkill(null)}
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar bg-[#08080c] border border-white/15 rounded-2xl p-6 shadow-[0_24px_80px_rgba(0,0,0,0.9)] relative"
          >
            <button
              type="button"
              onClick={() => setSelectedSkill(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-2 rounded-xl text-[#888] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                <Cpu className="w-6 h-6 text-[#00E5FF]" />
              </div>
              <div>
                <span className="text-xs font-mono text-[#00E5FF]">{selectedSkill.category}</span>
                <h3 className="text-xl font-bold text-white">{selectedSkill.name}</h3>
              </div>
            </div>

            <p className="text-sm text-[#9CA3AF] leading-relaxed mb-4">{selectedSkill.description}</p>

            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 mb-4">
              <div className="flex justify-between text-xs font-mono text-white mb-2">
                <span>Proficiency</span>
                <span className="text-[#00E5FF] font-bold">{selectedSkill.level}%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                <div className="h-full bg-[#00E5FF]" style={{ width: `${selectedSkill.level}%` }} />
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <h4 className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Applied In Projects</h4>
              {selectedSkill.projectsUsedIn.map((pName, i) => (
                <div key={i} className="flex items-center space-x-2 text-xs text-white/90">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#00E5FF]" />
                  <span>{pName}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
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
