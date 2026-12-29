// Small, dependency-free motion system. Respects reduced-motion preferences.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Reveal elements as they enter the viewport.
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

// Mobile navigation.
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));

// Footer year.
document.getElementById("year").textContent = new Date().getFullYear();

// Gentle pointer glow and card tilt on devices with a fine pointer.
const glow = document.querySelector(".cursor-glow");
if (!reduceMotion && window.matchMedia("(pointer:fine)").matches) {
  window.addEventListener("pointermove", event => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }, { passive: true });

  document.querySelectorAll(".skill-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(700px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-5px)`;
    });
    card.addEventListener("pointerleave", () => card.style.transform = "");
  });
}

// Lightweight ambient particle field. No external library or GPU requirement.
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d", { alpha: true });
let particles = [];
let width = 0, height = 0, raf = 0;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.min(55, Math.floor(width / 24));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width, y: Math.random() * height,
    r: Math.random() * 1.3 + .3, vx: (Math.random() - .5) * .18,
    vy: (Math.random() - .5) * .18, alpha: Math.random() * .35 + .08
  }));
}
function drawParticles() {
  ctx.clearRect(0, 0, width, height);
  particles.forEach((p, i) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > width) p.vx *= -1;
    if (p.y < 0 || p.y > height) p.vy *= -1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(166,255,121,${p.alpha})`;
    ctx.fill();
    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j], dx = p.x - q.x, dy = p.y - q.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 105) {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = `rgba(166,255,121,${.055 * (1 - distance / 105)})`;
        ctx.lineWidth = .6; ctx.stroke();
      }
    }
  });
  if (!reduceMotion) raf = requestAnimationFrame(drawParticles);
}
resizeCanvas();
if (reduceMotion) drawParticles(); else drawParticles();
window.addEventListener("resize", resizeCanvas, { passive: true });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) cancelAnimationFrame(raf);
  else if (!reduceMotion) drawParticles();
});
