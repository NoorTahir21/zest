/**
 * ZEST — Sparkling Drinks | Main Application & 3D + Real Media Integration
 */

import { initZest3DExperience } from './stage-3d.js';

let stage3D = null;

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileMenu();
  renderHeroCanFallback();
  renderFlavourUniverse();
  const fizzUI = initFizzStoryboard();
  initIngredientsTabs();
  renderCollectionLineup();

  try {
    stage3D = initZest3DExperience({
      onFizzStepChange: (stepIdx) => {
        fizzUI?.syncStepUI(stepIdx);
      },
      onFlavourSelect: (flavourId) => {
        const flavoursSection = document.getElementById('flavours');
        const cfg = window.ZEST_FLAVOURS?.find((f) => f.id === flavourId);
        if (flavoursSection && cfg) {
          flavoursSection.style.backgroundImage = `radial-gradient(circle at 50% 35%, ${cfg.color}22 0%, transparent 65%)`;
        }
      }
    });
  } catch (err) {
    console.warn('WebGL 3D stage unavailable, falling back to SVG:', err);
  }
});

function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
}

function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (!toggle || !drawer) return;

  const setOpen = (isOpen) => {
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    drawer.classList.toggle('is-open', isOpen);
    drawer.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!expanded);
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}

function renderHeroCanFallback() {
  const mount = document.getElementById('hero-can-mount');
  if (!mount || typeof window.createZestCanSVG !== 'function') return;
  mount.innerHTML = window.createZestCanSVG('sunburst', 'hero');
}

function renderFlavourUniverse() {
  const grid = document.getElementById('flavours-grid');
  if (!grid || !window.ZEST_FLAVOURS) return;

  grid.innerHTML = window.ZEST_FLAVOURS.map(
    (flavour, index) => `
      <article
        class="flavour-card"
        style="--flavour-color: ${flavour.color}; --flavour-glow: ${flavour.color};"
      >
        <img
          src="${flavour.photo}"
          alt="${flavour.pairing}"
          class="flavour-card__photo"
          loading="lazy"
        >
        <div class="flavour-card__top">
          <span>0${index + 1} / 04</span>
          <span class="flavour-card__swatch" aria-hidden="true"></span>
        </div>
        <div class="flavour-card__can" data-three-view="flavour-${flavour.id}">
          <div class="fallback-svg">${window.createZestCanSVG(flavour.id, 'universe')}</div>
        </div>
        <div class="flavour-card__info">
          <h3 class="flavour-card__name">${flavour.name}</h3>
          <p class="flavour-card__pairing">${flavour.pairing}</p>
          <p class="flavour-card__desc">${flavour.description}</p>
        </div>
      </article>
    `
  ).join('');
}

function initFizzStoryboard() {
  const stepsData = [
    {
      num: '01',
      title: 'Can Enters',
      caption: 'Product settles',
      flavour: 'sunburst',
      transform: 'translateY(0) scale(0.95) rotate(-4deg)',
      detail: 'The 330ml brushed-aluminium ZEST can glides into Midnight studio lighting and settles on axis.'
    },
    {
      num: '02',
      title: 'Rotation',
      caption: 'Metallic wrap',
      flavour: 'sunburst',
      transform: 'translateY(-4px) scale(1) rotate(8deg)',
      detail: 'A controlled rotation sweeps specular studio highlights across the brushed metallic surface.'
    },
    {
      num: '03',
      title: 'Close-Up',
      caption: 'Camera approaches',
      flavour: 'berry-blast',
      transform: 'translateY(8px) scale(1.16) rotate(2deg)',
      detail: 'Camera elevates toward the top shoulder, revealing condensation droplets and the rolled aluminium rim.'
    },
    {
      num: '04',
      title: 'Tab Opens',
      caption: 'Pull-tab release',
      flavour: 'citrus-kick',
      transform: 'translateY(4px) scale(1.12) rotate(-6deg)',
      detail: 'The 3D pull tab lifts with a crisp kinetic snap, revealing the opening.'
    },
    {
      num: '05',
      title: 'Liquid Burst',
      caption: 'Water splash + droplets',
      flavour: 'berry-pop',
      transform: 'translateY(-6px) scale(1.06) rotate(5deg)',
      detail: 'High-speed water splash photography erupts behind the opening alongside rising carbonation droplets.'
    },
    {
      num: '06',
      title: 'Transition',
      caption: 'Can travels onward',
      flavour: 'sunburst',
      transform: 'translateY(-10px) scale(0.98) rotate(0deg)',
      detail: 'Suspended droplets expand across the viewport, carrying the viewer into the sensory profile.'
    }
  ];

  const stepsMount = document.getElementById('fizz-steps');
  const stageCan = document.getElementById('fizz-stage-can');
  const stageNum = document.getElementById('fizz-stage-num');
  const stageTitle = document.getElementById('fizz-stage-title');
  const stageDesc = document.getElementById('fizz-stage-desc');

  if (!stepsMount || !stageCan) return null;

  const syncStepUI = (index) => {
    const step = stepsData[index];
    if (!step) return;

    if (!document.documentElement.classList.contains('has-webgl')) {
      stageCan.innerHTML = window.createZestCanSVG(step.flavour, 'fizz');
      stageCan.style.transform = step.transform;
    }

    stageNum.textContent = `STEP ${step.num} — SCROLL SEQUENCE`;
    stageTitle.textContent = step.title;
    stageDesc.textContent = step.detail;

    stepsMount.querySelectorAll('.fizz-step').forEach((btn, idx) => {
      const active = idx === index;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  };

  stepsMount.innerHTML = stepsData
    .map(
      (step, idx) => `
      <button type="button" class="fizz-step ${idx === 0 ? 'is-active' : ''}" aria-pressed="${idx === 0}" data-step="${idx}">
        <span class="fizz-step__num">${step.num}</span>
        <span class="fizz-step__title">${step.title}</span>
        <span class="fizz-step__caption">${step.caption}</span>
      </button>
    `
    )
    .join('');

  stepsMount.querySelectorAll('.fizz-step').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.step);
      syncStepUI(idx);
      stage3D?.fizzController?.jumpToStep(idx);
    });
  });

  syncStepUI(0);
  return { syncStepUI };
}

function initIngredientsTabs() {
  const tabsMount = document.getElementById('ingredients-tabs');
  const canMount = document.getElementById('ingredients-can');
  const photo = document.getElementById('ingredients-photo');
  const orb = document.getElementById('ingredients-orb');
  const heading = document.getElementById('ingredients-heading');
  const pairing = document.getElementById('ingredients-pairing');
  const copy = document.getElementById('ingredients-copy');
  const notes = document.getElementById('ingredients-notes');
  const panel = document.getElementById('ingredients-panel');

  if (!tabsMount || !window.ZEST_FLAVOURS) return null;

  const setFlavour = (id) => {
    const flavour =
      window.ZEST_FLAVOURS.find((item) => item.id === id) || window.ZEST_FLAVOURS[0];

    if (!document.documentElement.classList.contains('has-webgl')) {
      canMount.innerHTML = window.createZestCanSVG(flavour.id, 'ingredients');
    }

    if (photo && flavour.photo) {
      photo.style.opacity = '0.15';
      photo.src = flavour.photo;
      photo.alt = `${flavour.pairing} photography`;
      requestAnimationFrame(() => {
        photo.style.opacity = '0.45';
      });
    }

    orb.style.backgroundColor = flavour.color;
    panel.style.setProperty('--active-flavour-color', flavour.color);
    heading.textContent = flavour.name;
    pairing.textContent = flavour.pairing;
    copy.textContent = flavour.sensory;
    notes.innerHTML = flavour.notes.map((note) => `<li>${note}</li>`).join('');

    tabsMount.querySelectorAll('.flavour-tab').forEach((tab) => {
      const active = tab.dataset.flavour === flavour.id;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    stage3D?.ingredientsController?.setFlavour(flavour.id);
  };

  tabsMount.innerHTML = window.ZEST_FLAVOURS.map(
    (flavour, idx) => `
      <button
        type="button"
        role="tab"
        class="flavour-tab ${idx === 0 ? 'is-active' : ''}"
        aria-selected="${idx === 0}"
        data-flavour="${flavour.id}"
      >
        ${flavour.name}
      </button>
    `
  ).join('');

  tabsMount.querySelectorAll('.flavour-tab').forEach((tab) => {
    tab.addEventListener('click', () => setFlavour(tab.dataset.flavour));
  });

  setFlavour(window.ZEST_FLAVOURS[0].id);
  return { setFlavour };
}

function renderCollectionLineup() {
  const mount = document.getElementById('collection-lineup');
  if (!mount || !window.ZEST_FLAVOURS) return;

  mount.innerHTML = window.ZEST_FLAVOURS.map(
    (flavour) => `
      <article class="collection__item">
        <div class="collection__can fallback-svg">
          ${window.createZestCanSVG(flavour.id, 'collection')}
        </div>
        <div>
          <div class="collection__label" style="color: ${flavour.color}">${flavour.name}</div>
          <div class="collection__sub">${flavour.pairing} · 330ml</div>
        </div>
      </article>
    `
  ).join('');
}
