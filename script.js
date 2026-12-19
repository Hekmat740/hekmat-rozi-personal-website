'use strict';

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav-links');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

menuButton.addEventListener('click', () => {
  const isExpanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isExpanded));
  menuButton.setAttribute('aria-label', isExpanded ? 'Open menu' : 'Close menu');
  navigation.classList.toggle('is-open', !isExpanded);
});

navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open menu');
    navigation.classList.remove('is-open');
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const filters = document.querySelectorAll('.filter-button');
const projectCards = document.querySelectorAll('.project-card');
filters.forEach((filter) => {
  filter.addEventListener('click', () => {
    const selected = filter.dataset.filter;
    filters.forEach((button) => {
      const active = button === filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    projectCards.forEach((card) => {
      const visible = selected === 'all' || card.dataset.category === selected;
      card.classList.toggle('is-hidden', !visible);
    });
  });
});

const projectDetails = {
  portfolio: {
    title: 'Personal Portfolio',
    description: 'A personal website build exploring a responsive layout, custom visual identity, and small motion details. This site is the live portfolio build.'
  },
  security: {
    title: 'Bug Bounty Field Notes',
    description: 'A concept for presenting an ethical research workflow: confirm authorization and scope, document observations, and follow the program’s responsible disclosure policy. It does not describe a real target or claim a vulnerability finding.'
  },
  network: {
    title: 'Network Pulse',
    description: 'A frontend-only dashboard concept showing illustrative status metrics and an SVG activity graph. All numbers are decorative demo data and are not measurements from a real network.'
  }
};
const projectDialog = document.querySelector('.project-dialog');
document.querySelectorAll('.project-open').forEach((button) => {
  button.addEventListener('click', () => {
    const details = projectDetails[button.dataset.project];
    if (!details) return;
    document.querySelector('#dialog-title').textContent = details.title;
    document.querySelector('#dialog-description').textContent = details.description;
    projectDialog.showModal();
  });
});
document.querySelector('.dialog-close').addEventListener('click', () => projectDialog.close());
projectDialog.addEventListener('click', (event) => {
  if (event.target === projectDialog) projectDialog.close();
});

const pointerGlow = document.querySelector('.pointer-glow');
if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
  window.addEventListener('pointermove', (event) => {
    pointerGlow.style.transform = `translate(${event.clientX - 150}px, ${event.clientY - 150}px)`;
  }, { passive: true });
}

const canvas = document.querySelector('.particle-canvas');
const context = canvas.getContext('2d');
if (context && !reducedMotion) {
  let particles = [];
  let frameId;
  const resizeCanvas = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(42, Math.floor(window.innerWidth / 32));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.24,
      radius: Math.random() * 1.4 + 0.5
    }));
  };
  const drawParticles = () => {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles.forEach((particle, index) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      if (particle.x < 0 || particle.x > window.innerWidth) particle.vx *= -1;
      if (particle.y < 0 || particle.y > window.innerHeight) particle.vy *= -1;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = 'rgba(190, 160, 255, 0.62)';
      context.fill();
      for (let otherIndex = index + 1; otherIndex < particles.length; otherIndex += 1) {
        const other = particles[otherIndex];
        const distance = Math.hypot(particle.x - other.x, particle.y - other.y);
        if (distance < 105) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(other.x, other.y);
          context.strokeStyle = `rgba(133, 149, 255, ${0.12 * (1 - distance / 105)})`;
          context.lineWidth = 0.7;
          context.stroke();
        }
      }
    });
    frameId = window.requestAnimationFrame(drawParticles);
  };
  resizeCanvas();
  drawParticles();
  window.addEventListener('resize', resizeCanvas, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.cancelAnimationFrame(frameId);
    else drawParticles();
  });
}
