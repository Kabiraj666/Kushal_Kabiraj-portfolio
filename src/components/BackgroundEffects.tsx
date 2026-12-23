import { useRef, useMemo, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial, Ring, Sphere } from '@react-three/drei';
import * as THREE from 'three';

import Particles from 'react-tsparticles';
import { loadSlim } from 'tsparticles-slim';
import type { Engine } from 'tsparticles-engine';

// 3D AI Particle Sphere (optimized for locked 60fps on laptops & HiDPI displays)
const AISphere = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const ringsRef = useRef<THREE.Group>(null);

  const particlesCount = 950;
  const positions = useMemo(() => {
    const pos = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount; i++) {
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(Math.random() * 2 - 1);
      const radius = 3 + (Math.random() - 0.5) * 0.5;
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = radius * Math.cos(phi);
    }
    return pos;
  }, []);

  const ringConfigs = useMemo(() => [
    { radius: 4,   color: '#FF004C', rot: [0.6, 0.3, 0] as [number, number, number] },
    { radius: 4.5, color: '#8B5CF6', rot: [1.4, 1.9, 0] as [number, number, number] },
    { radius: 5,   color: '#FF004C', rot: [2.2, 0.8, 0] as [number, number, number] },
  ], []);

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05);
    if (pointsRef.current) {
      pointsRef.current.rotation.y += d * 0.08;
      pointsRef.current.rotation.x += d * 0.04;
    }
    if (ringsRef.current) {
      ringsRef.current.children.forEach((ring, index) => {
        ring.rotation.x += d * (0.14 + index * 0.06);
        ring.rotation.y += d * (0.08 + index * 0.08);
      });
    }
  });

  return (
    <group>
      <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#FF004C"
          size={0.045}
          sizeAttenuation={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </Points>

      <group ref={ringsRef}>
        {ringConfigs.map((cfg, i) => (
          <Ring key={i} args={[cfg.radius, cfg.radius + 0.025, 48]} rotation={cfg.rot}>
            <meshBasicMaterial color={cfg.color} transparent opacity={0.28} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
          </Ring>
        ))}
      </group>

      {/* Soft inner core glow */}
      <Sphere args={[2.5, 20, 20]}>
        <meshBasicMaterial color="#FF004C" transparent opacity={0.05} blending={THREE.AdditiveBlending} />
      </Sphere>
    </group>
  );
};

export default function BackgroundEffects() {
  const particlesInit = useCallback(async (engine: Engine) => {
    await loadSlim(engine);
  }, []);

  const particleOptions = useMemo(() => ({
    background: { color: { value: 'transparent' } },
    fpsLimit: 30,
    pauseOnBlur: true,
    pauseOnOutsideViewport: true,
    interactivity: {
      events: {
        onHover: { enable: false },
        onClick: { enable: false },
      },
    },
    particles: {
      color: { value: ['#FF004C', '#8B5CF6', '#00E5FF'] },
      links: {
        color: '#FF004C',
        distance: 155,
        enable: true,
        opacity: 0.14,
        width: 0.8,
        triangles: { enable: true, opacity: 0.025 },
      },
      move: {
        direction: 'none' as const,
        enable: true,
        outModes: { default: 'bounce' as const },
        random: true,
        speed: 0.35,
        straight: false,
      },
      number: { density: { enable: true, width: 1100 }, value: 36 },
      opacity: {
        value: { min: 0.14, max: 0.42 },
      },
      shape: {
        type: 'circle' as const,
      },
      size: { value: { min: 1, max: 2.2 } },
    },
    detectRetina: false,
  }), []);

  return (
    <div className="fixed inset-0 z-0 w-full h-full bg-[#050505] overflow-hidden pointer-events-none" style={{ contain: 'strict' }}>
      
      {/* 3D Canvas Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <Canvas
          dpr={[1, 1.25]}
          camera={{ position: [0, 0, 10], fov: 45 }}
          gl={{ antialias: false, alpha: true, powerPreference: 'high-performance', stencil: false, depth: false }}
        >
          <fogExp2 attach="fog" args={['#050505', 0.05]} />
          <AISphere />
        </Canvas>
      </div>

      {/* Neural Network Particles Layer */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <Particles
          id="tsparticles"
          init={particlesInit}
          options={particleOptions}
        />
      </div>

      {/* Subtle Grid Overlay */}
      <div className="absolute inset-0 z-30 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_70%,transparent_100%)] opacity-25" />

      {/* Global Vignette */}
      <div className="absolute inset-0 z-50 bg-[radial-gradient(circle_at_center,transparent_0%,#050505_100%)] opacity-90 pointer-events-none" />
    </div>
  );
}
