import React, { useState, useRef, useEffect } from "react";
import Loader from "./components/Loader";
import ScrollCanvas from "./components/ScrollCanvas";
import BubbleBackground from "./components/BubbleBackground";
import { fizzSynth } from "./components/AudioSynthesizer";
import { Volume2, VolumeX, RefreshCw } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FLAVORS = {
  original: {
    name: "Original Sprite",
    tagline: "CLASSIC CITRUS CRUNCH",
    themeColor: "rgba(81, 225, 105, 0.25)",
    bgColor: "from-[#00b140]/10 to-transparent",
    glowColor: "shadow-[#51e169]/30",
    textColor: "text-[#51e169]"
  },
  zero: {
    name: "Sprite Zero Sugar",
    tagline: "ALL THE CHILL. ZERO SUGAR.",
    themeColor: "rgba(59, 130, 246, 0.25)",
    bgColor: "from-blue-500/10 to-transparent",
    glowColor: "shadow-blue-500/30",
    textColor: "text-blue-400"
  },
  cherry: {
    name: "Sprite 500ml",
    tagline: "ON-THE-GO REFRESHMENT",
    themeColor: "rgba(234, 227, 28, 0.25)",
    bgColor: "from-yellow-400/10 to-transparent",
    glowColor: "shadow-yellow-400/30",
    textColor: "text-yellow-400"
  }
};

const HOTSPOTS = [
  {
    id: "cap",
    top: "18%",
    left: "49%",
    title: "High-Pressure Seal",
    desc: "Locks in 100% of the carbonation pressure, preserving that signature Sprite fizz and crisp crunch from first to last sip."
  },
  {
    id: "essence",
    top: "48%",
    left: "53%",
    title: "Pristine Citrus Blend",
    desc: "Infused with cold-pressed oils from hand-picked lemons and limes. Absolutely no artificial colorings or chemical preservatives."
  },
  {
    id: "condensation",
    top: "78%",
    left: "48%",
    title: "Ice-Jacket Glass",
    desc: "Specialized condensation-wrapping glass engineered to maintain sub-zero surface temperatures and lock in absolute chill."
  }
];

const PRODUCTS = {
  original: {
    id: "original",
    name: "Original Sprite",
    price: 2.49,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDO4nV7U3zei82MH0V9o43dEe6O1xR502lxGuKbpwQsCt1Kkpmr_7etzYFtIDKjTEdcP6Dtah2eR0cCDBGCFKS6sss8EeT5E01d2vgTxZnix-5Alf1-7BxvnK9yvR1FhVxj2ZzkXPcVVlx5PjeP0xKDlEZjCDC88HRB29vCLB6-LTerwI_iHSFCwCCf5-8fu1_oeCiwQ6HEwpUAS6NFaPaDrTois2eYCRZhH1cuk69paSMVJNndFjPQTtc5a3FFRsBYwXW17Q5NXtU",
    clipPath: "inset(5% 25% 5% 25%)",
    flavorKey: "original",
    themeColor: "#51e169"
  },
  zero: {
    id: "zero",
    name: "Sprite Zero Sugar",
    price: 2.49,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDO4nV7U3zei82MH0V9o43dEe6O1xR502lxGuKbpwQsCt1Kkpmr_7etzYFtIDKjTEdcP6Dtah2eR0cCDBGCFKS6sss8EeT5E01d2vgTxZnix-5Alf1-7BxvnK9yvR1FhVxj2ZzkXPcVVlx5PjeP0xKDlEZjCDC88HRB29vCLB6-LTerwI_iHSFCwCCf5-8fu1_oeCiwQ6HEwpUAS6NFaPaDrTois2eYCRZhH1cuk69paSMVJNndFjPQTtc5a3FFRsBYwXW17Q5NXtU",
    clipPath: "inset(5% 25% 5% 25%)",
    flavorKey: "zero",
    themeColor: "#60a5fa"
  },
  cherry: {
    id: "cherry",
    name: "Sprite 500ml Bottle",
    price: 2.99,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDO4nV7U3zei82MH0V9o43dEe6O1xR502lxGuKbpwQsCt1Kkpmr_7etzYFtIDKjTEdcP6Dtah2eR0cCDBGCFKS6sss8EeT5E01d2vgTxZnix-5Alf1-7BxvnK9yvR1FhVxj2ZzkXPcVVlx5PjeP0xKDlEZjCDC88HRB29vCLB6-LTerwI_iHSFCwCCf5-8fu1_oeCiwQ6HEwpUAS6NFaPaDrTois2eYCRZhH1cuk69paSMVJNndFjPQTtc5a3FFRsBYwXW17Q5NXtU",
    clipPath: null,
    flavorKey: "cherry",
    themeColor: "#ffe31c"
  }
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [images, setImages] = useState([]);
  const [activeFlavor, setActiveFlavor] = useState("original");
  const [fizzPlaying, setFizzPlaying] = useState(false);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [cardFlash, setCardFlash] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  
  // Interactive Floating Bottle mouse coordinates
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [activeHotspot, setActiveHotspot] = useState(HOTSPOTS[1]); // Default to show essence details
  const [activeSection, setActiveSection] = useState("flavor");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const shopBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  const scrollContainerRef = useRef(null);
  const showcaseContainerRef = useRef(null);

  const handleLoadingComplete = (loadedImages) => {
    setImages(loadedImages);
    setLoading(false);
  };

  // Reusable sound play helper with throttle to prevent rapid sound stacking
  const lastSoundPlayRef = useRef(0);
  const playPopSound = () => {
    const now = Date.now();
    if (now - lastSoundPlayRef.current > 350) {
      fizzSynth.playPopAndFizz();
      lastSoundPlayRef.current = now;
    }
  };

  // Sound triggers restricted ONLY to "Hear the Pop", "Quick Add", and "Add to Cart"
  const handleHearPopClick = () => {
    playPopSound();
    setFizzPlaying(true);
    setTimeout(() => setFizzPlaying(false), 4000);
  };

  const addToCart = (productId) => {
    playPopSound();
    const product = PRODUCTS[productId];
    if (!product) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === productId);
      if (existing) {
        return prev.map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    playPopSound();
    setIsCheckingOut(true);
    setTimeout(() => {
      setIsCheckingOut(false);
      setCheckoutSuccess(true);
      setCartOpen(false);
    }, 1500);
  };

  const clearCart = () => {
    setCart([]);
    setCheckoutSuccess(false);
  };

  const handleGetIceColdClick = () => {
    scrollToSection("lineup");
    setCardFlash(true);
    setTimeout(() => setCardFlash(false), 2000);
  };

  // Volume icon in navbar triggers pop sound and visual spin indicator:
  const handleVolumeClick = () => {
    playPopSound();
    setFizzPlaying(true);
    setTimeout(() => setFizzPlaying(false), 4000);
  };

  // Reusable custom smooth scroll utility using GSAP (ignoring active transitions via absolute offsetTop)
  const scrollToSection = (targetId) => {
    if (targetId === "top") {
      const startY = window.scrollY;
      const obj = { y: startY };
      gsap.to(obj, {
        y: 0,
        duration: 1.2,
        ease: "power3.out",
        onUpdate: () => {
          window.scrollTo(0, obj.y);
        }
      });
      return;
    }

    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      const stickyNavHeight = 80;
      
      // Calculate absolute document offset top to prevent GSAP dynamic transform interference
      let absoluteOffsetTop = 0;
      let el = targetEl;
      while (el) {
        absoluteOffsetTop += el.offsetTop;
        el = el.offsetParent;
      }
      
      const targetY = Math.max(0, absoluteOffsetTop - stickyNavHeight);
      const startY = window.scrollY;
      const obj = { y: startY };
      
      gsap.to(obj, {
        y: targetY,
        duration: 1.2,
        ease: "power3.out",
        onUpdate: () => {
          window.scrollTo(0, obj.y);
        }
      });
    }
  };

  // Set up high-performance scroll listener to track active section in viewport
  useEffect(() => {
    if (loading) return;

    const handleScrollActiveSection = () => {
      const scrollY = window.scrollY;
      const stickyNavHeight = 90;

      const sections = [
        { id: "lineup", name: "flavor" },
        { id: "benefits-section", name: "culture" },
        { id: "freshness-section", name: "chill" },
        { id: "footer", name: "sustainability" }
      ];

      let currentActive = "flavor";

      const offsets = sections.map((s) => {
        const el = document.getElementById(s.id);
        if (!el) return { name: s.name, top: 0 };
        
        let top = 0;
        let parent = el;
        while (parent) {
          top += parent.offsetTop;
          parent = parent.offsetParent;
        }
        return { name: s.name, top: top - stickyNavHeight };
      });

      for (let i = 0; i < offsets.length; i++) {
        if (scrollY >= offsets[i].top - 50) {
          currentActive = offsets[i].name;
        }
      }

      setActiveSection(currentActive);
    };

    window.addEventListener("scroll", handleScrollActiveSection, { passive: true });
    handleScrollActiveSection();

    return () => {
      window.removeEventListener("scroll", handleScrollActiveSection);
    };
  }, [loading]);

  // Mouse Movement tracker for interactive 3D parallax bottle showcase
  const handleMouseMove = (e) => {
    if (!showcaseContainerRef.current) return;
    const rect = showcaseContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1 to 1
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1; // -1 to 1
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  // Setup GSAP animations on sections when loaded
  useEffect(() => {
    if (loading) return;

    // Heading cinematic load animation
    gsap.fromTo(
      ".scroll-heading .text-reveal-item",
      { y: "100%", opacity: 0 },
      {
        y: "0%",
        opacity: 1,
        duration: 1.2,
        stagger: 0.15,
        ease: "power4.out"
      }
    );

    // Subheading entry animation on load
    gsap.fromTo(
      ".scroll-subheading",
      { opacity: 0, filter: "blur(6px)", y: 15 },
      {
        opacity: 1,
        filter: "blur(0px)",
        y: 0,
        duration: 1,
        delay: 0.4,
        ease: "power2.out"
      }
    );

    // Heading parallax scroll movement
    gsap.to(".scroll-heading", {
      y: -60,
      ease: "none",
      immediateRender: false,
      scrollTrigger: {
        trigger: scrollContainerRef.current,
        start: "top top",
        end: "30% top",
        scrub: true
      }
    });

    // Subheading scroll fade, blur, and drift
    gsap.to(".scroll-subheading", {
      opacity: 0,
      filter: "blur(12px)",
      y: -30,
      ease: "none",
      immediateRender: false,
      scrollTrigger: {
        trigger: scrollContainerRef.current,
        start: "top top",
        end: "30% top",
        scrub: true
      }
    });

    // 1. Bento Card staggered fade-up reveal on features entry
    gsap.fromTo(
      ".bento-card",
      { y: 80, opacity: 0, scale: 0.95 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.8,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "#features-section",
          start: "top 80%",
          toggleActions: "play none none none"
        }
      }
    );

    // 2. Parallax sliding macro background on freshness showcase
    gsap.to(".parallax-bg", {
      yPercent: 15,
      ease: "none",
      scrollTrigger: {
        trigger: "#freshness-section",
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });

    // Freshness text line-mask slide-reveal
    gsap.fromTo(
      ".reveal-item",
      { y: "100%" },
      {
        y: "0%",
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "#freshness-section",
          start: "top 75%"
        }
      }
    );

    // 3. Product benefits list item stagger slides
    gsap.fromTo(
      ".benefit-item",
      { x: -50, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "#benefits-section",
          start: "top 75%"
        }
      }
    );

    // Ambient floating animation for bottle in the showcase section
    gsap.to(".showcase-bottle-img", {
      y: -15,
      repeat: -1,
      yoyo: true,
      duration: 3,
      ease: "sine.inOut"
    });

    // 4. Testimonials 3D rotating quotes slide-up
    gsap.fromTo(
      ".testimonial-card",
      { rotateX: 20, rotateY: -10, y: 80, opacity: 0 },
      {
        rotateX: 0,
        rotateY: 0,
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "#testimonials-section",
          start: "top 80%"
        }
      }
    );

    // 5. CTA banner glowing expander
    gsap.fromTo(
      ".cta-glow-element",
      { scale: 0.6, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 1.2,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "#cta-section",
          start: "top 85%"
        }
      }
    );

  }, [loading]);

  const currentFlavorData = FLAVORS[activeFlavor];

  return (
    <>
      {loading ? (
        <Loader onComplete={handleLoadingComplete} />
      ) : (
        <div className="relative bg-[#121414] text-[#e2e2e2] font-sans selection:bg-[#51e169] selection:text-[#003a0f]">
          {/* Ambient Particles in Background */}
          <BubbleBackground color={currentFlavorData.themeColor} />

          {/* Core Pinned Scroll Animation Canvas */}
          <ScrollCanvas images={images} triggerRef={scrollContainerRef} />

          {/* TopNavBar - Functional & Interactive */}
          <nav className="bg-[#121414]/60 backdrop-blur-xl font-mono text-xs tracking-widest fixed top-0 w-full border-b border-white/10 shadow-[0_20px_40px_rgba(0,177,64,0.15)] flex justify-between items-center px-6 md:px-20 py-5 z-50 left-1/2 -translate-x-1/2 max-w-[1440px]">
            <div className="flex items-center gap-8">
              <a className="flex-shrink-0 cursor-pointer select-none" onClick={() => scrollToSection("top")}>
                <span className="font-cursive text-3xl md:text-4xl font-bold bg-gradient-to-r from-white via-[#cae928] to-[#008e44] bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(0,177,64,0.5)]">
                  Sprite
                </span>
              </a>
              <div className="hidden md:flex gap-8 items-center font-bold">
                <a 
                  onClick={() => scrollToSection("freshness-section")} 
                  className={`relative pb-1.5 cursor-pointer transition-colors duration-300 ${
                    activeSection === "chill" ? "text-[#51e169]" : "text-[#e2e2e2]/80 hover:text-[#51e169]"
                  } group`}
                >
                  Chill
                  <span className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#51e169] transition-all duration-300 ease-out origin-left ${
                    activeSection === "chill" ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-50"
                  }`} />
                </a>
                <a 
                  onClick={() => scrollToSection("benefits-section")} 
                  className={`relative pb-1.5 cursor-pointer transition-colors duration-300 ${
                    activeSection === "culture" ? "text-[#51e169]" : "text-[#e2e2e2]/80 hover:text-[#51e169]"
                  } group`}
                >
                  Culture
                  <span className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#51e169] transition-all duration-300 ease-out origin-left ${
                    activeSection === "culture" ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-50"
                  }`} />
                </a>
                <a 
                  onClick={() => scrollToSection("lineup")} 
                  className={`relative pb-1.5 cursor-pointer transition-colors duration-300 ${
                    activeSection === "flavor" ? "text-[#51e169]" : "text-[#e2e2e2]/80 hover:text-[#51e169]"
                  } group`}
                >
                  Flavor
                  <span className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#51e169] transition-all duration-300 ease-out origin-left ${
                    activeSection === "flavor" ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-50"
                  }`} />
                </a>
                <a 
                  onClick={() => scrollToSection("footer")} 
                  className={`relative pb-1.5 cursor-pointer transition-colors duration-300 ${
                    activeSection === "sustainability" ? "text-[#51e169]" : "text-[#e2e2e2]/80 hover:text-[#51e169]"
                  } group`}
                >
                  Sustainability
                  <span className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#51e169] transition-all duration-300 ease-out origin-left ${
                    activeSection === "sustainability" ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-50"
                  }`} />
                </a>
              </div>
            </div>
            
             <div className="flex items-center gap-6">
              <button
                onClick={handleVolumeClick}
                className={`p-2 rounded-full border border-zinc-700/60 bg-zinc-900/40 backdrop-blur text-white hover:text-[#51e169] hover:border-[#51e169]/40 transition-all ${
                  fizzPlaying ? "animate-spin text-[#51e169] border-[#51e169]" : ""
                }`}
                title="Visual Pop Spin"
              >
                {fizzPlaying ? <RefreshCw className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button 
                onClick={() => setCartOpen(true)}
                className="relative flex items-center justify-center text-[#e2e2e2] hover:text-[#51e169] transition-colors hover:scale-105 active:scale-95 transition-transform"
                title="Open Cart"
              >
                <span className="material-symbols-outlined">shopping_bag</span>
                {shopBagCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#51e169] text-[#00390f] text-[9px] font-black rounded-full h-4 w-4 flex items-center justify-center animate-pulse">
                    {shopBagCount}
                  </span>
                )}
              </button>
              
              <button 
                onClick={() => {
                  scrollToSection("lineup");
                  setCardFlash(true);
                  setTimeout(() => setCardFlash(false), 2000);
                }} 
                className="btn-glow text-[#003a0f] px-6 py-2.5 rounded-full font-bold hover:scale-105 active:scale-95 transition-transform hidden sm:block text-xs uppercase"
              >
                Shop Now
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-full border border-zinc-700/60 bg-zinc-900/40 backdrop-blur text-white hover:text-[#51e169] hover:border-[#51e169]/40 md:hidden transition-all"
                title="Toggle Menu"
              >
                <span className="material-symbols-outlined block">
                  {mobileMenuOpen ? "close" : "menu"}
                </span>
              </button>
            </div>
          </nav>

          {/* Mobile Navigation Drawer */}
          <div
            className={`fixed top-[75px] left-0 w-full bg-[#121414]/95 backdrop-blur-2xl border-b border-white/10 z-40 md:hidden transition-all duration-300 ease-in-out transform origin-top ${
              mobileMenuOpen ? "scale-y-100 opacity-100" : "scale-y-0 opacity-0 pointer-events-none"
            }`}
          >
            <div className="flex flex-col gap-6 p-8 font-mono text-sm tracking-widest text-center">
              <a
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToSection("freshness-section");
                }}
                className={`py-2 cursor-pointer transition-colors duration-300 font-bold ${
                  activeSection === "chill" ? "text-[#51e169]" : "text-[#e2e2e2]/80 hover:text-[#51e169]"
                }`}
              >
                Chill
              </a>
              <a
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToSection("benefits-section");
                }}
                className={`py-2 cursor-pointer transition-colors duration-300 font-bold ${
                  activeSection === "culture" ? "text-[#51e169]" : "text-[#e2e2e2]/80 hover:text-[#51e169]"
                }`}
              >
                Culture
              </a>
              <a
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToSection("lineup");
                }}
                className={`py-2 cursor-pointer transition-colors duration-300 font-bold ${
                  activeSection === "flavor" ? "text-[#51e169]" : "text-[#e2e2e2]/80 hover:text-[#51e169]"
                }`}
              >
                Flavor
              </a>
              <a
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToSection("footer");
                }}
                className={`py-2 cursor-pointer transition-colors duration-300 font-bold ${
                  activeSection === "sustainability" ? "text-[#51e169]" : "text-[#e2e2e2]/80 hover:text-[#51e169]"
                }`}
              >
                Sustainability
              </a>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToSection("lineup");
                  setCardFlash(true);
                  setTimeout(() => setCardFlash(false), 2000);
                }}
                className="btn-glow text-[#003a0f] py-3 rounded-full font-bold text-xs uppercase w-full mt-2"
              >
                Shop Now
              </button>
            </div>
          </div>

          {/* Scrollable Overlays Trigger Container */}
          <div ref={scrollContainerRef} className="relative z-20 w-full">
            
            {/* 1. HERO SECTION - UNCHANGED */}
            <section className="relative w-full max-w-[1440px] mx-auto px-6 md:px-20 min-h-[95vh] flex items-center pt-20">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center w-full">
                
                <div className="md:col-span-6 flex flex-col gap-6 z-20 relative text-left">
                  {/* Soft green glow background */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[#00b140]/8 rounded-full blur-[130px] pointer-events-none -z-10" />
                  
                  <div className="flex items-center space-x-2 text-[#51e169]">
                    <span className="material-symbols-outlined text-sm animate-pulse icon-fill">water_drop</span>
                    <span className="text-[10px] md:text-xs font-mono font-bold tracking-[0.25em] uppercase">CINEMATIC PRODUCT EXPERIMENT</span>
                  </div>

                  <h1 className="scroll-heading font-headline text-4xl sm:text-6xl md:text-7xl font-black text-[#e2e2e2] uppercase tracking-tighter leading-[0.85] text-left">
                    <span className="text-reveal-container">
                      <span className="text-reveal-item bg-gradient-to-br from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">UNLEASH THE</span>
                    </span>
                    <br />
                    <span className="text-reveal-container">
                      <span className="text-reveal-item bg-gradient-to-br from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">ULTIMATE</span>
                    </span>
                    <br />
                    <span className="text-reveal-container text-glow-lime">
                      <span className="text-reveal-item text-[#51e169] drop-shadow-[0_0_30px_rgba(81,225,105,0.4)]">
                        REFRESHMENT
                      </span>
                    </span>
                  </h1>
                  
                  <div className="relative mt-4">
                    <p className="scroll-subheading font-sans text-base md:text-lg text-[#bccbb7] max-w-md leading-relaxed">
                      Experience the crisp lemon-lime energy of Sprite with every icy sip.
                    </p>
                    
                    {/* Floating context bubbles around text */}
                    <div className="absolute -top-16 -left-12 w-5 h-5 rounded-full bg-[#51e169]/40 blur-[0.5px] animate-[float_5s_ease-in-out_infinite] pointer-events-none"></div>
                    <div className="absolute top-[10%] -right-16 w-8 h-8 rounded-full bg-white/10 border border-white/20 blur-[1px] animate-[float_6s_ease-in-out_infinite] pointer-events-none"></div>
                    <div className="absolute top-[60%] -left-8 w-4 h-4 rounded-full bg-yellow-400/30 blur-[0.5px] animate-[float_4s_ease-in-out_infinite] pointer-events-none"></div>
                    <div className="absolute -bottom-10 left-[30%] w-6 h-6 rounded-full bg-[#51e169]/30 border border-[#51e169]/20 blur-[0.5px] animate-[float_7s_ease-in-out_infinite] pointer-events-none"></div>
                    <div className="absolute bottom-[20%] right-[-20px] w-3 h-3 rounded-full bg-white/30 blur-[0.5px] animate-[float_3s_ease-in-out_infinite] pointer-events-none"></div>
                    <div className="absolute top-[-40px] right-[40%] w-4 h-4 rounded-full bg-yellow-300/20 blur-[1px] animate-bounce-slow pointer-events-none"></div>
                  </div>
                  
                  <div className="flex flex-wrap gap-4 mt-2">
                    <button 
                      onClick={handleGetIceColdClick}
                      className="btn-glow text-[#003a0f] font-mono text-xs tracking-wider font-extrabold px-8 py-4 rounded-full flex items-center gap-2 active:scale-95 transition-transform"
                    >
                      <span>Get Ice Cold</span>
                      <span className="material-symbols-outlined text-base">water_drop</span>
                    </button>
                    
                    <button 
                      onClick={handleHearPopClick}
                      className="btn-ghost-glass text-[#e2e2e2] font-mono text-xs tracking-wider font-extrabold px-8 py-4 rounded-full flex items-center gap-2 hover:border-[#51e169]/40 active:scale-95 transition-transform"
                    >
                      <span className="material-symbols-outlined text-base icon-fill">play_circle</span>
                      <span>Hear the Pop</span>
                    </button>
                  </div>
                </div>

                <div className="md:col-span-6 h-[40vh] md:h-[80vh] relative z-10 flex justify-center items-center select-none">
                  {/* Glowing ambient radial light behind cursive text */}
                  <div className="absolute w-[80%] h-[80%] bg-[#00b140]/10 rounded-full blur-[100px] pointer-events-none" />
                  
                  {/* Large Cursive Sprite watermark */}
                  <div className="relative animate-float pointer-events-auto">
                    <span className="font-cursive text-7xl sm:text-8xl md:text-[8rem] lg:text-[10rem] font-bold bg-gradient-to-br from-white via-[#cae928] to-[#51e169] bg-clip-text text-transparent drop-shadow-[0_10px_35px_rgba(81,225,105,0.4)] select-none tracking-normal leading-none block -rotate-6 transform">
                      Sprite
                    </span>
                  </div>

                  <div className="absolute bottom-10 right-0 flex flex-col items-center gap-2 text-zinc-500 font-mono text-[9px] tracking-[0.3em] uppercase animate-pulse pointer-events-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#51e169]"></span>
                    <span>SCROLL DOWN</span>
                  </div>
                </div>

              </div>
            </section>

            {/* 2. FEATURES BENTO GRID (GSAP STAGGER FADE-UP) */}
            <section id="features-section" className="w-full max-w-[1440px] mx-auto px-6 md:px-20 py-24 relative z-20">
              <div className="mb-16 text-left">
                <span className="font-mono text-xs text-[#51e169] tracking-[0.2em] uppercase block mb-3 font-semibold">The Formula</span>
                <h2 className="font-headline text-3xl md:text-5xl font-black text-[#e2e2e2] uppercase">Engineered for Refreshment</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Card 1 */}
                <div className="bento-card glass-panel p-8 rounded-2xl glow-primary-hover group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#00b140]/10 rounded-full blur-[40px] group-hover:bg-[#00b140]/30 transition-colors"></div>
                  <span className="material-symbols-outlined text-[#51e169] text-4xl mb-6 block icon-fill">nutrition</span>
                  <h3 className="font-sans text-lg text-[#e2e2e2] font-semibold mb-3">Lemon-Lime Flavor</h3>
                  <p className="font-sans text-[#bccbb7] text-sm leading-relaxed">A precise balance of citrus notes delivering a crisp, unmistakable bite.</p>
                </div>
                
                {/* Card 2 */}
                <div className="bento-card glass-panel p-8 rounded-2xl glow-primary-hover group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#e0c700]/10 rounded-full blur-[40px] group-hover:bg-[#e0c700]/30 transition-colors"></div>
                  <span className="material-symbols-outlined text-[#e0c700] text-4xl mb-6 block icon-fill">tsunami</span>
                  <h3 className="font-sans text-lg text-[#e2e2e2] font-semibold mb-3">Extra Refreshing</h3>
                  <p className="font-sans text-[#bccbb7] text-sm leading-relaxed">Formulated to quench the deepest thirst with maximum carbonated efficiency.</p>
                </div>
                
                {/* Card 3 */}
                <div className="bento-card glass-panel p-8 rounded-2xl glow-primary-hover group relative overflow-hidden md:col-span-2 lg:col-span-1">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[40px] group-hover:bg-blue-500/30 transition-colors"></div>
                  <span className="material-symbols-outlined text-[#e2e2e2] text-4xl mb-6 block drop-shadow-[0_0_10px_rgba(255,255,255,0.4)]">ac_unit</span>
                  <h3 className="font-sans text-lg text-[#e2e2e2] font-semibold mb-3">Ice-Cold Feel</h3>
                  <p className="font-sans text-[#bccbb7] text-sm leading-relaxed">Best served at sub-zero temperatures for the ultimate throat-chilling throat kick.</p>
                </div>
                
                {/* Card 4 */}
                <div className="bento-card glass-panel p-8 rounded-2xl glow-primary-hover group relative overflow-hidden md:col-span-2 lg:col-span-1">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#51e169]/10 rounded-full blur-[40px] group-hover:bg-[#51e169]/30 transition-colors"></div>
                  <span className="material-symbols-outlined text-[#51e169] text-4xl mb-6 block">bubble_chart</span>
                  <h3 className="font-sans text-lg text-[#e2e2e2] font-semibold mb-3">Heavy Carbonation</h3>
                  <p className="font-sans text-[#bccbb7] text-sm leading-relaxed">Aggressive carbonation bubbles that dance on the tongue. Feel the absolute fizz.</p>
                </div>
              </div>
            </section>

            {/* 3. LEMON-LIME FRESHNESS SHOWCASE (PARALLAX + TEXT REVEAL) */}
            <section id="freshness-section" className="relative w-full py-40 overflow-hidden border-y border-white/5 my-12">
              <div className="absolute inset-0 bg-[#1a1c1c]/80 backdrop-blur-sm z-10"></div>
              
              {/* Parallax background image */}
              <div className="parallax-bg absolute inset-0 z-[-1] opacity-35 mix-blend-screen bg-cover bg-center h-[130%]" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDu3Cu6kX3m0wCQZ77WD8J8R-kQnvjltv6iWt_zOmDrsxHIURu5kFOFdMn6JXHZ_pPYL-fPx-9VWyKzc-8jDdktbMXFz9Gz_sT5TOTNwY62cGwVsYtB-xvh42NOg71brAS0L1ALXT26ZRiMfFEskyKd67Quv1QdvrUble_PnaJSed2Iu7lbNptgMMBr3U3ccvOrCBn2bcNesFkNW0skCvqZv-Fg6nAV_1OcNn3l57oDLxhJUp7Mc3024bB3pY8yf6apqRcu2CSof60')" }}></div>
              
              <div className="w-full max-w-[1440px] mx-auto px-6 md:px-20 relative z-20 text-center">
                <h2 className="font-headline text-4xl sm:text-6xl md:text-8xl font-black text-[#e2e2e2] mb-10 drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]">
                  <span className="text-reveal-container">
                    <span className="reveal-item">PURE. CITRUS.</span>
                  </span>
                  <span className="text-reveal-container">
                    <span className="reveal-item text-[#51e169] text-glow-lime">ENERGY.</span>
                  </span>
                </h2>
                
                <div className="w-full max-w-2xl mx-auto glass-panel p-6 md:p-8 rounded-full flex items-center justify-between shadow-2xl">
                  <div className="flex flex-col items-center gap-2 flex-1 hover:scale-105 transition-transform duration-300">
                    <span className="material-symbols-outlined text-[#51e169] text-2xl md:text-3xl">bolt</span>
                    <span className="font-mono text-[9px] md:text-xs text-[#bccbb7] font-bold uppercase tracking-wider">Intense</span>
                  </div>
                  <div className="h-8 w-px bg-white/20"></div>
                  <div className="flex flex-col items-center gap-2 flex-1 hover:scale-105 transition-transform duration-300">
                    <span className="material-symbols-outlined text-[#51e169] text-2xl md:text-3xl">grass</span>
                    <span className="font-mono text-[9px] md:text-xs text-[#bccbb7] font-bold uppercase tracking-wider">Natural Colors</span>
                  </div>
                  <div className="h-8 w-px bg-white/20"></div>
                  <div className="flex flex-col items-center gap-2 flex-1 hover:scale-105 transition-transform duration-300">
                    <span className="material-symbols-outlined text-[#51e169] text-2xl md:text-3xl">water_ec</span>
                    <span className="font-mono text-[9px] md:text-xs text-[#bccbb7] font-bold uppercase tracking-wider">Hydrating</span>
                  </div>
                </div>
              </div>
            </section>

            {/* 4. PRODUCT BENEFITS (CENTERED GRID - NO IMAGE) */}
            <section id="benefits-section" className="w-full max-w-[1440px] mx-auto px-6 md:px-20 py-24 relative z-20">
              <div className="max-w-3xl mx-auto text-center mb-16">
                <span className="font-mono text-xs text-[#51e169] tracking-[0.2em] uppercase block mb-3 font-semibold font-bold">Product Benefits</span>
                <h2 className="font-headline text-3xl md:text-5xl font-black text-[#e2e2e2] uppercase mb-6 leading-tight">
                  Unapologetic.<br className="sm:hidden" /> Transparent. <span className="text-[#51e169] text-glow-lime">Loud.</span>
                </h2>
                <p className="font-sans text-base md:text-lg text-[#bccbb7] leading-relaxed">
                  We don't do subtle. Sprite is for those who live out loud and demand a beverage that matches their intensity. Clear liquid, bold flavor, massive impact.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                <div className="benefit-item glass-panel p-8 rounded-2xl border-t-4 border-t-[#51e169] shadow-lg text-center flex flex-col items-center gap-4 hover:border-t-white transition-all duration-300">
                  <span className="material-symbols-outlined text-[#51e169] text-4xl icon-fill">verified</span>
                  <h4 className="font-headline text-[#e2e2e2] text-lg font-bold">Natural Extracts</h4>
                  <p className="font-sans text-[#bccbb7] text-xs leading-relaxed">100% naturally-sourced lemon and lime oils blended to perfection.</p>
                </div>
                
                <div className="benefit-item glass-panel p-8 rounded-2xl border-t-4 border-t-[#51e169] shadow-lg text-center flex flex-col items-center gap-4 hover:border-t-white transition-all duration-300">
                  <span className="material-symbols-outlined text-[#51e169] text-4xl icon-fill">recycling</span>
                  <h4 className="font-headline text-[#e2e2e2] text-lg font-bold">100% Recyclable</h4>
                  <p className="font-sans text-[#bccbb7] text-xs leading-relaxed">Packaged in fully sustainable and recyclable aluminum and glass containers.</p>
                </div>
                
                <div className="benefit-item glass-panel p-8 rounded-2xl border-t-4 border-t-[#51e169] shadow-lg text-center flex flex-col items-center gap-4 hover:border-t-white transition-all duration-300">
                  <span className="material-symbols-outlined text-[#51e169] text-4xl icon-fill">favorite</span>
                  <h4 className="font-headline text-[#e2e2e2] text-lg font-bold">Caffeine-Free</h4>
                  <p className="font-sans text-[#bccbb7] text-xs leading-relaxed">A pristine, refreshing chill with zero caffeine for anytime hydration.</p>
                </div>
              </div>
            </section>

            {/* 4. FLOATING BOTTLE SHOWCASE (INTERACTIVE MOUSE-TILT 3D PARALLAX + HOTSPOTS) */}
            <section 
              ref={showcaseContainerRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative w-full py-32 overflow-hidden border-t border-b border-white/5 bg-zinc-950/40 backdrop-blur-sm z-30"
            >
              {/* Parallax drifters behind showcase */}
              <div 
                className="absolute top-10 left-10 w-24 h-24 bg-[#51e169]/10 rounded-full blur-2xl pointer-events-none transition-transform duration-500"
                style={{ transform: `translate(${mousePos.x * -40}px, ${mousePos.y * -40}px)` }}
              />
              <div 
                className="absolute bottom-10 right-10 w-40 h-40 bg-yellow-400/5 rounded-full blur-3xl pointer-events-none transition-transform duration-500"
                style={{ transform: `translate(${mousePos.x * 30}px, ${mousePos.y * 30}px)` }}
              />

              <div className="max-w-[1440px] mx-auto px-6 md:px-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                
                {/* Showcase Details Card (Left) */}
                <div className="lg:col-span-5 flex flex-col justify-center text-left">
                  <span className="font-mono text-xs text-[#51e169] tracking-[0.2em] uppercase block mb-3 font-semibold">Interactive Lab</span>
                  <h2 className="font-headline text-3xl md:text-5xl font-black text-[#e2e2e2] uppercase mb-6 leading-tight">
                    Anatomy of<br/>the Crisp
                  </h2>
                  <p className="font-sans text-sm text-[#bccbb7] mb-8 leading-relaxed">
                    Hover over the container to tilt the perspective. Click or hover on the pulsing hotspots to reveal the premium components engineered into every bottle.
                  </p>

                  {/* Dynamic Hotspot Information Panel */}
                  <div className="glass-panel p-6 rounded-2xl border border-[#51e169]/30 transition-all duration-300 min-h-[160px] flex flex-col justify-center relative overflow-hidden shadow-xl">
                    <div className="absolute -right-8 -top-8 w-24 h-24 bg-[#51e169]/10 rounded-full blur-xl"></div>
                    <div className="relative z-10">
                      <span className="font-mono text-[10px] font-extrabold tracking-wider text-[#51e169] uppercase block mb-2">ACTIVE COMPONENT</span>
                      <h4 className="font-headline text-lg font-black text-white mb-2">{activeHotspot.title}</h4>
                      <p className="font-sans text-xs text-[#bccbb7] leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                  </div>
                </div>

                {/* Centered Floating Bottle with Parallax Tilt (Right) */}
                <div className="lg:col-span-7 h-[550px] relative flex items-center justify-center perspective-1000">
                  
                  {/* Floating Lime Slices & Ice Cubes Parallax Layers */}
                  {/* Layer 1: Left floating lime slice (moves opposite to mouse) */}
                  <div 
                    className="absolute left-[10%] top-[20%] w-24 h-24 z-10 pointer-events-none select-none opacity-80 transition-transform duration-300"
                    style={{ transform: `translate(${mousePos.x * -45}px, ${mousePos.y * -45}px)` }}
                  >
                    <svg viewBox="0 0 100 100" className="w-full h-full fill-yellow-400/80 drop-shadow-[0_10px_20px_rgba(202,233,40,0.3)]">
                      <circle cx="50" cy="50" r="45" stroke="#51e169" strokeWidth="4" />
                      <circle cx="50" cy="50" r="38" stroke="#cae928" strokeWidth="1" strokeDasharray="3,3" />
                      {Array.from({ length: 8 }).map((_, i) => (
                        <line key={i} x1="50" y1="50" x2={50 + 38 * Math.cos((i * Math.PI) / 4)} y2={50 + 38 * Math.sin((i * Math.PI) / 4)} stroke="#cae928" strokeWidth="2" />
                      ))}
                    </svg>
                  </div>

                  {/* Layer 2: Right floating lime slice (moves opposite to mouse) */}
                  <div 
                    className="absolute right-[10%] bottom-[20%] w-20 h-20 z-10 pointer-events-none select-none opacity-70 transition-transform duration-300"
                    style={{ transform: `translate(${mousePos.x * -35}px, ${mousePos.y * -35}px)` }}
                  >
                    <svg viewBox="0 0 100 100" className="w-full h-full fill-emerald-500/70 drop-shadow-[0_10px_20px_rgba(81,225,105,0.3)]">
                      <circle cx="50" cy="50" r="45" stroke="#ffffff" strokeWidth="3" />
                      <circle cx="50" cy="50" r="38" stroke="#51e169" strokeWidth="1.5" />
                      {Array.from({ length: 6 }).map((_, i) => (
                        <line key={i} x1="50" y1="50" x2={50 + 38 * Math.cos((i * Math.PI) / 3)} y2={50 + 38 * Math.sin((i * Math.PI) / 3)} stroke="#51e169" strokeWidth="1.5" />
                      ))}
                    </svg>
                  </div>

                  {/* Layer 3: Floating ice crystal cube (moves with mouse) */}
                  <div 
                    className="absolute right-[20%] top-[15%] w-12 h-12 bg-white/10 border border-white/20 rounded-lg backdrop-blur-[2px] z-10 pointer-events-none select-none rotate-12 transition-transform duration-300"
                    style={{ transform: `translate(${mousePos.x * 25}px, ${mousePos.y * 25}px) rotate(15deg)` }}
                  />

                  {/* Layer 4: Floating water droplet (moves with mouse) */}
                  <div 
                    className="absolute left-[25%] bottom-[15%] w-6 h-9 bg-gradient-to-b from-white/30 to-transparent border border-white/40 rounded-full z-10 pointer-events-none select-none opacity-80 transition-transform duration-300"
                    style={{ transform: `translate(${mousePos.x * 15}px, ${mousePos.y * 15}px) scale(0.8)` }}
                  />

                  {/* Centered Tilting Wrapper */}
                  <div 
                    className="relative w-[480px] h-[320px] max-w-full preserve-3d glass-panel p-2 rounded-3xl"
                    style={{
                      transform: `perspective(1000px) rotateY(${mousePos.x * 22}deg) rotateX(${mousePos.y * -22}deg)`,
                      transition: 'transform 0.15s ease-out',
                      willChange: 'transform'
                    }}
                  >
                    <img 
                      alt="Gen-Z Sprite Bus Commercial" 
                      className="showcase-bottle-img w-full h-full object-cover rounded-2xl filter drop-shadow-[0_20px_40px_rgba(0,177,64,0.35)] select-none" 
                      src="/bus_sprite_commercial.jpg"
                    />

                    {/* Interactive Hotspots Overlay */}
                    {HOTSPOTS.map((hotspot) => {
                      const isActive = activeHotspot.id === hotspot.id;
                      return (
                        <button
                          key={hotspot.id}
                          onClick={() => setActiveHotspot(hotspot)}
                          onMouseEnter={() => setActiveHotspot(hotspot)}
                          className="absolute w-6 h-6 rounded-full bg-[#51e169] text-white flex items-center justify-center z-30 cursor-pointer shadow-[0_0_15px_rgba(81,225,105,0.7)] group hotspot-pulse"
                          style={{
                            top: hotspot.top,
                            left: hotspot.left,
                            transform: "translate(-50%, -50%)"
                          }}
                        >
                          {/* Inner glowing dot */}
                          <div className={`w-2.5 h-2.5 rounded-full transition-transform duration-300 ${
                            isActive ? "bg-white scale-120" : "bg-[#00390f] group-hover:bg-white"
                          }`} />
                        </button>
                      );
                    })}
                  </div>

                </div>

              </div>
            </section>

            {/* 4. PRODUCT SHOWCASE / CHOOSE YOUR CHILL - UNCHANGED */}
            <section id="lineup" className="w-full max-w-[1440px] mx-auto px-6 md:px-20 py-24 relative">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6 text-left">
                <div>
                  <span className="font-mono text-xs text-[#51e169] tracking-[0.2em] uppercase block mb-3 font-semibold">The Lineup</span>
                  <h2 className="font-headline text-3xl md:text-5xl font-black text-[#e2e2e2]">Choose Your Chill</h2>
                </div>
                <button 
                  onClick={() => {
                    const el = document.getElementById("lineup");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="text-[#51e169] font-mono text-xs font-bold tracking-widest flex items-center gap-2 hover:text-[#70ff82] transition-colors"
                >
                  View All Products <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Product Card 1: Original Sprite */}
                <div 
                  onClick={() => setActiveFlavor("original")}
                  className={`glass-panel rounded-2xl p-8 flex flex-col justify-between items-center relative group overflow-hidden h-[480px] cursor-pointer transition-all duration-300 border-2 ${
                    activeFlavor === "original" ? "border-[#51e169]" : "border-white/10 hover:border-white/20"
                  } ${cardFlash ? "card-flash-active" : ""}`}
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#00b140]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0"></div>
                  
                  <div className="relative z-10 flex-1 flex items-center justify-center w-full">
                    <div className="absolute w-44 h-44 bg-[#51e169]/20 rounded-full blur-[30px] group-hover:scale-125 transition-transform duration-700"></div>
                    <img 
                      alt="Original Sprite Can" 
                      className="h-64 object-contain transform group-hover:scale-105 group-hover:rotate-[-4deg] transition-all duration-500 filter drop-shadow-2xl" 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDO4nV7U3zei82MH0V9o43dEe6O1xR502lxGuKbpwQsCt1Kkpmr_7etzYFtIDKjTEdcP6Dtah2eR0cCDBGCFKS6sss8EeT5E01d2vgTxZnix-5Alf1-7BxvnK9yvR1FhVxj2ZzkXPcVVlx5PjeP0xKDlEZjCDC88HRB29vCLB6-LTerwI_iHSFCwCCf5-8fu1_oeCiwQ6HEwpUAS6NFaPaDrTois2eYCRZhH1cuk69paSMVJNndFjPQTtc5a3FFRsBYwXW17Q5NXtU"
                      style={{ clipPath: "inset(5% 25% 5% 25%)" }} 
                    />
                  </div>
                  
                  <div className="relative z-10 w-full text-center mt-4">
                    <h3 className="font-headline text-[#e2e2e2] text-xl font-bold mb-1">Original Sprite</h3>
                    <p className="font-sans text-[#bccbb7] text-xs mb-5">The classic lemon-lime crisp hit.</p>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart("original");
                      }}
                      className="w-full btn-ghost-glass py-3 rounded-xl font-mono text-xs font-bold text-[#e2e2e2] hover:text-[#51e169] group-hover:bg-[#51e169]/10 transition-colors"
                    >
                      Quick Add
                    </button>
                  </div>
                </div>

                {/* Product Card 2: Sprite 500ml */}
                <div 
                  onClick={() => setActiveFlavor("cherry")}
                  className={`glass-panel rounded-2xl p-8 flex flex-col justify-between items-center relative group overflow-hidden h-[480px] cursor-pointer transition-all duration-300 border-2 ${
                    activeFlavor === "cherry" ? "border-yellow-400" : "border-white/10 hover:border-white/20"
                  } ${cardFlash ? "card-flash-active" : ""}`}
                >
                  <div className="absolute top-4 left-4 bg-[#51e169] text-[#00390f] px-3 py-1 rounded-full font-mono text-[9px] font-black uppercase tracking-wider z-20 shadow-md">Featured Pack</div>
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-yellow-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0"></div>
                  
                  <div className="relative z-10 flex-1 flex items-center justify-center w-full">
                    <div className="absolute w-44 h-44 bg-yellow-400/20 rounded-full blur-[35px] group-hover:scale-125 transition-transform duration-700"></div>
                    <img 
                      alt="Sprite Bottle Splash" 
                      className="h-72 object-contain transform group-hover:scale-105 group-hover:rotate-[4deg] transition-all duration-500 filter drop-shadow-[0_20px_40px_rgba(0,177,64,0.3)]" 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDO4nV7U3zei82MH0V9o43dEe6O1xR502lxGuKbpwQsCt1Kkpmr_7etzYFtIDKjTEdcP6Dtah2eR0cCDBGCFKS6sss8EeT5E01d2vgTxZnix-5Alf1-7BxvnK9yvR1FhVxj2ZzkXPcVVlx5PjeP0xKDlEZjCDC88HRB29vCLB6-LTerwI_iHSFCwCCf5-8fu1_oeCiwQ6HEwpUAS6NFaPaDrTois2eYCRZhH1cuk69paSMVJNndFjPQTtc5a3FFRsBYwXW17Q5NXtU"
                    />
                  </div>
                  
                  <div className="relative z-10 w-full text-center mt-4">
                    <h3 className="font-headline text-[#e2e2e2] text-xl font-bold mb-1">Sprite 500ml Bottle</h3>
                    <p className="font-sans text-[#bccbb7] text-xs mb-5">Perfect for deep, cold hydration.</p>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart("cherry");
                      }}
                      className="w-full btn-glow py-3 rounded-xl font-mono text-xs font-bold text-[#003a0f]"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>

                {/* Product Card 3: Sprite Zero Sugar */}
                <div 
                  onClick={() => setActiveFlavor("zero")}
                  className={`glass-panel rounded-2xl p-8 flex flex-col justify-between items-center relative group overflow-hidden h-[480px] cursor-pointer transition-all duration-300 border-2 ${
                    activeFlavor === "zero" ? "border-blue-500" : "border-white/10 hover:border-white/20"
                  } ${cardFlash ? "card-flash-active" : ""}`}
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0"></div>
                  
                  <div className="relative z-10 flex-1 flex items-center justify-center w-full">
                    <div className="absolute w-44 h-44 bg-blue-500/20 rounded-full blur-[30px] group-hover:scale-125 transition-transform duration-700"></div>
                    <img 
                      alt="Sprite Zero Sugar Can" 
                      className="h-64 object-contain transform group-hover:scale-105 group-hover:rotate-[-4deg] transition-all duration-500 filter drop-shadow-2xl grayscale-[35%]" 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDO4nV7U3zei82MH0V9o43dEe6O1xR502lxGuKbpwQsCt1Kkpmr_7etzYFtIDKjTEdcP6Dtah2eR0cCDBGCFKS6sss8EeT5E01d2vgTxZnix-5Alf1-7BxvnK9yvR1FhVxj2ZzkXPcVVlx5PjeP0xKDlEZjCDC88HRB29vCLB6-LTerwI_iHSFCwCCf5-8fu1_oeCiwQ6HEwpUAS6NFaPaDrTois2eYCRZhH1cuk69paSMVJNndFjPQTtc5a3FFRsBYwXW17Q5NXtU"
                      style={{ clipPath: "inset(5% 25% 5% 25%)" }} 
                    />
                  </div>
                  
                  <div className="relative z-10 w-full text-center mt-4">
                    <h3 className="font-headline text-[#e2e2e2] text-xl font-bold mb-1">Sprite Zero Sugar</h3>
                    <p className="font-sans text-[#bccbb7] text-xs mb-5">Zero calories. Sub-zero crunch vibe.</p>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart("zero");
                      }}
                      className="w-full btn-ghost-glass py-3 rounded-xl font-mono text-xs font-bold text-[#e2e2e2] hover:text-blue-400 group-hover:bg-blue-500/10 transition-colors"
                    >
                      Quick Add
                    </button>
                  </div>
                </div>

              </div>
            </section>

            {/* 5. TESTIMONIALS (3D CARD SWEEPS ON ENTRANCE) */}
            <section id="testimonials-section" className="w-full max-w-[1440px] mx-auto px-6 md:px-20 py-24 relative">
              <h2 className="font-headline text-3xl md:text-5xl font-black text-[#e2e2e2] text-center mb-16 uppercase">The Verdict</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Testimonial Card 1 */}
                <div className="testimonial-card glass-panel p-8 rounded-2xl relative text-left flex flex-col justify-between h-64 shadow-xl">
                  <span className="material-symbols-outlined text-[#51e169] opacity-10 text-6xl absolute top-4 right-4 font-black">format_quote</span>
                  
                  <div>
                    <div className="flex gap-0.5 text-[#ffe31c] mb-4">
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                    </div>
                    <p className="font-sans text-sm md:text-base text-[#e2e2e2] italic leading-relaxed">
                      "Nothing hits harder on a hot day. The crispness is unmatched. It's the only soda I drink."
                    </p>
                  </div>

                  <div className="flex items-center gap-4 border-t border-white/5 pt-4 mt-4">
                    <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center font-mono font-black text-xs text-[#51e169]">J</div>
                    <div>
                      <p className="font-sans text-xs text-[#e2e2e2] font-semibold">Jordan T.</p>
                      <p className="font-mono text-[9px] text-[#bccbb7] uppercase tracking-wider">Verified Buyer</p>
                    </div>
                  </div>
                </div>

                {/* Testimonial Card 2 (Featured elevation) */}
                <div className="testimonial-card glass-panel p-8 rounded-2xl relative border-[#51e169]/30 glow-primary md:-translate-y-4 text-left flex flex-col justify-between h-64 shadow-2xl">
                  <span className="material-symbols-outlined text-[#51e169] opacity-15 text-6xl absolute top-4 right-4 font-black">format_quote</span>
                  
                  <div>
                    <div className="flex gap-0.5 text-[#ffe31c] mb-4">
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                    </div>
                    <p className="font-sans text-sm md:text-base text-[#e2e2e2] italic leading-relaxed">
                      "The carbonation level is perfect. It's aggressive in the best way possible. Truly obeys my thirst."
                    </p>
                  </div>

                  <div className="flex items-center gap-4 border-t border-[#51e169]/10 pt-4 mt-4">
                    <div className="w-9 h-9 rounded-full bg-[#51e169]/20 flex items-center justify-center font-mono font-black text-xs text-[#51e169]">M</div>
                    <div>
                      <p className="font-sans text-xs text-[#e2e2e2] font-semibold">Maya R.</p>
                      <p className="font-mono text-[9px] text-[#bccbb7] uppercase tracking-wider">Verified Buyer</p>
                    </div>
                  </div>
                </div>

                {/* Testimonial Card 3 */}
                <div className="testimonial-card glass-panel p-8 rounded-2xl relative text-left flex flex-col justify-between h-64 shadow-xl">
                  <span className="material-symbols-outlined text-[#51e169] opacity-10 text-6xl absolute top-4 right-4 font-black">format_quote</span>
                  
                  <div>
                    <div className="flex gap-0.5 text-[#ffe31c] mb-4">
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                      <span className="material-symbols-outlined icon-fill text-lg">star</span>
                      <span className="material-symbols-outlined text-lg">star_half</span>
                    </div>
                    <p className="font-sans text-sm md:text-base text-[#e2e2e2] italic leading-relaxed">
                      "Always ice cold, always refreshing. The citrus bite is what keeps me coming back every single day."
                    </p>
                  </div>

                  <div className="flex items-center gap-4 border-t border-white/5 pt-4 mt-4">
                    <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center font-mono font-black text-xs text-[#51e169]">E</div>
                    <div>
                      <p className="font-sans text-xs text-[#e2e2e2] font-semibold">Eli K.</p>
                      <p className="font-mono text-[9px] text-[#bccbb7] uppercase tracking-wider">Verified Buyer</p>
                    </div>
                  </div>
                </div>

              </div>
            </section>

            {/* 6. CTA SECTION (EXPANDING GLOW + LIQUID TEXT REVEAL) */}
            <section id="cta-section" className="w-full max-w-4xl mx-auto px-6 md:px-20 py-28 text-center relative z-30">
              <div className="cta-glow-element absolute inset-0 bg-[#51e169]/5 blur-[120px] rounded-full z-[-1] origin-center"></div>
              
              <div>
                <h2 className="font-headline text-4xl sm:text-6xl md:text-7xl font-black mb-6 uppercase tracking-tighter liquid-text">
                  Taste the Ultimate<br/>
                  Refreshment
                </h2>
                
                <p className="font-sans text-[#bccbb7] text-base md:text-lg mb-10 max-w-xl mx-auto font-medium">
                  Don't wait. Experience the intense, crisp lemon-lime flavor today. Stock up and stay chill.
                </p>
                
                 <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <button 
                    onClick={() => addToCart(activeFlavor)}
                    className="btn-glow text-[#003a0f] font-mono text-sm tracking-widest font-extrabold px-12 py-5 rounded-full flex items-center justify-center gap-2 active:scale-95 transition-transform"
                  >
                    <span>Order Now</span>
                    <span className="material-symbols-outlined text-lg">shopping_cart</span>
                  </button>
                  
                  <button 
                    className="btn-ghost-glass text-[#e2e2e2] font-mono text-sm tracking-widest font-extrabold px-12 py-5 rounded-full flex items-center justify-center gap-2 hover:border-[#51e169]/40 active:scale-95 transition-transform"
                  >
                    <span>Find a Store</span>
                    <span className="material-symbols-outlined text-lg">location_on</span>
                  </button>
                </div>
              </div>
            </section>

          </div>

          {/* 7. FOOTER */}
          <footer id="footer" className="bg-[#0c0f0f] text-[#aef2bb] font-sans w-full pt-20 pb-10 border-t border-emerald-500/20 shadow-[0_-10px_35px_rgba(81,225,105,0.06)] px-6 md:px-20 max-w-[1440px] mx-auto z-25 relative overflow-hidden">
            {/* Ambient bubble particles in footer */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
              <div className="absolute bottom-4 left-[15%] w-3 h-3 rounded-full bg-[#51e169]/30 blur-[0.5px] animate-[float_5s_ease-in-out_infinite]" />
              <div className="absolute top-6 right-[25%] w-2 h-2 rounded-full bg-white/20 blur-[0.5px] animate-[float_4s_ease-in-out_infinite]" />
              <div className="absolute bottom-12 right-[20%] w-4 h-4 rounded-full bg-yellow-400/20 blur-[1px] animate-[float_6s_ease-in-out_infinite]" />
              <div className="absolute top-12 left-[40%] w-2.5 h-2.5 rounded-full bg-[#51e169]/20 border border-[#51e169]/10 blur-[0.5px] animate-[float_7s_ease-in-out_infinite]" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-white/5 relative z-10">
              {/* Column 1: Brand Info */}
              <div className="md:col-span-4 flex flex-col items-center md:items-start text-center md:text-left gap-4">
                <a className="flex-shrink-0 cursor-pointer select-none" onClick={() => scrollToSection("top")}>
                  <span className="font-cursive text-5xl font-bold bg-gradient-to-r from-white via-[#cae928] to-[#51e169] bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(81,225,105,0.3)]">
                    Sprite
                  </span>
                </a>
                <p className="font-mono text-zinc-500 text-[10px] tracking-[0.25em] uppercase font-bold mt-1">
                  Refresh Your World
                </p>
                <p className="font-sans text-[#bccbb7] text-xs max-w-xs mt-2 leading-relaxed">
                  Clear liquid, intense lemon-lime crunch, absolute chill. Unleash the ultimate refreshment in every drop.
                </p>
                
                {/* Social Media Icons */}
                <div className="flex gap-4 mt-4">
                  {/* Instagram */}
                  <a href="#" className="w-8 h-8 rounded-full border border-zinc-800 bg-zinc-900/40 flex items-center justify-center text-zinc-400 hover:text-[#51e169] hover:border-[#51e169]/50 hover:scale-110 hover:shadow-[0_0_15px_rgba(81,225,105,0.2)] transition-all duration-300" title="Instagram">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051C.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                    </svg>
                  </a>

                  {/* X/Twitter */}
                  <a href="#" className="w-8 h-8 rounded-full border border-zinc-800 bg-zinc-900/40 flex items-center justify-center text-zinc-400 hover:text-[#51e169] hover:border-[#51e169]/50 hover:scale-110 hover:shadow-[0_0_15px_rgba(81,225,105,0.2)] transition-all duration-300" title="X (Twitter)">
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>

                  {/* YouTube */}
                  <a href="#" className="w-8 h-8 rounded-full border border-zinc-800 bg-zinc-900/40 flex items-center justify-center text-zinc-400 hover:text-[#51e169] hover:border-[#51e169]/50 hover:scale-110 hover:shadow-[0_0_15px_rgba(81,225,105,0.2)] transition-all duration-300" title="YouTube">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.163a3.003 3.003 0 00-2.11-2.11C19.518 3.545 12 3.545 12 3.545s-7.518 0-9.388.507a3.003 3.003 0 00-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 002.11 2.11c1.87.507 9.388.507 9.388.507s7.518 0 9.388-.507a3.003 3.003 0 002.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  </a>

                  {/* TikTok */}
                  <a href="#" className="w-8 h-8 rounded-full border border-zinc-800 bg-zinc-900/40 flex items-center justify-center text-zinc-400 hover:text-[#51e169] hover:border-[#51e169]/50 hover:scale-110 hover:shadow-[0_0_15px_rgba(81,225,105,0.2)] transition-all duration-300" title="TikTok">
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M12.525.02c1.31-.032 2.501.087 3.57.348v5.022a7.19 7.19 0 01-2.456-.746c-.07-.039-.147-.078-.224-.117-.078-.039-.14-.071-.186-.098v7.07a6.295 6.295 0 01-2.073 4.698 6.43 6.43 0 01-4.708 1.942 6.55 6.55 0 01-6.529-6.536A6.527 6.527 0 016.48 5.084c.333-.038.68-.054 1.036-.054.496 0 .976.039 1.432.11v4.86c-.44-.126-.902-.19-1.385-.19a2.535 2.535 0 00-2.54 2.545 2.532 2.532 0 002.54 2.535 2.536 2.536 0 002.54-2.535V0h4.422zm4.354 5.642a6.762 6.762 0 004.819 1.949v4.209a10.978 10.978 0 01-4.819-2.036V5.662z" />
                    </svg>
                  </a>
                </div>
              </div>

              {/* Column 2: Navigation Links */}
              <div className="md:col-span-4 flex flex-col items-center md:items-start text-center md:text-left gap-4">
                <h4 className="font-mono text-[10px] tracking-widest text-[#51e169] uppercase font-bold mb-2">Explore</h4>
                <div className="grid grid-cols-2 gap-x-12 gap-y-3 font-mono text-[10px] tracking-wider font-semibold text-[#bccbb7]">
                  <a onClick={() => scrollToSection("freshness-section")} className="relative pb-1 hover:text-[#51e169] transition-colors cursor-pointer group w-fit">
                    Chill
                    <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#51e169] scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                  </a>
                  <a onClick={() => scrollToSection("benefits-section")} className="relative pb-1 hover:text-[#51e169] transition-colors cursor-pointer group w-fit">
                    Culture
                    <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#51e169] scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                  </a>
                  <a onClick={() => scrollToSection("lineup")} className="relative pb-1 hover:text-[#51e169] transition-colors cursor-pointer group w-fit">
                    Flavor
                    <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#51e169] scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                  </a>
                  <a onClick={() => scrollToSection("footer")} className="relative pb-1 hover:text-[#51e169] transition-colors cursor-pointer group w-fit">
                    Sustainability
                    <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#51e169] scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                  </a>
                </div>
              </div>

              {/* Column 3: Legal & Resources */}
              <div className="md:col-span-4 flex flex-col items-center md:items-start text-center md:text-left gap-4">
                <h4 className="font-mono text-[10px] tracking-widest text-[#51e169] uppercase font-bold mb-2">Info</h4>
                <div className="flex flex-col gap-3 font-mono text-[10px] tracking-wider font-semibold text-[#bccbb7] w-fit">
                  <a href="#" className="relative pb-1 hover:text-[#51e169] transition-colors group w-fit">
                    Privacy Policy
                    <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#51e169] scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                  </a>
                  <a href="#" className="relative pb-1 hover:text-[#51e169] transition-colors group w-fit">
                    Terms of Service
                    <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#51e169] scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                  </a>
                  <a href="#" className="relative pb-1 hover:text-[#51e169] transition-colors group w-fit">
                    Sustainability Report
                    <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#51e169] scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                  </a>
                  <a href="#" className="relative pb-1 hover:text-[#51e169] transition-colors group w-fit">
                    Press Kit
                    <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#51e169] scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                  </a>
                </div>
              </div>
            </div>

            {/* Footer Copyright Row */}
            <div className="pt-8 flex flex-col md:flex-row justify-between items-center text-zinc-500 font-mono text-[9px] tracking-wider relative z-10 gap-4">
              <div>
                © 2026 Sprite. OBEY YOUR THIRST.
              </div>
              <div className="flex gap-1.5 items-center uppercase tracking-widest text-[8px] font-black text-zinc-600">
                <span>Designed for</span>
                <span className="text-[#51e169]">Absolute Chill</span>
              </div>
            </div>
          </footer>

          {/* Cart Slide-out Drawer Overlay Background */}
          {cartOpen && (
            <div 
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] transition-opacity duration-300"
            />
          )}

          {/* Cart Slide-out Drawer Panel */}
          <div 
            className={`fixed top-0 right-0 h-full w-full sm:w-[450px] bg-[#121414]/95 backdrop-blur-2xl border-l border-white/10 z-[100] shadow-2xl flex flex-col transition-transform duration-500 ease-out transform ${
              cartOpen ? "translate-x-0" : "translate-x-full"
            }`}
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#51e169] text-2xl">shopping_cart</span>
                <h3 className="font-headline font-black text-xl text-white uppercase tracking-wider">Your Cart</h3>
              </div>
              <button 
                onClick={() => setCartOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                title="Close Cart"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Drawer Content (Cart Items List) */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 cart-scroll">
              {cart.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
                  <span className="material-symbols-outlined text-zinc-600 text-6xl animate-bounce">shopping_bag</span>
                  <div>
                    <h4 className="font-headline font-bold text-[#e2e2e2] text-lg mb-1">Your cart is empty</h4>
                    <p className="font-sans text-xs text-[#bccbb7] max-w-[240px]">Fill it with the ultimate crisp lemon-lime chill!</p>
                  </div>
                  <button 
                    onClick={() => {
                      setCartOpen(false);
                      scrollToSection("lineup");
                      setCardFlash(true);
                      setTimeout(() => setCardFlash(false), 2000);
                    }}
                    className="btn-glow text-[#003a0f] font-mono text-[10px] tracking-wider font-extrabold px-6 py-3 rounded-full mt-2"
                  >
                    Shop Flavors
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="glass-panel p-4 rounded-xl flex gap-4 items-center border border-white/5 relative group overflow-hidden">
                    {/* Tiny glow theme in card bg */}
                    <div 
                      className="absolute -right-4 -bottom-4 w-16 h-16 rounded-full blur-xl opacity-20 pointer-events-none"
                      style={{ backgroundColor: item.themeColor }}
                    />
                    
                    <div className="w-16 h-16 bg-white/5 rounded-lg flex items-center justify-center p-1 flex-shrink-0">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="h-full object-contain filter drop-shadow-md"
                        style={item.clipPath ? { clipPath: item.clipPath } : {}}
                      />
                    </div>

                    <div className="flex-1 min-w-0 text-left">
                      <h4 className="font-headline font-bold text-sm text-white truncate">{item.name}</h4>
                      <p className="font-mono text-xs text-[#51e169] mt-0.5">${(item.price * item.quantity).toFixed(2)}</p>
                      
                      {/* Quantity Selector */}
                      <div className="flex items-center gap-3 mt-3">
                        <button 
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-6 h-6 rounded-full border border-zinc-700/60 bg-zinc-900/40 text-white flex items-center justify-center hover:border-[#51e169]/40 hover:text-[#51e169] transition-all text-sm font-bold"
                          title="Decrease quantity"
                        >
                          -
                        </button>
                        <span className="font-mono text-xs font-bold text-white w-4 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-6 h-6 rounded-full border border-zinc-700/60 bg-zinc-900/40 text-white flex items-center justify-center hover:border-[#51e169]/40 hover:text-[#51e169] transition-all text-sm font-bold"
                          title="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="p-2 text-zinc-500 hover:text-red-400 transition-colors flex-shrink-0"
                      title="Remove item"
                    >
                      <span className="material-symbols-outlined text-lg">delete</span>
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Drawer Footer */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-white/10 bg-[#0c0f0f]/60 backdrop-blur flex flex-col gap-4">
                <div className="flex justify-between items-center font-mono text-sm">
                  <span className="text-[#bccbb7] uppercase tracking-wider">Subtotal</span>
                  <span className="text-white font-extrabold text-lg">
                    ${cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}
                  </span>
                </div>
                
                <button 
                  onClick={handleCheckout}
                  disabled={isCheckingOut}
                  className="w-full btn-glow text-[#003a0f] font-mono text-xs tracking-widest font-extrabold py-4 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-50 disabled:scale-100"
                >
                  {isCheckingOut ? (
                    <>
                      <div className="w-4 h-4 border-2 border-[#003a0f] border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <span>Secure Checkout</span>
                      <span className="material-symbols-outlined text-base">lock</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Checkout Success Modal */}
          {checkoutSuccess && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[110] flex items-center justify-center p-4">
              <div 
                className="glass-panel w-full max-w-md p-8 rounded-3xl text-center relative overflow-hidden border border-[#51e169]/30 shadow-2xl animate-[hotspot-pulse-anim_3s_infinite]"
              >
                {/* Floating green glow bubbles behind checkout success card */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-[#00b140]/20 rounded-full blur-[80px] pointer-events-none -z-10" />

                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 bg-[#51e169]/20 rounded-full flex items-center justify-center border border-[#51e169] text-[#51e169] animate-[float_4s_ease-in-out_infinite]">
                    <span className="material-symbols-outlined text-4xl icon-fill">check_circle</span>
                  </div>

                  <h3 className="font-headline font-black text-2xl text-white uppercase tracking-wider mt-2">Order Confirmed!</h3>
                  <p className="font-sans text-sm text-[#bccbb7] leading-relaxed max-w-sm">
                    Your crisp, ice-cold refreshment is being packed. Prepare to obey your thirst in minutes!
                  </p>

                  <div className="w-full border-t border-b border-white/10 my-4 py-4 flex flex-col gap-2 font-mono text-xs text-left">
                    <div className="flex justify-between">
                      <span className="text-[#bccbb7]">Status:</span>
                      <span className="text-[#51e169] font-bold">Shipped via Ice-Truck</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#bccbb7]">Order ID:</span>
                      <span className="text-white">#SP-{Math.floor(100000 + Math.random() * 900000)}</span>
                    </div>
                  </div>

                  <button 
                    onClick={clearCart}
                    className="btn-glow text-[#003a0f] font-mono text-xs tracking-widest font-extrabold px-10 py-4 rounded-full active:scale-95 transition-transform"
                  >
                    Awesome
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </>
  );
}
