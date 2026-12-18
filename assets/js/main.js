/* =========================
   ELEMENTS & MEDIA CHECKS
========================= */

const navbar = document.getElementById("navbar");
const cursor = document.querySelector(".cursor");
const cursorRing = document.querySelector(".cursor-ring");
const ambient = document.querySelector(".ambient");
const heroBg = document.getElementById("heroBg");
const menuPreview = document.getElementById("menuPreview");
const previewImage = menuPreview ? menuPreview.querySelector("img") : null;
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = window.matchMedia("(pointer: coarse)").matches;

/* =========================
   NAVBAR SCROLL & HERO PARALLAX
========================= */

function handleScroll() {
  if (navbar) {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }

  if (heroBg && !reducedMotion && window.innerWidth > 767) {
    const heroOffset = Math.min(window.scrollY * 0.12, 70);
    heroBg.style.transform = `scale(1.05) translateY(${heroOffset}px)`;
  }
}

window.addEventListener("scroll", handleScroll, { passive: true });
handleScroll();

/* =========================
   CUSTOM CURSOR & AMBIENT
========================= */

if (!isTouch && !reducedMotion && cursor && cursorRing && ambient) {
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + "px";
    cursor.style.top = mouseY + "px";
    ambient.style.left = mouseX + "px";
    ambient.style.top = mouseY + "px";
  });

  function animateCursor() {
    ringX += (mouseX - ringX) * 0.14;
    ringY += (mouseY - ringY) * 0.14;
    cursorRing.style.left = ringX + "px";
    cursorRing.style.top = ringY + "px";
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll("a, button, .menu-item, .gallery-item").forEach((el) => {
    el.addEventListener("mouseenter", () => cursorRing.classList.add("active"));
    el.addEventListener("mouseleave", () => cursorRing.classList.remove("active"));
  });
}

/* =========================
   MOBILE NAVIGATION
========================= */

function closeMobileMenu() {
  if (!mobileMenu || !menuToggle) return;
  mobileMenu.classList.remove("open");
  menuToggle.classList.remove("active");
  document.body.classList.remove("menu-open");
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = !mobileMenu.classList.contains("open");
    if (isOpen) {
      mobileMenu.classList.add("open");
      menuToggle.classList.add("active");
      document.body.classList.add("menu-open");
    } else {
      closeMobileMenu();
    }
  });

  document.querySelectorAll(".mobile-nav a").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMobileMenu();
  });
}

/* =========================
   SCROLL REVEAL
========================= */

const revealElements = document.querySelectorAll(".reveal");
if (revealElements.length > 0) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
  );

  revealElements.forEach((el) => revealObserver.observe(el));
}

/* =========================
   HERO PARTICLES
========================= */

const particleContainer = document.getElementById("particles");
if (particleContainer && !reducedMotion) {
  const particleCount = window.innerWidth < 768 ? 7 : 20;
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.style.left = Math.random() * 100 + "%";
    particle.style.top = Math.random() * 100 + "%";
    particle.style.animationDelay = Math.random() * 6 + "s";
    particle.style.animationDuration = 5 + Math.random() * 5 + "s";
    particleContainer.appendChild(particle);
  }
}

/* =========================
   MENU CATEGORY FILTER
========================= */

const categoryButtons = document.querySelectorAll(".cat-btn");
const menuItems = document.querySelectorAll(".menu-item");

if (categoryButtons.length > 0 && menuItems.length > 0) {
  categoryButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      categoryButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const selected = btn.dataset.category;
      menuItems.forEach((item) => {
        if (selected === "all" || item.dataset.category === selected) {
          item.classList.remove("hidden");
        } else {
          item.classList.add("hidden");
        }
      });
    });
  });
}

/* =========================
   MENU TAP / CLICK TO SHOW PHOTO
========================= */

if (menuItems.length > 0) {
  menuItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      // Add to Cart button click hone par photo toggle na ho
      if (e.target.closest(".add-to-cart-btn")) return;

      const isAlreadyOpen = item.classList.contains("active");

      menuItems.forEach((other) => other.classList.remove("active"));

      if (!isAlreadyOpen) {
        item.classList.add("active");
      }
    });
  });
}

/* =========================
   GALLERY TILT EFFECT
========================= */

if (!isTouch && !reducedMotion) {
  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("mousemove", (e) => {
      const rect = item.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateY = (x / rect.width - 0.5) * 5;
      const rotateX = (y / rect.height - 0.5) * -5;
      item.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.015)`;
    });

    item.addEventListener("mouseleave", () => {
      item.style.transform = "perspective(800px) rotateX(0) rotateY(0) scale(1)";
    });
  });
}