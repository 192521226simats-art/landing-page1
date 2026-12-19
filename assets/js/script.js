/* ==========================================================================
   THE FOUR I — Digital Solutions Studio
   Futuristic Cinematic Runtime:
   Three.js 3D Hero, GSAP + ScrollTrigger, Lenis, Magnetic UI,
   Expandable Services, Filterable 3D Tilt Portfolio, Modal & Real Contact API
   ========================================================================== */

const DRAFT_STORAGE_KEY = "thefouri_contact_draft_v2";
const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouchDevice = window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches;
const isMobileViewport = () => window.innerWidth < 768;

let lenisInstance = null;
let heroCleanupFn = null;

// Mark JS availability immediately for progressive reveal styling
document.documentElement.classList.add("js-enabled");

document.addEventListener("DOMContentLoaded", () => {
  registerStaticCache();
  updateCopyrightYear();
  initSmoothScroll();
  initHeaderAndProgress();
  initMobileMenu();
  initCustomCursor();
  initMagneticButtons();
  initSpotlightCards();
  initHeroScene();
  initHeroEntrance();
  initScrollReveals();
  initAboutWordReveal();
  initServicesAccordion();
  initPortfolioFilterAndTilt();
  initProjectModal();
  initProcessProgress();
  initParallaxElements();
  initFaqAccordion();
  initPrefillTriggers();
  initServicePrefill();
  initCallSlotPicker();
  initContactForm();
  initAnalytics();
});

window.addEventListener("pagehide", () => {
  if (typeof heroCleanupFn === "function") {
    heroCleanupFn();
    heroCleanupFn = null;
  }
  if (window.ScrollTrigger) {
    window.ScrollTrigger.getAll().forEach((st) => st.kill());
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
});

/* Service Worker for static caching */
function registerStaticCache() {
  if ("serviceWorker" in navigator && (window.location.protocol === "https:" || window.location.protocol === "http:")) {
    navigator.serviceWorker
      .register("./sw.js")
      .then((reg) => reg.update())
      .catch(() => {});
  }
}

/* Keep copyright year current */
function updateCopyrightYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll(".js-year").forEach((el) => {
    el.textContent = year;
  });
}

/* Lenis smooth scroll integrated with GSAP ScrollTrigger */
function initSmoothScroll() {
  if (prefersReducedMotion || isTouchDevice || typeof window.Lenis === "undefined") {
    initAnchorLinks(null);
    return;
  }

  lenisInstance = new window.Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95
  });

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    lenisInstance.on("scroll", window.ScrollTrigger.update);
    window.gsap.ticker.add((time) => {
      if (lenisInstance) lenisInstance.raf(time * 1000);
    });
    window.gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (time) => {
      if (!lenisInstance) return;
      lenisInstance.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  initAnchorLinks(lenisInstance);
}

/* Smooth in-page anchor navigation */
function initAnchorLinks(lenis) {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -72, duration: 1.1 });
      } else {
        target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      }
    });
  });
}

/* Header scroll morph, top scroll progress & active nav ScrollSpy */
function initHeaderAndProgress() {
  const header = document.getElementById("siteHeader") || document.querySelector(".site-header");
  const progressBar = document.getElementById("scrollProgress");
  const spyLinks = Array.from(document.querySelectorAll("#desktopNav [data-nav]"));
  const sections = spyLinks
    .map((link) => {
      const id = link.dataset.nav;
      return { link, el: document.getElementById(id) };
    })
    .filter((item) => item.el);

  let ticking = false;
  const sync = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", scrollY > 28);

    if (progressBar) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    if (sections.length) {
      const marker = scrollY + window.innerHeight * 0.34;
      let active = sections[0];
      sections.forEach((sec) => {
        if (sec.el.offsetTop <= marker) active = sec;
      });
      spyLinks.forEach((l) => l.classList.toggle("is-active", active && l === active.link));
    }
    ticking = false;
  };

  sync();
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(sync);
        ticking = true;
      }
    },
    { passive: true }
  );
}

/* Full-screen Mobile Navigation Overlay */
function initMobileMenu() {
  const btn = document.getElementById("hamburgerBtn");
  const menu = document.getElementById("mobileMenu");
  if (!btn || !menu) return;

  const setOpen = (isOpen) => {
    btn.classList.toggle("is-open", isOpen);
    menu.classList.toggle("is-open", isOpen);
    btn.setAttribute("aria-expanded", String(isOpen));
    menu.setAttribute("aria-hidden", String(!isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
    if (lenisInstance) {
      isOpen ? lenisInstance.stop() : lenisInstance.start();
    }
    if (isOpen) {
      const firstLink = menu.querySelector("a");
      if (firstLink) setTimeout(() => firstLink.focus(), 120);
    } else {
      btn.focus();
    }
  };

  btn.addEventListener("click", () => {
    const next = !menu.classList.contains("is-open");
    setOpen(next);
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      setOpen(false);
    }
  });
}

/* Custom Cursor Ring & Subtle Ambient Glow (desktop fine pointer only) */
function initCustomCursor() {
  if (isTouchDevice || prefersReducedMotion) return;
  const ring = document.getElementById("cursorRing");
  const glow = document.getElementById("cursorGlow");
  if (!ring || !glow) return;

  let mx = window.innerWidth * 0.5;
  let my = window.innerHeight * 0.5;
  let rx = mx;
  let ry = my;
  let visible = false;

  const interactiveSelector = "a, button, .work-card, .slot-chip, input, select, textarea";

  document.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        ring.style.opacity = "1";
        glow.style.opacity = "1";
      }
      glow.style.left = `${mx}px`;
      glow.style.top = `${my}px`;
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    visible = false;
    ring.style.opacity = "0";
    glow.style.opacity = "0";
  });

  document.addEventListener("pointerover", (e) => {
    if (e.target.closest && e.target.closest(interactiveSelector)) {
      ring.classList.add("is-hovering");
    }
  });

  document.addEventListener("pointerout", (e) => {
    if (e.target.closest && e.target.closest(interactiveSelector)) {
      ring.classList.remove("is-hovering");
    }
  });

  const tick = () => {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.left = `${rx}px`;
    ring.style.top = `${ry}px`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* Magnetic Buttons */
function initMagneticButtons() {
  if (isTouchDevice || prefersReducedMotion) return;
  document.querySelectorAll(".magnetic").forEach((el) => {
    const strength = 0.24;
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      el.style.setProperty("--mx", `${(dx * strength).toFixed(1)}px`);
      el.style.setProperty("--my", `${(dy * strength).toFixed(1)}px`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--mx", "0px");
      el.style.setProperty("--my", "0px");
    });
  });
}

/* Spotlight Mouse-Tracking Glow Cards */
function initSpotlightCards() {
  if (isTouchDevice) return;
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--sx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--sy", `${e.clientY - rect.top}px`);
      },
      { passive: true }
    );
  });
}

/* ==========================================================================
   Hero 3D Interactive Scene (Three.js + Graceful 2D Canvas Fallback)
   ========================================================================== */
function initHeroScene() {
  const hero = document.getElementById("hero");
  const canvas = document.getElementById("heroCanvas");
  const spotlight = document.getElementById("heroSpotlight");
  if (!hero || !canvas) return;

  // Mouse-responsive CSS spotlight gradient
  if (!isTouchDevice && spotlight) {
    hero.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        const rect = hero.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        spotlight.style.setProperty("--hx", `${x.toFixed(1)}%`);
        spotlight.style.setProperty("--hy", `${y.toFixed(1)}%`);
      },
      { passive: true }
    );
  }

  // Try Three.js WebGL first
  if (typeof window.THREE !== "undefined") {
    try {
      heroCleanupFn = createThreeHero(hero, canvas);
      return;
    } catch {
      // Fall through to 2D canvas fallback
    }
  }

  heroCleanupFn = createFallbackHeroCanvas(hero, canvas);
}

function createThreeHero(hero, canvas) {
  const THREE = window.THREE;
  const mobile = isMobileViewport();

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !mobile,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.setSize(hero.clientWidth, hero.clientHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, hero.clientWidth / Math.max(1, hero.clientHeight), 0.1, 100);
  camera.position.set(0, 0, mobile ? 8.8 : 7.4);

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(0xc6ff3d, 3.4, 24);
  keyLight.position.set(4, 3, 5);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xffffff, 2.0, 22);
  rimLight.position.set(-5, -2.5, 4);
  scene.add(rimLight);

  // Sculpted 4-Pillar Futuristic Monolith Group
  const group = new THREE.Group();
  group.position.x = mobile ? 0 : 2.15;
  group.position.y = mobile ? 0.45 : 0.05;
  group.scale.setScalar(mobile ? 0.68 : 1.0);
  scene.add(group);

  // Outer faceted wireframe icosahedron
  const cageGeo = new THREE.IcosahedronGeometry(2.05, 1);
  const cageMat = new THREE.MeshBasicMaterial({
    color: 0xc6ff3d,
    wireframe: true,
    transparent: true,
    opacity: 0.18
  });
  const cageMesh = new THREE.Mesh(cageGeo, cageMat);
  group.add(cageMesh);

  // Inner metallic dark core
  const coreGeo = new THREE.OctahedronGeometry(0.92, 0);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x161616,
    metalness: 0.88,
    roughness: 0.22,
    emissive: 0x1e2c04,
    emissiveIntensity: 0.85
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  group.add(coreMesh);

  // Four orbiting luminous monolith pillars representing "The Four I"
  const pillarGeo = new THREE.BoxGeometry(0.18, 1.35, 0.18);
  const pillarMats = [
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.7, roughness: 0.2, emissive: 0x222222 }),
    new THREE.MeshStandardMaterial({ color: 0xc6ff3d, metalness: 0.4, roughness: 0.25, emissive: 0x6ea000, emissiveIntensity: 0.6 }),
    new THREE.MeshStandardMaterial({ color: 0xf4f4f5, metalness: 0.7, roughness: 0.2, emissive: 0x222222 }),
    new THREE.MeshStandardMaterial({ color: 0xc6ff3d, metalness: 0.4, roughness: 0.25, emissive: 0x6ea000, emissiveIntensity: 0.6 })
  ];
  const pillars = [];
  for (let i = 0; i < 4; i++) {
    const mesh = new THREE.Mesh(pillarGeo, pillarMats[i]);
    const angle = (i / 4) * Math.PI * 2;
    mesh.position.set(Math.cos(angle) * 1.48, (i % 2 === 0 ? 0.18 : -0.18), Math.sin(angle) * 1.48);
    mesh.scale.y = i % 2 === 0 ? 1.12 : 0.82;
    group.add(mesh);
    pillars.push({ mesh, baseAngle: angle, phase: i * 1.1 });
  }

  // Two sleek gyroscopic torus rings
  const ringGeo1 = new THREE.TorusGeometry(2.45, 0.018, 12, 96);
  const ringMat1 = new THREE.MeshBasicMaterial({ color: 0xc6ff3d, transparent: true, opacity: 0.5 });
  const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
  ring1.rotation.x = Math.PI * 0.38;
  group.add(ring1);

  const ringGeo2 = new THREE.TorusGeometry(2.85, 0.012, 12, 96);
  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 });
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
  ring2.rotation.y = Math.PI * 0.3;
  ring2.rotation.x = -Math.PI * 0.25;
  group.add(ring2);

  // Floating Ambient Particles (reduced count on mobile)
  const particleCount = mobile ? 90 : 220;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xc6ff3d,
    size: mobile ? 0.04 : 0.036,
    transparent: true,
    opacity: 0.55,
    sizeAttenuation: true
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let isVisible = true;
  let rafId = null;

  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse") return;
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  if (!isTouchDevice) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  const onResize = () => {
    const w = hero.clientWidth;
    const h = Math.max(1, hero.clientHeight);
    const nowMobile = w < 768;
    camera.aspect = w / h;
    camera.position.z = nowMobile ? 8.8 : 7.4;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    group.position.x = nowMobile ? 0 : 2.15;
    group.position.y = nowMobile ? 0.45 : 0.05;
    group.scale.setScalar(nowMobile ? 0.68 : 1.0);
  };
  window.addEventListener("resize", onResize, { passive: true });

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
          if (isVisible && !rafId && !prefersReducedMotion) loop();
        },
        { threshold: 0.02 }
      )
    : null;
  if (io) io.observe(hero);

  const clock = new THREE.Clock();

  const renderFrame = () => {
    const t = clock.getElapsedTime();
    currentX += (targetX - currentX) * 0.05;
    currentY += (targetY - currentY) * 0.05;

    group.rotation.y = t * 0.22 + currentX * 0.55;
    group.rotation.x = Math.sin(t * 0.35) * 0.12 + currentY * 0.35;

    cageMesh.rotation.y = -t * 0.14;
    coreMesh.rotation.y = t * 0.65;
    coreMesh.rotation.z = t * 0.28;

    ring1.rotation.z = t * 0.3;
    ring2.rotation.z = -t * 0.22;

    pillars.forEach(({ mesh, baseAngle, phase }) => {
      const a = baseAngle + t * 0.42;
      mesh.position.x = Math.cos(a) * 1.48;
      mesh.position.z = Math.sin(a) * 1.48;
      mesh.position.y = Math.sin(t * 1.2 + phase) * 0.28;
      mesh.rotation.y = -a;
    });

    keyLight.position.x = 3.2 + currentX * 3.5;
    keyLight.position.y = 2.5 - currentY * 3.0;

    particles.rotation.y = t * 0.03 + currentX * 0.08;
    particles.rotation.x = currentY * 0.05;

    renderer.render(scene, camera);
  };

  const loop = () => {
    if (!isVisible) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(loop);
    renderFrame();
  };

  if (prefersReducedMotion) {
    renderFrame();
  } else {
    loop();
  }

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    if (io) io.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onPointerMove);
    renderer.dispose();
    cageGeo.dispose();
    cageMat.dispose();
    coreGeo.dispose();
    coreMat.dispose();
    pillarGeo.dispose();
    pillarMats.forEach((m) => m.dispose());
    ringGeo1.dispose();
    ringMat1.dispose();
    ringGeo2.dispose();
    ringMat2.dispose();
    particleGeo.dispose();
    particleMat.dispose();
  };
}

/* Crisp Canvas 2D Fallback if WebGL / Three.js unavailable */
function createFallbackHeroCanvas(hero, canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  const count = isMobileViewport() ? 32 : 68;
  const nodes = Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.00045,
    vy: (Math.random() - 0.5) * 0.00045,
    r: Math.random() * 2 + 1
  }));

  const resize = () => {
    w = hero.clientWidth;
    h = hero.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize, { passive: true });

  let rafId = null;
  let t = 0;
  let mx = 0;
  let my = 0;
  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse") return;
    mx = (e.clientX / window.innerWidth - 0.5) * 28;
    my = (e.clientY / window.innerHeight - 0.5) * 20;
  };
  if (!isTouchDevice) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    t += prefersReducedMotion ? 0 : 0.012;

    // Ambient particle web
    nodes.forEach((n) => {
      if (!prefersReducedMotion) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > 1) n.vx *= -1;
        if (n.y < 0 || n.y > 1) n.vy *= -1;
      }
      ctx.beginPath();
      ctx.arc(n.x * w, n.y * h, n.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(198, 255, 61, 0.45)";
      ctx.fill();
    });

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = (nodes[i].x - nodes[j].x) * w;
        const dy = (nodes[i].y - nodes[j].y) * h;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(nodes[i].x * w, nodes[i].y * h);
          ctx.lineTo(nodes[j].x * w, nodes[j].y * h);
          ctx.strokeStyle = `rgba(198, 255, 61, ${(1 - dist / 130) * 0.12})`;
          ctx.stroke();
        }
      }
    }

    // Abstract 4-pillar orbital sculpture on desktop hero right stage
    if (w >= 960) {
      const cx = w * 0.74 + mx;
      const cy = h * 0.46 + my;
      const rad = Math.min(w, h) * 0.24;

      const glow = ctx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad * 1.4);
      glow.addColorStop(0, "rgba(198, 255, 61, 0.14)");
      glow.addColorStop(1, "rgba(198, 255, 61, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, rad * 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);

      // Outer dashed ring
      ctx.save();
      ctx.rotate(t * 0.35);
      ctx.setLineDash([6, 10]);
      ctx.strokeStyle = "rgba(198, 255, 61, 0.32)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(0, 0, rad * 1.05, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Tilted orbit ellipses
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.rotate((k === 0 ? 0.52 : -0.68) + Math.sin(t * 0.5 + k) * 0.12);
        ctx.strokeStyle = k === 0 ? "rgba(198, 255, 61, 0.55)" : "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = k === 0 ? 1.5 : 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, rad * 1.18, rad * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Four monolith pillars
      const heights = [0.72, 1.02, 0.62, 0.88];
      const colors = ["#FFFFFF", "#C6FF3D", "#FFFFFF", "#C6FF3D"];
      const pw = rad * 0.11;
      const gap = rad * 0.21;
      for (let p = 0; p < 4; p++) {
        const ph = rad * heights[p];
        const px = (p - 1.5) * gap - pw / 2;
        const py = -ph / 2 + Math.sin(t * 1.8 + p * 0.9) * 8;
        ctx.fillStyle = colors[p];
        ctx.globalAlpha = p % 2 === 1 ? 0.92 : 0.85;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(px, py, pw, ph, pw / 2) : ctx.rect(px, py, pw, ph);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    if (!prefersReducedMotion) rafId = requestAnimationFrame(draw);
  };
  draw();

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointerMove);
  };
}

/* ==========================================================================
   Hero Staggered Entrance (GSAP Timeline — fast, never blocks website)
   ========================================================================== */
function initHeroEntrance() {
  const heroTitle = document.getElementById("heroTitle");
  if (!heroTitle || prefersReducedMotion || !window.gsap) return;

  const words = heroTitle.querySelectorAll(".hero-word > span");
  const tl = window.gsap.timeline({ defaults: { ease: "power4.out" } });

  tl.from("#heroBadge", { y: 16, opacity: 0, duration: 0.55 })
    .from(words, { yPercent: 112, opacity: 0, duration: 0.72, stagger: 0.055 }, "-=0.35")
    .from("#heroSubtitle", { y: 18, opacity: 0, duration: 0.6 }, "-=0.45")
    .from("#heroCtas .btn", { y: 16, opacity: 0, duration: 0.52, stagger: 0.08 }, "-=0.4")
    .from("#heroMeta .hero-meta-item", { y: 12, opacity: 0, duration: 0.45, stagger: 0.07 }, "-=0.35")
    .from("#heroStageCard", { y: 20, opacity: 0, duration: 0.6 }, "-=0.45");
}

/* Progressive IntersectionObserver Scroll Reveals */
function initScrollReveals() {
  const nodes = document.querySelectorAll(".reveal");
  if (!nodes.length) return;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    nodes.forEach((n) => n.classList.add("is-visible"));
    return;
  }

  // Immediately reveal anything already near or inside the initial viewport
  const revealInView = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    nodes.forEach((n) => {
      if (n.classList.contains("is-visible")) return;
      const rect = n.getBoundingClientRect();
      if (rect.top < vh + 40 && rect.bottom > -40) {
        n.classList.add("is-visible");
      }
    });
  };
  revealInView();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.04, rootMargin: "0px 0px 40px 0px" }
  );

  nodes.forEach((n) => {
    if (!n.classList.contains("is-visible")) observer.observe(n);
  });
}

/* About Section Scroll-Triggered Word-by-Word Colour Reveal */
function initAboutWordReveal() {
  const el = document.getElementById("aboutRevealText");
  if (!el) return;

  const accentWords = new Set(["four", "i", "engineering,", "ai", "systems,", "product", "design,", "growth", "strategy", "high-craft", "zero", "bloat."]);
  const text = el.textContent.trim().replace(/\s+/g, " ");
  const words = text.split(" ");

  el.innerHTML = words
    .map((word) => {
      const clean = word.toLowerCase();
      const isAccent = accentWords.has(clean);
      return `<span class="reveal-word${isAccent ? " is-accent" : ""}">${escapeHtml(word)}</span>`;
    })
    .join(" ");

  const wordEls = Array.from(el.querySelectorAll(".reveal-word"));
  if (prefersReducedMotion) {
    wordEls.forEach((w) => w.classList.add("is-lit"));
    return;
  }

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.ScrollTrigger.create({
      trigger: el,
      start: "top 82%",
      end: "bottom 42%",
      scrub: true,
      onUpdate: (self) => {
        const litCount = Math.ceil(self.progress * wordEls.length);
        wordEls.forEach((w, idx) => w.classList.toggle("is-lit", idx < litCount));
      }
    });
  } else {
    wordEls.forEach((w) => w.classList.add("is-lit"));
  }
}

/* Expandable Interactive Services Accordion */
function initServicesAccordion() {
  const container = document.getElementById("servicesAccordion");
  if (!container) return;

  const rows = Array.from(container.querySelectorAll(".service-row"));
  const entries = rows.map((row) => ({
    row,
    trigger: row.querySelector(".service-row-trigger"),
    panel: row.querySelector(".service-row-panel")
  }));

  const syncOpenHeights = () => {
    entries.forEach(({ row, panel }) => {
      if (row.classList.contains("is-open") && panel) {
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  };
  syncOpenHeights();
  window.addEventListener("resize", syncOpenHeights, { passive: true });

  entries.forEach(({ row, trigger, panel }) => {
    if (!trigger || !panel) return;
    trigger.addEventListener("click", () => {
      const willOpen = !row.classList.contains("is-open");

      entries.forEach((entry) => {
        entry.row.classList.remove("is-open");
        if (entry.panel) entry.panel.style.maxHeight = null;
        if (entry.trigger) entry.trigger.setAttribute("aria-expanded", "false");
      });

      if (willOpen) {
        row.classList.add("is-open");
        panel.style.maxHeight = panel.scrollHeight + "px";
        trigger.setAttribute("aria-expanded", "true");
      }

      if (window.ScrollTrigger) {
        setTimeout(() => window.ScrollTrigger.refresh(), 420);
      }
    });
  });
}

/* Portfolio Filter Bar + 3D Mouse-Following Card Tilt */
function initPortfolioFilterAndTilt() {
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const cards = Array.from(document.querySelectorAll("#workGrid .work-card"));

  if (filterBtns.length && cards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter || "all";
        filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));

        cards.forEach((card) => {
          const match = filter === "all" || card.dataset.category === filter;
          card.classList.toggle("is-hidden", !match);
          if (match) card.classList.add("is-visible");
        });

        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      });
    });
  }

  // 3D tilt (desktop pointer only)
  if (isTouchDevice || prefersReducedMotion) return;
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

/* Project Detail Modal Overlay */
function initProjectModal() {
  const modal = document.getElementById("projectModal");
  const closeBtn = document.getElementById("modalCloseBtn");
  const cards = document.querySelectorAll("#workGrid .work-card");
  if (!modal || !cards.length) return;

  const titleEl = document.getElementById("modalTitle");
  const typeEl = document.getElementById("modalType");
  const descEl = document.getElementById("modalDesc");
  const delivEl = document.getElementById("modalDeliverables");
  const yearEl = document.getElementById("modalYear");
  const stackEl = document.getElementById("modalStack");
  const extBtn = document.getElementById("modalExternalBtn");
  const enquireBtn = document.getElementById("modalEnquireBtn");

  let lastTrigger = null;

  const openModal = (card) => {
    lastTrigger = card;
    if (titleEl) titleEl.textContent = card.dataset.title || "Project";
    if (typeEl) typeEl.textContent = card.dataset.type || "Studio Work";
    if (descEl) descEl.textContent = card.dataset.summary || "";
    if (delivEl) delivEl.textContent = card.dataset.deliverables || "Custom Scope";
    if (yearEl) yearEl.textContent = card.dataset.year || "Studio";

    if (stackEl) {
      const items = (card.dataset.stack || "").split(",").map((s) => s.trim()).filter(Boolean);
      stackEl.innerHTML = items.map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join("");
    }

    if (extBtn) {
      const link = (card.dataset.link || "").trim();
      if (link) {
        extBtn.href = link;
        extBtn.textContent = `${card.dataset.linkLabel || "Visit Live Site"} \u2197`;
        extBtn.style.display = "inline-flex";
      } else {
        extBtn.style.display = "none";
      }
    }

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lenisInstance) lenisInstance.stop();
    if (closeBtn) closeBtn.focus();
  };

  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lenisInstance) lenisInstance.start();
    if (lastTrigger) lastTrigger.focus();
  };

  cards.forEach((card) => {
    card.addEventListener("click", () => openModal(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(card);
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (enquireBtn) enquireBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });
}

/* 5-Step Process Scroll-Linked Progress Line */
function initProcessProgress() {
  const section = document.getElementById("processSection");
  const fill = document.getElementById("processTrackFill");
  if (!section || !fill) return;

  const steps = Array.from(section.querySelectorAll(".process-step"));
  if (prefersReducedMotion || !window.gsap || !window.ScrollTrigger) {
    fill.style.transform = "scaleX(1)";
    steps.forEach((s) => s.classList.add("is-active"));
    return;
  }

  window.gsap.registerPlugin(window.ScrollTrigger);
  window.ScrollTrigger.create({
    trigger: section,
    start: "top 78%",
    end: "bottom 58%",
    scrub: true,
    onUpdate: (self) => {
      fill.style.transform = `scaleX(${self.progress.toFixed(3)})`;
      const activeIdx = Math.min(steps.length - 1, Math.floor(self.progress * steps.length + 0.15));
      steps.forEach((step, idx) => step.classList.toggle("is-active", idx <= activeIdx));
    }
  });
}

/* Subtle Scroll Parallax Graphics */
function initParallaxElements() {
  if (prefersReducedMotion || isTouchDevice || !window.gsap || !window.ScrollTrigger) return;
  window.gsap.registerPlugin(window.ScrollTrigger);
  document.querySelectorAll(".parallax-el").forEach((el) => {
    const speed = parseFloat(el.dataset.speed || "-0.12");
    window.gsap.to(el, {
      y: () => speed * 260,
      ease: "none",
      scrollTrigger: {
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });
  });
}

/* Accessible Keyboard-Friendly FAQ Accordion */
function initFaqAccordion() {
  const items = Array.from(document.querySelectorAll(".faq-item"));
  if (!items.length) return;

  const entries = items.map((item) => ({
    item,
    trigger: item.querySelector(".faq-trigger"),
    panel: item.querySelector(".faq-panel")
  }));

  entries.forEach(({ item, trigger, panel }, index) => {
    if (!trigger || !panel) return;

    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");

      entries.forEach((entry) => {
        entry.item.classList.remove("is-open");
        if (entry.panel) entry.panel.style.maxHeight = null;
        if (entry.trigger) entry.trigger.setAttribute("aria-expanded", "false");
      });

      if (willOpen) {
        item.classList.add("is-open");
        panel.style.maxHeight = panel.scrollHeight + "px";
        trigger.setAttribute("aria-expanded", "true");
      }
    });

    trigger.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        entries[(index + 1) % entries.length].trigger?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        entries[(index - 1 + entries.length) % entries.length].trigger?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        entries[0].trigger?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        entries[entries.length - 1].trigger?.focus();
      }
    });
  });
}

/* In-page Prefill Triggers for Services & Pricing CTAs */
function initPrefillTriggers() {
  const applySelectValue = (id, value) => {
    const el = document.getElementById(id);
    if (!el || !value) return;
    if (el.tagName === "SELECT") {
      const match = Array.from(el.options).find(
        (opt) => opt.value.toLowerCase() === value.toLowerCase() || opt.value.toLowerCase().includes(value.toLowerCase())
      );
      if (match) el.value = match.value;
    } else {
      el.value = value;
    }
  };

  document.querySelectorAll(".js-prefill-service").forEach((btn) => {
    btn.addEventListener("click", () => {
      applySelectValue("serviceSelect", btn.dataset.service);
    });
  });

  document.querySelectorAll(".js-prefill-package").forEach((btn) => {
    btn.addEventListener("click", () => {
      applySelectValue("serviceSelect", btn.dataset.service);
      applySelectValue("packageInput", btn.dataset.package);
      applySelectValue("budgetSelect", btn.dataset.budget);
    });
  });
}

/* Pre-fill contact service, package & budget from URL query parameters */
function initServicePrefill() {
  const params = new URLSearchParams(window.location.search);
  const service = params.get("service");
  const pkg = params.get("package");
  const budget = params.get("budget");

  const select = document.getElementById("serviceSelect");
  if (select && service) {
    const match = Array.from(select.options).find(
      (opt) => opt.value.toLowerCase() === service.toLowerCase()
    );
    if (match) select.value = match.value;
  }

  const pkgInput = document.getElementById("packageInput");
  if (pkgInput && pkg) pkgInput.value = pkg;

  const budgetSelect = document.getElementById("budgetSelect");
  if (budgetSelect && budget) {
    const map = {
      basic: "₹1,999 — Basic Website",
      business: "₹3,999 — Business Website",
      dynamic: "₹6,999 — Dynamic Website",
      ecommerce: "₹9,999+ — E-commerce Website"
    };
    const resolved = map[budget.toLowerCase()] || budget;
    const match = Array.from(budgetSelect.options).find(
      (opt) => opt.value.toLowerCase() === resolved.toLowerCase() || opt.value.toLowerCase().includes(resolved.toLowerCase())
    );
    if (match) budgetSelect.value = match.value;
  }
}

/* Interactive Discovery Call Slot Picker */
function initCallSlotPicker() {
  const chips = Array.from(document.querySelectorAll(".slot-chip"));
  const hiddenInput = document.getElementById("callSlotInput");
  if (!chips.length || !hiddenInput) return;

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => {
        c.classList.remove("is-selected");
        c.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("is-selected");
      chip.setAttribute("aria-pressed", "true");
      hiddenInput.value = chip.dataset.slot || chip.textContent.trim();
    });
  });
}

/* Privacy-friendly cookie-free analytics */
function initAnalytics() {
  if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return;

  const sendEvent = (event, label) => {
    const payload = JSON.stringify({ event, label });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/analytics", new Blob([payload], { type: "application/json" }));
    } else {
      fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true
      }).catch(() => {});
    }
  };

  sendEvent("page_view", window.location.pathname || "/");

  document.querySelectorAll("[data-track]").forEach((el) => {
    el.addEventListener("click", () => {
      sendEvent("cta_click", el.dataset.track || "cta");
    });
  });
}

/* Safe HTML escaping */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/* Contact Form connected to /api/contact (honest loading / success / error states) */
function initContactForm() {
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  if (!form || !status) return;

  const nameInput = document.getElementById("contactName");
  const emailInput = document.getElementById("contactEmail");
  const businessInput = document.getElementById("businessName");
  const serviceSelect = document.getElementById("serviceSelect");
  const budgetSelect = document.getElementById("budgetSelect");
  const packageInput = document.getElementById("packageInput");
  const callSlotInput = document.getElementById("callSlotInput");
  const messageInput = document.getElementById("contactMessage");
  const hpInput = document.getElementById("websiteHp");
  const submitBtn = form.querySelector('button[type="submit"]');
  const btnLabel = submitBtn ? submitBtn.querySelector(".js-btn-label") : null;

  const setBtnState = (label, loading = false) => {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    if (btnLabel) {
      btnLabel.innerHTML = loading
        ? `<span class="spinner" aria-hidden="true"></span> ${escapeHtml(label)}`
        : escapeHtml(label);
    } else {
      submitBtn.textContent = label;
    }
  };

  // Restore saved draft (without overwriting URL-prefilled values)
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_STORAGE_KEY) || "null");
    const params = new URLSearchParams(window.location.search);
    if (saved) {
      if (nameInput && !nameInput.value && saved.name) nameInput.value = saved.name;
      if (emailInput && !emailInput.value && saved.email) emailInput.value = saved.email;
      if (businessInput && !businessInput.value && saved.businessName) businessInput.value = saved.businessName;
      if (messageInput && !messageInput.value && saved.message) messageInput.value = saved.message;
      if (serviceSelect && !params.has("service") && saved.service) serviceSelect.value = saved.service;
      if (budgetSelect && !params.has("budget") && saved.budget) budgetSelect.value = saved.budget;
    }
  } catch {
    // Ignore storage errors
  }

  const persistDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          name: nameInput?.value || "",
          email: emailInput?.value || "",
          businessName: businessInput?.value || "",
          service: serviceSelect?.value || "",
          budget: budgetSelect?.value || "",
          message: messageInput?.value || ""
        })
      );
    } catch {
      // Ignore storage errors
    }
  };

  [nameInput, emailInput, businessInput, serviceSelect, budgetSelect, messageInput].forEach((field) => {
    if (!field) return;
    field.addEventListener("input", () => {
      field.classList.remove("is-invalid");
      persistDraft();
    });
    field.addEventListener("change", persistDraft);
  });

  const buildChannelActions = (data) => {
    const subject = encodeURIComponent(`[The Four I Inquiry] ${data.service} — ${data.name}`);
    const body = encodeURIComponent(
      [
        `Name: ${data.name}`,
        `Email: ${data.email}`,
        data.businessName ? `Business: ${data.businessName}` : null,
        `Service: ${data.service}`,
        data.budget ? `Budget: ${data.budget}` : null,
        data.packageName ? `Package: ${data.packageName}` : null,
        data.callSlot ? `Preferred Call Slot: ${data.callSlot}` : null,
        "",
        "Project Description:",
        data.message
      ]
        .filter(Boolean)
        .join("\n")
    );
    const whatsappText = encodeURIComponent(
      `Hi The Four I! I'm ${data.name}${data.businessName ? ` (${data.businessName})` : ""} — ${data.email}. Service: ${data.service}${
        data.budget ? ` | Budget: ${data.budget}` : ""
      }${data.callSlot ? ` | Call slot: ${data.callSlot}` : ""}. Brief: ${data.message}`
    );

    return `
      <div class="form-status-actions">
        <a href="https://wa.me/919080996671?text=${whatsappText}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">WhatsApp Studio</a>
        <a href="mailto:thefouri404@gmail.com?subject=${subject}&body=${body}" class="btn btn--outline btn--sm">Open Email</a>
        <a href="tel:+919080996671" class="btn btn--outline btn--sm">Call +91 9080996671</a>
      </div>
    `;
  };

  const showValidationError = (msg, invalidFields = []) => {
    [nameInput, emailInput, messageInput].forEach((f) => f && f.classList.remove("is-invalid"));
    invalidFields.forEach((f) => f && f.classList.add("is-invalid"));
    status.className = "form-status is-visible form-status--error";
    status.innerHTML = `<strong>Please check your details:</strong> ${escapeHtml(msg)}`;
    if (invalidFields[0]) invalidFields[0].focus();
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      name: (nameInput?.value || "").trim(),
      email: (emailInput?.value || "").trim(),
      businessName: (businessInput?.value || "").trim(),
      service: (serviceSelect?.value || "Website Development").trim(),
      budget: (budgetSelect?.value || "").trim(),
      packageName: (packageInput?.value || "").trim(),
      callSlot: (callSlotInput?.value || "").trim(),
      message: (messageInput?.value || "").trim(),
      website: (hpInput?.value || "").trim()
    };

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email);
    const invalid = [];
    if (!payload.name) invalid.push(nameInput);
    if (!payload.email || !emailValid) invalid.push(emailInput);
    if (!payload.message || payload.message.length < 8) invalid.push(messageInput);

    if (invalid.length) {
      const reason = !payload.name
        ? "Please enter your name."
        : !payload.email || !emailValid
        ? "Please enter a valid email address."
        : "Please include at least 8 characters describing your project.";
      showValidationError(reason, invalid);
      return;
    }

    // Honest loading state (never fake success before server response)
    setBtnState("Sending Enquiry…", true);
    status.className = "form-status is-visible form-status--loading";
    status.innerHTML = `<strong>Submitting your enquiry…</strong> Please wait a moment.`;

    try {
      if (window.location.protocol !== "http:" && window.location.protocol !== "https:") {
        throw new Error("api-offline");
      }

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await res.json().catch(() => ({}));

      if (!res.ok || result.ok === false) {
        setBtnState("Send Project Enquiry", false);
        status.className = "form-status is-visible form-status--error";
        status.innerHTML = `
          <div><strong>Could not deliver enquiry:</strong> ${escapeHtml(
            result.error || `Server returned status ${res.status}. Please use WhatsApp or email directly below.`
          )}</div>
          ${buildChannelActions(payload)}
        `;
        return;
      }

      setBtnState("Send Project Enquiry", false);
      status.className = "form-status is-visible form-status--success";
      const leadNote = result.emailed
        ? escapeHtml(result.message || "Your project enquiry has been delivered to our studio inbox.")
        : escapeHtml(
            result.message ||
              "Your enquiry was logged by our server, though automated email delivery is not configured right now. Send it via WhatsApp or Email below for the fastest reply."
          );
      status.innerHTML = `
        <div><strong>${leadNote}</strong></div>
        ${buildChannelActions(payload)}
      `;

      form.reset();
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore
      }
    } catch {
      setBtnState("Send Project Enquiry", false);
      status.className = "form-status is-visible form-status--error";
      status.innerHTML = `
        <div><strong>Connection error:</strong> We could not reach the enquiry server right now. Your details are still saved in the form &mdash; please send your brief directly via WhatsApp, email, or phone below.</div>
        ${buildChannelActions(payload)}
      `;
    }
  });
}
