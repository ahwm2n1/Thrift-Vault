/* ============================================================
   ThriftVault — Main JavaScript (Enhanced)
   Description: All interactive functionality for index.html
   Includes: Slider, mobile menu, search, quick view modal,
   cart/wishlist management, bottom action icons, newsletter.
   ============================================================ */

'use strict';

/* ============================================================
   1. UTILITY HELPERS & STORAGE
   ============================================================ */

function showToast(message, duration = 2800) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  if (!toast || !toastMsg) return;
  toastMsg.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('tv_cart')) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem('tv_cart', JSON.stringify(cart));
}

function getWishlist() {
  try {
    return JSON.parse(localStorage.getItem('tv_wishlist')) || [];
  } catch {
    return [];
  }
}

function saveWishlist(list) {
  localStorage.setItem('tv_wishlist', JSON.stringify(list));
}

function updateCartBadge() {
  const cart = getCart();
  const total = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  document.querySelectorAll('#cartCount').forEach(el => {
    el.textContent = total;
    el.style.display = total > 0 ? 'flex' : 'none';
  });
}

function updateWishlistBadge() {
  const list = getWishlist();
  document.querySelectorAll('#wishlistCount').forEach(el => {
    el.textContent = list.length;
    el.style.display = list.length > 0 ? 'flex' : 'none';
  });
}

function addToCart(product) {
  const cart = getCart();
  const key = `${product.id}_${product.size || 'default'}`;
  const existing = cart.find(i => i.key === key);
  if (existing) {
    existing.qty = (existing.qty || 1) + (product.qty || 1);
  } else {
    cart.push({ ...product, key, qty: product.qty || 1 });
  }
  saveCart(cart);
  updateCartBadge();
  showToast(`"${product.name}" added to cart!`);
}

function addToWishlist(product) {
  const list = getWishlist();
  const exists = list.find(i => i.id === product.id);
  if (exists) {
    showToast(`Already in your wishlist!`);
    return;
  }
  list.push(product);
  saveWishlist(list);
  updateWishlistBadge();
  showToast(`"${product.name}" added to wishlist!`);
}

function readCardData(card) {
  return {
    id:       card.dataset.id,
    name:     card.dataset.name,
    brand:    card.dataset.brand || '',
    price:    card.dataset.price,
    original: card.dataset.original || '0',
    image:    card.dataset.image,
    image2:   card.dataset.image2 || card.dataset.image,
    sizes:    JSON.parse(card.dataset.sizes || '["S","M","L","XL"]'),
  };
}

/* ============================================================
   2. HEADER SCROLL EFFECT
   ============================================================ */
(function initScrollEffect() {
  const header = document.getElementById('mainHeader');
  if (!header) return;
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ============================================================
   3. MOBILE MENU
   ============================================================ */
(function initMobileMenu() {
  const hamburger  = document.getElementById('hamburgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeBtn   = document.getElementById('mobileMenuClose');
  const overlay    = document.getElementById('mobileOverlay');
  if (!hamburger || !mobileMenu) return;
  function openMenu() {
    mobileMenu.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    mobileMenu.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }
  hamburger.addEventListener('click', openMenu);
  closeBtn && closeBtn.addEventListener('click', closeMenu);
  overlay.addEventListener('click', closeMenu);
  document.addEventListener('keydown', e => e.key === 'Escape' && closeMenu());
})();

/* ============================================================
   4. SEARCH BAR TOGGLE
   ============================================================ */
(function initSearch() {
  const toggleBtn  = document.getElementById('searchToggleBtn');
  const searchBar  = document.getElementById('searchBar');
  const closeBtn   = document.getElementById('searchCloseBtn');
  const searchInput = document.getElementById('searchInput');
  if (!toggleBtn || !searchBar) return;
  function openSearch() {
    searchBar.classList.add('open');
    searchInput && setTimeout(() => searchInput.focus(), 50);
  }
  function closeSearch() {
    searchBar.classList.remove('open');
  }
  toggleBtn.addEventListener('click', openSearch);
  closeBtn && closeBtn.addEventListener('click', closeSearch);
  document.addEventListener('keydown', e => e.key === 'Escape' && closeSearch());
  document.addEventListener('click', e => {
    const header = document.getElementById('mainHeader');
    if (header && !header.contains(e.target)) closeSearch();
  });
})();

/* ============================================================
   5. HERO SLIDER
   ============================================================ */
(function initSlider() {
  const track    = document.getElementById('sliderTrack');
  const dots     = document.querySelectorAll('.dot');
  const prevBtn  = document.getElementById('sliderPrev');
  const nextBtn  = document.getElementById('sliderNext');
  if (!track) return;
  const slides = track.querySelectorAll('.slide');
  const total  = slides.length;
  let current  = 0;
  let autoplayTimer = null;
  let startX = 0, isDragging = false;
  function goTo(index) {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === current));
  }
  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }
  function startAutoplay() { stopAutoplay(); autoplayTimer = setInterval(next, 4500); }
  function stopAutoplay() { clearInterval(autoplayTimer); }
  nextBtn?.addEventListener('click', () => { next(); startAutoplay(); });
  prevBtn?.addEventListener('click', () => { prev(); startAutoplay(); });
  dots.forEach(dot => {
    dot.addEventListener('click', () => { goTo(parseInt(dot.dataset.index)); startAutoplay(); });
  });
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; isDragging = true; stopAutoplay(); }, { passive: true });
  track.addEventListener('touchend', e => {
    if (!isDragging) return;
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? next() : prev();
    isDragging = false;
    startAutoplay();
  });
  track.addEventListener('mouseenter', stopAutoplay);
  track.addEventListener('mouseleave', startAutoplay);
  goTo(0);
  startAutoplay();
})();

/* ============================================================
   6. QUICK VIEW MODAL (with dynamic data)
   ============================================================ */
(function initQuickView() {
  const overlay      = document.getElementById('quickViewOverlay');
  const modal        = document.getElementById('quickViewModal');
  const closeBtn     = document.getElementById('modalClose');
  const modalImage   = document.getElementById('modalImage');
  const modalBrand   = document.getElementById('modalBrand');
  const modalName    = document.getElementById('modalName');
  const modalPrice   = document.getElementById('modalPrice');
  const modalOriginal = document.getElementById('modalOriginal');
  const modalSizes   = document.getElementById('modalSizes');
  const qtyInput     = document.getElementById('qtyInput');
  const qtyMinus     = document.getElementById('qtyMinus');
  const qtyPlus      = document.getElementById('qtyPlus');
  const addCartBtn   = document.getElementById('modalAddCart');
  const wishlistBtn  = document.getElementById('modalWishlist');
  const detailLink   = document.getElementById('modalDetailLink');

  if (!overlay) return;

  let currentProduct = null;
  let selectedSize = '';

  function formatPrice(p) {
    return `Rs. ${parseInt(p).toLocaleString('en-PK')}`;
  }

  function openModal(product) {
    currentProduct = product;
    selectedSize = product.sizes[0] || '';
    modalImage.src = product.image;
    modalImage.alt = product.name;
    modalBrand.textContent = product.brand;
    modalName.textContent = product.name;
    modalPrice.textContent = formatPrice(product.price);
    if (product.original && parseInt(product.original) > 0) {
      modalOriginal.textContent = formatPrice(product.original);
      modalOriginal.style.display = 'inline';
    } else {
      modalOriginal.style.display = 'none';
    }
    modalSizes.innerHTML = '';
    product.sizes.forEach(size => {
      const btn = document.createElement('button');
      btn.className = 'size-btn' + (size === selectedSize ? ' selected' : '');
      btn.textContent = size;
      btn.addEventListener('click', () => {
        selectedSize = size;
        modalSizes.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
      modalSizes.appendChild(btn);
    });
    qtyInput.value = 1;
    detailLink.href = `product.html?id=${product.id}`;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  closeBtn?.addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  qtyMinus?.addEventListener('click', () => {
    let v = parseInt(qtyInput.value) || 1;
    if (v > 1) qtyInput.value = v - 1;
  });
  qtyPlus?.addEventListener('click', () => {
    let v = parseInt(qtyInput.value) || 1;
    if (v < 10) qtyInput.value = v + 1;
  });

  addCartBtn?.addEventListener('click', () => {
    if (!currentProduct) return;
    addToCart({
      id:    currentProduct.id,
      name:  currentProduct.name,
      brand: currentProduct.brand,
      price: currentProduct.price,
      image: currentProduct.image,
      size:  selectedSize,
      qty:   parseInt(qtyInput.value) || 1,
    });
    closeModal();
  });

  wishlistBtn?.addEventListener('click', () => {
    if (!currentProduct) return;
    addToWishlist({
      id:    currentProduct.id,
      name:  currentProduct.name,
      brand: currentProduct.brand,
      price: currentProduct.price,
      image: currentProduct.image,
    });
  });

  // Delegate quick view from icon-quick-view buttons
  document.addEventListener('click', e => {
    const qvBtn = e.target.closest('.icon-quick-view');
    if (!qvBtn) return;
    const card = qvBtn.closest('.product-card');
    if (!card) return;
    openModal(readCardData(card));
  });
})();

/* ============================================================
   7. ADD TO CART (icon-add-cart) & WISHLIST (icon-wishlist)
   ============================================================ */
(function initCardActions() {
  // Add to cart via icon-add-cart
  document.addEventListener('click', e => {
    const btn = e.target.closest('.icon-add-cart');
    if (!btn) return;
    const card = btn.closest('.product-card');
    if (!card) return;
    const data = readCardData(card);
    addToCart({
      id:    data.id,
      name:  data.name,
      brand: data.brand,
      price: data.price,
      image: data.image,
      size:  data.sizes[0] || 'default',
      qty:   1,
    });
    // visual feedback
    const icon = btn.querySelector('i');
    if (icon) {
      btn.style.background = '#2e7d32';
      btn.style.color = '#fff';
      setTimeout(() => { btn.style.background = ''; btn.style.color = ''; }, 800);
    }
  });

  // Wishlist from icon-wishlist
  document.addEventListener('click', e => {
    const btn = e.target.closest('.icon-wishlist');
    if (!btn) return;
    const card = btn.closest('.product-card');
    if (!card) return;
    const data = readCardData(card);
    addToWishlist({
      id:    data.id,
      name:  data.name,
      brand: data.brand,
      price: data.price,
      image: data.image,
    });
    // change heart icon solid
    const icon = btn.querySelector('i');
    if (icon) {
      icon.classList.remove('fa-regular');
      icon.classList.add('fa-solid');
      icon.style.color = '#e53935';
      setTimeout(() => {
        icon.classList.remove('fa-solid');
        icon.classList.add('fa-regular');
        icon.style.color = '';
      }, 1500);
    }
  });
})();

/* ============================================================
   8. NEWSLETTER FORM
   ============================================================ */
(function initNewsletter() {
  const form    = document.getElementById('newsletterForm');
  const success = document.getElementById('newsletterSuccess');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.querySelector('.newsletter__input');
    if (!input || !input.value.trim()) return;
    const inputWrap = form.querySelector('.newsletter__input-wrap');
    if (inputWrap) inputWrap.style.display = 'none';
    if (success) success.style.display = 'flex';
    localStorage.setItem('tv_newsletter', input.value.trim());
  });
})();

/* ============================================================
   9. BADGE INIT ON PAGE LOAD
   ============================================================ */
updateCartBadge();
updateWishlistBadge();

/* ============================================================
   10. LAZY IMAGE FALLBACK
   ============================================================ */
document.querySelectorAll('img').forEach(img => {
  img.addEventListener('error', function() {
    this.style.background = '#f0f0f0';
    this.removeAttribute('src');
  });
});

/* ============================================================
   11. SMOOTH ANCHOR SCROLL (for footer links with #)
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ============================================================
   12. SECTION REVEAL ON SCROLL (Intersection Observer)
   ============================================================ */
(function initScrollReveal() {
  const sections = document.querySelectorAll('.categories, .products-section, .sale-section, .brands-section, .newsletter-section');
  const style = document.createElement('style');
  style.textContent = `
    .reveal-section { opacity: 0; transform: translateY(28px); transition: opacity 0.6s ease, transform 0.6s ease; }
    .reveal-section.visible { opacity: 1; transform: translateY(0); }
    .product-card { opacity: 0; transform: translateY(20px); transition: opacity 0.45s ease, transform 0.45s ease; }
    .product-card.visible { opacity: 1; transform: translateY(0); }
  `;
  document.head.appendChild(style);
  sections.forEach(s => s.classList.add('reveal-section'));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.product-card').forEach((card, i) => {
          setTimeout(() => card.classList.add('visible'), i * 80);
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  sections.forEach(s => observer.observe(s));
})();