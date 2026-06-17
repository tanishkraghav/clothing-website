import { useState } from 'react';
import { Product } from '../types';
import { X, ShieldCheck, Ruler, ArrowRight, Rotate3d, Check, Heart } from 'lucide-react';
import TextureMagnifier from './TextureMagnifier';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product, size: string) => void;
  onInspect3D: (product: Product) => void;
  isSaved: boolean;
  onToggleSave: (product: Product) => void;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToBag,
  onInspect3D,
  isSaved,
  onToggleSave
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [addedNotify, setAddedNotify] = useState<boolean>(false);

  if (!product) return null;

  const handleAddToBag = () => {
    onAddToBag(product, selectedSize);
    setAddedNotify(true);
    setTimeout(() => {
      setAddedNotify(false);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/75 backdrop-blur-xl p-4 animate-fadeIn">
      {/* Container with zero roundedness / sharp edges */}
      <div 
        className="w-full max-w-5xl bg-black/60 backdrop-blur-2xl border border-white/10 flex flex-col md:flex-row relative max-h-[90vh] overflow-y-auto rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Absolute Close handle */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-40 bg-black/60 hover:bg-white text-white hover:text-black p-2 rounded-full border border-white/10 transition-all cursor-pointer"
          aria-label="Close Product View modal"
        >
          <X size={18} />
        </button>

        {/* Left Side: Product Art/Image display */}
        <div className="w-full md:w-1/2 relative bg-surface-container aspect-[4/5] md:aspect-auto md:min-h-[500px] flex flex-col justify-stretch">
          <TextureMagnifier
            src={product.image}
            alt={product.alt}
            className="w-full h-full min-h-[400px] md:min-h-[500px]"
          />
          
          <div className="absolute bottom-4 left-4">
            <button
              onClick={() => {
                onInspect3D(product);
                onClose();
                // Scroll down to 3D Viewport location
                const view = document.querySelector('#virtual-view');
                if (view) {
                  view.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="bg-black/80 hover:bg-white text-white hover:text-black px-4 py-2 border border-outline-variant/30 text-[9px] font-mono tracking-widest uppercase flex items-center gap-1.5 transition-all"
            >
              <Rotate3d size={12} />
              <span>LAUNCH VIRTUAL 3D INSPECT</span>
            </button>
          </div>
        </div>

        {/* Right Side: Product specifications and buying controls */}
        <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col justify-between text-left">
          <div>
            {/* Category and code readout */}
            <span className="font-mono text-[9px] text-on-surface-variant tracking-[0.25em] block uppercase opacity-75">
              {product.category} // SERIAL_SYS_v2.04
            </span>
            <h2 className="font-display-lg text-[28px] md:text-[34px] text-white mt-1 leading-tight uppercase font-heavy">
              {product.name}
            </h2>
            
            <p className="font-display-lg text-[22px] text-white mt-2 font-medium">
              ${product.price.toFixed(2)} USD
            </p>

            <div className="border-t border-outline-variant/20 my-6"></div>

            {/* General description */}
            <p className="font-mono text-[13px] text-[#c4c7c8] leading-relaxed mb-6 font-thin">
              {product.description}
            </p>

            {/* Technical build specs panel */}
            <div className="mb-6">
              <span className="font-mono text-[10px] text-white tracking-widest uppercase block mb-3 opacity-60">
                INDUSTRIAL_BUILD_PARAMETERS:
              </span>
              <ul className="flex flex-col gap-2 font-mono text-[11px] text-[#c4c7c8]">
                {product.techSpecs.map((spec, i) => (
                  <li key={i} className="flex gap-2.5 items-start">
                    <span className="text-white mt-0.5">▪</span>
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Size selection */}
            {!product.soldOut && (
              <div className="mb-8">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-mono text-[10px] text-white tracking-widest uppercase opacity-60">
                    SELECT SIZE (GRID SHIFT):
                  </span>
                  <button className="text-[10px] font-mono text-on-surface-variant flex items-center gap-1 hover:text-white transition-colors">
                    <Ruler size={11} />
                    <span>SIZING REEF_v1</span>
                  </button>
                </div>
                
                <div className="flex gap-2">
                  {['S', 'M', 'L', 'XL'].map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`w-11 h-11 pointer-events-auto flex items-center justify-center text-[12px] font-mono transition-all font-bold rounded-xl cursor-pointer ${
                        selectedSize === size
                          ? 'bg-[#3b82f6] text-white shadow-[0_0_12px_rgba(59,130,246,0.6)]'
                          : 'border border-white/10 text-white hover:border-white/40 bg-white/5'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Cart checkout Add Trigger */}
          <div>
            {!product.soldOut ? (
              <div className="flex flex-col gap-3">
                <div className="flex gap-2">
                  <button
                    onClick={handleAddToBag}
                    className={`flex-grow py-4 font-mono text-[12px] font-bold tracking-widest uppercase flex items-center justify-center gap-2 rounded-xl transition-all cursor-pointer ${
                      addedNotify
                        ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                        : 'bg-[#3b82f6] hover:bg-[#2563eb] text-white shadow-[0_4px_20px_rgba(59,130,246,0.3)] hover:shadow-[0_4px_25px_rgba(59,130,246,0.45)] outline-none'
                    }`}
                  >
                    {addedNotify ? (
                      <>
                        <Check size={14} />
                        <span>ADDED TO BAG SUCCESS</span>
                      </>
                    ) : (
                      <>
                        <span>ADD MODULE TO BAG</span>
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => onToggleSave(product)}
                    className={`p-4 w-14 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                      isSaved 
                        ? 'bg-black/80 border-[#3b82f6]/60 text-[#3b82f6] shadow-[0_0_12px_rgba(59,130,246,0.3)] hover:border-[#3b82f6]' 
                        : 'border-[#3b82f6]/20 bg-white/5 text-gray-400 hover:text-white hover:border-[#3b82f6]/50'
                    }`}
                    title={isSaved ? "Remove Saved Blueprint" : "Save Blueprint"}
                  >
                    <Heart size={16} className={isSaved ? "fill-[#3b82f6] text-[#3b82f6]" : "text-gray-300"} />
                  </button>
                </div>
                <div className="flex justify-between text-[10px] font-mono text-on-surface-variant px-1">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck size={12} />
                    <span>Guaranteed Security</span>
                  </span>
                  <span>Est Delivery: 3-5 Business Days</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="bg-[#1c1b1b] border border-[#ffb4ab]/20 p-4 text-center rounded-xl">
                  <span className="font-mono text-[11px] text-[#ffb4ab] uppercase tracking-widest font-bold">
                    ITEM OUT OF ALLOCATION / SOLD OUT IN CURRENT SYSTEM
                  </span>
                </div>
                <button
                  onClick={() => onToggleSave(product)}
                  className={`py-3.5 w-full rounded-xl border flex items-center justify-center gap-2 font-mono text-[10px] tracking-wider uppercase transition-all cursor-pointer ${
                    isSaved 
                      ? 'bg-black/80 border-[#3b82f6]/60 text-[#3b82f6] shadow-[0_0_12px_rgba(59,130,246,0.3)] hover:border-[#3b82f6]' 
                      : 'border-[#3b82f6]/20 bg-white/5 text-gray-400 hover:text-white hover:border-[#3b82f6]/50'
                  }`}
                >
                  <Heart size={14} className={isSaved ? "fill-[#3b82f6] text-[#3b82f6]" : ""} />
                  <span>{isSaved ? "Blueprint Saved // registry ok" : "Save Blueprint To terminal"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
