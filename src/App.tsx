import React, { useState, useRef, useEffect } from 'react';
import { products } from './data';
import { Product, CartItem, FilterCategory, SortOption } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import ShaderBackground from './components/ShaderBackground';
import InteractiveViewer3D from './components/InteractiveViewer3D';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import SavedBlueprintsDrawer from './components/SavedBlueprintsDrawer';
import { ArrowDown, Rotate3d, HelpCircle, Check, Flame, SlidersHorizontal, ArrowUpDown, ChevronDown } from 'lucide-react';

export default function App() {
  // Shopping Cart & Drawer states
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Active navigation tab & focus filters
  const [activeTab, setActiveTab] = useState<'collections' | 'archive' | '3D' | 'home'>('home');
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('ALL');
  const [sortOption, setSortOption] = useState<SortOption>('DEFAULT');

  // Saved Blueprints (wishlist) states
  const [savedProducts, setSavedProducts] = useState<Product[]>([]);
  const [savedOpen, setSavedOpen] = useState<boolean>(false);

  // On mount, load initial wishlisted items from local disk registry
  useEffect(() => {
    try {
      const stored = localStorage.getItem('arch_saved_blueprints');
      if (stored) {
        const parsedIds = JSON.parse(stored) as string[];
        const matchingProducts = products.filter(p => parsedIds.includes(p.id));
        setSavedProducts(matchingProducts);
      }
    } catch (e) {
      console.warn('Failed to load blueprints from system terminal local storage', e);
    }
  }, []);

  // Save updates back to storage
  const handleToggleSave = (product: Product) => {
    setSavedProducts((prevSaved) => {
      const exists = prevSaved.some((p) => p.id === product.id);
      let nextSaved: Product[];
      if (exists) {
        nextSaved = prevSaved.filter((p) => p.id !== product.id);
      } else {
        nextSaved = [...prevSaved, product];
      }
      try {
        localStorage.setItem('arch_saved_blueprints', JSON.stringify(nextSaved.map(p => p.id)));
      } catch (e) {
        console.warn('Failed to commit blueprint update to local storage', e);
      }
      return nextSaved;
    });
  };

  // Interactive 3D Model coupling: what is loaded right now in virtual viewer?
  const [inspectedProduct, setInspectedProduct] = useState<Product | undefined>(products[0]);

  // Add to Shopping Bag
  const handleAddToBag = (product: Product, size: string) => {
    setCart((prevCart) => {
      const existingIdx = prevCart.findIndex(
        (item) => item.product.id === product.id && item.selectedSize === size
      );

      if (existingIdx > -1) {
        const nextCart = [...prevCart];
        nextCart[existingIdx].quantity += 1;
        return nextCart;
      }

      return [...prevCart, { product, quantity: 1, selectedSize: size }];
    });
    setCartOpen(true);
  };

  // Update Cart quantities
  const handleUpdateQuantity = (productId: string, size: string, change: number) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.product.id === productId && item.selectedSize === size) {
            return { ...item, quantity: item.quantity + change };
          }
          return item;
        })
        .filter((item) => item.quantity > 0);
    });
  };

  // Remove element from Bag
  const handleRemoveItem = (productId: string, size: string) => {
    setCart((prevCart) =>
      prevCart.filter((item) => !(item.product.id === productId && item.selectedSize === size))
    );
  };

  // Wipe Bag
  const handleClearCart = () => {
    setCart([]);
  };

  // Coupler to mount garment mesh into the 3D visualizer
  const handleInspect3D = (product: Product) => {
    setInspectedProduct(product);
    setActiveTab('3D');
    setTimeout(() => {
      scrollToSection('#virtual-view');
    }, 100);
  };

  // Helper smooth scroll handler
  const scrollToSection = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Combined Filtering and Sorting pipeline
  const filteredProducts = products.filter((prod) => {
    if (filterCategory === 'ALL') return true;
    return prod.category === filterCategory;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOption === 'PRICE_ASC') return a.price - b.price;
    if (sortOption === 'PRICE_DESC') return b.price - a.price;
    return 0; // default order matching data.ts
  });

  return (
    <div className="min-h-screen bg-[#131313] text-[#e5e2e1] font-sans selection:bg-white selection:text-black flex flex-col relative">
      <div className="grain-overlay"></div>

      {/* Persistent Navigation */}
      <Header
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        onCartToggle={() => setCartOpen(!cartOpen)}
        savedCount={savedProducts.length}
        onSavedToggle={() => setSavedOpen(!savedOpen)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        scrollToSection={scrollToSection}
      />

      {/* MAIN CONTAINER */}
      <main className="flex-grow flex flex-col">
        {/* HERO BANNER SECTION */}
        <section id="hero-top" className="relative h-screen w-full flex items-center justify-center overflow-hidden">
          {/* Animated flowing wave canvas underlay */}
          <ShaderBackground opacity={0.45} speedMultiplier={0.16} />

          {/* Real 3D Vector rotating background floating behind text */}
          <div className="absolute inset-0 z-0 pointer-events-none opacity-30 flex items-center justify-center scale-150">
            <ShaderBackground opacity={0.3} speedMultiplier={0.25} />
          </div>

          <div className="relative z-10 text-center flex flex-col items-center px-6">
            <span className="font-mono text-[11px] tracking-[0.35em] text-[#8e9192] uppercase block mb-3 animate-fade-in">
              SYS MODEL STAGE RELEASE // 2026.06
            </span>
            <h1 className="font-display font-extrabold text-[44px] md:text-[84px] text-white leading-none tracking-tighter uppercase select-none">
              ARCH-TYPE<br />INDUSTRIAL
            </h1>
            <p className="font-mono text-[11px] text-on-surface-variant max-w-md uppercase tracking-wider mt-6 leading-relaxed">
              ENGINEERING LUXURY THROUGH INDUSTRIAL MINIMALISM. ACCENTUATING RAW STRUCTURAL TAILORING AND HIGH RESILIENCE METROPOLITAN WEAR.
            </p>

            <button
              onClick={() => {
                setActiveTab('collections');
                scrollToSection('#collections-view');
              }}
              className="mt-12 bg-transparent hover:bg-white text-white hover:text-black border border-white/20 hover:border-white px-10 py-4 font-mono text-[11px] tracking-[0.2em] font-bold uppercase transition-all duration-300 pointer-events-auto"
            >
              DISCOVER COLLECTION
            </button>
          </div>

          <button
            onClick={() => scrollToSection('#new-arrivals')}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 hover:text-white transition-colors animate-bounce flex flex-col items-center cursor-pointer gap-2"
          >
            <span className="font-mono text-[8px] tracking-[0.2em] uppercase">SCROLL FOR DETAILS</span>
            <ArrowDown size={14} />
          </button>
        </section>

        {/* BENTO GRID: COMPACT EDITORIAL HIGHLIGHTS */}
        <section id="new-arrivals" className="relative py-24 px-6 md:px-16 max-w-7xl mx-auto w-full border-t border-outline-variant/10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div className="text-left">
              <span className="font-mono text-[10px] text-on-surface-variant tracking-[0.3em] uppercase block mb-1">
                SEASON 01 // FALL-WINTER
              </span>
              <h2 className="font-display text-[32px] md:text-[48px] text-white font-extrabold tracking-tighter uppercase leading-none">
                NEW ARRIVALS
              </h2>
            </div>
            <button
              onClick={() => {
                setFilterCategory('ALL');
                scrollToSection('#collections-view');
              }}
              className="font-mono text-[11px] uppercase tracking-wider text-white border-b border-white pb-1 hover:opacity-60 transition-opacity"
            >
              VIEW FULL INVENTORY
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-left">
            {/* Bento Block 1: Large Editorial Hero Card */}
            <div 
              className="md:col-span-8 group relative overflow-hidden bg-surface-container h-[550px] border border-outline-variant/20 hover:border-white/50 transition-colors"
              onClick={() => {
                const parka = products.find(p => p.id === 'gravity-parka-01');
                if (parka) setSelectedProduct(parka);
              }}
            >
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBrSBS-XlUW1kCBENL7DdbFVPmB33ZGRBZyleFhqOMnFAM3g3rod6lTR_beRVUlhv0VxGHeD6emGBKRp6f0xuEk-l8TNvm8nfIZO9lB3VKeCrldUVutMg0FuQ1Y4iXXsY6yNhfnvfWWzK471qOiCuVMWPb2BbGzJqdh9XkYozJ-5d_skuK8EAINHkEHWBR8aN8c4eG0JswvfRA0K0IhOcguIZVhUWywEC322MAlhSBMWUtHJWLfkhXNLGhzas7ifTLeE1miEeCHIVc"
                alt="Structured black oversized industrial parkway coating."
                className="w-full h-full object-cover grayscale transition-transform duration-1000 group-hover:scale-105 group-hover:grayscale-0"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex flex-col justify-end p-8">
                <span className="font-mono text-[9px] text-[#ffb4ab] border border-[#ffb4ab]/40 bg-black/60 px-3.5 py-1 uppercase tracking-widest block w-max mb-3">
                  LIMITED EDITION ALLOCATION
                </span>
                <h3 className="font-display text-[24px] md:text-[32px] text-white uppercase font-black tracking-tight leading-tight">
                  GRAVITY PARKA 01
                </h3>
                <p className="text-on-surface-variant font-mono text-[11px] mt-2 max-w-md hidden md:block">
                  Engineered with diamond ripstop shell parameters and custom high-tensile modular structural collar plates.
                </p>
                <span className="font-mono text-[9px] text-white tracking-widest uppercase mt-4 block">
                  {"// CLICK FOR SPECIFICATION Blueprints ->"}
                </span>
              </div>
            </div>

            {/* Bento Block 2: Dual right side column */}
            <div className="md:col-span-4 flex flex-col gap-6">
              {/* Sold out tactical belt component */}
              <div 
                className="group relative overflow-hidden bg-surface-container h-[263px] border border-outline-variant/20 hover:border-[#93000a]/50 transition-colors"
                onClick={() => {
                  const belt = products.find(p => p.id === 'utility-belt-tactical');
                  if (belt) setSelectedProduct(belt);
                }}
              >
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBpzNns5iLihHTMBKblMZxTY6RC-EAMNzrdCb8Si1056jxj4v-lkN9LN95_kGNixTtg3-_8ycucVzdLhPY6Phsy6a-ckDahqSDeAbtOmIj4pexYMVyKHt0W_WSz_4kE1q-ba7EwFZ9MAHOd-uSJ6EPTimf2FQ3ExbHLumg6tdc-lquO2027GyN2KYNdk0Rvjq-qNPSgkH8VjhZL5h8OZ2wEyQ347qnD47FCHLCxaHIIsbKkBgIiHCMYfB4ypKRJBbqTyK5oqThOlgc"
                  alt="High quality nylon tactical utility belt with cobra buckle detail."
                  className="w-full h-full object-cover grayscale transition-transform duration-[800ms] group-hover:scale-105"
                />
                
                <div className="absolute top-4 right-4 bg-[#93000a] text-[#ffdad6] border border-[#ffb4ab]/30 px-3 py-1 font-mono text-[9px] tracking-widest uppercase font-bold">
                  SOLD OUT
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent flex flex-col justify-end p-5">
                  <span className="font-mono text-[8px] text-on-surface-variant uppercase">// ACCESSORY</span>
                  <h4 className="font-display text-[16px] text-white uppercase font-bold tracking-tight">
                    TACTICAL UTILITY BELT
                  </h4>
                  <span className="font-mono text-[9px] text-[#ffb4ab] mt-1.5 uppercase block">
                    No active inventory allocated
                  </span>
                </div>
              </div>

              {/* Sculpt hoodie with quick action */}
              <div 
                className="group relative overflow-hidden bg-surface-container h-[263px] border border-outline-variant/20 hover:border-white/50 transition-colors"
                onClick={() => {
                  const hood = products.find(p => p.id === 'sculpt-hoodie');
                  if (hood) setSelectedProduct(hood);
                }}
              >
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAuHUAHPdKNWn5V31zshbh0tC9B0YkwjAXFw1PlE3nWpAwvIGeRDe7iz6vCZfZAkkkytfdX_A_wgGz8HbSnzQWafHpyv77cCcuV4IIok-tPMN4S01jcrxu0rxD8tiPK8FZQIvl7SVmnNyzKn3cGk3YpiztXSra_Eng3_ivy0-eb--lWx0ytK-el67c7yQb6sMD6RL3s6kKt7mE390AYq4YWD-tCodUw7-6Yov22dATcdpe0Umi2o0LvXBaxo-Jjj9ezPM1rHEcqFEM"
                  alt="High contrast studio knit details of Sculpt Hoodie cowl."
                  className="w-full h-full object-cover grayscale transition-transform duration-[800ms] group-hover:scale-105 group-hover:grayscale-0"
                />

                <div className="absolute inset-0 bg-black/40 backdrop-blur-[1.5px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const hood = products.find(p => p.id === 'sculpt-hoodie');
                      if (hood) handleAddToBag(hood, 'M');
                    }}
                    className="bg-white hover:bg-neutral-200 text-black px-6 py-2.5 font-mono text-[10px] font-bold tracking-widest uppercase transition-colors"
                  >
                    QUICK SECURE (SIZE M)
                  </button>
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent flex flex-col justify-end p-5 pointer-events-none">
                  <span className="font-mono text-[8px] text-on-surface-variant uppercase">// COWL HOURS</span>
                  <h4 className="font-display text-[16px] text-white uppercase font-bold tracking-tight">
                    SCULPT COWL HOODIE
                  </h4>
                  <span className="font-mono text-[9px] text-[#ffffff] font-medium block mt-1.5">
                    $290.00 USD
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PARALLAX & EDITORIAL SECTION: THE ARCHIVE */}
        <section id="archive-view" className="relative w-full min-h-[640px] bg-[#0E0E0E] flex flex-col items-center justify-center overflow-hidden border-t border-b border-white/5 py-16">
          <div className="absolute inset-0 z-0">
            {/* Highly detailed widescreen architectural warehouse archive graphic */}
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuB8PxEpH6kf1OWsrERWkZVoSNchgj_Xj9WxRqJxbRY3KxF8it6B30XT9MqmZ3XbuUzwueL_9YzeB6aonutcCNdyaf6FghVnqGUn7FVldLSpJhjkF841qFT-MUB74njYHF6gq9QgpjM8AbqLZbjEMTAIsK2jsqKCJ1fxIeozVX_qG8RobyOReMOxp29FcmfrKMa9CPyb0pU0TQNZu6klbmfdATZ-7LAgbcBs0O5pIhM_mqxgpb6gpTedrDxTgabBxKOWDaHzXaCRmrw"
              alt="Moody industrial steel hangar structure transformed as a digital research workspace."
              className="w-full h-full object-cover opacity-15 grayscale brightness-50 pointer-events-none"
            />
          </div>

          <div className="relative z-10 w-full max-w-5xl px-6 flex flex-col items-center text-center space-y-12">
            <div className="space-y-4">
              <span className="font-mono text-[10px] tracking-[0.3em] text-[#8e9192] uppercase block">
                CRAVATT RETROSPECTION PORTAL // SECURE BLUEPRINTS 
              </span>
              <h2 className="font-display font-extrabold text-[36px] md:text-[64px] text-white leading-none tracking-tighter uppercase select-none">
                THE ARCHIVE
              </h2>
              <p className="font-mono text-[11px] text-on-surface-variant max-w-xl mx-auto uppercase leading-relaxed tracking-wider">
                A COMPLETE RETROSPECTIVE OF STRUCTURAL FASHION FORM EVOLUTION. SELECTING RE-ENVISIONED SILHOUETTES THAT ESTABLISHED CORE ARCHITECTURAL IDENTITIES.
              </p>
            </div>

            {/* Premium Archive Bento blueprint Cards replacing terminal */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left">
              {[
                {
                  code: 'PARKA_1994_PROT',
                  title: '1994 OVERSIZED PARKA SCHEMA',
                  origin: 'LONDON DESIGN WAREHOUSE 4',
                  specs: 'Laminated tarpaulin canvas, oil-treated metal seams.',
                  notes: 'Heavy silhouettes, zero curve grids. Oversized military wind blocks.',
                  border: 'border-[#3b82f6]/20'
                },
                {
                  code: 'UNIFORM_1998_CRE',
                  title: '1998 INDUSTRIAL UTILITY CARGO',
                  origin: 'BRUTALIST SECTOR A BASE',
                  specs: 'Military nylon canvas weaves, steel belt loop tensioners.',
                  notes: 'Pure utility. Engineered for total structural mobility & storage.',
                  border: 'border-white/10'
                },
                {
                  code: 'COWL_2004_PANEL',
                  title: '2004 SCULPTURAL COWL HOODIE',
                  origin: 'LONDON CENTRAL STUDIO BLOCK',
                  specs: 'Extreme density organic jersey loopback, integrated face mask.',
                  notes: 'Replaces standard flat collars. Creates a custom protective shroud.',
                  border: 'border-white/10'
                }
              ].map((item, index) => (
                <div 
                  key={index}
                  className={`bg-black/40 backdrop-blur-xl border ${item.border} rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:border-[#3b82f6]/50 transition-all duration-300 shadow-[0_4px_30px_rgba(0,0,0,0.4)] group/card`}
                >
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-mono text-[8px] text-[#3b82f6] tracking-widest">{item.code}</span>
                      <span className="inline-block w-1.5 h-1.5 bg-[#3b82f6] rounded-full animate-pulse opacity-60"></span>
                    </div>
                    <h3 className="text-white font-bold font-sans text-xs uppercase tracking-tight group-hover/card:text-[#3b82f6] transition-colors">
                      {item.title}
                    </h3>
                    <p className="font-mono text-[9px] text-[#8e9192] uppercase mt-1">ORIGIN: {item.origin}</p>
                    <p className="font-mono text-[10px] text-on-surface-variant uppercase mt-3 leading-relaxed">
                      {item.specs}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-white/5">
                    <span className="font-mono text-[8px] text-[#8e9192] uppercase block">Designer Notes:</span>
                    <p className="font-mono text-[9px] text-[#8e9192] uppercase mt-0.5 leading-normal">
                      {item.notes}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3D VECTOR STAGE SECTION: VIRTUAL TACTILITY */}
        <section id="virtual-view" className="bg-[#121212] py-20 px-6 md:px-16 border-b border-outline-variant/10">
          <div className="max-w-7xl mx-auto w-full flex flex-col lg:flex-row gap-12 text-left">
            {/* Explanatory telemetry notes */}
            <div className="w-full lg:w-1/3 flex flex-col justify-between py-2">
              <div>
                <span className="font-mono text-[10px] text-on-surface-variant tracking-[0.25em] uppercase block mb-1">
                  INTERACTIVE // 3D STAGE
                </span>
                <h2 className="font-display text-[32px] md:text-[48px] text-white font-extrabold tracking-tighter uppercase leading-none mb-6">
                  VIRTUAL TACTILITY
                </h2>
                <p className="font-mono text-[11.5px] text-on-surface-variant leading-relaxed uppercase mb-4 tracking-wide font-thin">
                  EXAMINE WIREFRAME PARAMETERS AND STRUCTURAL SURFACE SHEAR RATIOS IN REAL TIME BEFORE ADDING GARMENTS TO DISPATCH BLUEPRINTS.
                </p>
                <p className="font-mono text-[11.5px] text-on-surface-variant leading-relaxed uppercase mb-8 tracking-wide font-thin">
                  DRAG DIRECTLY INSIDE THE CENTRAL WEBGL VIEWPORT COORDINATE SYSTEM TO ROTATE SKELETON GEOMETRY. SCROLL ON STAGE FIELD TO ACTIVATE CLOSE RANGE FIELD ZOOM.
                </p>
              </div>

              {/* Connected active item selection indicator list */}
              <div className="border-t border-outline-variant/25 pt-6 space-y-3">
                <span className="font-mono text-[9px] text-[#8e9192] tracking-widest uppercase block">// SWITCH STAGE GEOMETRY</span>
                <div className="grid grid-cols-2 gap-2">
                  {products.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setInspectedProduct(p)}
                      className={`px-3 py-2 text-[10px] font-mono text-left leading-normal sharp-corners border transition-all truncate uppercase ${
                        inspectedProduct?.id === p.id
                          ? 'bg-white text-black border-white'
                          : 'border-outline-variant/30 text-on-surface-variant hover:text-white hover:border-white/50'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Interactive Canvas stage */}
            <div className="w-full lg:w-2/3">
              <InteractiveViewer3D
                activeProduct={inspectedProduct}
                onAddToBag={handleAddToBag}
              />
            </div>
          </div>
        </section>

        {/* FULL CATALOGUE GRID: COLLECTIONS VIEW */}
        <section id="collections-view" className="py-24 px-6 md:px-16 max-w-7xl mx-auto w-full flex-grow text-left">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6 border-b border-outline-variant/10 pb-8">
            <div className="text-left">
              <span className="font-mono text-[10px] text-on-surface-variant tracking-[0.3em] uppercase block mb-1">
                SYSTEM 01 // FW24 ALLOCATIONS
              </span>
              <h2 className="font-display text-[44px] md:text-[64px] text-white font-extrabold tracking-tighter uppercase leading-none">
                COLLECTIONS
              </h2>
            </div>
            
            <p className="font-mono text-[11px] text-on-surface-variant max-w-xs uppercase tracking-wider leading-relaxed">
              ARCHITECTURAL SILHOUETTES TAILORED SPECIFICALLY FOR ACCENTUATING HIGH-DENSITY URBAN RESILIENCE COVERT COATING.
            </p>
          </div>

          {/* Filtering and sorting controls */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 bg-[#181817] border border-outline-variant/20 p-4 sharp-corners">
            {/* Category tabs */}
            <div className="flex flex-wrap gap-1 md:gap-2">
              <button
                onClick={() => setFilterCategory('ALL')}
                className={`px-4 py-2 font-mono text-[10px] tracking-widest uppercase transition-all ${
                  filterCategory === 'ALL'
                    ? 'bg-white text-black font-bold'
                    : 'text-on-surface-variant hover:text-white'
                }`}
              >
                All Modules
              </button>
              {(['OUTERWEAR', 'BOTTOMS', 'ESSENTIALS', 'LAYERING', 'ACCESSORIES'] as FilterCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-4 py-2 font-mono text-[10px] tracking-widest uppercase transition-all ${
                    filterCategory === cat
                      ? 'bg-white text-black font-bold'
                      : 'text-on-surface-variant hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sorter selector panel */}
            <div className="flex items-center gap-2.5 font-mono text-[10px] text-on-surface-variant border-t md:border-t-0 border-outline-variant/20 pt-3 md:pt-0 w-full md:w-auto justify-between md:justify-start">
              <div className="flex items-center gap-1.5 font-semibold">
                <ArrowUpDown size={11} />
                <span>Price Sort:</span>
              </div>
              <div className="relative">
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as SortOption)}
                  className="bg-black text-white px-3.5 py-1.5 pr-8 border border-outline-variant/30 sharp-corners text-[10px] uppercase cursor-pointer outline-none focus:border-white appearance-none"
                >
                  <option value="DEFAULT">DEFAULT BLUEPRINT</option>
                  <option value="PRICE_ASC">LOWEST TO HIGHEST</option>
                  <option value="PRICE_DESC">HIGHEST TO LOWEST</option>
                </select>
                <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8e9192] pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Catalog grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sortedProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onViewDetails={setSelectedProduct}
                onQuickAdd={(prod) => handleAddToBag(prod, 'M')}
                onInspect3D={handleInspect3D}
                isInspectedIn3D={inspectedProduct?.id === p.id}
                isSaved={savedProducts.some((sp) => sp.id === p.id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
          
          {sortedProducts.length === 0 && (
            <div className="border border-outline-variant/20 p-12 text-center bg-[#1c1b1b]">
              <span className="font-mono text-[11px] text-on-surface-variant uppercase tracking-widest font-bold">
                No active allocated system designs matching category filter parameters.
              </span>
            </div>
          )}
        </section>
      </main>

      {/* FOOTER */}
      <Footer scrollToSection={scrollToSection} />

      {/* Shopping Cart Slider Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Product Information Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
        onInspect3D={handleInspect3D}
        isSaved={selectedProduct ? savedProducts.some((sp) => sp.id === selectedProduct.id) : false}
        onToggleSave={handleToggleSave}
      />

      {/* Saved Blueprints Drawer overlay representation */}
      <SavedBlueprintsDrawer
        isOpen={savedOpen}
        onClose={() => setSavedOpen(false)}
        savedProducts={savedProducts}
        onToggleSave={handleToggleSave}
        onQuickAdd={(prod) => handleAddToBag(prod, 'M')}
        onInspect3D={handleInspect3D}
      />
    </div>
  );
}
