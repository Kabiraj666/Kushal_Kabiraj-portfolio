import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial, Ring, Sphere } from '@react-three/drei';
import * as THREE from 'three';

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

// Lightweight zero-dependency 2D geometric node mesh (replaces deprecated tsparticles)
const NetworkMesh = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const palette = ['#FF004C', '#8B5CF6', '#00E5FF'];
    const linkDist = 155;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTime = 0;

    interface Node {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      alpha: number;
      color: string;
    }

    let nodes: Node[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      const targetCount = Math.min(42, Math.max(20, Math.floor((width * height) / 36000)));
      nodes = Array.from({ length: targetCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: 1 + Math.random() * 1.2,
        alpha: 0.16 + Math.random() * 0.28,
        color: palette[i % palette.length],
      }));
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!prefersReduced) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x <= 0 || a.x >= width) a.vx *= -1;
          if (a.y <= 0 || a.y >= height) a.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const strength = 1 - dist / linkDist;
            ctx.strokeStyle = `rgba(255, 0, 76, ${(strength * 0.14).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            // Subtle polygon fill on close triples
            for (let k = j + 1; k < nodes.length; k++) {
              const c = nodes[k];
              if (Math.hypot(a.x - c.x, a.y - c.y) < linkDist && Math.hypot(b.x - c.x, b.y - c.y) < linkDist) {
                ctx.fillStyle = `rgba(255, 0, 76, ${(strength * 0.02).toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.lineTo(c.x, c.y);
                ctx.closePath();
                ctx.fill();
              }
            }
          }
        }
      }

      for (const n of nodes) {
        ctx.globalAlpha = n.alpha;
        ctx.fillStyle = n.color;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      // Cap at ~30fps for smooth low-CPU background motion
      if (now - lastTime >= 33) {
        lastTime = now;
        drawFrame();
      }
      rafId = requestAnimationFrame(tick);
    };

    resize();
    drawFrame();
    if (!prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener('resize', resize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full pointer-events-none" aria-hidden="true" />;
};

export default function BackgroundEffects() {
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

      {/* Zero-Dependency Geometric Network Layer */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <NetworkMesh />
      </div>

      {/* Subtle Grid Overlay */}
      <div className="absolute inset-0 z-30 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_70%,transparent_100%)] opacity-25" />

      {/* Global Vignette */}
      <div className="absolute inset-0 z-50 bg-[radial-gradient(circle_at_center,transparent_0%,#050505_100%)] opacity-90 pointer-events-none" />
    </div>
  );
}
