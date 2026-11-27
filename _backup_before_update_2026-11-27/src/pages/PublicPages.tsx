import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import type { Product } from '../context/AppContext';
import { Services } from './Services';
import { About } from './About';
import { Contact } from './Contact';

export const Home: React.FC = () => {
  return (
    <div className="home-wrapper">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <span className="badge hero-badge">EST. 2008</span>
          <h1 className="hero-title">BOSS RAP</h1>
          <p className="hero-subtitle">MOTOR SHOP</p>
          <p className="hero-description">
            BULACAN'S PREMIER DESTINATION FOR PROFESSIONAL MOTORCYCLE TUNE-UPS, HIGH-PERFORMANCE UPGRADES, AND GENUINE OEM SPARE PARTS.
          </p>
          <div className="hero-actions">
            <Link to="/shop">
              <button className="primary hero-btn-primary">EXPLORE INVENTORY</button>
            </Link>
            <Link to="/services">
              <button className="hero-btn-secondary">OUR SERVICES</button>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="stats-section">
        <div className="stat-box">
          <h3>500+</h3>
          <p>GENUINE SPARE PARTS</p>
        </div>
        <div className="stat-box">
          <h3>1,500+</h3>
          <p>REGISTERED MEMBERS</p>
        </div>
        <div className="stat-box">
          <h3>15+ YEARS</h3>
          <p>ON-THE-ROAD EXPERTISE</p>
        </div>
      </section>

      {/* Featured Services Preview */}
      <section className="services-preview">
        <div className="services-header">
          <h2>POPULAR MAINTENANCE SERVICES</h2>
          <p>RIDE SAFE WITH EXPERT REPAIRS AND GENUINE SPARES</p>
        </div>

        <div className="services-grid">
          {[
            { name: 'ENGINE TUNE-UP', desc: 'Full throttle body cleaning, valve clearance adjustment, and electronics calibration.', label: '₱500+' },
            { name: 'SYNTHETIC OIL CHANGE', desc: 'Premium 4T engine lubricant drain & replace, filter inspection, and chain lubing.', label: '₱350+' },
            { name: 'EXHAUST / CV UPGRADE', desc: 'Professional performance CVT cleaning and aftermarket exhaust fitting.', label: '₱350+' },
            { name: 'ENGINE OVERHAUL', desc: 'Cylinder re-boring, carbon scrubbing, gasket replacement, and full piston tuning.', label: '₱5,000+' }
          ].map(service => (
            <div key={service.name} className="service-card">
              <div>
                <div className="service-header">
                  <h4>{service.name}</h4>
                  <span className="badge">{service.label}</span>
                </div>
                <p className="service-desc">{service.desc}</p>
              </div>
              <Link to="/services">
                <button>LEARN MORE</button>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Join Club */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>JOIN THE BOSS RAP RIDER CLUB</h2>
          <p>
            Earn 1 points for every ₱100 spent. Redeem points for custom parts discounts. Access your virtual QR membership card instantly on your dashboard.
          </p>
          <Link to="/register">
            <button className="primary cta-btn">REGISTER AS A MEMBER</button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export const Shop: React.FC = () => {
  const {
    products,
    setProducts,
    promos,
    sales,
    setSales,
    currentUser,
    members,
    setMembers,
    pointsSettings
  } = useAppContext();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // Shopping Cart & Modal states
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Checkout flow states
  const [checkoutStep, setCheckoutStep] = useState<'CART' | 'DETAILS'>('CART');
  const [checkoutForm, setCheckoutForm] = useState({
    deliveryType: 'PICKUP' as 'PICKUP' | 'DELIVERY',
    address: '',
    phone: '',
    guestName: '',
    paymentMethod: 'CASH' as 'CASH' | 'E-WALLET' | 'ONLINE BANK',
    paymentRef: ''
  });

  // Coupon state
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<any | null>(null);
  const [promoError, setPromoError] = useState('');

  // Post-purchase Receipt State
  const [showReceipt, setShowReceipt] = useState<any | null>(null);

  const categories = ['ALL', ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.barcode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Category Icon SVG Generator
  const getCategoryIcon = (category: string) => {
    const c = category.toLowerCase();
    if (c.includes('lubri')) return (
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ff5e36' }}>
        <path d="M12 22a7 7 0 0 0 7-7c0-4.3-7-11-7-11S5 10.7 5 15a7 7 0 0 0 7 7z" fill="#ff5e36" fillOpacity="0.15" />
      </svg>
    );
    if (c.includes('brake')) return (
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#3b82f6' }}>
        <circle cx="12" cy="12" r="10" fill="#3b82f6" fillOpacity="0.1" />
        <circle cx="12" cy="12" r="6" />
        <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
      </svg>
    );
    if (c.includes('tire')) return (
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#10b981' }}>
        <circle cx="12" cy="12" r="9" fill="#10b981" fillOpacity="0.1" />
        <circle cx="12" cy="12" r="5" />
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      </svg>
    );
    if (c.includes('elect')) return (
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#eab308' }}>
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="#eab308" fillOpacity="0.15" />
      </svg>
    );
    return (
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="gear-icon" style={{ color: '#000' }}>
        <circle cx="12" cy="12" r="3" fill="#000" fillOpacity="0.1" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    );
  };

  // Cart operations
  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.product.id === product.id);
    const cartQty = existing ? existing.quantity : 0;

    if (product.stock <= cartQty) {
      alert(`INSUFFICIENT STOCK: Only ${product.stock} units available.`);
      return;
    }

    if (existing) {
      setCart(cart.map(item =>
        item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, qty: number) => {
    const item = cart.find(i => i.product.id === productId);
    if (!item) return;

    if (qty <= 0) {
      setCart(cart.filter(i => i.product.id !== productId));
      return;
    }

    if (item.product.stock < qty) {
      alert(`INSUFFICIENT STOCK: Only ${item.product.stock} units available.`);
      return;
    }

    setCart(cart.map(i =>
      i.product.id === productId ? { ...i, quantity: qty } : i
    ));
  };

  // Totals calculations
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  // Promo code validation
  const applyPromo = () => {
    setPromoError('');
    if (!promoCode) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const match = promos.find(p => p.name.toUpperCase() === promoCode.toUpperCase() && p.active && todayStr >= p.startDate && todayStr <= p.endDate);

    if (match) {
      if (subtotal >= match.minSpend) {
        setAppliedPromo(match);
      } else {
        setPromoError(`MINIMUM SPEND OF ₱${match.minSpend} REQUIRED FOR THIS PROMO.`);
      }
    } else {
      setPromoError('INVALID OR EXPIRED PROMO CODE.');
    }
  };

  const discountApplied = appliedPromo ? (subtotal * appliedPromo.discountPercent) / 100 : 0;
  const total = subtotal - discountApplied;

  // Checkout submission
  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    // Validate stock levels once more
    for (const item of cart) {
      const fresh = products.find(p => p.id === item.product.id);
      if (!fresh || fresh.stock < item.quantity) {
        alert(`STOCK HAS CHANGED: ${item.product.name} is no longer fully available.`);
        return;
      }
    }

    // Validate guest checkouts
    if (!currentUser && (!checkoutForm.guestName || !checkoutForm.phone)) {
      alert('PLEASE PROVIDE YOUR NAME AND CONTACT PHONE.');
      return;
    }

    // Validate deliveries
    if (checkoutForm.deliveryType === 'DELIVERY' && !checkoutForm.address) {
      alert('PLEASE PROVIDE A DELIVERY ADDRESS.');
      return;
    }

    // Validate digital reference
    if (checkoutForm.paymentMethod !== 'CASH' && !checkoutForm.paymentRef) {
      alert('PLEASE PROVIDE THE TRANSACTION REFERENCE NUMBER.');
      return;
    }

    const saleId = `S_ONL${Date.now().toString().slice(-6)}`;
    const isDelivery = checkoutForm.deliveryType === 'DELIVERY';
    const saleItems = cart.map(item => ({
      productId: item.product.id,
      name: item.product.name,
      quantity: item.quantity,
      price: item.product.price
    }));

    const newSale = {
      id: saleId,
      items: saleItems,
      subtotal,
      discountApplied,
      total,
      date: new Date().toISOString(),
      memberId: currentUser?.memberId || undefined,
      channel: 'ONLINE/FACEBOOK' as const,
      fulfillmentType: isDelivery ? 'DELIVERY' as const : 'STORE PICKUP' as const,
      orderStatus: isDelivery ? 'PREPARING' as const : 'ORDER PLACED' as const,
      trackingCode: `${isDelivery ? 'LALA' : 'PICKUP'}-${saleId}`,
      paymentMethod: checkoutForm.paymentMethod,
      paymentRef: checkoutForm.paymentMethod !== 'CASH' ? checkoutForm.paymentRef : undefined,
      notes: isDelivery
        ? `SHIPPING: LALAMOVE. ADDR: ${checkoutForm.address.toUpperCase()}. PHONE: ${checkoutForm.phone}`
        : 'STORE PICKUP'
    };

    // 1. Deduct Inventory stock
    const updatedProducts = products.map(p => {
      const cartItem = cart.find(item => item.product.id === p.id);
      return cartItem ? { ...p, stock: Math.max(0, p.stock - cartItem.quantity) } : p;
    });
    setProducts(updatedProducts);

    // 2. Award Points
    if (currentUser?.memberId) {
      const pointsEarned = Math.floor(total / pointsSettings.currencyPerPoint);
      const updatedMembers = members.map(m =>
        m.id === currentUser.memberId ? { ...m, points: m.points + pointsEarned } : m
      );
      setMembers(updatedMembers);
    }

    // 3. Add to sales database
    setSales([...sales, newSale]);

    // 4. Trigger Receipt and Reset cart
    setShowReceipt({
      ...newSale,
      guestName: currentUser ? undefined : checkoutForm.guestName.toUpperCase(),
      deliveryDetails: checkoutForm.deliveryType === 'DELIVERY' ? checkoutForm.address : undefined
    });
    setCart([]);
    setAppliedPromo(null);
    setPromoCode('');
    setIsCartOpen(false);
    setCheckoutStep('CART');
    setCheckoutForm({
      deliveryType: 'PICKUP',
      address: '',
      phone: '',
      guestName: '',
      paymentMethod: 'CASH',
      paymentRef: ''
    });
  };

  const getCompatibilityList = (pName: string) => {
    const name = pName.toLowerCase();
    if (name.includes('oil')) return 'HONDA CLICK, YAMAHA MIO, SUZUKI RAIDER, VESPA, UNIVERSAL 4T SCOOTERS & MOTORCYCLES';
    if (name.includes('brake')) return 'HONDA CLICK 125i/150i, BEAT, PCX, MIO I 125, AEROX FRONT DISC';
    if (name.includes('tire')) return '17-INCH RIMS, YAMAHA SNIPER, HONDA WAVE, SUZUKI RAIDER 150';
    if (name.includes('spark')) return 'ALL FI & CARBURETOR 100CC TO 150CC SINGLE CYLINDER MOTORCYCLES';
    return 'UNIVERSAL FITMENT - PLEASE CONFIRM WITH MECHANICAL STAFF AT COUNTER';
  };

  return (
    <div className="shop-wrapper">
      {/* Floating Shopping Cart Button */}
      <button
        onClick={() => setIsCartOpen(true)}
        className="floating-cart-btn"
      >
        🛒
        {cart.length > 0 && (
          <span className="cart-badge">
            {cart.reduce((sum, item) => sum + item.quantity, 0)}
          </span>
        )}
      </button>

      {/* Header section */}
      <section className="shop-header-section">
        <h1>SHOP SPARE PARTS</h1>
        <p>EXPLORE HIGH-QUALITY OEM MOTOR PARTS AND ACCESSORIES.</p>
      </section>

      {/* Filter and Search Navbar */}
      <div className="shop-filters">
        <div className="category-filters">
          {categories.map(cat => (
            <button
              key={cat}
              className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="search-container">
          <input
            type="text"
            placeholder="Search parts by name, code, barcode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="no-products">
          <span>🔩</span>
          <h3>NO PRODUCTS MATCH YOUR FILTERS</h3>
          <p>Try adjusting your search terms or selecting a different category filter.</p>
        </div>
      ) : (
        <div className="products-grid">
          {filteredProducts.map(product => (
            <div
              key={product.id}
              className="product-card"
              onClick={() => setSelectedProduct(product)}
            >
              <div className="product-image">
                {getCategoryIcon(product.category)}
                <span className="product-brand">BOSS RAP SPARES</span>
                <code className="product-barcode">BC: {product.barcode}</code>
              </div>

              <div className="product-details">
                <div>
                  <div className="product-header">
                    <span className="badge category-badge">{product.category.toUpperCase()}</span>
                    {product.stock <= product.lowStockLevel && product.stock > 0 && (
                      <span className="badge danger low-stock">LOW STOCK</span>
                    )}
                  </div>
                  <h4 className="product-name">{product.name}</h4>
                  <p className="product-description">{product.description}</p>
                </div>

                <div className="product-footer">
                  <span className="product-price">₱{product.price.toLocaleString()}</span>
                  <span className={`badge ${product.stock <= product.lowStockLevel ? 'danger' : ''}`}>
                    {product.stock > 0 ? `${product.stock} IN STOCK` : 'OUT OF STOCK'}
                  </span>
                </div>

                <button
                  className="add-to-cart-btn primary"
                  disabled={product.stock <= 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(product);
                  }}
                >
                  {product.stock > 0 ? '🛒 Add to Cart' : '❌ OUT OF STOCK'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PRODUCT DETAILS MODAL */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="badge modal-category">{selectedProduct.category.toUpperCase()}</span>
                <h3>{selectedProduct.name}</h3>
              </div>
              <button onClick={() => setSelectedProduct(null)} className="modal-close">✕</button>
            </div>

            <div className="modal-body">
              <div className="modal-image">
                <div className="modal-image-placeholder">
                  {getCategoryIcon(selectedProduct.category)}
                </div>
                <div className="modal-barcode">
                  <div className="barcode-bars">
                    {selectedProduct.barcode.split('').map((char: string, index: number) => {
                      const val = Number(char) || index;
                      const barWidth = (val % 3) + 1;
                      const barColor = (val % 2 === 0) ? '#000' : 'transparent';
                      return <div key={index} className="barcode-bar" style={{ width: `${barWidth}px`, backgroundColor: barColor }}></div>;
                    })}
                  </div>
                  <code>{selectedProduct.barcode}</code>
                </div>
              </div>

              <div className="modal-info">
                <div>
                  <h5>DESCRIPTION</h5>
                  <p>{selectedProduct.description}</p>
                </div>

                <div>
                  <h5>FITMENT & COMPATIBILITY</h5>
                  <p className="compatibility-text">
                    {getCompatibilityList(selectedProduct.name)}
                  </p>
                </div>

                <div className="modal-pricing">
                  <div>
                    <h5>UNIT PRICE</h5>
                    <span className="modal-price">₱{selectedProduct.price.toLocaleString()}</span>
                  </div>
                  <div>
                    <h5>AVAILABILITY</h5>
                    <span className={`badge ${selectedProduct.stock <= selectedProduct.lowStockLevel ? 'danger' : ''}`}>
                      {selectedProduct.stock > 0 ? `${selectedProduct.stock} UNITS IN STOCK` : 'OUT OF STOCK'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <Link
                to={`/contact?message=Hi Boss Rap! I would like to inquire about the availability and purchasing options for the following product: ${selectedProduct.name} (Barcode: ${selectedProduct.barcode}).`}
                onClick={() => setSelectedProduct(null)}
              >
                <button className="inquire-btn">💬 Inquire via Message</button>
              </Link>
              <button
                className="add-to-cart-modal primary"
                disabled={selectedProduct.stock <= 0}
                onClick={() => {
                  addToCart(selectedProduct);
                  setSelectedProduct(null);
                  setIsCartOpen(true);
                }}
              >
                🛒 Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SHOPPING CART DRAWER */}
      {isCartOpen && (
        <div className="modal-overlay cart-overlay" onClick={() => setIsCartOpen(false)}>
          <div className="cart-drawer" onClick={e => e.stopPropagation()}>
            <div className="cart-header">
              <h3>🛒 SHOPPING CART</h3>
              <button onClick={() => setIsCartOpen(false)} className="cart-close">✕</button>
            </div>

            {checkoutStep === 'CART' ? (
              <>
                <div className="cart-items">
                  {cart.length === 0 ? (
                    <div className="empty-cart">
                      <span>⚙️</span>
                      <p>YOUR CART IS EMPTY</p>
                      <button onClick={() => setIsCartOpen(false)}>KEEP SHOPPING</button>
                    </div>
                  ) : (
                    cart.map(item => (
                      <div key={item.product.id} className="cart-item">
                        <div className="cart-item-icon">
                          {getCategoryIcon(item.product.category)}
                        </div>

                        <div className="cart-item-details">
                          <div>
                            <h4>{item.product.name}</h4>
                            <span className="cart-item-price">₱{item.product.price.toLocaleString()}</span>
                          </div>

                          <div className="cart-item-actions">
                            <div className="quantity-counter">
                              <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>-</button>
                              <span>{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>+</button>
                            </div>

                            <button
                              onClick={() => updateQuantity(item.product.id, 0)}
                              className="remove-item"
                            >
                              REMOVE
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="cart-footer">
                    <div className="promo-section">
                      <input
                        type="text"
                        placeholder="ENTER PROMO CODE (E.G. WELCOME10)"
                        value={promoCode}
                        onChange={e => setPromoCode(e.target.value.toUpperCase())}
                      />
                      <button onClick={applyPromo}>APPLY</button>
                    </div>
                    {promoError && <p className="promo-error">⚠️ {promoError}</p>}
                    {appliedPromo && (
                      <div className="promo-applied">
                        <span>PROMO APPLIED: {appliedPromo.name}</span>
                        <span>-{appliedPromo.discountPercent}% OFF</span>
                      </div>
                    )}

                    <div className="pricing-summary">
                      <div>
                        <span>SUBTOTAL:</span>
                        <span>₱{subtotal.toLocaleString()}</span>
                      </div>
                      {discountApplied > 0 && (
                        <div className="discount-row">
                          <span>PROMO DISCOUNT:</span>
                          <span>-₱{discountApplied.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="total-row">
                        <span>GRAND TOTAL:</span>
                        <span>₱{total.toLocaleString()}</span>
                      </div>

                      {currentUser && (
                        <div className="points-earned">
                          <span>MEMBER LOYALTY POINTS EARNED:</span>
                          <span>+{Math.floor(total / pointsSettings.currencyPerPoint)} PTS</span>
                        </div>
                      )}
                    </div>

                    <button
                      className="checkout-btn"
                      onClick={() => setCheckoutStep('DETAILS')}
                    >
                      PROCEED TO CHECKOUT
                    </button>
                  </div>
                )}
              </>
            ) : (
              <form onSubmit={handleCheckout} className="checkout-form">
                <div className="checkout-form-body">
                  <div>
                    <label>DELIVERY TYPE</label>
                    <div className="delivery-options">
                      <button
                        type="button"
                        className={checkoutForm.deliveryType === 'PICKUP' ? 'primary' : ''}
                        onClick={() => setCheckoutForm({ ...checkoutForm, deliveryType: 'PICKUP' })}
                      >
                        STORE PICKUP
                      </button>
                      <button
                        type="button"
                        className={checkoutForm.deliveryType === 'DELIVERY' ? 'primary' : ''}
                        onClick={() => setCheckoutForm({ ...checkoutForm, deliveryType: 'DELIVERY' })}
                      >
                        DELIVERY (LALAMOVE)
                      </button>
                    </div>
                  </div>

                  <div className="customer-section">
                    <h4>CUSTOMER CONTACT</h4>

                    {currentUser ? (
                      <div className="member-info">
                        <p>Logged in Member: <span className="bold">{currentUser.name}</span></p>
                        <p>Member ID: <span className="bold">{currentUser.memberId}</span></p>
                        {checkoutForm.deliveryType === 'DELIVERY' && (
                          <div>
                            <label>CONTACT PHONE NUMBER</label>
                            <input
                              type="text"
                              required
                              value={checkoutForm.phone}
                              onChange={e => setCheckoutForm({ ...checkoutForm, phone: e.target.value })}
                              placeholder="09XXXXXXXXX"
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="guest-info">
                        <div>
                          <label>YOUR FULL NAME</label>
                          <input
                            type="text"
                            required
                            value={checkoutForm.guestName}
                            onChange={e => setCheckoutForm({ ...checkoutForm, guestName: e.target.value })}
                            placeholder="E.G. JUAN DELA CRUZ"
                          />
                        </div>
                        <div>
                          <label>CONTACT PHONE</label>
                          <input
                            type="text"
                            required
                            value={checkoutForm.phone}
                            onChange={e => setCheckoutForm({ ...checkoutForm, phone: e.target.value })}
                            placeholder="E.G. 09171234567"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {checkoutForm.deliveryType === 'DELIVERY' && (
                    <div>
                      <label>DELIVERY ADDRESS (BULACAN AREA ONLY)</label>
                      <textarea
                        required
                        rows={3}
                        value={checkoutForm.address}
                        onChange={e => setCheckoutForm({ ...checkoutForm, address: e.target.value })}
                        placeholder="SPECIFY COMPLETE ADDRESS..."
                      />
                      <p className="delivery-note">* Lalamove delivery fee is shouldered by the customer upon delivery.</p>
                    </div>
                  )}

                  <div className="payment-section">
                    <label>PAYMENT METHOD</label>
                    <div className="payment-options">
                      {['CASH', 'E-WALLET', 'ONLINE BANK'].map(method => (
                        <button
                          key={method}
                          type="button"
                          className={checkoutForm.paymentMethod === method ? 'primary' : ''}
                          onClick={() => setCheckoutForm({ ...checkoutForm, paymentMethod: method as any })}
                        >
                          {method === 'CASH' ? (checkoutForm.deliveryType === 'DELIVERY' ? 'COD (CASH)' : 'COP (CASH)') : method}
                        </button>
                      ))}
                    </div>

                    {checkoutForm.paymentMethod !== 'CASH' && (
                      <div className="digital-payment">
                        <div className="payment-directory">
                          <p className="bold">💳 DIGITAL PAYMENT DIRECTORY:</p>
                          <p>• GCASH: 0912-345-6789 (BOSS RAP MOTOR SHOP)</p>
                          <p>• BDO BANK: 0012-3456-7890 (BOSS RAP INC)</p>
                        </div>
                        <label>TRANSACTION REFERENCE NUMBER</label>
                        <input
                          type="text"
                          required
                          value={checkoutForm.paymentRef}
                          onChange={e => setCheckoutForm({ ...checkoutForm, paymentRef: e.target.value })}
                          placeholder="ENTER GCASH/BANK REF #"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="checkout-footer">
                  <div className="checkout-pricing">
                    <div>
                      <span>Subtotal:</span>
                      <span>₱{subtotal.toLocaleString()}</span>
                    </div>
                    {discountApplied > 0 && (
                      <div className="discount-row">
                        <span>Discount:</span>
                        <span>-₱{discountApplied.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="total-row">
                      <span>Grand Total:</span>
                      <span>₱{total.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="checkout-actions">
                    <button type="button" onClick={() => setCheckoutStep('CART')}>BACK</button>
                    <button type="submit" className="checkout-btn">COMPLETE ORDER</button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* COMPLETED ONLINE ORDER RECEIPT MODAL */}
      {showReceipt && (
        <div className="modal-overlay receipt-overlay">
          <div className="modal receipt-modal">
            <div id="receipt-print-area" className="receipt-content">
              <div className="receipt-header">
                <h3>BOSS RAP MOTOR SHOP</h3>
                <p>BRGY. SULIVAN, BALIUAG, BULACAN</p>
                <p>TEL: +63 912 345 6789</p>
                <div className="receipt-divider">--------------------------------</div>
                <p className="receipt-title">ONLINE TRANSACTION RECEIPT</p>
                <div className="receipt-divider">--------------------------------</div>
              </div>

              <div className="receipt-details">
                <div><span>Order ID:</span><span>{showReceipt.id}</span></div>
                <div><span>Date:</span><span>{new Date(showReceipt.date).toLocaleString()}</span></div>
                <div><span>Customer:</span><span>{showReceipt.guestName || currentUser?.name}</span></div>
                <div><span>Payment:</span><span>{showReceipt.paymentMethod}</span></div>
                {showReceipt.paymentRef && (
                  <div><span>Ref #:</span><span>{showReceipt.paymentRef}</span></div>
                )}
                {showReceipt.memberId && (
                  <div><span>Member ID:</span><span>{showReceipt.memberId}</span></div>
                )}
              </div>

              <div className="receipt-divider">--------------------------------</div>
              <div className="receipt-items">
                {showReceipt.items.map((item: any, index: number) => (
                  <div key={index} className="receipt-item">
                    <div>
                      <span>{item.name}</span>
                      <span>₱{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                    <div className="receipt-item-qty">
                      {item.quantity} x ₱{item.price.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
              <div className="receipt-divider">--------------------------------</div>

              <div className="receipt-totals">
                <div><span>Subtotal:</span><span>₱{showReceipt.subtotal.toLocaleString()}</span></div>
                {showReceipt.discountApplied > 0 && (
                  <div className="discount-row"><span>Promo Discount:</span><span>-₱{showReceipt.discountApplied.toLocaleString()}</span></div>
                )}
                <div className="total-row"><span>GRAND TOTAL:</span><span>₱{showReceipt.total.toLocaleString()}</span></div>
              </div>

              <div className="receipt-divider">--------------------------------</div>
              <div className="receipt-shipping">
                <span className="bold">SHIPPING LOGISTICS:</span>
                <p>{showReceipt.notes}</p>
              </div>

              <div className="receipt-footer">
                <p>ORDER PLACED SUCCESSFULLY!</p>
                <p>In case of pickup, present this receipt code at the counter. For delivery, Lalamove tracking details will be sent via SMS.</p>
                <div className="receipt-divider">--------------------------------</div>
              </div>
            </div>

            <div className="receipt-actions">
              <button className="checkout-btn" onClick={() => window.print()}>PRINT RECEIPT</button>
              <button onClick={() => setShowReceipt(null)}>CLOSE</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const PublicLanding: React.FC = () => {
  return (
    <div className="public-landing">
      <section id="home"><Home /></section>
      <section id="shop" className="section-border"><Shop /></section>
      <section id="services" className="section-border"><Services /></section>
      <section id="about" className="section-border"><About /></section>
      <section id="contact" className="section-border"><Contact /></section>
    </div>
  );
};