import React, { useEffect, useRef } from "react";

export default function BubbleBackground({ color = "rgba(202, 233, 40, 0.15)" }) {
  const canvasRef = useRef(null);
  const scrollYRef = useRef(0);
  const scrollVelocityRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Track scroll velocity
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const currentTime = performance.now();
      const timeDiff = Math.max(1, currentTime - lastTime);
      const scrollDiff = Math.abs(currentScrollY - lastScrollY);
      
      // Calculate instantaneous scroll velocity
      const velocity = scrollDiff / timeDiff;
      scrollVelocityRef.current = Math.min(15, velocity * 4); // Clamp peak velocity

      lastScrollY = currentScrollY;
      lastTime = currentTime;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    // Handle resize
    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Particle class definition
    class Bubble {
      constructor() {
        this.reset(true);
      }

      reset(init = false) {
        this.x = Math.random() * width;
        this.y = init ? Math.random() * height : height + Math.random() * 50;
        this.radius = Math.random() * 3 + 1; // 1px to 4px
        this.speed = Math.random() * 1.5 + 0.5; // Base speed upwards
        this.opacity = Math.random() * 0.4 + 0.1;
        this.wobbleSpeed = Math.random() * 0.02 + 0.005;
        this.wobbleRange = Math.random() * 2 + 0.5;
        this.angle = Math.random() * Math.PI * 2;
      }

      update() {
        // Base drift speed + scroll speed boost
        const currentVelocity = scrollVelocityRef.current;
        this.y -= this.speed + currentVelocity;
        
        // Wobble side to side
        this.angle += this.wobbleSpeed;
        this.x += Math.sin(this.angle) * this.wobbleRange * 0.1;

        // Fade out as it reaches the top 20% of the screen
        if (this.y < height * 0.2) {
          this.opacity -= 0.005;
        }

        // Reset if it goes off screen or completely fades
        if (this.y < -10 || this.opacity <= 0) {
          this.reset();
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        
        // Create glowing bubble effect
        ctx.fillStyle = color.replace(/[\d.]+\)$/, `${this.opacity})`);
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 255, 255, ${this.opacity * 0.5})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }

    // Initialize bubbles
    const bubbleCount = Math.min(100, Math.floor((width * height) / 15000));
    const bubbles = Array.from({ length: bubbleCount }, () => new Bubble());

    // Loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Decelerate scroll velocity boost back to 0
      scrollVelocityRef.current *= 0.94; // Decays over frames
      if (scrollVelocityRef.current < 0.05) scrollVelocityRef.current = 0;

      bubbles.forEach((bubble) => {
        bubble.update();
        bubble.draw();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [color]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-10 transition-opacity duration-1000"
      style={{ mixBlendMode: "screen" }}
    />
  );
}
