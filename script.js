/**
 * AURÉLIA – Organic Future Fashion
 * script.js – Animations, Interactions & Effects
 */

(function () {
  'use strict';

  // ═══════════════════════════════════════════
  // 1. SMOOTH SCROLL ENGINE (RAF-based)
  // ═══════════════════════════════════════════
  const smooth = {
    current: 0,
    target: 0,
    ease: 0.085,
    running: false,
    wrapper: null,

    init() {
      this.wrapper = document.getElementById('smoothWrapper');
      if (!this.wrapper) return;
      document.body.style.height = this.wrapper.scrollHeight + 'px';
      this.wrapper.style.position = 'fixed';
      this.wrapper.style.top = '0';
      this.wrapper.style.left = '0';
      this.wrapper.style.width = '100%';
      this.wrapper.style.willChange = 'transform';
      window.addEventListener('scroll', () => {
        this.target = window.scrollY;
      });
      window.addEventListener('resize', () => {
        document.body.style.height = this.wrapper.scrollHeight + 'px';
      });
      this.run();
    },

    lerp(a, b, t) {
      return a + (b - a) * t;
    },

    run() {
      this.running = true;
      const tick = () => {
        this.current = this.lerp(this.current, this.target, this.ease);
        const val = Math.round(this.current * 100) / 100;
        this.wrapper.style.transform = `translateY(-${val}px)`;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    },

    getY() {
      return this.current;
    }
  };

  // Only enable smooth scroll on desktop
  if (window.innerWidth > 768) {
    smooth.init();
  }

  // ═══════════════════════════════════════════
  // 2. CUSTOM CURSOR + LIQUID TRAIL
  // ═══════════════════════════════════════════
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const trailCanvas = document.getElementById('cursorTrail');
  const ctx = trailCanvas ? trailCanvas.getContext('2d') : null;

  const cursor = { x: 0, y: 0, ringX: 0, ringY: 0 };
  const trail = [];
  const TRAIL_LEN = 22;

  if (trailCanvas && ctx) {
    trailCanvas.width = window.innerWidth;
    trailCanvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
      trailCanvas.width = window.innerWidth;
      trailCanvas.height = window.innerHeight;
    });
  }

  document.addEventListener('mousemove', (e) => {
    cursor.x = e.clientX;
    cursor.y = e.clientY;

    if (cursorDot) {
      cursorDot.style.left = cursor.x + 'px';
      cursorDot.style.top = cursor.y + 'px';
    }

    trail.push({ x: cursor.x, y: cursor.y, alpha: 1 });
    if (trail.length > TRAIL_LEN) trail.shift();
  });

  // Smooth ring follow
  function animateCursor() {
    cursor.ringX += (cursor.x - cursor.ringX) * 0.13;
    cursor.ringY += (cursor.y - cursor.ringY) * 0.13;

    if (cursorRing) {
      cursorRing.style.left = cursor.ringX + 'px';
      cursorRing.style.top = cursor.ringY + 'px';
    }

    // Draw liquid trail
    if (ctx && trail.length > 1) {
      ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
      for (let i = 1; i < trail.length; i++) {
        const t = trail[i];
        const prev = trail[i - 1];
        const alpha = (i / trail.length) * 0.45;
        const width = (i / trail.length) * 5;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(t.x, t.y);
        ctx.strokeStyle = `rgba(106, 127, 114, ${alpha})`;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Expand ring on interactive elements
  document.querySelectorAll('a, button, .magnetic-btn, .palette-dot, .dot, .btn-view').forEach((el) => {
    el.addEventListener('mouseenter', () => cursorRing && cursorRing.classList.add('expanded'));
    el.addEventListener('mouseleave', () => cursorRing && cursorRing.classList.remove('expanded'));
  });

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    if (cursorDot) cursorDot.style.opacity = '0';
    if (cursorRing) cursorRing.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    if (cursorDot) cursorDot.style.opacity = '1';
    if (cursorRing) cursorRing.style.opacity = '1';
  });

  // ═══════════════════════════════════════════
  // 3. CURSOR GLOW (follows mouse in hero)
  // ═══════════════════════════════════════════
  const cursorGlow = document.getElementById('cursorGlow');
  const hero = document.querySelector('.hero');

  if (cursorGlow && hero) {
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      cursorGlow.style.left = x + 'px';
      cursorGlow.style.top = y + 'px';
    });
  }

  // ═══════════════════════════════════════════
  // 4. HERO WORD-BY-WORD TEXT REVEAL
  // ═══════════════════════════════════════════
  function revealHeroText() {
    const words = document.querySelectorAll('.hero-headline .word');
    words.forEach((word, i) => {
      setTimeout(() => {
        word.classList.add('revealed');
      }, 300 + i * 110);
    });

    const lines = document.querySelectorAll('.hero-eyebrow, .hero-subtitle, .hero-actions');
    lines.forEach((el, i) => {
      setTimeout(() => {
        el.classList.add('visible');
      }, 600 + i * 180);
    });

    const editorial = document.querySelector('.hero-editorial');
    if (editorial) {
      setTimeout(() => {
        editorial.classList.add('visible');
      }, 800);
    }

    // Zoom hero image
    const heroImgInner = document.querySelector('.hero-img-inner');
    if (heroImgInner) {
      setTimeout(() => heroImgInner.classList.add('zoomed'), 200);
    }
  }

  revealHeroText();

  // ═══════════════════════════════════════════
  // 5. PARTICLE SYSTEM
  // ═══════════════════════════════════════════
  const particleCanvas = document.getElementById('particleCanvas');
  if (particleCanvas) {
    const pCtx = particleCanvas.getContext('2d');
    const particles = [];
    const NUM_PARTICLES = 60;

    function resizeParticleCanvas() {
      particleCanvas.width = particleCanvas.offsetWidth;
      particleCanvas.height = particleCanvas.offsetHeight;
    }

    resizeParticleCanvas();
    window.addEventListener('resize', resizeParticleCanvas);

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * particleCanvas.width;
        this.y = Math.random() * particleCanvas.height;
        this.size = Math.random() * 2.5 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.35;
        this.speedY = (Math.random() - 0.5) * 0.35 - 0.2;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.hue = Math.random() > 0.5 ? '106, 127, 114' : '232, 200, 176';
        this.life = 0;
        this.maxLife = Math.random() * 200 + 100;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life++;
        if (this.life > this.maxLife ||
          this.x < -10 || this.x > particleCanvas.width + 10 ||
          this.y < -10 || this.y > particleCanvas.height + 10) {
          this.reset();
        }
      }
      draw() {
        const progress = this.life / this.maxLife;
        const alpha = this.opacity * Math.sin(progress * Math.PI);
        pCtx.beginPath();
        pCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        pCtx.fillStyle = `rgba(${this.hue}, ${alpha})`;
        pCtx.fill();
      }
    }

    for (let i = 0; i < NUM_PARTICLES; i++) {
      const p = new Particle();
      p.life = Math.random() * p.maxLife; // stagger
      particles.push(p);
    }

    function animateParticles() {
      pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
      particles.forEach((p) => { p.update(); p.draw(); });
      requestAnimationFrame(animateParticles);
    }
    animateParticles();
  }

  // ═══════════════════════════════════════════
  // 6. INTERSECTION OBSERVER (Scroll Reveals)
  // ═══════════════════════════════════════════
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = parseInt(el.dataset.delay || 0);
          setTimeout(() => el.classList.add('visible'), delay);
          revealObserver.unobserve(el);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );

  document.querySelectorAll(
    '.reveal-up, .collection-item, .feature-card, .story-headline, ' +
    '.story-text-block, .story-img-col'
  ).forEach((el) => revealObserver.observe(el));

  // ═══════════════════════════════════════════
  // 7. PARALLAX (Mouse + Scroll)
  // ═══════════════════════════════════════════
  let mouseX = 0, mouseY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Hero parallax blobs
  const blobs = document.querySelectorAll('.blob');
  const heroContent = document.querySelector('.hero-content');
  const heroEditorial = document.querySelector('.hero-editorial');

  function updateParallax() {
    const mX = mouseX;
    const mY = mouseY;

    blobs.forEach((blob, i) => {
      const depth = (i + 1) * 8;
      blob.style.transform = `translate(${mX * depth}px, ${mY * depth}px)`;
    });

    if (heroContent) {
      heroContent.style.transform = `translate(${mX * 4}px, ${mY * 4}px)`;
    }

    if (heroEditorial) {
      heroEditorial.style.transform = `translate(${mX * -5}px, ${mY * -3}px)`;
    }

    requestAnimationFrame(updateParallax);
  }
  updateParallax();

  // Story section parallax on scroll
  const storyBg = document.getElementById('storyBg');
  const storyMid = document.getElementById('storyMid');
  const storyImgWrap = document.getElementById('storyImgWrap');
  const storySection = document.querySelector('.story');

  function updateStoryParallax() {
    if (!storySection) return;
    const rect = storySection.getBoundingClientRect();
    const scrollY = window.innerWidth > 768 ? smooth.current : window.scrollY;
    const sectionTop = rect.top + scrollY;
    const viewH = window.innerHeight;
    const progress = (scrollY + viewH - sectionTop) / (storySection.offsetHeight + viewH);
    const clampedP = Math.max(0, Math.min(1, progress));

    if (storyBg) storyBg.style.transform = `translateY(${(clampedP - 0.5) * -80}px)`;
    if (storyMid) storyMid.style.transform = `translateY(${(clampedP - 0.5) * -40}px)`;
    if (storyImgWrap) {
      const media = storyImgWrap.querySelector('img, video');
      if (media) {
        media.style.transform = `scale(${1 + clampedP * 0.08})`;
      }
    }
  }

  window.addEventListener('scroll', updateStoryParallax, { passive: true });

  // ═══════════════════════════════════════════
  // 8. NAVBAR SCROLL STATE
  // ═══════════════════════════════════════════
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar && navbar.classList.add('scrolled');
    } else {
      navbar && navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  // ═══════════════════════════════════════════
  // 9. HERO STAT COUNTER ANIMATION
  // ═══════════════════════════════════════════
  const statNums = document.querySelectorAll('.stat-num[data-count]');

  function animateCounter(el) {
    const target = parseInt(el.dataset.count);
    const duration = 1800;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          statsObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  statNums.forEach((el) => statsObserver.observe(el));

  // ═══════════════════════════════════════════
  // 10. 3D PRODUCT VIEWER (Drag Rotation)
  // ═══════════════════════════════════════════
  const productViewer = document.getElementById('productViewer');
  const product3dScene = document.getElementById('product3dScene');

  if (productViewer && product3dScene) {
    let isDragging = false;
    let startX = 0;
    let currentRotation = 0;
    let targetRotation = 0;
    let autoRotateAngle = 0;
    let isHovering = false;
    let autoRotateId = null;

    function getClientX(e) {
      return e.touches ? e.touches[0].clientX : e.clientX;
    }

    function startDrag(e) {
      isDragging = true;
      startX = getClientX(e);
      productViewer.classList.add('dragging');
      clearAutoRotate();
    }

    function onDrag(e) {
      if (!isDragging) return;
      e.preventDefault();
      const dx = getClientX(e) - startX;
      startX = getClientX(e);
      targetRotation += dx * 0.5;
    }

    function endDrag() {
      isDragging = false;
      productViewer.classList.remove('dragging');
      if (isHovering) startAutoRotate(0.3);
    }

    function startAutoRotate(speed = 0.18) {
      clearAutoRotate();
      function tick() {
        if (!isDragging) {
          targetRotation += speed;
        }
        autoRotateId = requestAnimationFrame(tick);
      }
      autoRotateId = requestAnimationFrame(tick);
    }

    function clearAutoRotate() {
      if (autoRotateId) {
        cancelAnimationFrame(autoRotateId);
        autoRotateId = null;
      }
    }

    productViewer.addEventListener('mousedown', startDrag);
    productViewer.addEventListener('touchstart', startDrag, { passive: true });
    document.addEventListener('mousemove', onDrag);
    document.addEventListener('touchmove', onDrag, { passive: false });
    document.addEventListener('mouseup', endDrag);
    document.addEventListener('touchend', endDrag);

    productViewer.addEventListener('mouseenter', () => {
      isHovering = true;
      if (!isDragging) startAutoRotate(0.25);
    });

    productViewer.addEventListener('mouseleave', () => {
      isHovering = false;
      clearAutoRotate();
    });

    // Smooth rotation lerp
    function animateProduct() {
      currentRotation += (targetRotation - currentRotation) * 0.08;
      product3dScene.style.transform = `rotateY(${currentRotation}deg)`;
      requestAnimationFrame(animateProduct);
    }
    animateProduct();

    // Product card tilt on hover
    const productInfoCard = document.getElementById('productInfoCard');
    if (productInfoCard) {
      productInfoCard.addEventListener('mousemove', (e) => {
        const rect = productInfoCard.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        productInfoCard.style.transform = `perspective(800px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
      });
      productInfoCard.addEventListener('mouseleave', () => {
        productInfoCard.style.transform = '';
      });
    }
  }

  // ═══════════════════════════════════════════
  // 11. FEATURE CARDS – TILT (3D hover)
  // ═══════════════════════════════════════════
  document.querySelectorAll('.tilt-card').forEach((card) => {
    const glow = card.querySelector('.card-glow');

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) translateY(-4px)`;
      if (glow) {
        glow.style.left = (e.clientX - rect.left) + 'px';
        glow.style.top = (e.clientY - rect.top) + 'px';
        glow.style.opacity = '1';
      }
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      if (glow) glow.style.opacity = '0';
    });
  });

  // ═══════════════════════════════════════════
  // 12. MAGNETIC BUTTON EFFECT
  // ═══════════════════════════════════════════
  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.22}px, ${y * 0.22}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
      btn.style.transform = 'translate(0, 0)';
      setTimeout(() => { btn.style.transition = ''; }, 500);
    });
  });

  // ═══════════════════════════════════════════
  // 13. BUTTON RIPPLE EFFECT
  // ═══════════════════════════════════════════
  document.querySelectorAll('.btn-primary').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const ripple = btn.querySelector('.btn-ripple');
      if (!ripple) return;
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = x - size / 2 + 'px';
      ripple.style.top = y - size / 2 + 'px';
      ripple.style.animation = 'none';
      requestAnimationFrame(() => {
        ripple.style.animation = 'ripple 0.6s linear';
      });
    });
  });

  // ═══════════════════════════════════════════
  // 14. TESTIMONIALS DOTS NAVIGATION
  // ═══════════════════════════════════════════
  const dots = document.querySelectorAll('.dot[data-index]');

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      dots.forEach((d) => d.classList.remove('active'));
      dot.classList.add('active');
    });
  });

  // ═══════════════════════════════════════════
  // 15. NEWSLETTER FORM
  // ═══════════════════════════════════════════
  const nlForm = document.getElementById('nlForm');
  if (nlForm) {
    nlForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = nlForm.querySelector('button[type=submit]');
      const origText = btn.querySelector('span').textContent;
      btn.querySelector('span').textContent = 'Thank you ✓';
      btn.style.background = 'var(--sage)';
      setTimeout(() => {
        btn.querySelector('span').textContent = origText;
        btn.style.background = '';
        nlForm.reset();
      }, 3000);
    });
  }

  // ═══════════════════════════════════════════
  // 16. SMOOTH SCROLL (anchor links)
  // ═══════════════════════════════════════════
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;

      const targetY = target.getBoundingClientRect().top + (
        window.innerWidth > 768 ? smooth.current : window.scrollY
      );

      if (window.innerWidth > 768) {
        // Animate smooth.target
        const startY = smooth.current;
        const diff = targetY - startY - 80;
        const duration = 1200;
        const startTime = performance.now();

        function scrollStep(now) {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 4);
          window.scrollTo(0, startY + diff * eased);
          if (progress < 1) requestAnimationFrame(scrollStep);
        }
        requestAnimationFrame(scrollStep);
      } else {
        window.scrollTo({ top: targetY - 80, behavior: 'smooth' });
      }
    });
  });

  // ═══════════════════════════════════════════
  // 17. MOBILE MENU TOGGLE
  // ═══════════════════════════════════════════
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.querySelector('.nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.style.display === 'flex';
      navLinks.style.display = isOpen ? '' : 'flex';
      navLinks.style.flexDirection = 'column';
      navLinks.style.position = 'fixed';
      navLinks.style.top = '80px';
      navLinks.style.left = '0';
      navLinks.style.right = '0';
      navLinks.style.background = 'rgba(250, 248, 244, 0.97)';
      navLinks.style.backdropFilter = 'blur(20px)';
      navLinks.style.padding = '32px 24px';
      navLinks.style.gap = '24px';
      navLinks.style.zIndex = '999';
      navLinks.style.borderTop = '1px solid rgba(106,127,114,0.15)';
    });
  }

  // ═══════════════════════════════════════════
  // 18. STORY SECTION REVEAL REFINEMENT
  // ═══════════════════════════════════════════
  const storyTextBlocks = document.querySelectorAll('.story-text-block, .story-img-col');
  const storyHeadline = document.querySelector('.story-headline');

  const storyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          storyObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  [storyHeadline, ...storyTextBlocks].forEach((el) => {
    if (el) storyObserver.observe(el);
  });

  // ═══════════════════════════════════════════
  // 19. SECTION TAG UNDERLINE ANIMATE
  // ═══════════════════════════════════════════
  // Add subtle entrance for section tags
  const sectionTags = document.querySelectorAll('.section-tag');
  const tagObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.animation = 'tagReveal 0.8s var(--ease-out) forwards';
          tagObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  const style = document.createElement('style');
  style.textContent = `
    @keyframes tagReveal {
      from { opacity: 0; transform: translateX(-12px); letter-spacing: 0.4em; }
      to { opacity: 1; transform: translateX(0); letter-spacing: 0.25em; }
    }
    .section-tag { opacity: 0; }
  `;
  document.head.appendChild(style);
  sectionTags.forEach((tag) => tagObserver.observe(tag));

  // ═══════════════════════════════════════════
  // 20. RESIZE HANDLER
  // ═══════════════════════════════════════════
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 768 && smooth.wrapper) {
        document.body.style.height = smooth.wrapper.scrollHeight + 'px';
      }
    }, 200);
  });

  // ═══════════════════════════════════════════
  // 21. DETAIL MODAL SYSTEM
  // ═══════════════════════════════════════════
  const detailModal = document.getElementById('detailModal');
  const modalContent = document.getElementById('modalContent');
  const modalClose = document.getElementById('modalClose');
  const modalOverlay = document.getElementById('modalOverlay');

  function openModal(title, text) {
    if (!detailModal || !modalContent) return;

    // Split text into paragraphs
    const paragraphs = text.split('\n\n');
    let bodyHtml = '';
    paragraphs.forEach(p => {
      if (p.trim()) bodyHtml += `<p>${p.trim()}</p>`;
    });

    modalContent.innerHTML = `
        <h2>${title}</h2>
        <div class="modal-body">${bodyHtml}</div>
    `;

    detailModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    detailModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalOverlay) modalOverlay.addEventListener('click', closeModal);

  // Trigger for Living Fibres
  const fibreTrigger = document.querySelector('#featureCard1 .feature-link');
  if (fibreTrigger) {
    fibreTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      const content = `Every thread is sourced from certified organic farms — GOTS-certified, pesticide-free, and grown in harmony with the seasons.

Rooted in regenerative soil and nourished by mindful cultivation, our fibres carry the quiet intelligence of the earth. They are harvested with patience, spun with intention, and woven without haste — preserving the integrity of nature in its purest form.

We partner with farmers who honor ancestral wisdom, respecting rainfall rhythms, lunar cycles, and biodiversity. No synthetic shortcuts. No chemical compromise. Only soil that breathes, water that flows clean, and hands that work with care.

Each strand holds a story — of sun-warmed fields, slow harvest mornings, and ecosystems protected for generations to come.

This is not fabric.
This is earth transformed — living, breathing, enduring.`;

      openModal('Living Fibres', content);
    });
  }

  // Trigger for Botanical Colour
  const paletteTrigger = document.querySelector('#featureCard2 .feature-link');
  if (paletteTrigger) {
    paletteTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      const content = `No synthetic dyes. Our palette is extracted from roots, flowers, bark, and mineral earth — unique, evolving, alive.

Each hue is born from nature’s own alchemy. Petals release their softness, bark lends its depth, and earth offers its grounded warmth. Through slow infusion and mindful craftsmanship, these elements transform into colours that breathe rather than merely coat.

Unlike chemical pigments that remain static and uniform, botanical shades carry subtle variations — a living spectrum shaped by soil, season, rainfall, and sun. No two batches are identical. Each piece becomes a quiet expression of time and place.

The result is colour that ages gracefully, deepening and softening with wear, telling a story through light and movement. It does not dominate the fabric; it becomes one with it.

This is colour as nature intended —
imperfect, expressive, eternal.`;

      openModal('Botanical Colour', content);
    });
  }

  // Trigger for Artisan Hands
  const artisanTrigger = document.querySelector('#featureCard3 .feature-link');
  if (artisanTrigger) {
    artisanTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      const content = `Every garment is made by a named artisan in a small studio. Slow fashion, not production — intimacy, not volume.

Behind each piece is a pair of steady hands, guided by years of skill and stories passed through generations. No assembly lines. No anonymous factories. Only focused craftsmanship, where time is measured not by speed, but by care.

We believe clothing should carry the imprint of its maker. A subtle stitch. A deliberate fold. The quiet rhythm of needle and thread moving with patience. Each garment is touched, examined, and completed by one artisan — someone whose name you can know, whose work you can honor.

This is fashion rooted in relationship — between maker and material, between craft and culture, between garment and wearer.

In a world of excess, we choose devotion.
In a culture of volume, we choose intimacy.

Because true luxury is not mass-produced —
it is personally made.`;

      openModal('Artisan Hands', content);
    });
  }

  // Trigger for Carbon Harmony
  const carbonTrigger = document.querySelector('#featureCard4 .feature-link');
  if (carbonTrigger) {
    carbonTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      const content = `Our entire supply chain is measured, reduced, and offset. Every purchase plants a tree and restores one square meter of soil.

From seed to stitch, we account for every footprint. Energy use, water consumption, transport emissions — nothing is ignored, nothing is hidden. What we cannot eliminate, we actively restore.

We invest in reforestation projects that revive native ecosystems, not monocultures. Each tree planted becomes part of a living forest — sheltering biodiversity, cooling the atmosphere, and rebuilding natural balance.

Beyond trees, we regenerate the ground itself. For every garment created, one square meter of soil is restored through organic enrichment, erosion control, and biodiversity support. Because true sustainability begins beneath the surface.

Carbon harmony is not a marketing claim.
It is a measurable commitment.

To create without depletion.
To grow without harm.
To leave the earth richer than we found it.

Luxury, aligned with the planet’s future.`;

      openModal('Carbon Harmony', content);
    });
  }

  // ═══════════════════════════════════════════
  // 22. FALLING COTTON BALLS EFFECT
  // ═══════════════════════════════════════════
  const cottonCanvas = document.getElementById('cottonCanvas');
  if (cottonCanvas) {
    const cCtx = cottonCanvas.getContext('2d');
    const cottonBalls = [];
    const NUM_COTTON = 45;

    function resizeCottonCanvas() {
      cottonCanvas.width = window.innerWidth;
      cottonCanvas.height = window.innerHeight;
    }

    resizeCottonCanvas();
    window.addEventListener('resize', resizeCottonCanvas);

    class CottonBall {
      constructor() {
        this.reset();
        this.y = Math.random() * cottonCanvas.height; // Start at random height initially
      }

      reset() {
        this.x = Math.random() * cottonCanvas.width;
        this.y = -20;
        this.size = Math.random() * 8 + 4;
        this.speedY = Math.random() * 0.8 + 0.4;
        this.driftX = Math.random() * 0.5 - 0.25;
        this.angle = Math.random() * Math.PI * 2;
        this.angleSpeed = Math.random() * 0.02 - 0.01;
        this.opacity = Math.random() * 0.3 + 0.4;
      }

      update() {
        this.y += this.speedY;
        this.x += Math.sin(this.angle) * 0.5 + this.driftX;
        this.angle += this.angleSpeed;

        if (this.y > cottonCanvas.height + 20) {
          this.reset();
        }
      }

      draw() {
        cCtx.save();
        cCtx.translate(this.x, this.y);
        cCtx.beginPath();

        // Draw a soft, fluffy cotton ball using radial gradient
        const grd = cCtx.createRadialGradient(0, 0, 0, 0, 0, this.size);
        grd.addColorStop(0, `rgba(255, 255, 255, ${this.opacity})`);
        grd.addColorStop(0.7, `rgba(245, 239, 230, ${this.opacity * 0.8})`);
        grd.addColorStop(1, 'rgba(255, 255, 255, 0)');

        cCtx.fillStyle = grd;
        cCtx.arc(0, 0, this.size, 0, Math.PI * 2);
        cCtx.fill();

        // Add subtle fluffy details
        for (let i = 0; i < 3; i++) {
          const offX = Math.cos(i * 120) * (this.size * 0.4);
          const offY = Math.sin(i * 120) * (this.size * 0.4);
          cCtx.beginPath();
          cCtx.arc(offX, offY, this.size * 0.5, 0, Math.PI * 2);
          cCtx.fillStyle = `rgba(255, 255, 255, ${this.opacity * 0.3})`;
          cCtx.fill();
        }

        cCtx.restore();
      }
    }

    for (let i = 0; i < NUM_COTTON; i++) {
      cottonBalls.push(new CottonBall());
    }

    function animateCotton() {
      cCtx.clearRect(0, 0, cottonCanvas.width, cottonCanvas.height);
      cottonBalls.forEach(ball => {
        ball.update();
        ball.draw();
      });
      requestAnimationFrame(animateCotton);
    }
    animateCotton();
  }

  console.log('%cAURÉLIA – Organic Future Fashion', 'font-size:18px; font-family:serif; color:#6A7F72; font-style:italic;');
})();
