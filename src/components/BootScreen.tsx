import { useState, useEffect } from 'react';
import { Shield, Power, Terminal } from 'lucide-react';

interface BootScreenProps {
  onBootComplete: () => void;
}

export default function BootScreen({ onBootComplete }: BootScreenProps) {
  const [loadingStep, setLoadingStep] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [isBooting, setIsBooting] = useState(false);
  const [percent, setPercent] = useState(0);

  const bootMessages = [
    "INITIALIZING JARVIS X NEURAL KERNEL [v12.0.4]...",
    "ESTABLISHING SYMPATHETIC QUANTUM ENCRYPTION...",
    "MOUNTING SEMANTIC MEMORY SEGMENTS...",
    "CALIBRATING MULTI-MODAL INTERRUPT LAYER...",
    "ACTIVATING COMPUTER VISION SUB-ENGINES...",
    "SYNCHRONIZING SECURE HOME AUTOMATION PROTOCOLS...",
    "WAKING UP COGNITIVE AGENT CONSTELLATIONS...",
    "ESTABLISHING SECURE WEB INTERFACE INTERCONNECT...",
    "ALL STARK LAB SUB-SYSTEMS RUNNING NOMINAL.",
    "AWAITING DEPLOYMENT PROTOCOL INTERACTION..."
  ];

  useEffect(() => {
    if (!isBooting) return;

    // Fast loading logs simulation
    const logInterval = setInterval(() => {
      if (loadingStep < bootMessages.length) {
        setLogs(prev => [...prev, `[ OK ] ${bootMessages[loadingStep]}`]);
        setLoadingStep(prev => prev + 1);
        setPercent(Math.min(100, Math.floor(((loadingStep + 1) / bootMessages.length) * 100)));
      } else {
        clearInterval(logInterval);
        setTimeout(() => {
          onBootComplete();
        }, 1200);
      }
    }, 450);

    return () => clearInterval(logInterval);
  }, [isBooting, loadingStep]);

  const triggerBootSequence = () => {
    setIsBooting(true);
    playSynthBootSound();
  };

  const playSynthBootSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      // Power charge hum
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(45, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 1.8);

      // Filter for sci-fi sweep
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(10, ctx.currentTime);
      filter.frequency.setValueAtTime(100, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 1.8);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 1.2);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.5);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 2.6);

      // Startup chime beeps
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(783.99, ctx.currentTime + 1.6); // G5
      osc2.frequency.setValueAtTime(1046.50, ctx.currentTime + 1.8); // C6
      osc2.frequency.setValueAtTime(1318.51, ctx.currentTime + 2.0); // E6

      gain2.gain.setValueAtTime(0.001, ctx.currentTime);
      gain2.gain.setValueAtTime(0.12, ctx.currentTime + 1.5);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.5);

      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc2.start(ctx.currentTime + 1.5);
      osc2.stop(ctx.currentTime + 2.5);
    } catch (e) {
      console.warn("Web Audio API disabled or blocked by browser policies", e);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#02050c',
      fontFamily: 'var(--font-sub)',
      padding: '24px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background Cyber Glow */}
      <div style={{
        position: 'absolute',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0, 240, 255, 0.05) 0%, transparent 70%)',
        filter: 'blur(40px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* Futuristic CRT Line overlay */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
        backgroundSize: '100% 4px, 6px 100%',
        pointerEvents: 'none',
        opacity: 0.8,
        zIndex: 2
      }} />

      {/* Stark HUD Branding */}
      <div className="hud-font" style={{
        position: 'absolute',
        top: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        color: 'var(--neon-blue)',
        fontSize: '18px',
        fontWeight: 'bold',
        textShadow: '0 0 10px var(--neon-blue-glow)',
        zIndex: 3
      }}>
        <Shield size={20} />
        <span>STARK INDUSTRIES AI SYSTEM</span>
      </div>

      <div style={{ zIndex: 3, textAlign: 'center', maxWidth: '600px', width: '100%' }}>
        {/* Arc Reactor Core Pulsing Visual */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '40px' }}>
          <div className={`brain-orb ${isBooting ? 'brain-orb-listening' : ''}`}
            style={{ width: '180px', height: '180px' }}
            onClick={!isBooting ? triggerBootSequence : undefined}>
            <div className="ring ring-1" style={{ width: '160px', height: '160px' }} />
            <div className="ring ring-2" style={{ width: '130px', height: '130px' }} />
            <div className="ring ring-3" style={{ width: '90px', height: '90px' }} />

            {!isBooting ? (
              <Power size={48} color="var(--neon-blue)" style={{
                cursor: 'pointer',
                filter: 'drop-shadow(0 0 8px var(--neon-blue-glow))',
                animation: 'text-blink 2s infinite ease-in-out'
              }} />
            ) : (
              <span className="hud-font" style={{
                color: 'var(--neon-blue)',
                fontSize: '22px',
                fontWeight: 'bold',
                textShadow: '0 0 8px var(--neon-blue-glow)'
              }}>{percent}%</span>
            )}
          </div>
        </div>

        {/* Action Button */}
        {!isBooting ? (
          <div style={{ marginBottom: '20px' }}>
            <h1 className="hud-font glow-text-blue" style={{
              fontSize: '36px',
              fontWeight: 900,
              margin: '0 0 10px 0',
              letterSpacing: '3px'
            }}>JARVIS X</h1>
            <p style={{ color: '#94a3b8', fontSize: '15px', marginBottom: '24px', letterSpacing: '1px' }}>
              SECURE SEC-AGENT OPERATING INTERFACE
            </p>
            <button
              onClick={triggerBootSequence}
              style={{
                background: 'rgba(0, 240, 255, 0.08)',
                border: '1px solid var(--neon-blue)',
                borderRadius: '4px',
                color: 'var(--neon-blue)',
                fontFamily: 'var(--font-hud)',
                fontSize: '14px',
                fontWeight: 'bold',
                padding: '12px 32px',
                cursor: 'pointer',
                letterSpacing: '2px',
                transition: 'all 0.3s ease',
                boxShadow: '0 0 15px rgba(0, 240, 255, 0.1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--neon-blue)';
                e.currentTarget.style.color = '#02050c';
                e.currentTarget.style.boxShadow = '0 0 25px var(--neon-blue-glow)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(0, 240, 255, 0.08)';
                e.currentTarget.style.color = 'var(--neon-blue)';
                e.currentTarget.style.boxShadow = '0 0 15px rgba(0, 240, 255, 0.1)';
              }}
            >
              INITIALIZE JARVIS SYSTEM
            </button>
          </div>
        ) : (
          <div>
            <h2 className="hud-font glow-text-blue" style={{
              fontSize: '20px',
              letterSpacing: '2px',
              marginBottom: '16px'
            }}>SYSTEM ONLINE PROTOCOL ACTIVE</h2>

            {/* Live Progress Bar */}
            <div style={{
              width: '100%',
              height: '4px',
              backgroundColor: 'rgba(0, 240, 255, 0.08)',
              border: '1px solid rgba(0, 240, 255, 0.2)',
              borderRadius: '2px',
              overflow: 'hidden',
              marginBottom: '24px'
            }}>
              <div style={{
                width: `${percent}%`,
                height: '100%',
                backgroundColor: 'var(--neon-blue)',
                boxShadow: '0 0 8px var(--neon-blue-glow)',
                transition: 'width 0.2s ease'
              }} />
            </div>
          </div>
        )}

        {/* Matrix Diagnostic Logs */}
        {logs.length > 0 && (
          <div className="glass-panel mono-font" style={{
            background: 'rgba(5, 12, 28, 0.9)',
            padding: '16px',
            borderRadius: '6px',
            textAlign: 'left',
            height: '180px',
            overflowY: 'auto',
            border: '1px solid rgba(0, 240, 255, 0.15)',
            boxShadow: 'inset 0 0 15px rgba(0, 240, 255, 0.05)'
          }}>
            <div className="corner-tag corner-top-left" />
            <div className="corner-tag corner-top-right" />
            <div className="corner-tag corner-bottom-left" />
            <div className="corner-tag corner-bottom-right" />

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: 'var(--neon-blue)',
              borderBottom: '1px solid rgba(0, 240, 255, 0.15)',
              paddingBottom: '6px',
              marginBottom: '8px',
              fontSize: '11px',
              fontWeight: 'bold',
              letterSpacing: '1px'
            }}>
              <Terminal size={12} />
              <span>CORE BOOT DIAGNOSTICS</span>
            </div>

            {logs.map((log, i) => (
              <div key={i} style={{
                fontSize: '11px',
                color: log.includes('OK') ? '#34c759' : 'var(--neon-blue)',
                lineHeight: '1.6',
                fontFamily: 'var(--font-mono)'
              }}>
                {log}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ambient Footer diagnostics */}
      <div className="hud-font" style={{
        position: 'absolute',
        bottom: '20px',
        color: 'rgba(0, 240, 255, 0.3)',
        fontSize: '10px',
        letterSpacing: '3px',
        textAlign: 'center',
        zIndex: 3
      }}>
        JARVIS X OS PROTOCOLS INTEGRITY SECURED. LICENSE S-STARK-74892.
      </div>
    </div>
  );
}
