import React, { useState, useEffect } from "react";
import { Sparkles, ArrowRight } from "lucide-react";

export default function Loader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("BREATHING IN INGREDIENTS...");
  const [isDone, setIsDone] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [loadedImages, setLoadedImages] = useState([]);

  useEffect(() => {
    const totalFrames = 240;
    let loadedCount = 0;
    const loadedImagesArr = [];

    // Preload image helper
    const loadImage = (index) => {
      return new Promise((resolve) => {
        const img = new Image();
        const frameNum = String(index).padStart(3, "0");
        img.src = `/sprite_30/ezgif-frame-${frameNum}.jpg`;

        img.onload = () => {
          loadedCount++;
          const currentProgress = Math.floor((loadedCount / totalFrames) * 100);
          setProgress(currentProgress);
          resolve(img);
        };

        img.onerror = () => {
          loadedCount++;
          const currentProgress = Math.floor((loadedCount / totalFrames) * 100);
          setProgress(currentProgress);
          resolve(null); // Resolve even on error to avoid blocking the site
        };

        loadedImagesArr.push(img);
      });
    };

    // Sequentially or parallelly load images
    const loadAll = async () => {
      const promises = [];
      for (let i = 1; i <= totalFrames; i++) {
        promises.push(loadImage(i));
      }
      const results = await Promise.all(promises);
      const successfulImages = results.filter((img) => img !== null);
      setLoadedImages(successfulImages);
      setIsDone(true);
    };

    loadAll();
  }, []);

  // Update status text based on progress
  useEffect(() => {
    if (progress < 20) {
      setStatusText("CHILLING THE WATER...");
    } else if (progress < 40) {
      setStatusText("ADDING 100% NATURAL LEMON-LIME...");
    } else if (progress < 60) {
      setStatusText("INJECTING MAXIMUM CARBONATION...");
    } else if (progress < 80) {
      setStatusText("LOCKING IN THE CRISP FIZZ...");
    } else if (progress < 100) {
      setStatusText("SHAKING THE ICE...");
    } else {
      setStatusText("READY TO EXPLODE WITH FLAVOR!");
    }
  }, [progress]);

  const handleEnter = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onComplete(loadedImages);
    }, 800); // Wait for transition
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#011e0a] text-white transition-opacity duration-700 ${
        isFadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Background carbonation effect inside preloader */}
      <div className="absolute inset-0 overflow-hidden opacity-30 pointer-events-none">
        <div className="bubbles-preloader"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-md px-6 text-center">
        {/* Glow effect in background */}
        <div className="absolute w-72 h-72 rounded-full bg-[#008e44]/20 blur-3xl -z-10" />
        <div className="absolute w-48 h-48 rounded-full bg-[#cae928]/15 blur-3xl -z-10 translate-y-12" />

        {/* Brand Logo Header */}
        <div className="mb-8 flex items-center space-x-2">
          <span className="text-4xl font-black italic tracking-widest bg-gradient-to-r from-white via-[#cae928] to-[#008e44] bg-clip-text text-transparent">
            SPRITE
          </span>
          <div className="h-2 w-2 rounded-full bg-[#cae928] animate-ping" />
        </div>

        {/* Percentage text */}
        <div className="relative mb-6">
          <h1 className="text-7xl font-extrabold font-mono tracking-tighter text-[#cae928]">
            {progress}%
          </h1>
        </div>

        {/* Loader Bar */}
        <div className="w-64 h-1 bg-[#ffffff]/10 rounded-full overflow-hidden mb-6 relative">
          <div
            className="h-full bg-gradient-to-r from-[#008e44] via-[#cae928] to-white rounded-full transition-all duration-300 ease-out shadow-[0_0_8px_rgba(202,233,40,0.8)]"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Dynamic status copy */}
        <p className="text-xs uppercase tracking-[0.25em] font-medium text-emerald-400 min-h-[1.5rem] animate-pulse">
          {statusText}
        </p>

        {/* CTA Enter Button once 100% loaded */}
        <div className="mt-8 h-14">
          {isDone && (
            <button
              onClick={handleEnter}
              className="group relative flex items-center space-x-3 px-8 py-3.5 bg-[#cae928] text-[#011e0a] font-bold rounded-full overflow-hidden shadow-[0_0_30px_rgba(202,233,40,0.4)] hover:shadow-[0_0_40px_rgba(202,233,40,0.7)] active:scale-95 transition-all duration-300 ease-out animate-bounce-slow"
            >
              <span className="relative z-10 tracking-wider text-sm font-black">
                ENTER REFRESHMENT
              </span>
              <ArrowRight className="relative z-10 w-4 h-4 transition-transform group-hover:translate-x-1" />
              {/* Button gradient hover effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#cae928] via-white to-[#cae928] translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
