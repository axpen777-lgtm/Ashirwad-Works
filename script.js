/* ============================================================
   ASHIRWAD WORKS — PREMIUM WEBSITE SCRIPT
   Three.js · GSAP · ScrollTrigger · Lenis · Vanilla JS
   ============================================================ */

'use strict';

/* ── Lenis Smooth Scroll ──────────────────────────────────── */
let lenis;
function initLenis() {
  lenis = new Lenis({
    duration: 1.35,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 2,
  });
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // GSAP ScrollTrigger sync
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);
}

/* ── Preloader ────────────────────────────────────────────── */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const preA = document.querySelector('.pre-a');
  const preW = document.querySelector('.pre-w');
  const preLineWrap = document.querySelector('.preloader-line-wrap');
  const preLine = document.querySelector('.preloader-line');
  const preText = document.querySelector('.preloader-text');

  const tl = gsap.timeline({
    onComplete: () => {
      gsap.to(preloader, {
        opacity: 0,
        duration: 0.7,
        ease: 'power2.inOut',
        onComplete: () => {
          preloader.style.display = 'none';
          document.body.style.overflow = '';
          initHeroAnimations();
        }
      });
    }
  });

  document.body.style.overflow = 'hidden';

  tl.to(preA, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, 0)
    .to(preW, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, 0.12)
    .to(preLineWrap, { width: 200, duration: 0.6, ease: 'power2.out' }, 0.5)
    .to(preLine, { width: '100%', duration: 0.5, ease: 'power2.inOut' }, 0.6)
    .to(preText, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 1.0)
    .to({}, { duration: 0.6 });
}

/* ── Three.js Hero ────────────────────────────────────────── */
function initThreeHero() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.parentElement.clientWidth, canvas.parentElement.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    55,
    canvas.parentElement.clientWidth / canvas.parentElement.clientHeight,
    0.1,
    200
  );
  camera.position.set(0, 2, 14);
  camera.lookAt(0, 3, 0);

  // Fog
  scene.fog = new THREE.FogExp2(0x0b0b0b, 0.035);

  // ── Skyscraper geometry ──────────────────────────────────
  const buildingGroup = new THREE.Group();

  // Glass material with slight transparency
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a2a4a,
    metalness: 0.6,
    roughness: 0.05,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    metalness: 0.9,
    roughness: 0.2,
  });

  // Main tower body
  const towerW = 2.2, towerH = 14, towerD = 1.4;
  const towerGeo = new THREE.BoxGeometry(towerW, towerH, towerD);
  const tower = new THREE.Mesh(towerGeo, glassMat);
  tower.position.y = towerH / 2;
  tower.castShadow = true;
  tower.receiveShadow = true;
  buildingGroup.add(tower);

  // Vertical frame lines
  for (let i = -1; i <= 1; i++) {
    const vFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, towerH, towerD + 0.02),
      frameMat
    );
    vFrame.position.set(i * (towerW / 2), towerH / 2, 0);
    buildingGroup.add(vFrame);
  }

  // Horizontal floor lines
  for (let f = 0; f < 10; f++) {
    const hFrame = new THREE.Mesh(
      new THREE.BoxGeometry(towerW + 0.04, 0.04, towerD + 0.04),
      frameMat
    );
    hFrame.position.set(0, 1.2 + f * 1.3, 0);
    buildingGroup.add(hFrame);
  }

  // Side wing
  const wingW = 1.1, wingH = 9;
  const wingGeo = new THREE.BoxGeometry(wingW, wingH, towerD * 0.8);
  const wing = new THREE.Mesh(wingGeo, glassMat);
  wing.position.set(towerW / 2 + wingW / 2 - 0.05, wingH / 2, 0);
  buildingGroup.add(wing);

  // Gold accent strip
  const stripMat = new THREE.MeshStandardMaterial({
    color: 0xD4AF37,
    metalness: 0.9,
    roughness: 0.1,
    emissive: 0xD4AF37,
    emissiveIntensity: 0.3,
  });
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, towerH, towerD + 0.05),
    stripMat
  );
  strip.position.set(-towerW / 2 - 0.04, towerH / 2, 0);
  buildingGroup.add(strip);

  // Top spire
  const spireGeo = new THREE.CylinderGeometry(0.04, 0.15, 3, 6);
  const spire = new THREE.Mesh(spireGeo, stripMat);
  spire.position.set(0, towerH + 1.5, 0);
  buildingGroup.add(spire);

  buildingGroup.position.set(0, -3, 0);
  buildingGroup.rotation.y = 0.3;
  scene.add(buildingGroup);

  // Background buildings (silhouettes)
  const bgMat = new THREE.MeshStandardMaterial({ color: 0x111118, metalness: 0.5, roughness: 0.7 });
  const bgBuildings = [
    { x: -5, h: 10, w: 1.4 },
    { x: -3.5, h: 7, w: 1.0 },
    { x: 4.5, h: 11, w: 1.6 },
    { x: 3, h: 6, w: 0.9 },
    { x: -7, h: 8, w: 1.2 },
    { x: 6.5, h: 9, w: 1.1 },
  ];
  bgBuildings.forEach(b => {
    const bg = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, 0.8), bgMat);
    bg.position.set(b.x, b.h / 2 - 3, -4);
    scene.add(bg);
  });

  // Ground plane
  const groundGeo = new THREE.PlaneGeometry(60, 60);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0b, metalness: 0.8, roughness: 0.4 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -3;
  ground.receiveShadow = true;
  scene.add(ground);

  // Reflective ground line
  const reflMat = new THREE.MeshStandardMaterial({
    color: 0xD4AF37,
    emissive: 0xD4AF37,
    emissiveIntensity: 0.5,
    metalness: 1,
    roughness: 0,
  });
  const reflLine = new THREE.Mesh(new THREE.BoxGeometry(40, 0.02, 0.06), reflMat);
  reflLine.position.set(0, -2.99, 0);
  scene.add(reflLine);

  // ── Particles ────────────────────────────────────────────
  const particleCount = 220;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 30;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 25;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xD4AF37,
    size: 0.06,
    transparent: true,
    opacity: 0.5,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // ── Lighting ─────────────────────────────────────────────
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.15);
  scene.add(ambientLight);

  const goldLight = new THREE.PointLight(0xD4AF37, 3.5, 25);
  goldLight.position.set(-3, 8, 5);
  goldLight.castShadow = true;
  scene.add(goldLight);

  const blueLight = new THREE.PointLight(0x3a5fa0, 2.5, 20);
  blueLight.position.set(5, 10, 3);
  scene.add(blueLight);

  const topLight = new THREE.DirectionalLight(0xffffff, 0.6);
  topLight.position.set(0, 20, 10);
  topLight.castShadow = true;
  scene.add(topLight);

  const rimLight = new THREE.DirectionalLight(0xD4AF37, 0.8);
  rimLight.position.set(-8, 5, -5);
  scene.add(rimLight);

  // ── Mouse parallax ───────────────────────────────────────
  let mouseX = 0, mouseY = 0;
  let targetRotY = 0.3, targetRotX = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ── Resize ───────────────────────────────────────────────
  const onResize = () => {
    const parent = canvas.parentElement;
    camera.aspect = parent.clientWidth / parent.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(parent.clientWidth, parent.clientHeight);
  };
  window.addEventListener('resize', onResize);

  // ── Animation loop ────────────────────────────────────────
  let clock = new THREE.Clock();
  let frame = 0;
  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    frame++;

    // Smooth building rotation
    targetRotY = 0.3 + mouseX * 0.25;
    targetRotX = mouseY * 0.08;
    buildingGroup.rotation.y += (targetRotY - buildingGroup.rotation.y) * 0.04;
    buildingGroup.rotation.x += (targetRotX - buildingGroup.rotation.x) * 0.04;

    // Subtle float
    buildingGroup.position.y = -3 + Math.sin(elapsed * 0.5) * 0.08;

    // Gold light pulse
    goldLight.intensity = 3.5 + Math.sin(elapsed * 1.2) * 0.8;
    goldLight.position.x = -3 + Math.sin(elapsed * 0.4) * 1.5;
    goldLight.position.z = 5 + Math.cos(elapsed * 0.3) * 1.5;

    // Particles drift
    particles.rotation.y = elapsed * 0.015;
    particles.rotation.x = elapsed * 0.008;

    // Gold strip emission pulse
    strip.material.emissiveIntensity = 0.3 + Math.sin(elapsed * 1.5) * 0.15;

    renderer.render(scene, camera);
  }
  animate();
}

/* ── Hero Animations (post-preloader) ────────────────────── */
function initHeroAnimations() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.to('.hero-eyebrow', { opacity: 1, y: 0, duration: 0.8 }, 0)
    .to('.hero-line', {
      opacity: 1,
      y: 0,
      clipPath: 'inset(0 0 0% 0)',
      duration: 1.1,
      stagger: 0.15,
    }, 0.3)
    .to('.hero-sub', { opacity: 1, y: 0, duration: 0.8 }, 0.8)
    .to('.hero-actions', { opacity: 1, y: 0, duration: 0.6 }, 1.0)
    .to('.hero-scroll-indicator', { opacity: 1, duration: 0.5 }, 1.4);
}

/* ── Navbar Scroll ────────────────────────────────────────── */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  ScrollTrigger.create({
    start: 'top -80px',
    onEnter: () => navbar.classList.add('scrolled'),
    onLeaveBack: () => navbar.classList.remove('scrolled'),
  });

  // Active link highlight
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  sections.forEach(sec => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 60%',
      end: 'bottom 40%',
      onEnter: () => setActiveNav(sec.id),
      onEnterBack: () => setActiveNav(sec.id),
    });
  });
  function setActiveNav(id) {
    navLinks.forEach(a => {
      a.style.color = '';
      if (a.getAttribute('href') === `#${id}`) a.style.color = 'var(--gold)';
    });
  }
}

/* ── Mobile Menu ──────────────────────────────────────────── */
function initMobileMenu() {
  const ham = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  const mobLinks = document.querySelectorAll('.mob-link');

  ham.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    ham.classList.toggle('open', open);
    if (lenis) open ? lenis.stop() : lenis.start();
  });

  mobLinks.forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      ham.classList.remove('open');
      if (lenis) lenis.start();
    });
  });
}

/* ── Scroll Reveal (GSAP ScrollTrigger) ──────────────────── */
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  revealEls.forEach(el => {
    const delay = parseFloat(el.dataset.delay || 0);
    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      onEnter: () => {
        gsap.to(el, {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.85,
          delay,
          ease: 'power3.out',
          onStart: () => el.classList.add('visible'),
        });
      },
    });
  });
}

/* ── Animated Counters ────────────────────────────────────── */
function initCounters() {
  const counters = document.querySelectorAll('.counter');
  counters.forEach(counter => {
    const target = parseInt(counter.dataset.target);
    ScrollTrigger.create({
      trigger: counter,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to({ val: 0 }, {
          val: target,
          duration: 2.2,
          ease: 'power2.out',
          onUpdate: function () {
            counter.textContent = Math.round(this.targets()[0].val);
          },
        });
      },
    });
  });
}

/* ── Portfolio Filters & Lightbox ────────────────────────── */
function initPortfolio() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.portfolio-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      items.forEach(item => {
        const match = filter === 'all' || item.dataset.cat === filter;
        if (match) {
          item.classList.remove('hidden');
          gsap.fromTo(item, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' });
        } else {
          gsap.to(item, {
            opacity: 0, scale: 0.95, duration: 0.25, ease: 'power2.in',
            onComplete: () => item.classList.add('hidden'),
          });
        }
      });
    });
  });

  // Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxContent = document.getElementById('lightboxContent');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  items.forEach(item => {
    item.addEventListener('click', () => {
      const bg = item.querySelector('.portfolio-img').style.background;
      const title = item.dataset.title;
      const loc = item.dataset.loc;
      const tag = item.querySelector('.portfolio-tag')?.textContent || '';
      const svgHTML = item.querySelector('.portfolio-placeholder')?.innerHTML || '';

      lightboxContent.style.background = bg;
      lightboxContent.innerHTML = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;opacity:0.5;">${svgHTML ? `<svg viewBox="0 0 120 100" style="width:40%;height:40%;">${svgHTML}</svg>` : ''}</div>`;
      lightboxCaption.innerHTML = `<span style="color:var(--gold);font-size:0.72rem;letter-spacing:0.2em;text-transform:uppercase;">${tag}</span><br><strong style="font-size:1.1rem;">${title}</strong> &mdash; <span>${loc}</span>`;

      lightbox.classList.add('active');
      if (lenis) lenis.stop();
      document.body.style.overflow = 'hidden';
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('active');
    if (lenis) lenis.start();
    document.body.style.overflow = '';
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
}

/* ── Testimonials Slider ──────────────────────────────────── */
function initTestimonialsSlider() {
  const slider = document.getElementById('testimonialSlider');
  const cards = slider.querySelectorAll('.testimonial-card');
  const dotsWrap = document.getElementById('sliderDots');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  let current = 0;

  // Build dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function goTo(index) {
    const dots = dotsWrap.querySelectorAll('.slider-dot');
    current = (index + cards.length) % cards.length;
    gsap.to(slider, {
      x: `-${current * 100}%`,
      duration: 0.65,
      ease: 'power3.inOut',
    });
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // Auto-advance
  let autoInterval = setInterval(() => goTo(current + 1), 5500);
  slider.addEventListener('mouseenter', () => clearInterval(autoInterval));
  slider.addEventListener('mouseleave', () => {
    autoInterval = setInterval(() => goTo(current + 1), 5500);
  });
}

/* ── Contact Form ─────────────────────────────────────────── */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const successMsg = document.getElementById('formSuccess');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('[name=name]').value.trim();
    const phone = form.querySelector('[name=phone]').value.trim();
    const service = form.querySelector('[name=service]').value;

    if (!name || !phone || !service) {
      gsap.to(form, { x: [-6, 6, -5, 5, -3, 0], duration: 0.4, ease: 'none' });
      return;
    }

    const btn = form.querySelector('.btn-primary');
    const origText = btn.textContent;
    btn.textContent = 'Sending…';
    btn.style.opacity = '0.7';
    btn.disabled = true;

    setTimeout(() => {
      btn.style.opacity = '1';
      btn.disabled = false;
      btn.textContent = origText;
      successMsg.classList.add('show');
      form.reset();
      gsap.fromTo(successMsg, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 });
      setTimeout(() => {
        gsap.to(successMsg, {
          opacity: 0, duration: 0.4,
          onComplete: () => successMsg.classList.remove('show'),
        });
      }, 5000);
    }, 900);
  });
}

/* ── Magnetic Buttons ─────────────────────────────────────── */
function initMagnetic() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const magneticEls = document.querySelectorAll('.magnetic');
  magneticEls.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * 0.28;
      const dy = (e.clientY - cy) * 0.28;
      gsap.to(el, { x: dx, y: dy, duration: 0.35, ease: 'power2.out' });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
    });
  });
}

/* ── GSAP Section Animations ──────────────────────────────── */
function initSectionAnimations() {
  // About section title
  gsap.from('.about-left .section-title', {
    scrollTrigger: { trigger: '#about', start: 'top 80%' },
    y: 30, opacity: 0, duration: 0.9, ease: 'power3.out',
  });

  // Services section header line
  gsap.from('.services-grid', {
    scrollTrigger: { trigger: '#services', start: 'top 85%' },
    opacity: 0, duration: 0.5,
  });

  // Why cards stagger
  gsap.from('.why-card', {
    scrollTrigger: { trigger: '#why', start: 'top 80%' },
    y: 30, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power2.out',
  });

  // Industry cards stagger
  gsap.from('.industry-card', {
    scrollTrigger: { trigger: '#industries', start: 'top 80%' },
    y: 25, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out',
  });

  // Parallax on hero eyebrow text
  gsap.to('.hero-content', {
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
    y: 80,
    opacity: 0.3,
  });
}

/* ── Smooth Anchor Links ──────────────────────────────────── */
function initAnchorLinks() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -70, duration: 1.6 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

/* ── Lazy Loading Utility ─────────────────────────────────── */
function initLazyLoad() {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.classList.add('loaded');
          observer.unobserve(el);
        }
      });
    }, { rootMargin: '100px' });
    document.querySelectorAll('[data-lazy]').forEach(el => observer.observe(el));
  }
}

/* ── Gold Line Hover Effect on Cards ─────────────────────── */
function initCardHoverEffects() {
  const serviceCards = document.querySelectorAll('.service-card');
  serviceCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mouse-x', `${x}%`);
      card.style.setProperty('--mouse-y', `${y}%`);
    });
  });
}

/* ── Footer Year ─────────────────────────────────────────── */
function setFooterYear() {
  const el = document.querySelector('.footer-bottom p');
  if (el) {
    const year = new Date().getFullYear();
    el.innerHTML = el.innerHTML.replace('2025', year);
  }
}

/* ── Init All ─────────────────────────────────────────────── */
function init() {
  // GSAP register plugin
  gsap.registerPlugin(ScrollTrigger);

  initThreeHero();
  initPreloader();
  initNavbar();
  initMobileMenu();
  initScrollReveal();
  initCounters();
  initPortfolio();
  initTestimonialsSlider();
  initContactForm();
  initMagnetic();
  initSectionAnimations();
  initAnchorLinks();
  initLazyLoad();
  initCardHoverEffects();
  setFooterYear();

  // Init Lenis after preloader (slight delay)
  setTimeout(initLenis, 1200);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
