import React from 'react';
import { Product } from '../types';
import { Eye, Rotate3d, ShoppingBag, Heart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onInspect3D: (product: Product) => void;
  isInspectedIn3D: boolean;
  isSaved: boolean;
  onToggleSave: (product: Product) => void;
  key?: string;
}

export default function ProductCard({
  product,
  onViewDetails,
  onQuickAdd,
  onInspect3D,
  isInspectedIn3D,
  isSaved,
  onToggleSave
}: ProductCardProps) {
  const isSoldOut = product.soldOut;

  return (
    <div className="group cursor-pointer relative overflow-hidden bg-surface-container/85 border border-outline-variant/30 flex flex-col h-full rounded-2xl hover:border-[#3b82f6]/60 hover:shadow-[0_0_25px_rgba(59,130,246,0.22)] transition-all duration-300">
      {/* Product Image Stage */}
      <div 
        className="w-full aspect-[4/5] overflow-hidden relative"
        onClick={() => onViewDetails(product)}
      >
        <img
          src={product.image}
          alt={product.alt}
          className="w-full h-full object-cover grayscale transition-all duration-1000 ease-out group-hover:scale-110 group-hover:grayscale-0"
        />

        {/* Dynamic Dark Gradient Backdrop on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        {/* Heart Bookmark Button - Top Left */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(product);
          }}
          className="absolute top-4 left-4 z-30 w-9 h-9 rounded-full bg-black/60 hover:bg-[#121216] border border-[#3b82f6]/30 hover:border-[#3b82f6]/60 flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-[0_4px_12px_rgba(0,0,0,0.5)] group/heart"
          title={isSaved ? "Remove from Saved Blueprints" : "Save Blueprint"}
        >
          <Heart 
            size={13} 
            className={`transition-all duration-300 ${
              isSaved 
                ? 'fill-[#3b82f6] text-[#3b82f6] scale-110 drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]' 
                : 'text-gray-300 group-hover/heart:text-white'
            }`} 
          />
        </button>

        {/* Top-Right Tags / Badges */}
        {product.tag && (
          <div className="absolute top-4 right-4 z-10">
            <span 
              className={`font-mono text-[9px] font-bold tracking-widest px-3.5 py-1.5 uppercase ${
                isSoldOut 
                  ? 'bg-[#93000a] text-[#ffdad6] border border-[#ffb4ab]/40' 
                  : product.tag === 'CORE RELEASE'
                    ? 'bg-white text-black'
                    : 'bg-black/80 text-white border border-outline/30'
              }`}
            >
              {product.tag}
            </span>
          </div>
        )}

        {/* Interactive Hover Actions in image frame */}
        <div className="absolute inset-x-4 bottom-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-3 group-hover:translate-y-0 z-20">
          <div className="flex gap-2">
            {!isSoldOut && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickAdd(product);
                }}
                className="flex-1 bg-white hover:bg-neutral-200 text-black py-2.5 font-mono text-[10px] font-bold tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors"
              >
                <ShoppingBag size={11} />
                <span>QUICK ADD</span>
              </button>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                onInspect3D(product);
              }}
              className={`flex-1 ${
                isInspectedIn3D 
                  ? 'bg-neutral-800 text-[#ffffff] border border-white' 
                  : 'bg-black/60 hover:bg-black/80 text-white border border-outline-variant/40'
              } py-2.5 font-mono text-[10px] tracking-wider uppercase flex items-center justify-center gap-1.5 transition-all`}
            >
              <Rotate3d size={12} className={isInspectedIn3D ? "animate-pulse" : ""} />
              <span>{isInspectedIn3D ? 'INSPECTED 3D' : 'INSPECT 3D'}</span>
            </button>
          </div>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(product);
            }}
            className="w-full text-center text-white/70 hover:text-white font-mono text-[9px] tracking-widest uppercase mt-1"
          >
            // VIEW TECH SPECIFICATIONS
          </button>
        </div>
      </div>

      {/* Product Information Footer card strip */}
      <div 
        className="p-4 flex justify-between items-end border-t border-outline-variant/10 cursor-pointer bg-neutral-950/25 rounded-b-2xl"
        onClick={() => onViewDetails(product)}
      >
        <div className="text-left">
          <span className="font-mono text-[9px] text-on-surface-variant tracking-widest block uppercase opacity-75">
            {product.category}
          </span>
          <h3 className="font-display-lg text-[16px] md:text-[18px] text-white mt-1 group-hover:text-white uppercase font-bold tracking-tight">
            {product.name}
          </h3>
        </div>
        <div className="text-right">
          <p className="font-display-lg text-[15px] md:text-[17px] text-white font-medium">
            ${product.price.toFixed(0)}
          </p>
        </div>
      </div>
    </div>
  );
}
