import React, { useEffect, useRef, useState } from 'react';
import { Product } from '../types';
import { Compass, Sparkles, RefreshCw, ZoomIn, Info, Eye, EyeOff } from 'lucide-react';

interface InteractiveViewer3DProps {
  activeProduct?: Product;
  onAddToBag?: (product: Product, size: string) => void;
}

interface Hotspot {
  id: string;
  x: number; // percentage from left
  y: number; // percentage from top
  title: string;
  description: string;
}

const productHotspots: Record<string, Hotspot[]> = {
  'cargo-jkt-01': [
    { id: 'h1', x: 28, y: 32, title: 'Japanese Cordura Body', description: 'High-density abrasion-resistant Cordura weave engineered for maximum protection.' },
    { id: 'h2', x: 74, y: 48, title: 'Tactical Cargo Harness', description: 'Webbed nylon adjustable military straps crafted to expand utility options.' },
    { id: 'h3', x: 48, y: 76, title: 'Anatomical Segmented Elbows', description: 'Pre-curved panels offer complete zero-resistance arm movement.' }
  ],
  'pant-03-ash': [
    { id: 'h1', x: 50, y: 30, title: '480GSM Cotton Weave', description: 'Substantial organic heavy loops provide dynamic structural drape.' },
    { id: 'h2', x: 24, y: 55, title: 'Bellows Expansion Pockets', description: 'Deep cargo pockets with metal tensioners collapse completely flat when empty.' }
  ],
  'heavy-tee': [
    { id: 'h1', x: 50, y: 35, title: 'Subtle Embossed Logo', description: 'High-contrast thermal press logo creates a premium, stealth-luxury aesthetic.' },
    { id: 'h2', x: 70, y: 45, title: 'Double-Stitched Collar', description: 'Thick, warpless ribbed neckline guarantees form retention across heavy washes.' }
  ],
  'parka-mod-01': [
    { id: 'h1', x: 50, y: 16, title: 'Integrated Storm Hood', description: 'Includes built-in washable neoprene cowl mask for heavy weather sealing.' },
    { id: 'h2', x: 50, y: 42, title: 'Aquaguard Waterproof Zips', description: 'YKK polyurethane-coated zipper tracks seal precipitation completely.' },
    { id: 'h3', x: 30, y: 65, title: '3-Layer Gore-Tex Shell', description: 'Highly breathable laminated structure enables robust wind and body venting.' }
  ],
  'utility-vest': [
    { id: 'h1', x: 50, y: 36, title: 'Ballistic Nylon MOLLE Rails', description: 'Heavyweight webbed system enables mounting of modular pouches.' },
    { id: 'h2', x: 72, y: 58, title: 'Rear Gear Envelope', description: 'Extra flat-lay compartment crafted specifically for documents or tablets.' }
  ],
  'sculpt-hoodie': [
    { id: 'h1', x: 50, y: 18, title: 'Architectural Fitted Hood', description: 'Double-lined premium fabric engineered to hold its majestic shape.' },
    { id: 'h2', x: 68, y: 68, title: 'Forward-Concealed Pockets', description: 'Invisible YKK zippers recessed in biomechanically rotated side seams.' }
  ],
  'gravity-parka-01': [
    { id: 'h1', x: 42, y: 30, title: 'Diamond Ripstop Grid', description: 'Highly resilient technical pattern designed to block wind and resist tears.' },
    { id: 'h2', x: 58, y: 62, title: 'Thermal Climate Baffling', description: 'Quilted inside insulation layers easily detach to simplify layering.' }
  ],
  'utility-belt-tactical': [
    { id: 'h1', x: 50, y: 48, title: 'Cobra Tension Buckle', description: 'Anti-corrosive quick-release anodized military alloy lock mechanism.' },
    { id: 'h2', x: 30, y: 52, title: 'Aviation-Spec Nylon Stripe', description: 'Premium linear strength build handles custom modular tool weights.' }
  ]
};

export default function InteractiveViewer3D({
  activeProduct,
  onAddToBag
}: InteractiveViewer3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const reflectionCardRef = useRef<HTMLDivElement | null>(null);
  const reflectionGlareRef = useRef<HTMLDivElement | null>(null);

  // States
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1.2);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [hoveredHotspot, setHoveredHotspot] = useState<string | null>(null);
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);

  // Dynamic coordinates tracking
  const rotRef = useRef<{ x: number; y: number }>({ x: -0.1, y: 0.8 });
  const isDraggingRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Smooth angle presets target lerp
  const targetRotRef = useRef<{ x: number; y: number } | null>(null);

  // Current active asset model name
  const modelType = activeProduct?.interactiveModel || 'sculpture';
  const hotspotsList = activeProduct ? (productHotspots[activeProduct.id] || []) : [];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrameId = 0;

    // Track frame size
    let width = canvas.width;
    let height = canvas.height;

    const handleResize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        width = parent.clientWidth;
        height = parent.clientHeight;
        canvas.width = width;
        canvas.height = height;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    const rotationSpeed = 0.005;
    const tick = () => {
      // Smoothly interpolate towards target angle presets if one is active
      if (targetRotRef.current) {
        const dx = targetRotRef.current.x - rotRef.current.x;
        const dy = targetRotRef.current.y - rotRef.current.y;
        
        // Normalize rotation angle wrapping
        let diffY = ((dy + Math.PI) % (Math.PI * 2));
        if (diffY < 0) diffY += Math.PI * 2;
        diffY -= Math.PI;

        rotRef.current.x += dx * 0.12;
        rotRef.current.y += diffY * 0.12;

        if (Math.abs(dx) < 0.002 && Math.abs(diffY) < 0.002) {
          rotRef.current.x = targetRotRef.current.x;
          rotRef.current.y = targetRotRef.current.y;
          targetRotRef.current = null;
        }
      } else if (isRotating && !isDraggingRef.current) {
        rotRef.current.y += rotationSpeed;
      }

      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;

      // Draw isometric floor blueprint tactical grid
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.07)';
      ctx.lineWidth = 1;
      const spacingValue = 40;

      for (let i = -8; i <= 8; i++) {
        // slant 1
        const x1 = centerX + (i * spacingValue) - (10 * spacingValue);
        const y1 = (centerY + 100) + (i * spacingValue * 0.4) + (10 * spacingValue * 0.4);
        const x2 = centerX + (i * spacingValue) + (10 * spacingValue);
        const y2 = (centerY + 100) + (i * spacingValue * 0.4) - (10 * spacingValue * 0.4);
        
        ctx.beginPath();
        ctx.moveTo(x1, y1 - 44 * zoom);
        ctx.lineTo(x2, y2 - 44 * zoom);
        ctx.stroke();

        // slant 2
        const xa = centerX - (10 * spacingValue) + (i * spacingValue);
        const ya = (centerY + 100) + (10 * spacingValue * 0.4) - (i * spacingValue * 0.4);
        const xb = centerX + (10 * spacingValue) + (i * spacingValue);
        const yb = (centerY + 100) - (10 * spacingValue * 0.4) + (i * spacingValue * 0.4);

        ctx.beginPath();
        ctx.moveTo(xa, ya - 44 * zoom);
        ctx.lineTo(xb, yb - 44 * zoom);
        ctx.stroke();
      }

      // Draw dynamic ground light pool (realism lighting enhancement)
      const floorGlow = ctx.createRadialGradient(centerX, centerY + 120, 0, centerX, centerY + 120, 260 * zoom);
      const pulseInt = 0.15 + Math.sin(Date.now() * 0.003) * 0.02;
      floorGlow.addColorStop(0, `rgba(59, 130, 246, ${pulseInt})`);
      floorGlow.addColorStop(0.5, `rgba(30, 58, 138, ${pulseInt * 0.45})`);
      floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      
      ctx.fillStyle = floorGlow;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY + 120, 260 * zoom, 90 * zoom, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw elegant coordinate radar rings underneath the floating holographic card
      ctx.strokeStyle = 'rgba(30, 58, 138, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY + 120, 160 * zoom, 55 * zoom, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(59, 130, 246, 0.12)';
      ctx.beginPath();
      ctx.ellipse(centerX, centerY + 120, 220 * zoom, 75 * zoom, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Clean, premium design details on HUD
      ctx.font = '9px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillText(`STUDIO PORT: 360_TACTILE_PRO_SCAN`, 30, height - 75);
      ctx.fillText(`ANGLE RA: ${(rotRef.current.y * (180 / Math.PI)).toFixed(1)}°`, 30, height - 60);
      ctx.fillText(`VIEWPORT: SCALE_${zoom.toFixed(2)}X`, 30, height - 45);
      ctx.fillText(`ENVIRONMENT LIGHT: DYNAMIC_STUDIO_DAYLIGHT`, 30, height - 30);

      // HUD crosshairs
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(centerX - 24, centerY);
      ctx.lineTo(centerX + 24, centerY);
      ctx.moveTo(centerX, centerY - 24);
      ctx.lineTo(centerX, centerY + 24);
      ctx.stroke();

      // Compute dynamic environment lighting highlights (simulating dynamic studio key-light positions)
      const glareX = (Math.sin(rotRef.current.y) * 45) + 50; 
      const glareY = (Math.sin(rotRef.current.x) * 45) + 50;
      const glareIntensity = Math.max(0.15, 0.52 - Math.abs(Math.sin(rotRef.current.y)) * 0.28);

      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, ${glareIntensity}) 0%, rgba(96, 165, 250, ${glareIntensity * 0.35}) 30%, transparent 65%)`;
      }

      // Synchronize the DOM element's 3D rotation transform style attributes smoothly with no React lag
      const card = cardRef.current;
      if (card) {
        card.style.transform = `rotateY(${rotRef.current.y}rad) rotateX(${rotRef.current.x}rad) scale(${zoom})`;
      }

      // Synchronize the mirrored floor plane reflection card
      const reflectionCard = reflectionCardRef.current;
      if (reflectionCard) {
        // Translation downwards corresponding to floor level, vertical squeeze, and vertical reflection coordinate mirroring
        reflectionCard.style.transform = `translateY(116%) scaleY(-0.75) rotateY(${rotRef.current.y}rad) rotateX(${-rotRef.current.x}rad) scale(${zoom * 0.95})`;
      }

      // Update specular flare on reflection (mirrored vertically)
      if (reflectionGlareRef.current) {
        reflectionGlareRef.current.style.background = `radial-gradient(circle at ${glareX}% ${100 - glareY}%, rgba(255, 255, 255, ${glareIntensity * 0.45}) 0%, rgba(96, 165, 250, ${glareIntensity * 0.18}) 30%, transparent 65%)`;
      }

      animFrameId = requestAnimationFrame(tick);
    };

    animFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [modelType, zoom, isRotating]);

  // Apply a dynamic camera angle preset smoothly
  const applyPresetAngle = (preset: 'front' | 'left' | 'back' | 'right') => {
    setIsRotating(false);
    targetRotRef.current = { x: -0.1, y: 0.8 }; // fallback

    switch (preset) {
      case 'front':
        targetRotRef.current = { x: -0.05, y: 0 };
        break;
      case 'left':
        targetRotRef.current = { x: -0.05, y: -Math.PI / 2 };
        break;
      case 'back':
        targetRotRef.current = { x: -0.05, y: Math.PI };
        break;
      case 'right':
        targetRotRef.current = { x: -0.05, y: Math.PI / 2 };
        break;
    }
  };

  // Handle Dragging
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    targetRotRef.current = null; // abort preset transition on manual drag
    setHasInteracted(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    rotRef.current.y += dx * 0.007;
    rotRef.current.x += dy * 0.007;
    
    // Clamp vertical tilt to prevent card from flipping upside down
    rotRef.current.x = Math.max(-0.6, Math.min(0.6, rotRef.current.x));

    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1) {
      isDraggingRef.current = true;
      targetRotRef.current = null;
      setHasInteracted(true);
      dragStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - dragStartRef.current.x;
    const dy = e.touches[0].clientY - dragStartRef.current.y;

    rotRef.current.y += dx * 0.007;
    rotRef.current.x += dy * 0.007;
    
    // Clamp vertical tilt to prevent card from flipping upside down
    rotRef.current.x = Math.max(-0.6, Math.min(0.6, rotRef.current.x));

    dragStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUpOrLeave}
      onMouseLeave={handleMouseUpOrLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleMouseUpOrLeave}
      className="w-full relative bg-[#040406] border border-outline-variant/10 flex flex-col items-center overflow-hidden h-[570px] cursor-grab active:cursor-grabbing select-none"
    >
      {/* 3D Render Screen Floor Background */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
        <canvas
          ref={canvasRef}
          className="w-full h-full block"
        />
      </div>

      {/* 3D Perspective Photo Card container centered on stage */}
      {activeProduct && (
        <div 
          className="absolute inset-0 flex items-center justify-center p-6 pb-24 pointer-events-none z-10"
          style={{ perspective: '1200px' }}
        >
          {/* Subtle Floor Plane Reflection Effect */}
          <div
            ref={reflectionCardRef}
            className="absolute w-full max-w-[245px] aspect-[4/5.2] overflow-hidden rounded-3xl border border-[#3b82f6]/20 select-none pointer-events-none bg-[#0a0a0f]/40 blur-[5px] opacity-[0.25]"
            style={{ 
              transformStyle: 'preserve-3d',
              willChange: 'transform',
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 60%)',
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 60%)',
            }}
          >
            <img
              src={activeProduct.image}
              alt={`${activeProduct.alt} Reflection`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none brightness-[0.7] saturate-[1.1]"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            />
            {/* Specular Glare Reflection Layer */}
            <div 
              ref={reflectionGlareRef}
              className="absolute inset-0 pointer-events-none mix-blend-overlay"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            />
            <div className="absolute inset-0 bg-[#050508]/15 pointer-events-none" />
          </div>

          {/* Core Master 3D Product Card */}
          <div
            ref={cardRef}
            className="relative w-full max-w-[245px] aspect-[4/5.2] overflow-hidden rounded-3xl border border-[#3b82f6]/40 shadow-[0_0_60px_rgba(59,130,246,0.22)] group/photo flex flex-col justify-between select-none pointer-events-auto bg-[#0a0a0f] transition-transform duration-100 ease-out"
            style={{ 
              transformStyle: 'preserve-3d',
              willChange: 'transform',
            }}
          >
            {/* High-res Image of the product */}
            <img
              src={activeProduct.image}
              alt={activeProduct.alt}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            />

            {/* Dynamic specular studio environment lighting highlight overlay */}
            <div 
              ref={glareRef}
              className="absolute inset-0 pointer-events-none mix-blend-overlay"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            />

            {/* Interactive Dynamic Feature Hotspots (Consumers Friendly Add-on) */}
            {showHotspots && hotspotsList.map((hotspot) => {
              const hId = hotspot.id;
              const isHovered = hoveredHotspot === hId;
              const isSelected = selectedHotspot === hId;
              const showTooltip = isHovered || isSelected;

              return (
                <div
                  key={hId}
                  className="absolute z-30"
                  style={{
                    left: `${hotspot.x}%`,
                    top: `${hotspot.y}%`,
                    transform: 'translate(-50%, -50%) translateZ(12px)',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                >
                  {/* Glowing core/pulsing hotspot pin */}
                  <div
                    onMouseEnter={() => setHoveredHotspot(hId)}
                    onMouseLeave={() => setHoveredHotspot(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedHotspot(isSelected ? null : hId);
                    }}
                    className="relative w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-transform duration-300 hover:scale-110 active:scale-95 group/pin"
                  >
                    {/* Pulsing halo ring */}
                    <span className="absolute inset-0 rounded-full bg-blue-500/30 animate-ping" />
                    {/* Ring border */}
                    <span className="absolute inset-0.5 rounded-full border border-blue-400 bg-black/50" />
                    {/* Inner glowing core */}
                    <span className="relative w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)] transition-all group-hover/pin:bg-white" />
                  </div>

                  {/* Hotspot tech spec toolip (floats in true 3D parallax depth for realism) */}
                  {showTooltip && (
                    <div
                      className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/95 backdrop-blur-md border border-blue-500/40 p-2.5 rounded-xl w-48 text-left text-white select-none pointer-events-none shadow-[0_6px_25px_rgba(29,78,216,0.35)] animate-[slideUp_0.2s_ease-out]"
                      style={{
                        transform: 'translate(-50%, -4px) translateZ(36px)',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                    >
                      <h4 className="font-sans font-semibold text-[10.5px] uppercase text-blue-400 tracking-wide flex items-center gap-1">
                        <Sparkles size={9} />
                        {hotspot.title}
                      </h4>
                      <p className="font-sans text-[9px] text-gray-300 mt-1 leading-normal">
                        {hotspot.description}
                      </p>
                      <span className="font-mono text-[7.5px] text-gray-500 mt-1.5 block uppercase tracking-[0.1em] text-right">
                        // SENSOR OK
                      </span>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Cybersecurity laser scanning line sweep */}
            <div 
              className="absolute inset-0 bg-gradient-to-b from-transparent via-[#3b82f6]/20 to-transparent h-[15%] w-full animate-[scan_4s_infinite] pointer-events-none" 
              style={{ 
                animationTimingFunction: 'linear',
                transform: 'translateZ(5px)',
              }} 
            />
            
            {/* Holographic matrix subtle dark lens overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#3b82f6]/10 via-transparent to-[#3b82f6]/5 pointer-events-none" />

            {/* Tech Specs HUD Overlay - floats with 3D Parallax Depth (translateZ) */}
            <div 
              className="absolute bottom-3 left-3 right-3 bg-black/90 backdrop-blur-xl border border-white/10 p-3 rounded-2xl text-left pointer-events-none select-none transition-all duration-300"
              style={{ 
                transform: 'translateZ(30px)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              <span className="font-mono text-[8px] text-[#3b82f6] tracking-[0.25em] uppercase block font-semibold">// DESIGN SPECIFICATION</span>
              <p className="font-sans text-[12px] text-white uppercase font-bold tracking-tight mt-0.5">{activeProduct.name}</p>
              <div className="flex justify-between items-center mt-2 pt-1.5 border-t border-white/5 font-mono text-[8px] text-[#8e9192]">
                <span>YEAR: {activeProduct.releaseYear || '2024'}</span>
                <span>WT: {activeProduct.weight || '1.1 KG'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modern HUD top strip layout */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none z-20">
        <div className="bg-black/60 backdrop-blur-xl px-4 py-3 border border-white/10 flex flex-col pointer-events-auto rounded-2xl shadow-[0_4px_25px_rgba(0,0,0,0.5)] text-left">
          <span className="font-mono text-[9px] text-[#8e9192] tracking-widest uppercase flex items-center gap-1.5">
            <Sparkles size={10} className="text-[#3b82f6]" />
            {activeProduct ? activeProduct.category : 'Interactive'} // STUDIO SCAN v4
          </span>
          <h3 className="font-display text-[18px] text-white mt-1 uppercase font-bold tracking-tight block">
            {activeProduct ? activeProduct.name : 'VIRTUAL TACTILITY'}
          </h3>
          <p className="font-mono text-[10px] text-[#8e9192] mt-1.5 flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 bg-[#3b82f6] animate-pulse rounded-full shadow-[0_0_8px_rgba(59,130,246,0.85)]"></span>
            POLY_COUNT: {activeProduct?.polyCount || '2.4M'} // LOD: {activeProduct?.lod || 'LOD_0'}
          </p>
        </div>

        {/* Hotspots visibility switch */}
        <div className="flex gap-2 pointer-events-auto">
          <button
            onClick={() => setShowHotspots(!showHotspots)}
            className={`px-3 py-2 text-[9px] font-mono tracking-wider uppercase rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
              showHotspots 
                ? 'bg-[#3b82f6]/10 text-blue-400 border-[#3b82f6]/40 hover:bg-[#3b82f6]/20' 
                : 'bg-black/60 text-gray-400 border-white/10 hover:border-white/20'
            }`}
            title={showHotspots ? "Hide Interactive Details" : "Show Interactive Details"}
          >
            {showHotspots ? (
              <>
                <Eye size={11} />
                <span>Specs ON</span>
              </>
            ) : (
              <>
                <EyeOff size={11} />
                <span>Specs OFF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Preset Camera Angles Pill Dashboard (Highly Consumer Friendly) */}
      <div className="absolute top-[88px] left-4 flex flex-col gap-1.5 z-20 pointer-events-auto">
        <span className="font-mono text-[8px] text-[#8e9192] tracking-widest uppercase text-left opacity-75">QUICK ANGLE:</span>
        <div className="flex gap-1 bg-black/60 backdrop-blur-xl p-1 rounded-xl border border-white/10">
          {(['front', 'left', 'back', 'right'] as const).map((angle) => (
            <button
              key={angle}
              onClick={() => applyPresetAngle(angle)}
              className="px-2 py-1 select-none font-mono text-[8px] text-gray-300 hover:text-white hover:bg-white/10 active:bg-white/15 rounded-md uppercase tracking-wider cursor-pointer transition-all border border-transparent hover:border-white/5"
            >
              {angle}
            </button>
          ))}
          <button
            onClick={() => {
              setIsRotating(false);
              targetRotRef.current = { x: -0.1, y: 0.8 };
            }}
            className="p-1 text-gray-400 hover:text-white rounded-md cursor-pointer transition-all"
            title="Reset Camera View"
          >
            <RefreshCw size={8} />
          </button>
        </div>
      </div>

      {/* Touch/Gesture guide help card (Fades out when user drags) */}
      {!hasInteracted && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center bg-black/75 border border-blue-500/25 px-4 py-3 rounded-2xl backdrop-blur-md pointer-events-none animate-pulse z-20 shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
          <Info size={18} className="text-blue-400 mb-1.5" />
          <span className="font-sans text-[11px] font-bold text-white uppercase tracking-wider">Drag to rotate 360°</span>
          <span className="font-mono text-[8.5px] text-gray-400 mt-0.5">Drag card or background to inspect model</span>
        </div>
      )}

      {/* Lower interaction bar */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end z-20">
        <div className="flex gap-2">
          {/* Spin controls */}
          <button
            onClick={() => {
              setIsRotating(!isRotating);
              targetRotRef.current = null; // stop preset LERP if rotating is re-enabled
            }}
            className="bg-black/60 hover:bg-black/85 backdrop-blur-xl border border-white/10 px-3 py-1.5 text-[9px] font-mono text-white tracking-widest uppercase flex items-center gap-1.5 rounded-xl cursor-pointer hover:border-[#3b82f6]/40 transition-all pointer-events-auto"
          >
            <Compass size={11} className={isRotating ? "animate-spin" : ""} style={{ animationDuration: '6s' }} />
            {isRotating ? 'HALT SPIN' : 'AUTO ORBIT'}
          </button>

          {/* Zoom controls */}
          <div className="bg-black/60 backdrop-blur-xl border border-white/10 px-3 py-1 flex items-center gap-2 rounded-xl pointer-events-auto">
            <ZoomIn size={11} className="text-[#8e9192]" />
            <span className="text-[9px] font-mono text-[#8e9192]">ZOOM</span>
            <input
              type="range"
              min="0.6"
              max="1.8"
              step="0.05"
              value={zoom}
              onChange={(e) => {
                setZoom(parseFloat(e.target.value));
                setHasInteracted(true);
              }}
              className="w-16 h-0.5 bg-neutral-700 appearance-none outline-none accent-[#3b82f6] cursor-pointer"
            />
          </div>
        </div>

        {/* Purchase option panel directly integrated inside 3D viewer context */}
        {activeProduct && !activeProduct.soldOut && (
          <div className="bg-black/75 backdrop-blur-xl border border-white/10 p-3 max-w-sm flex items-center gap-3 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] pointer-events-auto border-[#3b82f6]/20">
            <div className="flex flex-col text-left">
              <span className="font-mono text-[9px] text-[#8e9192] uppercase font-semibold">Select Fitting Size</span>
              <div className="flex gap-1 mt-1">
                {['S', 'M', 'L', 'XL'].map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-6.5 h-6.5 rounded-lg flex items-center justify-center text-[10px] font-mono transition-all cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#3b82f6] text-white font-bold shadow-[0_0_8px_rgba(59,130,246,0.6)]'
                        : 'border border-white/5 text-white bg-white/5 hover:border-white/30'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => onAddToBag && onAddToBag(activeProduct, selectedSize)}
              className="bg-[#3b82f6] hover:bg-[#2563eb] text-white px-4 py-2.5 text-[10px] uppercase tracking-widest font-bold font-mono transition-all rounded-xl cursor-pointer shadow-[0_0_15px_rgba(59,130,246,0.25)] hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] border border-transparent"
            >
              ADD BAG - ${(activeProduct.price).toFixed(0)}
            </button>
          </div>
        )}

        {/* Sold out badge */}
        {activeProduct?.soldOut && (
          <div className="bg-[#93000a] text-[#ffdad6] border border-[#ffb4ab]/35 px-4 py-2 font-mono text-[10px] uppercase font-bold tracking-widest rounded-xl shadow-[0_0_15px_rgba(147,0,10,0.3)] pointer-events-auto">
            RELEASE OUT OF STOCK
          </div>
        )}
      </div>

      {/* Floating help cue */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center text-center pr-1.5 opacity-65 z-20">
        <div className="w-1.5 h-12 border-r border-[#8e9192]/20 relative">
          <div className="absolute top-1/4 right-0 w-1 h-3 bg-white/45"></div>
        </div>
        <span className="font-mono text-[8px] text-[#8e9192] tracking-wider uppercase vertical-text mt-2 block">
          DRAG MODEL TO ROTATE
        </span>
      </div>
    </div>
  );
}
