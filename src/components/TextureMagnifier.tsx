import React, { useState, useRef, MouseEvent, TouchEvent } from 'react';
import { ZoomIn, Sparkles, RefreshCw, Layers } from 'lucide-react';

interface TextureMagnifierProps {
  src: string;
  alt: string;
  className?: string;
}

export default function TextureMagnifier({ src, alt, className = "" }: TextureMagnifierProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(2.5);
  const [showLens, setShowLens] = useState<boolean>(false);
  const [coords, setCoords] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [percentCoords, setPercentCoords] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Handle pointer coordinate tracking
  const updatePosition = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;

    const { left, top, width, height } = container.getBoundingClientRect();
    
    // Calculate relative mouse coordinates to the bounding container
    let x = clientX - left;
    let y = clientY - top;

    // Constrain coordinates within bounding box
    x = Math.max(0, Math.min(x, width));
    y = Math.max(0, Math.min(y, height));

    // Convert to percentage
    const px = (x / width) * 100;
    const py = (y / height) * 100;

    setCoords({ x, y });
    setPercentCoords({ x: px, y: py });
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    updatePosition(e.clientX, e.clientY);
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length > 0) {
      updatePosition(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  // Magnifier lens styling parameters
  const lensSize = 150; // diameter in pixels

  return (
    <div 
      ref={containerRef}
      onMouseEnter={() => setShowLens(true)}
      onMouseLeave={() => setShowLens(false)}
      onMouseMove={handleMouseMove}
      onTouchStart={() => setShowLens(true)}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => setShowLens(false)}
      className={`relative overflow-hidden cursor-crosshair select-none bg-black group/magnifier ${className}`}
    >
      {/* Base product texture image */}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover grayscale brightness-90 group-hover/magnifier:grayscale-0 transition-all duration-700 block"
      />

      {/* Cybernetic telemetry grid design lines under layer */}
      <div className="absolute inset-0 border border-white/5 pointer-events-none" />
      
      {/* Magnifier HUD controller overlay on the bottom */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 bg-black/80 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-white/10 select-none">
        <span className="font-mono text-[8px] text-[#3b82f6] tracking-[0.2em] font-semibold flex items-center gap-1">
          <Layers size={9} />
          MICROSCOPIC_GRID
        </span>
        <div className="h-2.5 w-[1px] bg-white/20 mx-1" />
        <div className="flex gap-1">
          {[2.0, 2.8, 3.5].map((z) => (
            <button
              key={z}
              onClick={(e) => {
                e.stopPropagation();
                setZoomLevel(z);
              }}
              className={`px-1.5 py-0.5 font-mono text-[8.5px] rounded transition-all ${
                zoomLevel === z 
                  ? 'bg-[#3b82f6] text-white font-bold' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {z.toFixed(1)}x
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic hover telemetry layout metadata */}
      <div className="absolute bottom-3 right-3 z-20 font-mono text-[7px] text-[#8e9192] text-right pointer-events-none opacity-0 group-hover/magnifier:opacity-100 transition-opacity duration-300">
        <div>inspect_layer: active</div>
        <div>sensor_lock: ok</div>
        <div>pos_rel: {Math.round(percentCoords.x)}%, {Math.round(percentCoords.y)}%</div>
      </div>

      {/* Floating prompt directive displayed only when user hasn't hovered */}
      {!showLens && (
        <div className="absolute inset-x-0 bottom-4 flex justify-center z-15 pointer-events-none transition-opacity duration-300">
          <div className="bg-black/80 border border-blue-500/30 px-3 py-1.5 rounded-full flex items-center gap-1.5 text-center animate-pulse">
            <ZoomIn size={11} className="text-blue-400" />
            <span className="font-mono text-[8.5px] text-gray-200 uppercase tracking-widest leading-none">
              Hover to magnify fiber texture ({zoomLevel.toFixed(1)}x)
            </span>
          </div>
        </div>
      )}

      {/* Floating lens system overlay */}
      {showLens && (
        <div
          className="absolute pointer-events-none rounded-full border-[2px] border-blue-500 bg-no-repeat shadow-[0_15px_45px_rgba(0,0,0,0.8),0_0_20px_rgba(59,130,246,0.5)] z-20"
          style={{
            width: `${lensSize}px`,
            height: `${lensSize}px`,
            left: `${coords.x - lensSize / 2}px`,
            top: `${coords.y - lensSize / 2}px`,
            backgroundImage: `url(${src})`,
            backgroundRepeat: 'no-repeat',
            // Render zoomed background frame matching current coordinates
            backgroundSize: `${containerRef.current ? containerRef.current.clientWidth * zoomLevel : 0}px ${containerRef.current ? containerRef.current.clientHeight * zoomLevel : 0}px`,
            backgroundPosition: `-${coords.x * zoomLevel - lensSize / 2}px -${coords.y * zoomLevel - lensSize / 2}px`,
          }}
        >
          {/* Internal alignment reticle inside lens */}
          <div className="absolute inset-0 rounded-full flex items-center justify-center pointer-events-none">
            {/* Horizontal Line reticle */}
            <div className="absolute w-full h-[1px] bg-blue-400/25" />
            {/* Vertical Line reticle */}
            <div className="absolute h-full w-[1px] bg-blue-400/25" />
            {/* Center target circle tag */}
            <div className="w-10 h-10 border border-blue-400/30 rounded-full" />
            <div className="w-2 h-2 border border-white/50 rounded-full" />
            
            {/* Micro details tag inside the magnification glass container */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-black/90 border border-blue-500/40 text-[7px] text-white px-2 py-0.5 rounded font-mono uppercase tracking-wider whitespace-nowrap shadow-md">
              ZOOM: {zoomLevel.toFixed(1)}X // FIBER_OK
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
