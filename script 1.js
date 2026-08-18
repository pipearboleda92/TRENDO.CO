/* =============================================================
   TRENDO.CO — SCRIPT
   Front-end only. No backend, no real network requests.
   ============================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. LOGO FALLBACK ---------- */
  // If logo.png hasn't been added yet by the student, fall back to a text wordmark.
  const navLogo = document.getElementById('navLogo');
  const navWordmark = document.getElementById('navWordmark');
  if (navLogo) {
    const useWordmarkFallback = () => {
      navLogo.hidden = true;
      if (navWordmark) navWordmark.hidden = false;
    };
    navLogo.addEventListener('error', useWordmarkFallback);
    // The image may have already failed to load (fast local 404) before this
    // script ran, in which case the 'error' event fired too early to catch —
    // `complete` is true and `naturalWidth` is 0 for a failed load either way.
    if (navLogo.complete && navLogo.naturalWidth === 0) {
      useWordmarkFallback();
    }
  }

  /* ---------- 2. SCROLL PROGRESS BAR + NAV SCROLL STATE ---------- */
  const progressBar = document.getElementById('progressBar');
  const siteNav = document.getElementById('siteNav');
  const backToTop = document.getElementById('backToTop');

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + '%';

    if (siteNav) siteNav.classList.toggle('is-scrolled', scrollTop > 12);
    if (backToTop) backToTop.classList.toggle('is-visible', scrollTop > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---------- 3. MOBILE NAV ---------- */
  const navBurger = document.getElementById('navBurger');
  const navLinks = document.getElementById('navLinks');

  function closeMobileNav() {
    navLinks.classList.remove('is-open');
    navBurger.setAttribute('aria-expanded', 'false');
    navBurger.setAttribute('aria-label', 'Open menu');
  }
  function toggleMobileNav() {
    const isOpen = navLinks.classList.toggle('is-open');
    navBurger.setAttribute('aria-expanded', String(isOpen));
    navBurger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }
  if (navBurger && navLinks) {
    navBurger.addEventListener('click', toggleMobileNav);
    navLinks.querySelectorAll('.nav__link').forEach(link => {
      link.addEventListener('click', closeMobileNav);
    });
  }

  /* ---------- 4. ACTIVE NAV LINK ON SCROLL ---------- */
  const navLinkEls = document.querySelectorAll('.nav__link[href^="#"]');
  const sectionsForNav = Array.from(navLinkEls)
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (sectionsForNav.length) {
    const navSpy = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const id = '#' + entry.target.id;
        const link = document.querySelector(`.nav__link[href="${id}"]`);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinkEls.forEach(l => l.classList.remove('is-active'));
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sectionsForNav.forEach(sec => navSpy.observe(sec));
  }

  /* ---------- 5. SCROLL REVEAL ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- 6. TREND SCORE COUNTERS + SPOT BARS ---------- */
  function animateScoreCard(card) {
    const scoreEl = card.querySelector('[data-score]');
    if (scoreEl && !scoreEl.dataset.animated) {
      scoreEl.dataset.animated = 'true';
      const target = parseInt(scoreEl.dataset.score, 10);
      const label = scoreEl.querySelector('small');
      let current = 0;
      const step = Math.max(1, Math.round(target / 30));
      const timer = setInterval(() => {
        current += step;
        if (current >= target) { current = target; clearInterval(timer); }
        scoreEl.firstChild.nodeValue = current;
        if (label) scoreEl.appendChild(label);
      }, 20);
    }
    const bar = card.querySelector('[data-fill]');
    if (bar && !bar.dataset.animated) {
      bar.dataset.animated = 'true';
      const fill = bar.dataset.fill;
      requestAnimationFrame(() => { bar.style.width = fill + '%'; });
    }
  }

  const trendCards = document.querySelectorAll('.trend-card');
  if ('IntersectionObserver' in window) {
    const cardObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateScoreCard(entry.target);
          cardObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    trendCards.forEach(card => cardObserver.observe(card));
  } else {
    trendCards.forEach(animateScoreCard);
  }

  /* ---------- 7. HERO CARD TILT (desktop only, motion-safe) ---------- */
  const heroVisual = document.getElementById('heroVisual');
  const heroDash = document.getElementById('heroDash');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (heroVisual && heroDash && !prefersReducedMotion && isFinePointer) {
    heroVisual.addEventListener('mousemove', (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroDash.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    heroVisual.addEventListener('mouseleave', () => {
      heroDash.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  /* ---------- 8. TOAST NOTIFICATIONS ---------- */
  const toast = document.getElementById('toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
  }

  document.querySelectorAll('[data-stub]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const kind = el.dataset.stub;
      const messages = {
        social: "Trendo.co isn't live on social media yet — check back soon!",
        page: 'This page is part of a future release. This is a static front-end prototype.',
        legal: 'Legal documentation will be published before the platform goes live.',
        contact: 'Reach us any time via the Get Started form — this is a static prototype without a live contact channel yet.'
      };
      showToast(messages[kind] || 'Coming soon.');
    });
  });

  /* ---------- 9. NEWSLETTER FORM ---------- */
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterNote = document.getElementById('newsletterNote');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newsletterEmail');
      if (!input.checkValidity()) {
        newsletterNote.textContent = 'Please enter a valid email address.';
        newsletterNote.hidden = false;
        return;
      }
      newsletterNote.textContent = "Thanks! This is a static prototype, so no email was actually sent — but you're all set for the live version.";
      newsletterNote.hidden = false;
      newsletterForm.reset();
    });
  }

  /* ================================================================
     MODAL SYSTEM (generic open/close, focus handling, ESC to close)
     ================================================================ */
  let lastFocusedEl = null;

  function openOverlay(overlay) {
    lastFocusedEl = document.activeElement;
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    const focusable = overlay.querySelector('input, button, textarea, select, [href]');
    if (focusable) setTimeout(() => focusable.focus(), 250);
  }

  function closeOverlay(overlay) {
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => { overlay.hidden = true; }, 350);
    if (lastFocusedEl) lastFocusedEl.focus();
  }

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('mousedown', (e) => {
      if (e.target === overlay) closeOverlay(overlay);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.modal-overlay.is-open').forEach(closeOverlay);
    if (chatPanel && !chatPanel.hidden) closeChat();
  });

  /* ---------- 10. SIGNUP / GET STARTED MODAL ---------- */
  const modalOverlay = document.getElementById('modalOverlay');
  const modalClose = document.getElementById('modalClose');
  const modalPlanTag = document.getElementById('modalPlanTag');
  const modalBodyDefault = document.getElementById('modalBodyDefault');
  const modalBodySuccess = document.getElementById('modalBodySuccess');
  const signupForm = document.getElementById('signupForm');
  const modalDoneBtn = document.getElementById('modalDoneBtn');
  const successMessage = document.getElementById('successMessage');

  function openSignupModal(plan, role) {
    modalBodyDefault.hidden = false;
    modalBodySuccess.hidden = true;
    if (modalPlanTag) modalPlanTag.textContent = plan || 'Get Started';
    if (role) {
      const radio = document.querySelector(`#roleGroup input[value="${role}"]`);
      if (radio) radio.checked = true;
    }
    openOverlay(modalOverlay);
  }

  document.querySelectorAll('[data-open-modal="signup"]').forEach(btn => {
    btn.addEventListener('click', () => {
      openSignupModal(btn.dataset.plan, btn.dataset.role);
    });
  });

  if (modalClose) modalClose.addEventListener('click', () => closeOverlay(modalOverlay));

  function validateField(input, validator) {
    const valid = validator ? validator(input.value.trim()) : input.value.trim().length > 0;
    input.classList.toggle('is-invalid', !valid);
    return valid;
  }

  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fullName = document.getElementById('fullName');
      const email = document.getElementById('email');
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      const nameValid = validateField(fullName);
      const emailValid = validateField(email, v => emailPattern.test(v));

      if (!nameValid || !emailValid) return;

      const role = signupForm.querySelector('input[name="role"]:checked');
      const roleLabel = role ? role.nextElementSibling.textContent : 'member';

      successMessage.textContent = `Thanks, ${fullName.value.trim().split(' ')[0]}! We've noted your interest as a ${roleLabel}. This is a front-end prototype — in the live version, this would create your Trendo.co account instantly.`;

      modalBodyDefault.hidden = true;
      modalBodySuccess.hidden = false;
      signupForm.reset();
    });

    signupForm.querySelectorAll('input, textarea').forEach(field => {
      field.addEventListener('input', () => field.classList.remove('is-invalid'));
    });
  }

  if (modalDoneBtn) modalDoneBtn.addEventListener('click', () => closeOverlay(modalOverlay));

  /* ---------- 11. LOGIN MODAL ---------- */
  const loginBtn = document.getElementById('loginBtn');
  const loginModalOverlay = document.getElementById('loginModalOverlay');
  const loginModalClose = document.getElementById('loginModalClose');
  const loginForm = document.getElementById('loginForm');

  if (loginBtn) loginBtn.addEventListener('click', () => openOverlay(loginModalOverlay));
  if (loginModalClose) loginModalClose.addEventListener('click', () => closeOverlay(loginModalOverlay));

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail');
      const password = document.getElementById('loginPassword');
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      const emailValid = validateField(email, v => emailPattern.test(v));
      const passwordValid = validateField(password);

      if (!emailValid || !passwordValid) return;

      closeOverlay(loginModalOverlay);
      showToast("This is a static prototype — login isn't connected to a real account system yet.");
      loginForm.reset();
    });

    loginForm.querySelectorAll('input').forEach(field => {
      field.addEventListener('input', () => field.classList.remove('is-invalid'));
    });
  }

  /* ---------- 12. PRODUCT DETAIL MODAL ---------- */
  const productData = {
    'ring-light': {
      name: 'Portable LED Ring Light',
      score: 92,
      margin: '38%',
      competition: 'Low',
      competitionClass: 'value--low',
      demand: '+24% this month',
      spotsLeft: 2,
      spotsTotal: 5,
      region: 'Antioquia, Colombia',
      target: '15 units / month',
      desc: 'A compact, rechargeable ring light with adjustable brightness — one of the fastest-growing accessories in the content-creation niche right now. Backed by real-time demand data and a verified regional supplier.'
    },
    'posture-corrector': {
      name: 'Smart Posture Corrector',
      score: 87,
      margin: '42%',
      competition: 'Medium',
      competitionClass: 'value--med',
      demand: '+18% this month',
      spotsLeft: 4,
      spotsTotal: 6,
      region: 'Medellín, Colombia',
      target: '20 units / month',
      desc: 'A wearable posture-correction device gaining steady traction in the wellness category, with strong repeat-purchase potential and healthy margins for early sellers.'
    },
    'cable-organizer': {
      name: 'Magnetic Cable Organizer Kit',
      score: 78,
      margin: '33%',
      competition: 'High',
      competitionClass: 'value--high',
      demand: '+9% this month',
      spotsLeft: 1,
      spotsTotal: 4,
      region: 'Bogotá, Colombia',
      target: '25 units / month',
      desc: 'A practical desk-accessory bundle with consistent demand. Competition is higher here, so remaining regional spots are limited — verified supplier confirms fast fulfillment.'
    }
  };

  const productModalOverlay = document.getElementById('productModalOverlay');
  const productModalClose = document.getElementById('productModalClose');
  const productModalBody = document.getElementById('productModalBody');

  function renderProductModal(id) {
    const p = productData[id];
    if (!p || !productModalBody) return;
    const pct = Math.round((p.spotsLeft / p.spotsTotal) * 100);

    productModalBody.innerHTML = `
      <span class="eyebrow">Trend Detail</span>
      <h3 id="productModalTitle">${p.name}</h3>
      <p class="modal__desc">${p.desc}</p>

      <div class="trend-card__meta" style="margin-bottom:20px;">
        <div><span class="label">Trend Score</span><span class="value" style="color:var(--blue);">${p.score}/100</span></div>
        <div><span class="label">Est. Margin</span><span class="value">${p.margin}</span></div>
        <div><span class="label">Competition</span><span class="value ${p.competitionClass}">${p.competition}</span></div>
      </div>

      <div class="trend-card__meta" style="margin-bottom:20px;">
        <div><span class="label">Demand</span><span class="value value--up">${p.demand}</span></div>
        <div><span class="label">Region</span><span class="value" style="font-size:0.8rem;">${p.region}</span></div>
        <div><span class="label">Sales Target</span><span class="value" style="font-size:0.8rem;">${p.target}</span></div>
      </div>

      <div class="trend-card__spots" style="margin-bottom:26px;">
        <div class="spots-bar"><span style="width:${pct}%;"></span></div>
        <span class="spots-text">${p.spotsLeft} of ${p.spotsTotal} regional spots left · verified supplier</span>
      </div>

      <button class="btn btn--primary btn--full" id="claimSpotBtn" type="button">Request Introduction</button>
      <p class="modal__disclaimer">Supplier contact stays private. This action opens a request inside Trendo.co's secure messaging — no data leaves this static prototype.</p>
    `;

    const claimBtn = document.getElementById('claimSpotBtn');
    if (claimBtn) {
      claimBtn.addEventListener('click', () => {
        closeOverlay(productModalOverlay);
        showToast(`Request sent for "${p.name}" — a verified supplier would follow up inside Trendo.co Messages.`);
      });
    }
  }

  document.querySelectorAll('[data-open-product]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      renderProductModal(btn.dataset.openProduct);
      openOverlay(productModalOverlay);
    });
  });

  document.querySelectorAll('.trend-card[data-product]').forEach(card => {
    card.addEventListener('click', () => {
      renderProductModal(card.dataset.product);
      openOverlay(productModalOverlay);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        renderProductModal(card.dataset.product);
        openOverlay(productModalOverlay);
      }
    });
  });

  if (productModalClose) productModalClose.addEventListener('click', () => closeOverlay(productModalOverlay));

  /* ---------- 13. FAQ ACCORDION ---------- */
  document.querySelectorAll('.accordion__trigger').forEach(trigger => {
    const panel = trigger.nextElementSibling;
    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      document.querySelectorAll('.accordion__trigger').forEach(t => {
        t.setAttribute('aria-expanded', 'false');
        t.nextElementSibling.style.maxHeight = null;
      });

      if (!isOpen) {
        trigger.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  /* ---------- 14. PRICING TOGGLE ---------- */
  const toggleSellers = document.getElementById('toggleSellers');
  const toggleSuppliers = document.getElementById('toggleSuppliers');
  const sellerPricing = document.getElementById('sellerPricing');
  const supplierPricing = document.getElementById('supplierPricing');
  const pricingFootnote = document.getElementById('pricingFootnote');

  function showSellerPricing() {
    sellerPricing.hidden = false;
    supplierPricing.hidden = true;
    pricingFootnote.hidden = true;
    toggleSellers.classList.add('is-active');
    toggleSuppliers.classList.remove('is-active');
    toggleSellers.setAttribute('aria-selected', 'true');
    toggleSuppliers.setAttribute('aria-selected', 'false');
  }
  function showSupplierPricing() {
    sellerPricing.hidden = true;
    supplierPricing.hidden = false;
    pricingFootnote.hidden = false;
    toggleSuppliers.classList.add('is-active');
    toggleSellers.classList.remove('is-active');
    toggleSuppliers.setAttribute('aria-selected', 'true');
    toggleSellers.setAttribute('aria-selected', 'false');
  }

  if (toggleSellers && toggleSuppliers) {
    toggleSellers.addEventListener('click', showSellerPricing);
    toggleSuppliers.addEventListener('click', showSupplierPricing);
  }

  /* ---------- 15. CHAT WIDGET ---------- */
  const chatToggle = document.getElementById('chatToggle');
  const chatPanel = document.getElementById('chatPanel');
  const chatClose = document.getElementById('chatClose');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatBody = document.getElementById('chatBody');

  function openChat() {
    chatPanel.hidden = false;
    chatToggle.classList.add('is-open');
    chatToggle.setAttribute('aria-label', 'Close supplier chat');
  }
  function closeChat() {
    chatPanel.hidden = true;
    chatToggle.classList.remove('is-open');
    chatToggle.setAttribute('aria-label', 'Open supplier chat');
  }

  if (chatToggle) {
    chatToggle.addEventListener('click', () => {
      if (chatPanel.hidden) openChat(); else closeChat();
    });
  }
  if (chatClose) chatClose.addEventListener('click', closeChat);

  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;

      const me = document.createElement('div');
      me.className = 'chat-msg chat-msg--me';
      me.textContent = text;
      chatBody.appendChild(me);
      chatInput.value = '';
      chatBody.scrollTop = chatBody.scrollHeight;

      setTimeout(() => {
        const them = document.createElement('div');
        them.className = 'chat-msg chat-msg--them';
        them.textContent = "Thanks for the message! This is a static prototype conversation — in the live platform, verified suppliers reply here in real time.";
        chatBody.appendChild(them);
        chatBody.scrollTop = chatBody.scrollHeight;
      }, 700);
    });
  }

  /* ---------- 16. FOOTER YEAR ---------- */
  const footerYear = document.getElementById('footerYear');
  if (footerYear) footerYear.textContent = new Date().getFullYear();

});
