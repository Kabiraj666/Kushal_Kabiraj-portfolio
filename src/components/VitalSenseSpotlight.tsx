import { useState } from 'react';
import { Activity, Camera, Scan, Brain, BarChart2, ShieldCheck, Play, ExternalLink } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';

export default function VitalSenseSpotlight() {
  const vitalProject = PORTFOLIO_DATA.projects.find((p) => p.id === 'vitalsense') || PORTFOLIO_DATA.projects[0];
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      title: '1. Camera Signal Stream',
      icon: Camera,
      detail: 'Standard web camera captures facial illumination shifts induced by blood volume pulses across consecutive RGB frames.',
    },
    {
      title: '2. Face ROI Mesh Isolation',
      icon: Scan,
      detail: 'MediaPipe Face Mesh isolates dense facial landmarks to track vascular forehead & cheek regions without head movement drift.',
    },
    {
      title: '3. rPPG Signal Extraction',
      icon: Activity,
      detail: 'Extracts green/red optical chrominance variations and applies Butterworth bandpass filtering (0.75 Hz – 3.5 Hz) to suppress noise.',
    },
    {
      title: '4. AI Spectral & Peak Estimation',
      icon: Brain,
      detail: 'Fast Fourier Transform (FFT) peak analysis calculates exact Heart Rate (BPM), SpO2 saturation estimate, and HRV pulse intervals.',
    },
    {
      title: '5. Real-Time Telemetry HUD',
      icon: BarChart2,
      detail: 'Live HUD visualizer streams smooth pulse waveforms and diagnostic health analytics directly in browser.',
    },
  ];

  return (
    <div className="mb-16 glassmorphism p-8 rounded-3xl cyber-card border border-[#00E5FF]/40 relative overflow-hidden shadow-[0_0_60px_rgba(0,229,255,0.15)]">
      
      {/* Background Neon Grid Subtle Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,229,255,0.12),transparent_70%)] pointer-events-none" />

      {/* Flagship Badge */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/50 text-[#00E5FF] font-mono text-xs font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(0,229,255,0.3)]">
          <ShieldCheck className="w-4 h-4 text-[#00E5FF]" />
          <span>FLAGSHIP AI RESEARCH PROJECT</span>
        </div>
        <span className="text-xs font-mono text-[#9CA3AF]">rPPG • Computer Vision • Health Telemetry</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Info Column */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <h3 className="text-3xl font-extrabold text-white leading-tight mb-2">
              VitalSense AI: <span className="text-gradient-accent">Contactless Vital Signs</span>
            </h3>
            <p className="text-base text-[#9CA3AF] leading-relaxed">
              {vitalProject.description}
            </p>
          </div>

          {/* Interactive Pipeline Step Selector */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono text-[#00E5FF] tracking-wider uppercase">
              &gt; Interactive Processing Pipeline (Click to Inspect Step):
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {steps.map((step, idx) => {
                const IconComp = step.icon;
                const isActive = activeStep === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col items-center sm:items-start text-center sm:text-left ${
                      isActive
                        ? 'bg-[#00E5FF]/20 border-[#00E5FF] text-white shadow-[0_0_20px_rgba(0,229,255,0.3)] scale-105'
                        : 'bg-white/5 border-white/10 text-[#888] hover:border-white/30 hover:text-white'
                    }`}
                  >
                    <IconComp className={`w-5 h-5 mb-1 ${isActive ? 'text-[#00E5FF]' : 'text-[#888]'}`} />
                    <span className="text-[11px] font-mono font-bold leading-tight line-clamp-1">{step.title.split('.')[1]}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Step Detail Card */}
            <div className="p-4 rounded-2xl bg-[#08080d]/90 border border-[#00E5FF]/30 backdrop-blur-md animate-fadeIn">
              <div className="flex items-center space-x-2 text-xs font-mono text-[#00E5FF] mb-1 font-bold">
                <Play className="w-3.5 h-3.5 fill-[#00E5FF]" />
                <span>{steps[activeStep].title}</span>
              </div>
              <p className="text-sm text-white/90 leading-relaxed">{steps[activeStep].detail}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-4 pt-2">
            <a
              href={vitalProject.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="neon-btn px-6 py-3 rounded-xl text-sm font-bold text-white flex items-center space-x-2 cursor-pointer"
            >
              <span>Launch Live System</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <a
              href={vitalProject.gitUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl text-sm font-bold border border-white/20 hover:border-[#00E5FF] text-white hover:text-[#00E5FF] bg-white/5 transition-all cursor-pointer"
            >
              <span>View Source Code</span>
            </a>
          </div>
        </div>

        {/* Right Preview Banner */}
        <div className="lg:col-span-5">
          <div className="relative rounded-2xl overflow-hidden border border-[#00E5FF]/40 shadow-[0_0_40px_rgba(0,229,255,0.2)] group aspect-[4/3]">
            <img
              src={vitalProject.image}
              alt="VitalSense AI Screenshot"
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08080c] via-transparent to-transparent opacity-80" />
            <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-black/80 backdrop-blur-md border border-white/10">
              <div className="flex items-center justify-between text-xs font-mono text-[#00E5FF]">
                <span>Status: Active Pipeline</span>
                <span className="w-2 h-2 rounded-full bg-[#00E5FF] animate-ping" />
              </div>
              <p className="text-xs text-white font-bold mt-1">Computer Vision + rPPG Extraction</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
