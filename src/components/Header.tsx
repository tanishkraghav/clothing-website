import { useState, useEffect } from 'react';
import { Menu, ShoppingBag, X, Info, Globe, Shield, Terminal, Heart } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  onCartToggle: () => void;
  savedCount: number;
  onSavedToggle: () => void;
  activeTab: 'collections' | 'archive' | '3D' | 'home';
  setActiveTab: (tab: 'collections' | 'archive' | '3D' | 'home') => void;
  scrollToSection: (selector: string) => void;
}

export default function Header({
  cartCount,
  onCartToggle,
  savedCount,
  onSavedToggle,
  activeTab,
  setActiveTab,
  scrollToSection
}: HeaderProps) {
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (tab: 'collections' | 'archive' | '3D' | 'home', sectionSelector?: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (sectionSelector) {
      setTimeout(() => {
        scrollToSection(sectionSelector);
      }, 80);
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 bg-black/45 backdrop-blur-2xl border-b border-white/5 flex justify-between items-center px-6 md:px-16 transition-all duration-300 ${
          scrolled ? 'h-14 shadow-[0_4px_35px_rgba(0,0,0,0.5)] border-white/10' : 'h-16'
        }`}
      >
        {/* Navigation / Left */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="text-[#3b82f6] hover:scale-105 hover:opacity-100 transition-all cursor-pointer p-1.5"
            aria-label="Toggle Navigation Side panel"
          >
            <Menu size={22} className="stroke-[1.5]" />
          </button>
          
          <button
            onClick={() => handleNavClick('home', '#hero-top')}
            className="font-display text-[22px] tracking-tighter text-white font-heavy transition-all hover:text-[#3b82f6]"
          >
            ARCH-TYPE
          </button>
        </div>

        {/* Desktop Central Menu links */}
        <nav className="hidden md:flex gap-10">
          <button
            onClick={() => handleNavClick('collections', '#collections-view')}
            className={`font-mono text-[10px] uppercase tracking-[0.25em] transition-all pb-1 cursor-pointer ${
              activeTab === 'collections'
                ? 'text-white border-b-2 border-[#3b82f6] font-bold shadow-[0_4px_12px_rgba(59,130,246,0.3)]'
                : 'text-[#8e9192] hover:text-white'
            }`}
          >
            COLLECTIONS
          </button>
          <button
            onClick={() => handleNavClick('archive', '#archive-view')}
            className={`font-mono text-[10px] uppercase tracking-[0.25em] transition-all pb-1 cursor-pointer ${
              activeTab === 'archive'
                ? 'text-white border-b-2 border-[#3b82f6] font-bold shadow-[0_4px_12px_rgba(59,130,246,0.3)]'
                : 'text-[#8e9192] hover:text-white'
            }`}
          >
            ARCHIVE
          </button>
          <button
            onClick={() => handleNavClick('3D', '#virtual-view')}
            className={`font-mono text-[10px] uppercase tracking-[0.25em] transition-all pb-1 cursor-pointer ${
              activeTab === '3D'
                ? 'text-white border-b-2 border-[#3b82f6] font-bold shadow-[0_4px_12px_rgba(59,130,246,0.3)]'
                : 'text-[#8e9192] hover:text-white'
            }`}
          >
            3D ENGINE VIEW
          </button>
          <button
            onClick={() => handleNavClick('collections', '#footer-view')}
            className="font-mono text-[10px] text-[#8e9192] hover:text-white uppercase tracking-[0.25em] transition-all pb-1 cursor-pointer"
          >
            STORES
          </button>
        </nav>

        {/* Action icons / Right */}
        <div className="flex items-center gap-3">
          <button
            onClick={onSavedToggle}
            className="text-[#3b82f6] hover:opacity-100 hover:scale-105 transition-all relative p-2 flex items-center justify-center border border-white/5 bg-white/3 rounded-xl hover:border-[#3b82f6]/40 cursor-pointer"
            title="Saved Blueprints Registry"
          >
            <Heart size={18} className="stroke-[1.5]" />
            {savedCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#3b82f6] text-white font-mono text-[9px] font-bold w-4.5 h-4.5 flex items-center justify-center rounded-full shadow-[0_0_10px_rgba(59,130,246,0.85)] animate-pulse">
                {savedCount}
              </span>
            )}
          </button>

          <button
            onClick={onCartToggle}
            className="text-[#3b82f6] hover:opacity-100 hover:scale-105 transition-all relative p-2 flex items-center justify-center border border-white/5 bg-white/3 rounded-xl hover:border-[#3b82f6]/40 cursor-pointer"
          >
            <ShoppingBag size={18} className="stroke-[1.5]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#3b82f6] text-white font-mono text-[9px] font-bold w-4.5 h-4.5 flex items-center justify-center rounded-full shadow-[0_0_10px_rgba(59,130,246,0.85)] animate-pulse">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Floating high-end slide panel for mobile/additional menu options */}
      <div
        className={`fixed inset-0 z-[200] bg-black/75 backdrop-blur-sm transition-opacity duration-300 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setMobileMenuOpen(false)}
      >
        <div
          className={`fixed left-0 top-0 h-full w-[330px] max-w-[100vw] bg-black/65 backdrop-blur-2xl border-r border-white/10 p-8 flex flex-col justify-between transition-transform duration-500 ease-in-out ${
            mobileMenuOpen ? 'translate-x-0 shadow-[12px_0_45px_rgba(0,0,0,0.65)]' : '-translate-x-full'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div>
            <div className="flex justify-between items-center mb-12">
              <span className="font-display-lg text-[20px] text-white tracking-widest font-heavy">ARCH-TYPE</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#8e9192] hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Menu Links */}
            <div className="flex flex-col gap-6 font-mono text-left">
              <div>
                <span className="text-[10px] text-on-surface-variant block mb-2 font-mono opacity-50">// CATALOGUE</span>
                <button
                  onClick={() => handleNavClick('collections', '#collections-view')}
                  className="font-display-lg text-[22px] tracking-tight uppercase text-white hover:opacity-75"
                >
                  FW24 Collections
                </button>
              </div>

              <div>
                <span className="text-[10px] text-on-surface-variant block mb-2 font-mono opacity-50">// RETROSPECTIVE</span>
                <button
                  onClick={() => handleNavClick('archive', '#archive-view')}
                  className="font-display-lg text-[22px] tracking-tight uppercase text-white hover:opacity-75"
                >
                  Industrial Archive
                </button>
              </div>

              <div>
                <span className="text-[10px] text-on-surface-variant block mb-2 font-mono opacity-50">// SIMULATION</span>
                <button
                  onClick={() => handleNavClick('3D', '#virtual-view')}
                  className="font-display-lg text-[22px] tracking-tight uppercase text-white hover:opacity-75"
                >
                  3D Digital Sculptures
                </button>
              </div>

              <div>
                <span className="text-[10px] text-on-surface-variant block mb-2 font-mono opacity-50">// SAVED DESIGNS</span>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSavedToggle();
                  }}
                  className="font-display-lg text-[22px] tracking-tight uppercase text-white hover:opacity-75 flex items-center gap-2 text-left"
                >
                  Saved Blueprints {savedCount > 0 && `(${savedCount})`}
                </button>
              </div>
            </div>
          </div>

          {/* Technical properties lower panel in menu drawer */}
          <div className="border-t border-outline-variant/20 pt-6">
            <span className="text-[9px] font-mono text-on-surface-variant tracking-widest uppercase block mb-3 opacity-60">
              SPECIFICATION METADATA
            </span>
            <div className="flex flex-col gap-2 font-mono text-[10px] text-on-surface-variant">
              <div className="flex justify-between">
                <span>ESTABLISHED</span>
                <span className="text-white">2024 (LONDON.UK)</span>
              </div>
              <div className="flex justify-between">
                <span>SYSTEM REGISTRY</span>
                <span className="text-white">SYS_01_RELEASE</span>
              </div>
              <div className="flex justify-between">
                <span>INTENSITY STATE</span>
                <span className="text-white">RAW // NOIR</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
