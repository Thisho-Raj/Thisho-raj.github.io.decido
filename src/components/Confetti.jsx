import React, { useRef, useEffect } from 'react';

export default function Confetti({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId;
    
    // Resize canvas to cover screen
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Particle class
    class Particle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 8 + 6;
        
        // Launch upwards and outwards
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 12 + 8;
        this.vx = Math.cos(angle) * speed * 0.6;
        this.vy = -Math.abs(Math.sin(angle)) * speed - 2; // always shoot upward
        
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 10 - 5;
        
        // Random bright colors
        const colors = [
          '#a855f7', // purple
          '#ec4899', // pink
          '#3b82f6', // blue
          '#10b981', // green
          '#f59e0b', // amber
          '#ef4444', // red
          '#06b6d4'  // cyan
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        
        this.gravity = 0.35;
        this.friction = 0.985;
        this.opacity = 1;
        this.fadeSpeed = Math.random() * 0.005 + 0.005;
        
        // Shape: 0 = rect, 1 = circle
        this.shape = Math.random() > 0.4 ? 0 : 1;
        this.swaySpeed = Math.random() * 0.05 + 0.02;
        this.swayOffset = Math.random() * Math.PI;
      }

      update() {
        this.vy += this.gravity;
        this.vx *= this.friction;
        this.vy *= this.friction;
        
        this.x += this.vx + Math.sin(this.swayOffset) * 0.5;
        this.y += this.vy;
        
        this.swayOffset += this.swaySpeed;
        this.rotation += this.rotationSpeed;
        this.opacity -= this.fadeSpeed;
      }

      draw() {
        if (this.opacity <= 0) return;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        
        if (this.shape === 0) {
          // Rectangle
          ctx.fillRect(-this.size / 2, -this.size / 4, this.size, this.size / 2);
        } else {
          // Circle
          ctx.beginPath();
          ctx.arc(0, 0, this.size / 2, 0, 2 * Math.PI);
          ctx.fill();
        }
        
        ctx.restore();
      }
    }

    // Create particles
    const particles = [];
    const particleCount = 180;

    // Trigger burst from left and right bottom corners
    for (let i = 0; i < particleCount / 2; i++) {
      particles.push(new Particle(window.innerWidth * 0.1, window.innerHeight * 0.85));
      particles.push(new Particle(window.innerWidth * 0.9, window.innerHeight * 0.85));
    }

    // Loop
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let alive = false;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.opacity > 0 && p.y < window.innerHeight + 20) {
          p.update();
          p.draw();
          alive = true;
        }
      }

      if (alive) {
        animationId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-50"
    />
  );
}
