import React, { useRef, useEffect, useState } from 'react';
import { playTickSound } from '../utils/audio';
import { getSegmentColors } from '../utils/colors';

export default function DecisionWheel({
  entries,
  isSpinning,
  winningIndex,
  spinDuration,
  onSpinComplete,
  onSpinStart
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [wiggle, setWiggle] = useState(false);
  const rotationRef = useRef(0);
  const lastTickIndexRef = useRef(-1);

  const segmentColors = getSegmentColors(entries.length);

  useEffect(() => {
    drawWheel();
  }, [entries]);

  useEffect(() => {
    const handleResize = () => {
      drawWheel();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [entries]);

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const width = rect.width || 450;
    const height = rect.height || 450;
    
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 18;

    ctx.clearRect(0, 0, width, height);

    const numSegments = entries.length;
    if (numSegments === 0) {
      // Sleek hollow circle placeholder
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.fillStyle = '#0b0f19'; // slate-950/deep space
      ctx.fill();
      
      // Outer ring
      ctx.strokeStyle = '#1e1b4b'; // indigo-950
      ctx.lineWidth = 6;
      ctx.stroke();

      ctx.fillStyle = '#6366f1';
      ctx.font = '500 16px Outfit';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Ready for choices...', centerX, centerY);
      return;
    }

    const anglePerSegment = (2 * Math.PI) / numSegments;

    // Save context for wheel rotation
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((rotationRef.current * Math.PI) / 180);

    // 1. Draw segment slices
    for (let i = 0; i < numSegments; i++) {
      const startAngle = i * anglePerSegment - Math.PI / 2;
      const endAngle = startAngle + anglePerSegment;
      const colors = segmentColors[i];

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.fillStyle = colors.base;
      ctx.fill();

      // Deep metallic/gradient shading overlay for each segment
      const segmentShade = ctx.createRadialGradient(0, 0, radius * 0.15, 0, 0, radius);
      segmentShade.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
      segmentShade.addColorStop(0.4, 'rgba(255, 255, 255, 0.02)');
      segmentShade.addColorStop(0.85, 'rgba(0, 0, 0, 0.15)');
      segmentShade.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
      
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.fillStyle = segmentShade;
      ctx.fill();

      // Subtle slice separator lines
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(radius * Math.cos(startAngle), radius * Math.sin(startAngle));
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // 2. Draw text labels
    for (let i = 0; i < numSegments; i++) {
      const textAngle = i * anglePerSegment + anglePerSegment / 2 - Math.PI / 2;
      const colors = segmentColors[i];
      const entry = entries[i];

      ctx.save();
      ctx.rotate(textAngle);

      ctx.fillStyle = colors.text;
      
      let fontSize = 16;
      if (numSegments > 24) fontSize = 9;
      else if (numSegments > 16) fontSize = 11;
      else if (numSegments > 10) fontSize = 13;
      else if (numSegments > 6) fontSize = 15;

      ctx.font = `700 ${fontSize}px Outfit`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      // Advanced truncation
      const maxTextWidth = radius * 0.62;
      let label = entry.text;
      let metrics = ctx.measureText(label);
      if (metrics.width > maxTextWidth) {
        while (label.length > 3 && metrics.width > maxTextWidth - 12) {
          label = label.substring(0, label.length - 1);
          metrics = ctx.measureText(label + '...');
        }
        label += '...';
      }

      // Drop shadow behind letters to make them stand out on vibrant segment colors
      ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;

      ctx.fillText(label, radius - 26, 0);
      ctx.restore();
    }

    // 3. Brushed Metal Outer Bezel (Rotates with the wheel)
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // Draw bezel ring with circular chrome gradient
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    const bezelGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
    bezelGrad.addColorStop(0, '#64748b'); // slate-500
    bezelGrad.addColorStop(0.25, '#1e293b'); // slate-800
    bezelGrad.addColorStop(0.5, '#f1f5f9'); // slate-100 (shine)
    bezelGrad.addColorStop(0.75, '#0f172a'); // slate-900
    bezelGrad.addColorStop(1, '#475569'); // slate-600
    ctx.strokeStyle = bezelGrad;
    ctx.lineWidth = 8;
    ctx.stroke();

    // Dark trim inside border for 3D bezel look
    ctx.beginPath();
    ctx.arc(0, 0, radius - 4, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 4. Outer pegs (points on outer rim that collide with pointer)
    for (let i = 0; i < numSegments; i++) {
      const pegAngle = i * anglePerSegment - Math.PI / 2;
      const pegX = radius * Math.cos(pegAngle);
      const pegY = radius * Math.sin(pegAngle);

      // Peg Shadow
      ctx.beginPath();
      ctx.arc(pegX + 1, pegY + 1.5, 4.5, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fill();

      // Shiny silver peg
      ctx.beginPath();
      ctx.arc(pegX, pegY, 4.5, 0, 2 * Math.PI);
      const pegGrad = ctx.createRadialGradient(pegX - 1.5, pegY - 1.5, 0.5, pegX, pegY, 4.5);
      pegGrad.addColorStop(0, '#ffffff');
      pegGrad.addColorStop(0.3, '#cbd5e1');
      pegGrad.addColorStop(1, '#334155');
      ctx.fillStyle = pegGrad;
      ctx.fill();
      
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 0.75;
      ctx.stroke();
    }

    ctx.restore(); // Restore wheel rotation transform

    // 5. Top Glass Reflection Cover (Stationary - adds a gorgeous premium gloss layer)
    ctx.save();
    ctx.translate(centerX, centerY);
    
    // Gloss highlight (diagonal light reflection)
    ctx.beginPath();
    ctx.arc(0, 0, radius - 4, 0, 2 * Math.PI);
    const coverGrad = ctx.createLinearGradient(-radius * 0.7, -radius * 0.7, radius * 0.4, radius * 0.4);
    coverGrad.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    coverGrad.addColorStop(0.3, 'rgba(255, 255, 255, 0.05)');
    coverGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.0)');
    coverGrad.addColorStop(1, 'rgba(0, 0, 0, 0.15)');
    ctx.fillStyle = coverGrad;
    ctx.fill();

    ctx.restore();

    // 6. Center Spindle / Machined Knob (Stationary relative to rotation)
    ctx.save();
    ctx.translate(centerX, centerY);
    
    // Spindle bezel shadow
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, 2 * Math.PI);
    ctx.fillStyle = '#020617';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fill();
    
    // Spindle outer ring
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, 2 * Math.PI);
    const spindleBezel = ctx.createLinearGradient(-26, -26, 26, 26);
    spindleBezel.addColorStop(0, '#94a3b8');
    spindleBezel.addColorStop(0.5, '#334155');
    spindleBezel.addColorStop(1, '#0f172a');
    ctx.strokeStyle = spindleBezel;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Machined center cap with radial purple core
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, 2 * Math.PI);
    const capGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, 18);
    capGrad.addColorStop(0, '#c084fc'); // purple-400
    capGrad.addColorStop(0.65, '#7c3aed'); // purple-600
    capGrad.addColorStop(1, '#3b0764'); // purple-950
    ctx.fillStyle = capGrad;
    ctx.fill();

    // Concentric machined ring details
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Small chrome pinhead
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, 2 * Math.PI);
    const pinhead = ctx.createRadialGradient(-1, -1, 0.5, 0, 0, 3);
    pinhead.addColorStop(0, '#ffffff');
    pinhead.addColorStop(1, '#94a3b8');
    ctx.fillStyle = pinhead;
    ctx.fill();

    ctx.restore();
  };

  // Physics-based requestAnimationFrame loop
  useEffect(() => {
    if (!isSpinning) return;

    let start = null;
    const initialRotation = rotationRef.current % 360;
    
    const numSegments = entries.length;
    const segmentWidth = 360 / numSegments;
    
    const randomOffset = (0.18 + Math.random() * 0.64) * segmentWidth;
    const targetSectorAngle = 360 - (winningIndex * segmentWidth + randomOffset);
    
    const fullSpins = 6 + Math.floor(Math.random() * 3);
    const finalRotation = rotationRef.current + (fullSpins * 360) + targetSectorAngle - initialRotation;

    const durationMs = spinDuration * 1000;

    const easeOutQuartic = (t) => 1 - Math.pow(1 - t, 4);

    const animateSpin = (timestamp) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / durationMs, 1);
      
      const easeProgress = easeOutQuartic(progress);
      rotationRef.current = initialRotation + (finalRotation - initialRotation) * easeProgress;
      
      drawWheel();

      // Peg collisions audio triggering
      const currentWheelRotation = rotationRef.current;
      const segmentWidthDeg = 360 / numSegments;
      const currentTickIndex = Math.floor(currentWheelRotation / segmentWidthDeg);
      
      if (currentTickIndex !== lastTickIndexRef.current) {
        lastTickIndexRef.current = currentTickIndex;
        
        const speedMultiplier = 1 - progress;
        const tickFreq = 1500 + speedMultiplier * 450;
        playTickSound(tickFreq, 0.02 + (1 - speedMultiplier) * 0.025);
        
        setWiggle(true);
        setTimeout(() => setWiggle(false), 55);
      }

      if (progress < 1) {
        requestAnimationFrame(animateSpin);
      } else {
        onSpinComplete(winningIndex);
      }
    };

    requestAnimationFrame(animateSpin);
  }, [isSpinning, winningIndex, spinDuration]);

  useEffect(() => {
    drawWheel();
  }, []);

  return (
    <div ref={containerRef} className="relative w-full max-w-[440px] aspect-square flex items-center justify-center select-none p-4">
      
      {/* Decorative Neon Inner Halo (Behind Canvas) */}
      <div className="absolute inset-4 rounded-full border border-purple-500/10 pointer-events-none glow-accent/30 scale-102" />

      {/* Visual Canvas Wheel */}
      <canvas
        ref={canvasRef}
        className="w-full h-full max-w-[410px] max-h-[410px] rounded-full z-10"
        style={{
          boxShadow: '0 25px 60px rgba(0,0,0,0.7), inset 0 0 100px rgba(0,0,0,0.35)'
        }}
      />

      {/* Futuristic glowing pointer needle at the top */}
      <div 
        className="absolute top-[8px] left-1/2 -translate-x-1/2 z-20 pointer-events-none transition-transform duration-75"
        style={{
          transform: `translateX(-50%) rotate(${wiggle ? '-16deg' : '0deg'})`,
          transformOrigin: 'top center'
        }}
      >
        <svg 
          width="32" 
          height="42" 
          viewBox="0 0 32 42" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_6px_10px_rgba(0,0,0,0.65)]"
        >
          {/* Futuristic Pointer Arrow */}
          <path 
            d="M16 42L32 0H0L16 42Z" 
            fill="url(#pointer-gradient)" 
          />
          {/* Glowing central crystal */}
          <path 
            d="M16 34L26 4H6L16 34Z" 
            fill="url(#pointer-inner-gradient)" 
            opacity="0.9"
          />
          <defs>
            <linearGradient id="pointer-gradient" x1="16" y1="0" x2="16" y2="42" gradientUnits="userSpaceOnUse">
              <stop stopColor="#c084fc" /> {/* Purple-400 */}
              <stop offset="0.5" stopColor="#8b5cf6" /> {/* Violet-500 */}
              <stop offset="1" stopColor="#4c1d95" /> {/* Purple-900 */}
            </linearGradient>
            <linearGradient id="pointer-inner-gradient" x1="16" y1="4" x2="16" y2="34" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffffff" />
              <stop offset="1" stopColor="#d8b4fe" /> {/* Purple-300 */}
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Machined Metal Spin Button Overlay in center */}
      {entries.length > 0 && !isSpinning && (
        <button
          id="spin-center-button"
          onClick={onSpinStart}
          className="absolute z-30 w-16 h-16 rounded-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 border border-purple-500/50 hover:border-purple-400 text-purple-400 hover:text-purple-300 font-extrabold text-[11px] uppercase tracking-widest shadow-xl shadow-black/95 hover:scale-108 active:scale-95 transition-all duration-300 cursor-pointer"
        >
          <span className="leading-none mb-0.5">Spin</span>
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-ping absolute bottom-2" />
        </button>
      )}
    </div>
  );
}
