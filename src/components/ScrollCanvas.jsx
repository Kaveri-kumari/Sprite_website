import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

export default function ScrollCanvas({ images, triggerRef }) {
  const canvasRef = useRef(null);
  const currentFrameRef = useRef(0);

  // Refs for autoplay playback
  const isPlayingRef = useRef(false);
  const frameIndexRef = useRef(0);
  const animationFrameIdRef = useRef(null);
  const lastFrameTimeRef = useRef(0);

  // Function to draw a specific frame on the canvas with cover sizing
  const drawFrame = (index) => {
    const canvas = canvasRef.current;
    if (!canvas || images.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Get the image object
    const img = images[index];
    if (!img) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    // Use natural dimensions if available, fallback to default
    const imgWidth = img.naturalWidth || img.width || 1920;
    const imgHeight = img.naturalHeight || img.height || 1080;

    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let drawWidth, drawHeight;
    let offsetX = 0;
    let offsetY = 0;

    // Perform Object-Fit: Cover math
    if (canvasRatio > imgRatio) {
      drawWidth = canvasWidth;
      drawHeight = canvasWidth / imgRatio;
      offsetY = (canvasHeight - drawHeight) / 2;
    } else {
      drawWidth = canvasHeight * imgRatio;
      drawHeight = canvasHeight;
      offsetX = (canvasWidth - drawWidth) / 2;
    }

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    currentFrameRef.current = index;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || images.length === 0) return;

    // Set canvas dimensions
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Initial frame draw
    drawFrame(0);

    // Resize handler
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      drawFrame(currentFrameRef.current);
    };

    window.addEventListener("resize", handleResize);

    const fpsInterval = 1000 / 30; // Target 30 FPS

    const animateLoop = (timestamp) => {
      if (!isPlayingRef.current) {
        animationFrameIdRef.current = null;
        return;
      }

      animationFrameIdRef.current = requestAnimationFrame(animateLoop);

      const elapsed = timestamp - lastFrameTimeRef.current;

      if (elapsed > fpsInterval) {
        lastFrameTimeRef.current = timestamp - (elapsed % fpsInterval);
        
        frameIndexRef.current = (frameIndexRef.current + 1) % images.length;
        drawFrame(frameIndexRef.current);
      }
    };

    const startPlaying = () => {
      if (!isPlayingRef.current) {
        isPlayingRef.current = true;
        lastFrameTimeRef.current = performance.now();
        if (!animationFrameIdRef.current) {
          animationFrameIdRef.current = requestAnimationFrame(animateLoop);
        }
      }
    };

    const stopPlaying = () => {
      isPlayingRef.current = false;
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
        animationFrameIdRef.current = null;
      }
    };

    // ScrollTrigger to trigger play/pause and transition at 30% page height
    const st = ScrollTrigger.create({
      trigger: triggerRef.current,
      start: "30% top",
      onEnter: () => {
        startPlaying();
        gsap.to(".scroll-canvas-container", {
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.8,
          ease: "back.out(1.2)" // Cinematic popup ease
        });
      },
      onLeaveBack: () => {
        stopPlaying();
        gsap.to(".scroll-canvas-container", {
          opacity: 0,
          scale: 0.9,
          filter: "blur(12px)",
          duration: 0.6
        });
      }
    });

    // Clean up
    return () => {
      window.removeEventListener("resize", handleResize);
      st.kill();
      stopPlaying();
    };
  }, [images, triggerRef]);

  return (
    <div className="scroll-canvas-container fixed inset-0 w-full h-full z-0 overflow-hidden bg-[#121414] opacity-0 scale-90 blur-md pointer-events-none">
      <canvas
        ref={canvasRef}
        className="w-full h-full block object-cover"
      />
      {/* Cinematic dark vignette overlays for text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#121414] via-transparent to-[#121414]/70 pointer-events-none z-10" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#121414]/80 via-transparent to-[#121414]/80 pointer-events-none z-10" />
    </div>
  );
}
