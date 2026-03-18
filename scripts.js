/* =========================================
   BADAAAS — Scripts
   Interactions, animations, particles
   ========================================= */

(function () {
  'use strict';

  /* ──────────────────────────────────────────
     1. NAV — scroll detection & mobile menu
  ──────────────────────────────────────────── */
  const nav = document.getElementById('nav');
  const hamburger = document.querySelector('.nav__hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.nav__mobile-link, .nav__mobile-cta');

  // Scroll detection
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY > 20) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    lastScroll = scrollY;
  }, { passive: true });

  // Mobile menu toggle
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ──────────────────────────────────────────
     2. HERO PARTICLE CANVAS
  ──────────────────────────────────────────── */
  const particleContainer = document.getElementById('particles');
  if (particleContainer) {
    const canvas = document.createElement('canvas');
    canvas.id = 'particleCanvas';
    particleContainer.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let W, H, particles;
    const PARTICLE_COUNT = window.innerWidth < 768 ? 40 : 80;

    function resize() {
      W = canvas.width  = particleContainer.offsetWidth;
      H = canvas.height = particleContainer.offsetHeight;
    }

    function createParticle() {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - .5) * .4,
        vy: (Math.random() - .5) * .4,
        radius: Math.random() * 1.5 + .5,
        alpha: Math.random() * .5 + .1,
        color: Math.random() > .7 ? '#E5001A' : '#ffffff',
      };
    }

    function initParticles() {
      resize();
      particles = Array.from({ length: PARTICLE_COUNT }, createParticle);
    }

    function drawParticles() {
      ctx.clearRect(0, 0, W, H);

      // Draw connection lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(229,0,26,${.08 * (1 - dist / 120)})`;
            ctx.lineWidth = .5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw dots
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color === '#E5001A'
          ? `rgba(229,0,26,${p.alpha})`
          : `rgba(255,255,255,${p.alpha * .4})`;
        ctx.fill();

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
      });

      requestAnimationFrame(drawParticles);
    }

    initParticles();
    drawParticles();
    window.addEventListener('resize', initParticles, { passive: true });
  }

  /* ──────────────────────────────────────────
     3. COUNTER ANIMATION (hero stats)
  ──────────────────────────────────────────── */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    if (isNaN(target)) return;
    const duration = 1800;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target;
    }
    requestAnimationFrame(update);
  }

  /* ──────────────────────────────────────────
     4. INTERSECTION OBSERVER — fade-in + counters
  ──────────────────────────────────────────── */
  const fadeEls = document.querySelectorAll(
    '.hero__badge, .hero__headline, .hero__sub, .hero__actions, .hero__stats,' +
    '.trusted__label, .trusted__logos, .trusted__reviews,' +
    '.platform__layer, .team__card, .why__tabs, .why__panels,' +
    '.services__card, .cases__card, .security__item, .community__inner,' +
    '.cta__headline, .cta__sub, .cta__features, .cta__actions'
  );

  fadeEls.forEach((el, i) => {
    el.classList.add('fade-in');
    // Stagger delay within grid siblings
    const parent = el.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(c => c.classList.contains('fade-in'));
      const idx = siblings.indexOf(el);
      if (idx > 0 && idx <= 5) {
        el.classList.add(`fade-in-delay-${idx}`);
      }
    }
  });

  const counterEls = document.querySelectorAll('[data-target]');
  const countedSet = new Set();

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countedSet.has(entry.target)) {
        countedSet.add(entry.target);
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  fadeEls.forEach(el => observer.observe(el));
  counterEls.forEach(el => counterObserver.observe(el));

  /* ──────────────────────────────────────────
     5. WHY TAB SWITCHER
  ──────────────────────────────────────────── */
  const tabs = document.querySelectorAll('.why__tab');
  const panels = document.querySelectorAll('.why__panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');

      tabs.forEach(t => {
        t.classList.remove('why__tab--active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach(p => p.classList.remove('why__panel--active'));

      tab.classList.add('why__tab--active');
      tab.setAttribute('aria-selected', 'true');

      const targetPanel = document.getElementById(`panel-${target}`);
      if (targetPanel) {
        targetPanel.classList.add('why__panel--active');
        // Trigger fade in for panel content
        const children = targetPanel.querySelectorAll('.why__panel-content > *, .why__visual-card');
        children.forEach((child, i) => {
          child.style.opacity = '0';
          child.style.transform = 'translateY(12px)';
          setTimeout(() => {
            child.style.transition = 'opacity .4s ease, transform .4s ease';
            child.style.opacity = '1';
            child.style.transform = 'none';
          }, i * 60);
        });
      }
    });
  });

  /* ──────────────────────────────────────────
     6. SMOOTH SCROLL for nav links
  ──────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#' || href === '#get-started') return; // let default handle or CTA
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const offset = 80; // nav height
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ──────────────────────────────────────────
     7. HERO scroll parallax (subtle)
  ──────────────────────────────────────────── */
  const heroGlows = document.querySelectorAll('.hero__glow');
  if (heroGlows.length) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY < window.innerHeight) {
        heroGlows.forEach((g, i) => {
          const speed = i === 0 ? .12 : .08;
          g.style.transform = `translateY(${scrollY * speed}px)`;
        });
      }
    }, { passive: true });
  }

  /* ──────────────────────────────────────────
     8. CARD TILT effect (desktop only)
  ──────────────────────────────────────────── */
  if (window.matchMedia('(hover: hover) and (min-width: 768px)').matches) {
    const tiltCards = document.querySelectorAll('.services__card, .team__card, .cases__card');

    tiltCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width  - .5;
        const y = (e.clientY - rect.top)  / rect.height - .5;
        card.style.transform = `translateY(-6px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1), border-color .3s, box-shadow .3s';
      });

      card.addEventListener('mouseenter', () => {
        card.style.transition = 'transform .12s linear, border-color .3s, box-shadow .3s';
      });
    });
  }

  /* ──────────────────────────────────────────
     9. Active nav link highlight on scroll
  ──────────────────────────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__links a');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.style.color = '';
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.style.color = '#fff';
          }
        });
      }
    });
  }, { threshold: .4 });

  sections.forEach(section => sectionObserver.observe(section));

})();
