// Il était une fois v7 - JS (shared by pages)

const qs = s => document.querySelector(s);
const qsa = s => Array.from(document.querySelectorAll(s));

function ensureImages() {
  const FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="100%" height="100%" fill="#241c19"/><text x="50%" y="50%" fill="#c98b6b" font-family="Arial" font-size="20" text-anchor="middle" dominant-baseline="middle">Image indisponible</text></svg>`
  );
  qsa('img.safe-img').forEach(img => {
    const ds = img.getAttribute('data-src');
    if (ds && !img.src) img.src = ds;
    img.addEventListener('error', () => { if (img.src !== FALLBACK) img.src = FALLBACK; });
    setTimeout(() => { if (!img.complete || img.naturalWidth === 0) { if (img.src !== FALLBACK) img.src = FALLBACK; } }, 3500);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  ensureImages();

  const menuToggle = qs('#menu-toggle');
  const mainNav = qs('#main-nav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => mainNav.classList.toggle('open'));
    document.addEventListener('click', (e) => {
      if (!menuToggle.contains(e.target) && !mainNav.contains(e.target)) mainNav.classList.remove('open');
    });
  }

  qsa('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) en.target.classList.add('visible');
      else en.target.classList.remove('visible');
    });
  }, { threshold: 0.18 });
  qsa('.animate').forEach(el => io.observe(el));

  const backTop = qs('#back-top');
  window.addEventListener('scroll', () => {
    if (backTop) backTop.style.display = window.scrollY > 300 ? 'block' : 'none';
  });
  if (backTop) backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const yearEl = qs('#year'); if (yearEl) yearEl.textContent = new Date().getFullYear();

  // --- Contact form (Web3Forms real submission) ---
  const form = qs('#contact-form');
  if (form) {
    const formMsg = qs('#form-msg');
    const submitBtn = form.querySelector('button[type="submit"]');
    const clearBtn = qs('#clear-btn');
    if (clearBtn) clearBtn.addEventListener('click', () => form.reset());

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (formMsg) { formMsg.textContent = 'Envoi en cours…'; formMsg.style.color = ''; }
      if (submitBtn) submitBtn.disabled = true;

      try {
        const res = await fetch(form.action, {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: new FormData(form)
        });
        const data = await res.json();
        if (data.success) {
          if (formMsg) { formMsg.textContent = '✅ Message envoyé, merci !'; formMsg.style.color = ''; }
          form.reset();
        } else {
          throw new Error(data.message || 'Erreur');
        }
      } catch (err) {
        if (formMsg) { formMsg.textContent = '⚠️ Une erreur est survenue, merci de réessayer ou de nous appeler.'; formMsg.style.color = '#ff7b7b'; }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
});
