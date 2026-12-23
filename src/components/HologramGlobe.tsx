import { useEffect, useRef } from 'react';

export default function HologramGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const width = (canvas.width = 500);
    const height = (canvas.height = 500);

    const centerX = width / 2;
    const centerY = height / 2 - 20; // 230
    const globeRadius = 130;
    const baseCenterY = height - 60; // 440

    let rotationY = 0;
    let pulseScale = 1;
    let pulseDirection = 1;
    let scanLineY = 0;

    // Generate 220 point coordinates on a sphere surface once using Golden Spiral
    const spherePoints: { x: number; y: number; z: number }[] = [];
    const spherePointCount = 220;
    for (let i = 0; i < spherePointCount; i++) {
      const theta = Math.acos(1 - 2 * (i / spherePointCount));
      const phi = Math.PI * (1 + Math.sqrt(5)) * i;
      spherePoints.push({
        x: Math.cos(phi) * Math.sin(theta),
        y: Math.sin(phi) * Math.sin(theta),
        z: Math.cos(theta)
      });
    }

    // Generate 20 inner floating core particles (energy bits)
    const innerPoints: { x: number; y: number; z: number; speed: number }[] = [];
    for (let i = 0; i < 20; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const dist = Math.random() * 50 + 10;
      innerPoints.push({
        x: dist * Math.sin(phi) * Math.cos(theta),
        y: dist * Math.sin(phi) * Math.sin(theta),
        z: dist * Math.cos(phi),
        speed: 0.015 + Math.random() * 0.02
      });
    }

    // Particle structure for base rising dust
    interface BaseParticle {
      xOffset: number;
      yProgress: number; // 0 to 1
      speed: number;
      seed: number;
    }
    const baseParticles: BaseParticle[] = [];
    for (let i = 0; i < 25; i++) {
      baseParticles.push({
        xOffset: (Math.random() - 0.5) * 140,
        yProgress: Math.random(),
        speed: 0.003 + Math.random() * 0.005,
        seed: Math.random() * 100
      });
    }

    // Helper to rotate a 3D point (x, y, z) and project it to 2D
    const project = (x: number, y: number, z: number, jitterX = 0, jitterY = 0) => {
      // Rotate Y (horizontal spin)
      const cosY = Math.cos(rotationY);
      const sinY = Math.sin(rotationY);
      const rx1 = x * cosY - z * sinY;
      const ry1 = y;
      const rz1 = x * sinY + z * cosY;

      // Tilt X (pitch)
      const tiltX = 0.35; // ~20 degrees
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);
      const rx2 = rx1;
      const ry2 = ry1 * cosX - rz1 * sinX;
      const rz2 = ry1 * sinX + rz1 * cosX;

      // Perspective projection
      const fov = 400;
      const scale = fov / (fov + rz2);
      const px = centerX + rx2 * scale + jitterX;
      const py = centerY + ry2 * scale + jitterY;

      return { x: px, y: py, depth: rz2 };
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Increment values
      rotationY += 0.005;
      scanLineY = (scanLineY + 1.2) % (globeRadius * 2);
      pulseScale += 0.004 * pulseDirection;
      if (pulseScale > 1.08 || pulseScale < 0.95) {
        pulseDirection *= -1;
      }

      // Signal instability: 8% probability of rapid horizontal scan micro-jitter
      let jitterX = 0;
      let jitterY = 0;
      if (Math.random() < 0.08) {
        jitterX = (Math.random() - 0.5) * 3;
        jitterY = (Math.random() - 0.5) * 1.5;
      }
      const flicker = 0.88 + Math.random() * 0.12;

      // 1. Draw Projector Base, Light Beams, & Rising Dust
      const drawBase = () => {
        // Vertical projection light cone fading upward
        const gradient = ctx.createLinearGradient(centerX, baseCenterY, centerX, centerY);
        gradient.addColorStop(0, `rgba(255, 0, 60, ${0.1 * flicker})`);
        gradient.addColorStop(0.5, `rgba(255, 0, 60, ${0.03 * flicker})`);
        gradient.addColorStop(1, 'rgba(255, 0, 60, 0)');
        
        ctx.beginPath();
        ctx.moveTo(centerX - 150, baseCenterY);
        ctx.lineTo(centerX - 90, centerY);
        ctx.lineTo(centerX + 90, centerY);
        ctx.lineTo(centerX + 150, baseCenterY);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();

        // Projector base rings
        const ringRadii = [
          { rx: 150, ry: 22, alpha: 0.15 },
          { rx: 115, ry: 17, alpha: 0.25 },
          { rx: 80, ry: 12, alpha: 0.35 },
          { rx: 45, ry: 7, alpha: 0.5 }
        ];

        ringRadii.forEach((r) => {
          ctx.beginPath();
          ctx.ellipse(centerX + jitterX, baseCenterY + jitterY, r.rx, r.ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 0, 60, ${r.alpha * flicker})`;
          ctx.lineWidth = 1;
          ctx.shadowBlur = 4;
          ctx.shadowColor = '#ff003c';
          ctx.stroke();
          ctx.shadowBlur = 0;
        });

        // Vertical glowing ray shafts
        const rayPositions = [-95, -50, 0, 50, 95];
        rayPositions.forEach((posOffset, idx) => {
          const rayH = 170 + Math.sin(rotationY * 2 + idx) * 50;
          const rayX = centerX + posOffset + jitterX;
          const rayGrad = ctx.createLinearGradient(rayX, baseCenterY, rayX, baseCenterY - rayH);
          rayGrad.addColorStop(0, `rgba(255, 0, 60, ${0.08 * flicker})`);
          rayGrad.addColorStop(1, 'rgba(255, 0, 60, 0)');

          ctx.beginPath();
          ctx.moveTo(rayX - 1.5, baseCenterY + jitterY);
          ctx.lineTo(rayX - 0.5, baseCenterY - rayH + jitterY);
          ctx.lineTo(rayX + 0.5, baseCenterY - rayH + jitterY);
          ctx.lineTo(rayX + 1.5, baseCenterY + jitterY);
          ctx.closePath();
          ctx.fillStyle = rayGrad;
          ctx.fill();
        });

        // Update and draw rising base particles (25 particles)
        baseParticles.forEach((p) => {
          p.yProgress = (p.yProgress + p.speed) % 1;
          const px = centerX + p.xOffset * (1 - p.yProgress * 0.45) + Math.sin(p.yProgress * 10 + p.seed) * 5 + jitterX;
          const py = baseCenterY - p.yProgress * (baseCenterY - centerY) + jitterY;

          ctx.beginPath();
          ctx.arc(px, py, 1.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 0, 60, ${0.5 * (1 - p.yProgress) * flicker})`;
          ctx.fill();

          // Subtly connect particles to neighboring globe vertices
          if (p.yProgress > 0.4 && p.yProgress < 0.8 && Math.random() < 0.05) {
            const destPtIndex = Math.floor(Math.random() * spherePoints.length);
            const destSpherePt = spherePoints[destPtIndex];
            const destPt2d = project(destSpherePt.x * globeRadius, destSpherePt.y * globeRadius, destSpherePt.z * globeRadius, jitterX, jitterY);

            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(destPt2d.x, destPt2d.y);
            ctx.strokeStyle = `rgba(255, 0, 60, ${0.05 * (1 - p.yProgress) * flicker})`;
            ctx.lineWidth = 0.35;
            ctx.stroke();
          }
        });
      };

      drawBase();

      // 2. Draw 3D Wireframe Globe & Dotted Shell
      const drawGlobe = () => {
        // Sphere shell (dots)
        spherePoints.forEach((pt) => {
          const lx = pt.x * globeRadius;
          const ly = pt.y * globeRadius;
          const lz = pt.z * globeRadius;
          const p2d = project(lx, ly, lz, jitterX, jitterY);

          const isFront = p2d.depth <= 0;
          const opacity = isFront 
            ? (0.35 + (Math.abs(p2d.depth) / globeRadius) * 0.3) 
            : (0.1 - (p2d.depth / globeRadius) * 0.05);

          ctx.beginPath();
          ctx.arc(p2d.x, p2d.y, isFront ? 1.5 : 1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 0, 60, ${opacity * flicker})`;
          ctx.fill();
        });

        // Inner core floating particles
        innerPoints.forEach((pt) => {
          const cos = Math.cos(rotationY * pt.speed);
          const sin = Math.sin(rotationY * pt.speed);
          const rx = pt.x * cos - pt.z * sin;
          const ry = pt.y;
          const rz = pt.x * sin + pt.z * cos;

          const p2d = project(rx, ry, rz, jitterX, jitterY);
          const opacity = p2d.depth <= 0 ? 0.65 : 0.25;

          ctx.beginPath();
          ctx.arc(p2d.x, p2d.y, 1.3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 51, 102, ${opacity * flicker})`;
          ctx.fill();
        });

        // Longitudinal loops
        const longCount = 6;
        for (let i = 0; i < longCount; i++) {
          const baseAngle = (i / longCount) * Math.PI;
          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2; a += 0.1) {
            const lx = globeRadius * Math.sin(a) * Math.cos(baseAngle);
            const ly = globeRadius * Math.cos(a);
            const lz = globeRadius * Math.sin(a) * Math.sin(baseAngle);
            
            const pt = project(lx, ly, lz, jitterX, jitterY);
            if (a === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.closePath();
          ctx.strokeStyle = `rgba(255, 0, 60, ${0.16 * flicker})`;
          ctx.lineWidth = 0.55;
          ctx.stroke();
        }

        // Latitudinal loops
        const latCount = 5;
        for (let i = 1; i < latCount; i++) {
          const latAngle = (i / latCount) * Math.PI;
          const ringY = globeRadius * Math.cos(latAngle);
          const ringR = globeRadius * Math.sin(latAngle);

          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2; a += 0.15) {
            const lx = ringR * Math.cos(a);
            const ly = ringY;
            const lz = ringR * Math.sin(a);

            const pt = project(lx, ly, lz, jitterX, jitterY);
            if (a === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.closePath();
          ctx.strokeStyle = `rgba(255, 0, 60, ${0.42 * flicker})`;
          ctx.lineWidth = 0.8;
          ctx.shadowBlur = 3;
          ctx.shadowColor = '#ff003c';
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        // Horizontal scanning sweep band
        const currentScanY = centerY - globeRadius + scanLineY;
        if (currentScanY < centerY + globeRadius) {
          const dy = currentScanY - centerY;
          const factor = Math.sqrt(globeRadius * globeRadius - dy * dy);
          ctx.beginPath();
          ctx.ellipse(centerX + jitterX, currentScanY + jitterY, factor, 1.5, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 0, 60, ${0.45 * flicker})`;
          ctx.lineWidth = 1.2;
          ctx.shadowBlur = 6;
          ctx.shadowColor = '#ff003c';
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        // Outer boundary ring
        ctx.beginPath();
        ctx.arc(centerX + jitterX, centerY + jitterY, globeRadius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 0, 60, 0.07)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      };

      drawGlobe();

      // 3. Draw Eight Multi-Axis Counter-Rotating Orbit Rings (8 Rings Surrounding!)
      const drawOrbitRings = () => {
        const drawRing = (
          radius: number, 
          tiltXVal: number, 
          tiltZVal: number, 
          yOffsetVal: number, 
          speedVal: number, 
          strokeStyle: string, 
          lineWidth: number, 
          dashArray?: number[], 
          drawTick?: boolean,
          drawBeacon?: boolean
        ) => {
          ctx.beginPath();
          const currentRotation = rotationY * speedVal;
          
          for (let a = 0; a <= Math.PI * 2; a += 0.08) {
            // Flat circle coordinates
            const rx = radius * Math.cos(a);
            const ry = yOffsetVal;
            const rz = radius * Math.sin(a);

            // Apply tilts
            const cosX = Math.cos(tiltXVal);
            const sinX = Math.sin(tiltXVal);
            const cosZ = Math.cos(tiltZVal);
            const sinZ = Math.sin(tiltZVal);

            // 3D Rotations
            // 1. Z-axis tilt
            const xRot1 = rx * cosZ - ry * sinZ;
            const yRot1 = rx * sinZ + ry * cosZ;
            const zRot1 = rz;

            // 2. X-axis tilt
            const rxFinal = xRot1;
            const ryFinal = yRot1 * cosX - zRot1 * sinX;
            const rzFinal = yRot1 * sinX + rz * cosX;

            const pt = project(rxFinal, ryFinal, rzFinal, jitterX, jitterY);
            if (a === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.closePath();
          ctx.strokeStyle = strokeStyle;
          ctx.lineWidth = lineWidth;
          ctx.shadowBlur = 4;
          ctx.shadowColor = '#ff003c';
          if (dashArray) ctx.setLineDash(dashArray);
          ctx.stroke();
          if (dashArray) ctx.setLineDash([]);
          ctx.shadowBlur = 0;

          // Optional Beacon Node
          if (drawBeacon) {
            const beaconAngle = currentRotation % (Math.PI * 2);
            const rx = radius * Math.cos(beaconAngle);
            const ry = yOffsetVal;
            const rz = radius * Math.sin(beaconAngle);

            const cosX = Math.cos(tiltXVal);
            const sinX = Math.sin(tiltXVal);
            const cosZ = Math.cos(tiltZVal);
            const sinZ = Math.sin(tiltZVal);

            const xRot1 = rx * cosZ - ry * sinZ;
            const yRot1 = rx * sinZ + ry * cosZ;
            const zRot1 = rz;

            const rxFinal = xRot1;
            const ryFinal = yRot1 * cosX - zRot1 * sinX;
            const rzFinal = yRot1 * sinX + zRot1 * cosX;

            const npt = project(rxFinal, ryFinal, rzFinal, jitterX, jitterY);
            ctx.beginPath();
            ctx.arc(npt.x, npt.y, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = '#ff003c';
            ctx.shadowBlur = 4;
            ctx.shadowColor = '#ff003c';
            ctx.fill();
            ctx.shadowBlur = 0;
          }

          // Optional Tick Marks
          if (drawTick) {
            const tickLength = 4;
            const tickStep = (Math.PI * 2) / 36;
            for (let i = 0; i < 36; i++) {
              const angle = i * tickStep + currentRotation * 0.2;
              
              const cosX = Math.cos(tiltXVal);
              const sinX = Math.sin(tiltXVal);
              const cosZ = Math.cos(tiltZVal);
              const sinZ = Math.sin(tiltZVal);

              // Inner point
              const rxInner = radius * Math.cos(angle);
              const ryInner = yOffsetVal;
              const rzInner = radius * Math.sin(angle);
              const xR1 = rxInner * cosZ - ryInner * sinZ;
              const yR1 = rxInner * sinZ + ryInner * cosZ;
              const zR1 = rzInner;
              const ptInner = project(xR1, yR1 * cosX - zR1 * sinX, yR1 * sinX + zR1 * cosX, jitterX, jitterY);

              // Outer point
              const rxOuter = (radius + tickLength) * Math.cos(angle);
              const ryOuter = yOffsetVal;
              const rzOuter = (radius + tickLength) * Math.sin(angle);
              const xR2 = rxOuter * cosZ - ryOuter * sinZ;
              const yR2 = rxOuter * sinZ + ryOuter * cosZ;
              const zR2 = rzOuter;
              const ptOuter = project(xR2, yR2 * cosX - zR2 * sinX, yR2 * sinX + zR2 * cosX, jitterX, jitterY);

              ctx.beginPath();
              ctx.moveTo(ptInner.x, ptInner.y);
              ctx.lineTo(ptOuter.x, ptOuter.y);
              ctx.strokeStyle = strokeStyle;
              ctx.lineWidth = 0.5;
              ctx.stroke();
            }
          }
        };

        // Draw the 8 distinct rotating rings wrapping/surrounding the globe:
        
        // Ring 1: Tight Flat Equator Ring
        drawRing(
          globeRadius + 5,      // radius
          1.4,                  // tiltX
          0.05,                 // tiltZ
          0,                    // yOffset
          0.6,                  // speed
          `rgba(255, 0, 60, ${0.65 * flicker})`,
          0.65,                 // lineWidth
          undefined,            // dashArray
          false,                // ticks
          true                  // beacon
        );

        // Ring 2: Diagonal positive loop
        drawRing(
          globeRadius + 8,
          0.35,
          0.1,
          0,
          1.2,
          `rgba(255, 0, 60, ${0.55 * flicker})`,
          0.65,
          undefined,
          false,
          true
        );

        // Ring 3: Diagonal negative loop
        drawRing(
          globeRadius + 11,
          -0.45,
          -0.1,
          0,
          -0.9,
          `rgba(255, 51, 102, ${0.52 * flicker})`,
          0.55,
          undefined,
          false,
          true
        );

        // Ring 4: Vertical loop
        drawRing(
          globeRadius + 14,
          1.2,
          0.2,
          0,
          1.5,
          `rgba(255, 0, 60, ${0.48 * flicker})`,
          0.65,
          undefined,
          false,
          false
        );

        // Ring 5: Horizontal equatorial dashed spacer
        drawRing(
          globeRadius + 17,
          1.42,
          0,
          0,
          -0.4,
          `rgba(255, 0, 60, ${0.42 * flicker})`,
          0.55,
          [3, 5],
          false,
          false
        );

        // Ring 6: Upper shielding latitudinal ring (shifted up Y)
        drawRing(
          globeRadius + 12,
          0.15,
          -0.05,
          -30,                  // shifted Y offset (above equator)
          0.7,
          `rgba(255, 0, 60, ${0.46 * flicker})`,
          0.6,
          undefined,
          false,
          true
        );

        // Ring 7: Lower shielding latitudinal ring (shifted down Y)
        drawRing(
          globeRadius + 12,
          -0.15,
          0.05,
          30,                   // shifted Y offset (below equator)
          -0.7,
          `rgba(255, 0, 60, ${0.46 * flicker})`,
          0.6,
          undefined,
          false,
          true
        );

        // Ring 8: Outer Compass Calibration ring with telemetry ticks
        drawRing(
          globeRadius + 24,
          1.41,
          0.02,
          0,
          0.3,
          `rgba(255, 0, 60, ${0.35 * flicker})`,
          0.5,
          [4, 6],
          true,                 // draw ticks
          false
        );
      };

      drawOrbitRings();

      // 4. Center Projector Glowing Core & Corner HUD brackets
      const drawCore = () => {
        const coreSize = 25 * pulseScale;
        const radialGlow = ctx.createRadialGradient(
          centerX + jitterX, centerY + jitterY, 0,
          centerX + jitterX, centerY + jitterY, coreSize
        );
        radialGlow.addColorStop(0, 'rgba(255, 0, 60, 0.75)');
        radialGlow.addColorStop(0.3, 'rgba(255, 0, 60, 0.3)');
        radialGlow.addColorStop(1, 'rgba(255, 0, 60, 0)');
        
        ctx.beginPath();
        ctx.arc(centerX + jitterX, centerY + jitterY, coreSize, 0, Math.PI * 2);
        ctx.fillStyle = radialGlow;
        ctx.fill();

        // Draw HUD Bracket corners framing the core </ >
        const bOffset = 21 * pulseScale;
        const bLen = 5;
        const corners = [
          // Top Left Corner
          { x1: -bOffset, y1: -bOffset + bLen, x2: -bOffset, y2: -bOffset, x3: -bOffset + bLen, y3: -bOffset },
          // Top Right Corner
          { x1: bOffset - bLen, y1: -bOffset, x2: bOffset, y2: -bOffset, x3: bOffset, y3: -bOffset + bLen },
          // Bottom Left Corner
          { x1: -bOffset, y1: bOffset - bLen, x2: -bOffset, y2: bOffset, x3: -bOffset + bLen, y3: bOffset },
          // Bottom Right Corner
          { x1: bOffset - bLen, y1: bOffset, x2: bOffset, y2: bOffset, x3: bOffset, y3: bOffset - bLen }
        ];

        corners.forEach((c) => {
          const p1 = project(c.x1, c.y1, 0, jitterX, jitterY);
          const p2 = project(c.x2, c.y2, 0, jitterX, jitterY);
          const p3 = project(c.x3, c.y3, 0, jitterX, jitterY);

          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.strokeStyle = `rgba(255, 51, 102, ${0.65 * flicker})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        // Draw center </ > code icon
        ctx.font = '900 16px monospace';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#ff003c';
        ctx.fillText('</>', centerX + jitterX, centerY + jitterY);
        ctx.shadowBlur = 0;
      };

      drawCore();

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="w-[500px] h-[500px] flex items-center justify-center pointer-events-none relative select-none">
      {/* Hologram core glow reflection */}
      <div className="absolute w-72 h-72 bg-[#ff003c] rounded-full filter blur-[100px] opacity-[0.08]" />

      <canvas 
        ref={canvasRef} 
        className="w-full h-full object-contain filter drop-shadow-[0_0_15px_rgba(255,0,60,0.12)]"
      />
    </div>
  );
}
