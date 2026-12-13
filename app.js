document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Toggle
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const menuIcon = menuToggle.querySelector('i');

  menuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('mobile-active');
    
    // Switch icon between bars and xmark
    if (navMenu.classList.contains('mobile-active')) {
      menuIcon.classList.remove('fa-bars');
      menuIcon.classList.add('fa-xmark');
    } else {
      menuIcon.classList.remove('fa-xmark');
      menuIcon.classList.add('fa-bars');
    }
  });

  // Close mobile menu when clicking a nav link
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('mobile-active');
      menuIcon.classList.remove('fa-xmark');
      menuIcon.classList.add('fa-bars');
    });
  });

  // 2. Header Scroll Effect
  const header = document.getElementById('main-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // 3. Active Link Highlight on Scroll
  const sections = document.querySelectorAll('section');
  window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= (sectionTop - 120)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href').includes(current)) {
        link.classList.add('active');
      }
    });
  });

  // 4. Products Filter & Slider Scroll Reset Logic
  const filterButtons = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');
  const productsGrid = document.getElementById('products-grid');

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      const filterValue = button.getAttribute('data-filter');

      if (productsGrid) {
        productsGrid.scrollTo({ left: 0, behavior: 'smooth' });
      }

      productCards.forEach(card => {
        if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
          card.classList.remove('is-hidden');
          card.style.display = '';
          card.style.opacity = '1';
          card.style.transform = 'scale(1)';
        } else {
          card.classList.add('is-hidden');
          card.style.display = '';
        }
      });
    });
  });

  // 5. Products Slider Navigation Logic (Page / Block Scroll)
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');

  if (productsGrid && prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => {
      const scrollAmount = productsGrid.clientWidth;
      productsGrid.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });

    nextBtn.addEventListener('click', () => {
      const scrollAmount = productsGrid.clientWidth;
      productsGrid.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });
  }

  // ==========================================================================
  // 6. PAKET SERVİS & WHATSAPP SEPET SİSTEMİ MANTIĞI
  // ==========================================================================

  const WHATSAPP_PHONE = '905418616951';
  const MIN_ORDER_AMOUNT = 500;

  function formatTL(amount) {
    return Math.round(amount).toLocaleString('tr-TR') + ' ₺';
  }

  const WEIGHT_STEPS_KG = [
    '250 Gr', '500 Gr', '750 Gr', '1 Kg',
    '1.25 Kg', '1.5 Kg', '1.75 Kg', '2 Kg',
    '2.5 Kg', '3 Kg', '3.5 Kg', '4 Kg', '5 Kg'
  ];

  const WEIGHT_STEPS_ADET = [
    '1 Adet', '2 Adet', '3 Adet', '4 Adet', '5 Adet',
    '6 Adet', '7 Adet', '8 Adet', '9 Adet', '10 Adet'
  ];

  function getWeightMultiplier(weightLabel) {
    if (!weightLabel) return 1;
    const text = String(weightLabel).trim();
    const num = parseFloat(text.replace(',', '.'));
    if (isNaN(num)) return 1;
    if (/gr/i.test(text)) return num / 1000;
    return num;
  }

  function getProductBasePrice(id) {
    const card = document.getElementById(id);
    if (!card) return 0;
    const price = parseFloat(card.getAttribute('data-price'));
    return isNaN(price) ? 0 : price;
  }

  // State
  let cart = [];
  try {
    const savedCart = localStorage.getItem('aed_cart');
    if (savedCart) {
      cart = JSON.parse(savedCart);
      // Hydrate legacy cart items without unitPrice
      cart = cart.map(item => {
        const basePrice = typeof item.unitPrice === 'number' && !isNaN(item.unitPrice)
          ? item.unitPrice
          : getProductBasePrice(item.id);
        return {
          ...item,
          unitPrice: basePrice
        };
      });
    }
  } catch (e) {
    cart = [];
  }

  // DOM Elements
  const headerCartBtn = document.getElementById('header-cart-btn');
  const headerCartBadge = document.getElementById('header-cart-badge');
  const floatingCartBtn = document.getElementById('floating-cart-btn');
  const floatingCartBadge = document.getElementById('floating-cart-badge');
  const floatingCartText = document.getElementById('floating-cart-text');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartCloseBtn = document.getElementById('cart-close-btn');
  const cartStartShopping = document.getElementById('cart-start-shopping');
  const cartEmpty = document.getElementById('cart-empty');
  const cartItemsWrapper = document.getElementById('cart-items-wrapper');
  const cartItemsList = document.getElementById('cart-items-list');
  const cartTotalCount = document.getElementById('cart-total-count');
  const cartTotalPriceEl = document.getElementById('cart-total-price');
  const cartClearBtn = document.getElementById('cart-clear-btn');
  const cartFooter = document.getElementById('cart-footer');
  const whatsappOrderBtn = document.getElementById('btn-whatsapp-order');
  const toastContainer = document.getElementById('toast-container');

  // Min Order Banner Elements
  const cartServiceBanner = document.getElementById('cart-service-banner');
  const cartBannerBadge = document.getElementById('cart-banner-badge');
  const cartBannerText = document.getElementById('cart-banner-text');
  const minOrderProgress = document.getElementById('min-order-progress');
  const minOrderProgressBar = document.getElementById('min-order-progress-bar');

  // Form Fields
  const orderName = document.getElementById('order-name');
  const orderPhone = document.getElementById('order-phone');
  const orderAddress = document.getElementById('order-address');
  const orderNote = document.getElementById('order-note');

  // Load Saved Customer Info
  try {
    const savedCustomer = JSON.parse(localStorage.getItem('aed_customer_info'));
    if (savedCustomer) {
      if (orderName && savedCustomer.name) orderName.value = savedCustomer.name;
      if (orderPhone && savedCustomer.phone) orderPhone.value = savedCustomer.phone;
      if (orderAddress && savedCustomer.address) orderAddress.value = savedCustomer.address;
    }
  } catch (e) {}

  // Dynamic Weight/Gram Stepper & Live Price Update on Product Cards
  document.querySelectorAll('.product-card').forEach(card => {
    const stepper = card.querySelector('.weight-stepper');
    const minusBtn = card.querySelector('.weight-minus');
    const plusBtn = card.querySelector('.weight-plus');
    const valueEl = card.querySelector('.weight-value');
    const amountEl = card.querySelector('.price-amount');
    const unitEl = card.querySelector('.price-unit');
    const basePrice = parseFloat(card.getAttribute('data-price')) || 0;
    const baseUnit = card.getAttribute('data-unit') || 'kg';

    if (stepper && minusBtn && plusBtn && valueEl) {
      const steps = baseUnit === 'adet' ? WEIGHT_STEPS_ADET : WEIGHT_STEPS_KG;
      let currentIndex = steps.indexOf(valueEl.getAttribute('data-weight') || valueEl.textContent.trim());
      if (currentIndex === -1) {
        currentIndex = baseUnit === 'adet' ? 0 : steps.indexOf('1 Kg');
      }

      const syncStepperUI = () => {
        const selected = steps[currentIndex];
        valueEl.textContent = selected;
        valueEl.setAttribute('data-weight', selected);
        minusBtn.disabled = currentIndex <= 0;
        plusBtn.disabled = currentIndex >= steps.length - 1;

        if (amountEl && unitEl && basePrice > 0) {
          const mult = getWeightMultiplier(selected);
          const calcPrice = basePrice * mult;
          amountEl.textContent = formatTL(calcPrice);
          if (selected === '1 Kg' || selected === '1 Adet') {
            unitEl.textContent = `/ ${baseUnit}`;
          } else {
            unitEl.textContent = `/ ${selected.toLowerCase()}`;
          }
        }
      };

      minusBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (currentIndex > 0) {
          currentIndex -= 1;
          syncStepperUI();
        }
      });

      plusBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (currentIndex < steps.length - 1) {
          currentIndex += 1;
          syncStepperUI();
        }
      });

      syncStepperUI();
    }
  });

  // Helpers
  function getItemTotal(item) {
    const unitPrice = typeof item.unitPrice === 'number' ? item.unitPrice : getProductBasePrice(item.id);
    const mult = getWeightMultiplier(item.weight);
    return Math.round(unitPrice * mult * item.qty);
  }

  function getCartTotal() {
    return cart.reduce((sum, item) => sum + getItemTotal(item), 0);
  }

  function saveCart() {
    try {
      localStorage.setItem('aed_cart', JSON.stringify(cart));
    } catch (e) {}
    renderCart();
  }

  function showToast(message, icon = 'fa-circle-check') {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function openCart() {
    if (cartDrawer && cartOverlay) {
      cartDrawer.classList.add('active');
      cartOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeCart() {
    if (cartDrawer && cartOverlay) {
      cartDrawer.classList.remove('active');
      cartOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  function updateServiceBanner(totalPrice) {
    if (!cartServiceBanner || !cartBannerBadge || !cartBannerText) return;

    if (cart.length === 0) {
      cartServiceBanner.classList.remove('is-warning');
      cartBannerBadge.innerHTML = '<i class="fa-solid fa-circle-check"></i> ÜCRETSİZ PAKET SERVİS';
      cartBannerText.innerHTML = `Alanya merkez içi <strong>minimum ${formatTL(MIN_ORDER_AMOUNT)}</strong> siparişlerde teslimat kapınıza kadar <strong>ücretsizdir</strong>.`;
      if (minOrderProgress) minOrderProgress.style.display = 'none';
      return;
    }

    const percent = Math.min(100, Math.round((totalPrice / MIN_ORDER_AMOUNT) * 100));
    if (minOrderProgress && minOrderProgressBar) {
      minOrderProgress.style.display = 'block';
      minOrderProgressBar.style.width = `${percent}%`;
    }

    if (totalPrice < MIN_ORDER_AMOUNT) {
      const remaining = MIN_ORDER_AMOUNT - totalPrice;
      cartServiceBanner.classList.add('is-warning');
      cartBannerBadge.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> MİNİMUM SİPARİŞ ${formatTL(MIN_ORDER_AMOUNT)}`;
      cartBannerText.innerHTML = `Ücretsiz paket servis için sepetinize <strong>${formatTL(remaining)}</strong> daha ürün ekleyin.`;
    } else {
      cartServiceBanner.classList.remove('is-warning');
      cartBannerBadge.innerHTML = '<i class="fa-solid fa-circle-check"></i> ÜCRETSİZ PAKET SERVİS AKTİF';
      cartBannerText.innerHTML = 'Siparişiniz ücretsiz paket servis limitine ulaştı. Hemen gönderebilirsiniz!';
    }
  }

  // Render Cart UI
  function renderCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = getCartTotal();

    if (headerCartBadge) headerCartBadge.textContent = totalItems;
    if (floatingCartBadge) floatingCartBadge.textContent = totalItems;
    if (cartTotalCount) cartTotalCount.textContent = totalItems;
    if (cartTotalPriceEl) cartTotalPriceEl.textContent = formatTL(totalPrice);
    if (floatingCartText) {
      floatingCartText.textContent = totalItems > 0 ? `Sepetim • ${formatTL(totalPrice)}` : 'Sepetim';
    }

    updateServiceBanner(totalPrice);

    if (cart.length === 0) {
      if (cartEmpty) cartEmpty.style.display = 'block';
      if (cartItemsWrapper) cartItemsWrapper.style.display = 'none';
      if (cartFooter) cartFooter.style.display = 'none';
      return;
    }

    if (cartEmpty) cartEmpty.style.display = 'none';
    if (cartItemsWrapper) cartItemsWrapper.style.display = 'block';
    if (cartFooter) cartFooter.style.display = 'block';

    if (cartItemsList) {
      cartItemsList.innerHTML = cart.map((item, index) => {
        const lineTotal = getItemTotal(item);
        return `
        <div class="cart-item" data-index="${index}">
          <img src="${item.img}" alt="${item.name}" class="cart-item-img">
          <div class="cart-item-details">
            <h4 class="cart-item-name">${item.name}</h4>
            <div class="cart-item-meta">
              <span class="cart-item-weight">${item.weight}</span>
              <span class="cart-item-price">${formatTL(lineTotal)}</span>
            </div>
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn btn-qty-minus" data-index="${index}" aria-label="Azalt">-</button>
            <span class="qty-count">${item.qty}</span>
            <button class="qty-btn btn-qty-plus" data-index="${index}" aria-label="Artır">+</button>
            <button class="cart-item-remove btn-item-remove" data-index="${index}" aria-label="Sil">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          </div>
        </div>
      `;
      }).join('');

      // Add event listeners for list controls
      cartItemsList.querySelectorAll('.btn-qty-minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt(e.currentTarget.getAttribute('data-index'), 10);
          if (cart[idx].qty > 1) {
            cart[idx].qty -= 1;
            saveCart();
          } else {
            const removedName = cart[idx].name;
            cart.splice(idx, 1);
            saveCart();
            showToast(`${removedName} sepetten çıkarıldı.`);
          }
        });
      });

      cartItemsList.querySelectorAll('.btn-qty-plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt(e.currentTarget.getAttribute('data-index'), 10);
          cart[idx].qty += 1;
          saveCart();
        });
      });

      cartItemsList.querySelectorAll('.btn-item-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt(e.currentTarget.getAttribute('data-index'), 10);
          const removedName = cart[idx].name;
          cart.splice(idx, 1);
          saveCart();
          showToast(`${removedName} sepetten çıkarıldı.`);
        });
      });
    }
  }

  // Add To Cart Listeners (Product Cards)
  document.querySelectorAll('.add-to-cart-btn').forEach(button => {
    button.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const card = btn.closest('.product-card');
      const id = btn.getAttribute('data-id');
      const name = btn.getAttribute('data-name');
      const img = btn.getAttribute('data-img');
      const unitPrice = parseFloat(btn.getAttribute('data-price')) || getProductBasePrice(id);

      // Get selected weight/amount
      let weight = '1 Kg';
      const weightValEl = card ? card.querySelector('.weight-value') : null;
      if (weightValEl) {
        weight = weightValEl.getAttribute('data-weight') || weightValEl.textContent.trim();
      }

      // Check if item already exists in cart with same weight
      const existingItem = cart.find(item => item.id === id && item.weight === weight);
      if (existingItem) {
        existingItem.qty += 1;
        existingItem.unitPrice = unitPrice;
      } else {
        cart.push({ id, name, weight, img, unitPrice, qty: 1 });
      }

      saveCart();
      showToast(`${name} (${weight}) sepete eklendi!`, 'fa-cart-arrow-down');

      // Visual feedback on button
      const originalHTML = btn.innerHTML;
      btn.innerHTML = `<i class="fa-solid fa-check"></i> Eklendi`;
      btn.style.backgroundColor = '#16a34a';
      setTimeout(() => {
        btn.innerHTML = originalHTML;
        btn.style.backgroundColor = '';
      }, 1000);
    });
  });

  // Drawer Toggle Events
  if (headerCartBtn) headerCartBtn.addEventListener('click', openCart);
  if (floatingCartBtn) floatingCartBtn.addEventListener('click', openCart);
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
  if (cartStartShopping) {
    cartStartShopping.addEventListener('click', () => {
      closeCart();
    });
  }

  // Clear Cart Event
  if (cartClearBtn) {
    cartClearBtn.addEventListener('click', () => {
      if (confirm('Sepetinizdeki tüm ürünleri silmek istediğinize emin misiniz?')) {
        cart = [];
        saveCart();
        showToast('Sepetiniz temizlendi.', 'fa-trash-can');
      }
    });
  }

  // WhatsApp Order Submission
  if (whatsappOrderBtn) {
    whatsappOrderBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        alert('Sepetinizde ürün bulunmamaktadır.');
        return;
      }

      const totalPrice = getCartTotal();
      if (totalPrice < MIN_ORDER_AMOUNT) {
        const remaining = MIN_ORDER_AMOUNT - totalPrice;
        alert(`Alanya içi paket servis alt limiti ${formatTL(MIN_ORDER_AMOUNT)}'dir. Devam etmek için sepetinize ${formatTL(remaining)} daha ürün ekleyiniz.`);
        return;
      }

      const name = orderName ? orderName.value.trim() : '';
      const phone = orderPhone ? orderPhone.value.trim() : '';
      const address = orderAddress ? orderAddress.value.trim() : '';
      const note = orderNote ? orderNote.value.trim() : '';
      
      const paymentRadio = document.querySelector('input[name="payment-method"]:checked');
      const paymentMethod = paymentRadio ? paymentRadio.value : 'Kapıda Nakit';

      // Validation
      if (!name) {
        alert('Lütfen adınızı ve soyadınızı giriniz.');
        if (orderName) orderName.focus();
        return;
      }

      if (!phone || phone.length < 10) {
        alert('Lütfen geçerli bir telefon numarası giriniz.');
        if (orderPhone) orderPhone.focus();
        return;
      }

      if (!address || address.length < 10) {
        alert('Lütfen Alanya içi teslimat adresinizi eksiksiz giriniz.');
        if (orderAddress) orderAddress.focus();
        return;
      }

      // Save customer info for future convenience
      try {
        localStorage.setItem('aed_customer_info', JSON.stringify({ name, phone, address }));
      } catch (e) {}

      // Build WhatsApp Message
      let msg = `🥩 *ALANYA ET DÜNYASI - PAKET SERVİS SİPARİŞİ* 🛵\n`;
      msg += `----------------------------------\n`;
      msg += `👤 *Müşteri:* ${name}\n`;
      msg += `📞 *Telefon:* ${phone}\n`;
      msg += `📍 *Teslimat Adresi:* ${address}\n`;
      msg += `💳 *Ödeme Tercihi:* ${paymentMethod}\n`;
      msg += `🛵 *Teslimat:* Alanya İçi Ücretsiz\n`;
      if (note) {
        msg += `📝 *Sipariş Notu:* ${note}\n`;
      }
      msg += `----------------------------------\n`;
      msg += `🛒 *Sipariş Edilen Ürünler:*\n`;

      cart.forEach(item => {
        const lineTotal = getItemTotal(item);
        msg += `• ${item.qty} × ${item.name} (${item.weight}) — ${formatTL(lineTotal)}\n`;
      });

      msg += `----------------------------------\n`;
      msg += `💰 *Toplam Tutar:* ${formatTL(totalPrice)}`;

      // Redirect to WhatsApp
      const whatsappUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(msg)}`;
      window.open(whatsappUrl, '_blank');
    });
  }

  // Keyboard accessibility
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCart();
  });

  // Initial render
  renderCart();
});
