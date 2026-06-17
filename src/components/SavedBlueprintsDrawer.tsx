import React from 'react';
import { Product } from '../types';
import { X, Trash2, ShoppingBag, Rotate3d, Heart, Sparkles, ArrowRight } from 'lucide-react';

interface SavedBlueprintsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedProducts: Product[];
  onToggleSave: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onInspect3D: (product: Product) => void;
}

export default function SavedBlueprintsDrawer({
  isOpen,
  onClose,
  savedProducts,
  onToggleSave,
  onQuickAdd,
  onInspect3D
}: SavedBlueprintsDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[400] flex justify-end bg-black/75 backdrop-blur-sm animate-fadeIn">
      {/* Background click close handler */}
      <div className="absolute inset-0 z-0 cursor-pointer" onClick={onClose}></div>

      {/* Slideout right panel with clean, high-contrast industrial styling */}
      <div 
        className="relative z-10 w-full max-w-[480px] bg-[#0c0c0e]/95 backdrop-blur-2xl border-l border-white/10 h-full flex flex-col justify-between shadow-[0_0_50px_rgba(0,0,0,0.8)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/35">
          <div>
            <span className="font-mono text-[9px] text-[#8e9192] tracking-widest uppercase block">// SYSTEM CONFIG REGISTRY</span>
            <h3 className="font-display-lg text-[18px] text-white font-heavy uppercase tracking-tight mt-0.5 flex items-center gap-2">
              <Sparkles size={16} className="text-[#3b82f6]" />
              SAVED BLUEPRINTS
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-on-surface-variant hover:text-white border border-outline-variant/20 hover:border-white/50 p-2 transition-all cursor-pointer"
            aria-label="Close Saved Blueprints drawer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Saved List container */}
        <div className="flex-1 overflow-y-auto p-6 text-left">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="w-14 h-14 border border-dashed border-[#3b82f6]/30 rounded-full flex items-center justify-center text-[#3b82f6]/60 mb-5 relative group">
                <span className="absolute inset-0 rounded-full border border-[#3b82f6]/10 animate-ping" />
                <Heart size={20} className="stroke-[1.5]" />
              </div>
              <span className="font-mono text-[11px] text-white tracking-widest uppercase font-bold">
                NO SAVED LAYOUTS DETECTED
              </span>
              <p className="font-mono text-[10px] text-on-surface-variant mt-3 max-w-xs leading-relaxed opacity-75">
                Save active industrial garment blueprints from our collection stage by clicking the heart interface. They will persist in your local terminal registry.
              </p>
              <button
                onClick={onClose}
                className="mt-8 border border-[#3b82f6]/30 hover:border-[#3b82f6] hover:bg-[#3b82f6]/10 text-[#3b82f6] px-8 py-3 font-mono text-[10px] tracking-widest uppercase transition-all rounded-xl"
              >
                BROWSE SYSTEM MODULES
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="flex justify-between items-center mb-1 pb-2 border-b border-white/5 font-mono text-[9px] text-[#8e9192]">
                <span>REGISTRY ID</span>
                <span>AVAILABILITY STATUS</span>
              </div>
              
              {savedProducts.map((p) => {
                const isSoldOut = p.soldOut;
                return (
                  <div 
                    key={p.id}
                    className="flex gap-4 border border-white/5 hover:border-[#3b82f6]/30 p-3 bg-neutral-950/40 relative group/item transition-all duration-300 rounded-xl"
                  >
                    {/* Image thumbnail click triggers details */}
                    <div className="w-16 h-20 bg-surface-container flex-shrink-0 overflow-hidden relative rounded-lg">
                      <img 
                        src={p.image} 
                        alt={p.alt} 
                        className="w-full h-full object-cover grayscale group-hover/item:grayscale-0 group-hover/item:scale-110 transition-all duration-500"
                      />
                    </div>

                    {/* Blueprint meta parameters column */}
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex justify-between items-start">
                          <div className="truncate">
                            <span className="font-mono text-[8px] text-[#3b82f6] uppercase tracking-wider block font-semibold">
                              // {p.category} // {p.weight}
                            </span>
                            <h4 className="font-display-lg text-[14px] text-white uppercase font-bold mt-0.5 tracking-tight truncate">
                              {p.name}
                            </h4>
                          </div>
                          
                          {/* Heart toggle handler */}
                          <button
                            onClick={() => onToggleSave(p)}
                            className="text-[#3b82f6] hover:text-[#93000a] transition-colors p-1"
                            title="Unsave Blueprint"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Interactive tools row */}
                      <div className="flex justify-between items-center mt-3 pt-2 border-t border-white/5">
                        <div className="flex gap-2">
                          {/* Quick add product */}
                          {!isSoldOut ? (
                            <button
                              onClick={() => onQuickAdd(p)}
                              className="bg-white hover:bg-neutral-200 text-black px-2.5 py-1.5 font-mono text-[8.5px] font-bold tracking-wider uppercase flex items-center gap-1 transition-all rounded-md"
                            >
                              <ShoppingBag size={10} />
                              <span>BAG MODULE</span>
                            </button>
                          ) : (
                            <span className="text-[8px] font-mono text-[#93000a] bg-[#93000a]/10 border border-[#93000a]/30 px-2.5 py-1.5 uppercase font-semibold rounded-md">
                              OUT OF STOCK
                            </span>
                          )}

                          {/* Trigger 3D view and close drawer */}
                          <button
                            onClick={() => {
                              onInspect3D(p);
                              onClose();
                            }}
                            className="border border-white/10 hover:border-white/30 text-white px-2.5 py-1.5 font-mono text-[8.5px] tracking-wider uppercase flex items-center gap-1 transition-all rounded-md"
                          >
                            <Rotate3d size={10} />
                            <span>3D SCAN</span>
                          </button>
                        </div>

                        {/* Price rendering */}
                        <span className="font-mono text-[12px] text-white font-bold">
                          ${p.price.toFixed(0)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom telemetry overlay information panel */}
        <div className="p-6 bg-[#040405] border-t border-white/5">
          <div className="space-y-2 text-left font-mono text-[10px] text-[#8e9192]">
            <div className="flex justify-between">
              <span>ACTIVE SAVED LAYOUTS:</span>
              <span className="text-white font-bold">{savedProducts.length} DESIGNS</span>
            </div>
            <div className="flex justify-between text-[9px] opacity-75">
              <span>REGISTRY INTEGRITY:</span>
              <span className="text-emerald-400">SECURE LOCAL SHIFT v1</span>
            </div>
            {savedProducts.length > 0 && (
              <p className="text-[8px] text-on-surface-variant leading-relaxed pt-2 opacity-50 border-t border-white/5 mt-2">
                * SYSTEM TELEMETRY NOTE: To synchronize saved blueprints across custom node frameworks or deploy visual setups, contact physical distribution terminals on London sectors.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
