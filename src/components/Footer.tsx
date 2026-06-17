import { Globe, Terminal } from 'lucide-react';

interface FooterProps {
  scrollToSection: (selector: string) => void;
}

export default function Footer({ scrollToSection }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="footer-view" className="bg-black/35 backdrop-blur-xl border-t border-white/5 w-full py-20 mt-24">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 px-6 md:px-16 max-w-7xl mx-auto">
        <div className="flex flex-col space-y-4 text-left">
          <span className="font-display-lg text-[32px] md:text-[42px] tracking-tighter text-white font-black leading-none uppercase">
            ARCH-TYPE
          </span>
          <p className="font-label-caps text-on-surface-variant max-w-sm text-[12px] uppercase tracking-wider leading-relaxed">
            ENGINEERING LUXURY THROUGH INDUSTRIAL MINIMALISM. ESTABLISHED 2024. BRUTALIST INTEGRITY // SYSTEM RESILIENCE.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-left">
          <div className="flex flex-col space-y-4">
            <span className="font-label-caps text-[12px] tracking-[0.25em] text-white uppercase font-bold text-left block">
              NAVIGATION
            </span>
            <button
              onClick={() => scrollToSection('#collections-view')}
              className="font-label-caps text-[11px] text-on-surface-variant hover:text-white uppercase tracking-widest text-left block transition-colors"
            >
              COLLECTIONS
            </button>
            <button
              onClick={() => scrollToSection('#archive-view')}
              className="font-label-caps text-[11px] text-on-surface-variant hover:text-white uppercase tracking-widest text-left block transition-colors"
            >
              ARCHIVE
            </button>
            <button
              onClick={() => scrollToSection('#virtual-view')}
              className="font-label-caps text-[11px] text-on-surface-variant hover:text-white uppercase tracking-widest text-left block transition-colors"
            >
              3D VIEWPORT
            </button>
          </div>
          <div className="flex flex-col space-y-4 text-left">
            <span className="font-label-caps text-[12px] tracking-[0.25em] text-white uppercase font-bold text-left block">
              RESOURCES
            </span>
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="font-label-caps text-[11px] text-on-surface-variant hover:text-white uppercase tracking-widest block transition-colors"
            >
              SHIPPING POLICY
            </a>
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="font-label-caps text-[11px] text-on-surface-variant hover:text-white uppercase tracking-widest block transition-colors"
            >
              TERMS OF WORK
            </a>
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="font-label-caps text-[11px] text-on-surface-variant hover:text-white uppercase tracking-widest block transition-colors"
            >
              CAREERS HUB
            </a>
          </div>
        </div>
      </div>

      <div className="mt-16 px-6 md:px-16 max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center border-t border-outline-variant/10 pt-8 gap-4">
        <span className="font-label-caps text-[10px] text-on-surface-variant opacity-60 tracking-wider">
          © {currentYear} ARCH-TYPE INDUSTRIAL DESIGN & DEVELOPMENT Co. ALL RIGHTS RESERVED.
        </span>
        <div className="flex space-x-6">
          <button className="text-on-surface-variant hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 font-mono text-[10px]">
            <Globe size={14} />
            <span>GLOBAL.EN</span>
          </button>
          <button className="text-on-surface-variant hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 font-mono text-[10px]">
            <Terminal size={14} />
            <span>SYS_SHELL</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
