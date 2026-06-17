import React, { useState } from 'react';
import { CartItem } from '../types';
import { X, Trash2, Plus, Minus, ArrowRight, ShieldCheck, Tag, Check, Award, RefreshCw } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, size: string, change: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onClearCart: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart
}: CartDrawerProps) {
  // Checkout flow state: 'cart' | 'shipping' | 'payment' | 'success'
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'shipping' | 'payment' | 'success'>('cart');
  const [promoCode, setPromoCode] = useState<string>('');
  const [couponApplied, setCouponApplied] = useState<boolean>(false);
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  // Shipping form fields
  const [shippingName, setShippingName] = useState<string>('');
  const [shippingEmail, setShippingEmail] = useState<string>('');
  const [shippingAddress, setShippingAddress] = useState<string>('');
  const [shippingZip, setShippingZip] = useState<string>('');

  // Payment form fields
  const [cardNumber, setCardNumber] = useState<string>('');
  const [cardExpiry, setCardExpiry] = useState<string>('');
  const [cardCVV, setCardCVV] = useState<string>('');

  // Receipt details
  const [generatedReceipt, setGeneratedReceipt] = useState<string>('');

  if (!isOpen) return null;

  // Invoice calculations
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const appliedDiscount = couponApplied ? subtotal * 0.15 : 0; // 15% discount code
  const totalAfterDiscount = subtotal - appliedDiscount;
  const shippingCharge = totalAfterDiscount > 600 || totalAfterDiscount === 0 ? 0 : 35;
  const grandTotal = totalAfterDiscount + shippingCharge;

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'ARCH_CORE') {
      setCouponApplied(true);
      setPromoCode('');
    } else {
      alert('INVALID CODE. SYSTEM INPUT FAILED. TRY "ARCH_CORE"');
    }
  };

  const submitShippingForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingName || !shippingEmail || !shippingAddress || !shippingZip) {
      alert('Please fill out all technical shipping parameters.');
      return;
    }
    setCheckoutStep('payment');
  };

  const submitPaymentForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardExpiry || !cardCVV) {
      alert('Card elements cannot be blank.');
      return;
    }

    // Generate simulated order code
    const rIdx = Math.floor(1000 + Math.random() * 9000);
    setGeneratedReceipt(`#ATC-${rIdx}-RELEASE01`);
    setCheckoutStep('success');
  };

  const resetCheckout = () => {
    onClearCart();
    setCheckoutStep('cart');
    setCouponApplied(false);
    setShippingName('');
    setShippingEmail('');
    setShippingAddress('');
    setShippingZip('');
    setCardNumber('');
    setCardExpiry('');
    setCardCVV('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[400] flex justify-end bg-black/75 backdrop-blur-sm">
      {/* Background click close */}
      <div className="absolute inset-0 z-0 cursor-pointer" onClick={onClose}></div>

      {/* Slideout right panel with Zero Roundedness */}
      <div 
        className="relative z-10 w-full max-w-[480px] bg-black/60 backdrop-blur-2xl border-l border-white/10 h-full flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/35">
          <div>
            <span className="font-mono text-[9px] text-[#8e9192] tracking-widest uppercase block">// SYSTEM SHIPMENT BAG</span>
            <h3 className="font-display-lg text-[18px] text-white font-heavy uppercase tracking-tight mt-0.5">
              {checkoutStep === 'cart' && 'ACTIVE STOCK BAG'}
              {checkoutStep === 'shipping' && 'SHIPPING ALLOCATION'}
              {checkoutStep === 'payment' && 'CREDENTIAL TRANSFER'}
              {checkoutStep === 'success' && 'TRANSACTION CONFIRMED'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-on-surface-variant hover:text-white border border-outline-variant/20 hover:border-white/50 p-2 transition-all cursor-pointer"
            aria-label="Close Shopping Bag drawer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Dynamic step body */}
        <div className="flex-1 overflow-y-auto p-6 text-left">
          {checkoutStep === 'cart' && (
            <>
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 border border-dashed border-outline-variant/40 flex items-center justify-center text-on-surface-variant mb-4">
                    <Trash2 size={18} className="opacity-45" />
                  </div>
                  <span className="font-mono text-[11px] text-white tracking-widest uppercase">
                    BAG ALLOCATION IS CURRENTLY EMPTY
                  </span>
                  <p className="font-mono text-[10px] text-on-surface-variant mt-2 max-w-xs leading-relaxed">
                    Verify our FW24 Collections list and add premium modular designs to deploy virtual tactility.
                  </p>
                  <button
                    onClick={onClose}
                    className="mt-6 border border-white/20 hover:border-white px-8 py-3 font-mono text-[10px] text-white tracking-widest uppercase transition-all"
                  >
                    CONTINUE SCANNING
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {cartItems.map((item) => (
                    <div 
                      key={`${item.product.id}-${item.selectedSize}`}
                      className="flex gap-4 border border-outline-variant/20 p-3 bg-surface"
                    >
                      {/* Image thumbnail */}
                      <div className="w-16 h-20 bg-surface-container flex-shrink-0">
                        <img 
                          src={item.product.image} 
                          alt={item.product.alt} 
                          className="w-full h-full object-cover grayscale"
                        />
                      </div>

                      {/* Content details */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-mono text-[8px] text-on-surface-variant uppercase">{item.product.category}</span>
                            <h4 className="font-display-lg text-[13px] text-white uppercase font-bold mt-0.5 tracking-tight">
                              {item.product.name}
                            </h4>
                            <span className="inline-block mt-1 text-[9px] font-mono text-white bg-neutral-800 px-2 py-0.5">
                              SIZE: {item.selectedSize}
                            </span>
                          </div>
                          
                          <button
                            onClick={() => onRemoveItem(item.product.id, item.selectedSize)}
                            className="text-[#93000a] hover:text-[#ffb4ab] transition-colors p-1"
                            title="Remove element"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>

                        {/* Quantity and Price adjustment */}
                        <div className="flex justify-between items-center mt-3">
                          <div className="flex items-center border border-outline-variant/30 bg-black">
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, -1)}
                              className="p-1 px-2 text-[#8e9192] hover:text-white"
                            >
                              <Minus size={10} />
                            </button>
                            <span className="font-mono text-[11px] text-white px-2.5">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, 1)}
                              className="p-1 px-2 text-[#8e9192] hover:text-white"
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                          <span className="font-mono text-[12px] text-white font-bold">
                            ${(item.product.price * item.quantity).toFixed(0)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Promotion/Promo section */}
                  <div className="border-t border-outline-variant/25 pt-6 mt-2">
                    <span className="font-mono text-[10px] text-white tracking-widest block mb-3 opacity-60">
                      VOUCHER SYSTEM // APPLY DISPATCH CODE:
                    </span>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={12} />
                        <input
                          type="text"
                          placeholder="e.g. ARCH_CORE (15% OFF)"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value)}
                          className="w-full bg-black text-[11px] font-mono pl-8 pr-3 py-2.5 border border-outline-variant/30 text-white outline-none focus:border-white focus:ring-0 placeholder:text-neutral-700 uppercase"
                        />
                      </div>
                      <button
                        onClick={handleApplyPromo}
                        className="bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider"
                      >
                        APPLY
                      </button>
                    </div>
                    {couponApplied && (
                      <p className="font-mono text-[10px] text-green-400 mt-2 flex items-center gap-1.5 uppercase">
                        <Check size={11} />
                        <span>DISCOUNT CODE 'ARCH_CORE' LOADED SUCCESS (-15%)</span>
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Checkout Step: Shipping Addresses */}
          {checkoutStep === 'shipping' && (
            <form onSubmit={submitShippingForm} className="flex flex-col gap-5">
              <span className="font-mono text-[10px] text-[#8e9192] uppercase block mb-2 font-bold">// SHIPMENT ATTRIBUTES</span>
              
              <div className="flex flex-col">
                <label className="font-mono text-[10px] text-white uppercase mb-1">Full Legal Name</label>
                <input
                  type="text"
                  required
                  placeholder="EX: ADRIAN VOID"
                  value={shippingName}
                  onChange={(e) => setShippingName(e.target.value)}
                  className="bg-black text-[12px] font-mono px-3 py-3 border border-outline-variant/30 text-white outline-none focus:border-white placeholder:text-neutral-700 uppercase"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-mono text-[10px] text-white uppercase mb-1">Email Endpoint</label>
                <input
                  type="email"
                  required
                  placeholder="EX: VOID@ARCH-TYPE.ONLINE"
                  value={shippingEmail}
                  onChange={(e) => setShippingEmail(e.target.value)}
                  className="bg-black text-[12px] font-mono px-3 py-3 border border-outline-variant/30 text-white outline-none focus:border-white placeholder:text-neutral-700"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-mono text-[10px] text-white uppercase mb-1">Destination Address</label>
                <input
                  type="text"
                  required
                  placeholder="EX: 48 BRUTALIST SECTOR PLAZA"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="bg-black text-[12px] font-mono px-3 py-3 border border-outline-variant/30 text-white outline-none focus:border-white placeholder:text-neutral-700 uppercase"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-mono text-[10px] text-white uppercase mb-1">Postal Zip Code</label>
                <input
                  type="text"
                  required
                  placeholder="EX: EC1A 2DD"
                  value={shippingZip}
                  onChange={(e) => setShippingZip(e.target.value)}
                  className="bg-black text-[12px] font-mono px-3 py-3 border border-outline-variant/30 text-white outline-none focus:border-white placeholder:text-neutral-700 uppercase"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-white hover:bg-neutral-200 text-black font-mono text-[11px] font-bold tracking-widest uppercase mt-6"
              >
                COMPILE BILLING INFORMATION
              </button>

              <button
                type="button"
                onClick={() => setCheckoutStep('cart')}
                className="w-full text-center text-[#8e9192] hover:text-white font-mono text-[10px] uppercase mt-2"
              >
                // RETURN TO BAG ADJUSTMENT
              </button>
            </form>
          )}

          {/* Checkout Step: Credit Details */}
          {checkoutStep === 'payment' && (
            <form onSubmit={submitPaymentForm} className="flex flex-col gap-5">
              <span className="font-mono text-[10px] text-[#8e9192] uppercase block mb-2 font-bold">// SECURE LEDGER SYSTEM</span>

              <div className="bg-[#1c1b1b] border border-outline-variant/20 p-4 font-mono text-[10px] text-on-surface-variant">
                <span className="text-white font-bold block mb-1">DELIVERY SECTOR DETECTED:</span>
                Address: {shippingAddress.toUpperCase()}, {shippingZip.toUpperCase()} <br />
                Target Segment: {shippingName.toUpperCase()}
              </div>
              
              <div className="flex flex-col">
                <label className="font-mono text-[10px] text-white uppercase mb-1">Credit Card Number</label>
                <input
                  type="text"
                  required
                  placeholder="4111 8890 0112 0048"
                  maxLength={19}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="bg-black text-[12px] font-mono px-3 py-3 border border-outline-variant/30 text-white outline-none focus:border-white placeholder:text-neutral-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="font-mono text-[10px] text-white uppercase mb-1">Expiration Index</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="bg-black text-[12px] font-mono px-3 py-3 border border-outline-variant/30 text-white outline-none focus:border-white placeholder:text-neutral-700"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="font-mono text-[10px] text-white uppercase mb-1">CVV Code</label>
                  <input
                    type="password"
                    required
                    maxLength={4}
                    placeholder="***"
                    value={cardCVV}
                    onChange={(e) => setCardCVV(e.target.value)}
                    className="bg-black text-[12px] font-mono px-3 py-3 border border-outline-variant/30 text-white outline-none focus:border-white placeholder:text-neutral-700"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-white hover:bg-neutral-200 text-black font-mono text-[11px] font-bold tracking-widest uppercase mt-6"
              >
                COMMIT SECURE DISPATCH - ${grandTotal.toFixed(0)}
              </button>

              <button
                type="button"
                onClick={() => setCheckoutStep('shipping')}
                className="w-full text-center text-[#8e9192] hover:text-white font-mono text-[10px] uppercase mt-2"
              >
                // BACK TO DESTINATION DETAILS
              </button>
            </form>
          )}

          {/* Checkout Step: Success receipt screen */}
          {checkoutStep === 'success' && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <Award size={36} className="text-white mb-4 animate-bounce" />
              <span className="font-mono text-[13px] text-white tracking-widest uppercase font-bold">
                SYSTEM ORDER ALLOCATION SUCCESSFUL
              </span>
              
              <div className="border border-outline-variant/30 bg-black p-4 my-6 font-mono text-[10px] text-[#c4c7c8] space-y-2 w-full text-left">
                <p className="flex justify-between">
                  <span>DISPATCH CODE:</span>
                  <span className="text-white font-bold">{generatedReceipt}</span>
                </p>
                <p className="flex justify-between">
                  <span>ALLOCATE_TARGET:</span>
                  <span className="text-white">{shippingName.toUpperCase()}</span>
                </p>
                <p className="flex justify-between">
                  <span>BILLING_TRANSFER:</span>
                  <span className="text-white">${grandTotal.toFixed(2)} USD</span>
                </p>
                <p className="flex justify-between">
                  <span>COMMITTED_LOD:</span>
                  <span className="text-white">LOD_0 System Deployment</span>
                </p>
              </div>

              <p className="font-mono text-[11px] text-on-surface-variant leading-relaxed max-w-sm">
                We have registered your financial payload securely. Standard logistics transport has been activated. A tracking blueprint will land in your telemetry node.
              </p>

              <button
                onClick={resetCheckout}
                className="mt-8 bg-white hover:bg-neutral-200 text-black px-10 py-3.5 font-mono text-[10px] font-bold tracking-widest uppercase"
              >
                EXIT DISPATCH CONSOLE
              </button>
            </div>
          )}
        </div>

        {/* Totals panel / Footer (Only if checkout is not a success module yet) */}
        {checkoutStep !== 'success' && cartItems.length > 0 && (
          <div className="p-6 bg-[#070707] border-t border-outline-variant/20">
            <div className="space-y-2.5 mb-6 font-mono text-[11px] text-on-surface-variant">
              <div className="flex justify-between">
                <span>SUBTOTAL VALUE:</span>
                <span className="text-white font-bold">${subtotal.toFixed(2)}</span>
              </div>
              {couponApplied && (
                <div className="flex justify-between text-green-400">
                  <span>ARCH_CORE DISCOUNT (-15%):</span>
                  <span>-${appliedDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>SECURE SYSTEMS TRANSPORT:</span>
                <span className="text-white">
                  {shippingCharge === 0 ? 'FREE DISPATCH' : `$${shippingCharge.toFixed(2)}`}
                </span>
              </div>
              {shippingCharge > 0 && (
                <div className="text-[9px] text-[#8e9192] text-left">
                  * Deploy $600.00 value for complimentary Systems Transport.
                </div>
              )}
              <div className="border-t border-outline-variant/15 pr-1.5 my-2"></div>
              <div className="flex justify-between text-[13px] text-white font-bold font-display-lg pt-1">
                <span>PAYMENT PAYLOAD TOTAL:</span>
                <span>${grandTotal.toFixed(2)} USD</span>
              </div>
            </div>

            {checkoutStep === 'cart' && (
              <button
                onClick={() => setCheckoutStep('shipping')}
                className="w-full py-4 bg-white hover:bg-neutral-200 text-black font-mono text-[11px] font-bold tracking-widest uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>INITIATE TRANSACTION PROCEDURES</span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
