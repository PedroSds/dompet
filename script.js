(() => {
  const SERVICES = {
    consultas: {
      title: 'Consultas veterinárias',
      desc: 'Cuidado de rotina para cães e gatos.',
      img: 'assets/service-consultas.webp',
      alt: 'Veterinária realizando consulta de rotina em cão na Dom Pet',
    },
    exames: {
      title: 'Exames laboratoriais e de imagem',
      desc: 'Diagnóstico preciso e ágil para acompanhar a saúde do seu pet.',
      img: 'assets/service-exames.webp',
      alt: 'Veterinária realizando exame de diagnóstico em cão tranquilo na Dom Pet',
    },
    cirurgias: {
      title: 'Cirurgias veterinárias',
      desc: 'Procedimentos seguros com monitoramento dedicado e pós-operatório acolhedor.',
      img: 'assets/service-cirurgias.webp',
      alt: 'Veterinária acompanhando cão em recuperação cirúrgica na Dom Pet',
    },
    'banho-tosa': {
      title: 'Banho e tosa',
      desc: 'Higiene, conforto e cuidado estético com produtos adequados para cada pelagem.',
      img: 'assets/service-banho-tosa.webp',
      alt: 'Profissional cuidando de cachorro shih-tzu no banho e tosa da Dom Pet',
    },
    petshop: {
      title: 'Pet shop completo',
      desc: 'Rações, acessórios, brinquedos e itens selecionados para o dia a dia.',
      img: 'assets/service-petshop.webp',
      alt: 'Comedouro, brinquedos e caminha disponíveis no pet shop da Dom Pet',
    },
  };

  const serviceKeys = Object.keys(SERVICES);
  const servicePanel = document.getElementById('service-panel');
  const servicePhoto = document.getElementById('service-photo');
  const serviceTitle = document.getElementById('service-title');
  const serviceDesc = document.getElementById('service-desc');
  const serviceInfoInner = document.querySelector('.service-info-inner');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let activeKey = 'consultas';
  let selectionVersion = 0;

  function selectService(key, { scrollToSection = false } = {}) {
    const data = SERVICES[key];
    if (!data) return;

    if (scrollToSection) {
      const section = document.getElementById('servicos');
      if (section) {
        section.scrollIntoView({
          behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    }

    if (key === activeKey) return;
    activeKey = key;
    const version = ++selectionVersion;

    const commitSwap = (photoReady) => {
      if (version !== selectionVersion) return;
      const animate = photoReady && !prefersReducedMotion.matches;
      const frame = servicePhoto.parentElement;
      frame.querySelector('.heart-photo-previous')?.remove();

      servicePhoto.classList.remove('is-revealing');
      serviceInfoInner.classList.remove('is-revealing');
      if (animate) {
        const previous = servicePhoto.cloneNode(false);
        previous.removeAttribute('id');
        previous.alt = '';
        previous.setAttribute('aria-hidden', 'true');
        previous.classList.add('heart-photo-previous');
        frame.prepend(previous);
        servicePhoto.addEventListener('animationend', () => previous.remove(), { once: true });
      }

      if (photoReady) {
        servicePhoto.src = data.img;
        servicePhoto.alt = data.alt;
      } else {
        servicePhoto.removeAttribute('src');
        servicePhoto.alt = data.alt;
      }
      serviceTitle.textContent = data.title;
      serviceDesc.textContent = data.desc;
      serviceDots.forEach((dot, index) => {
        if (serviceKeys[index] === key) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });

      if (animate) {
        void servicePhoto.offsetWidth;
        servicePhoto.classList.add('is-revealing');
        serviceInfoInner.classList.add('is-revealing');
      }
    };

    const nextImage = new Image();
    nextImage.src = data.img;
    nextImage.decode().then(() => commitSwap(true), () => commitSwap(false));
  }

  const pagination = document.getElementById('service-pagination');
  const heart = servicePanel.querySelector('.heart-frame-wrap');
  const rotationDelay = 6500;
  let rotationTimer;
  let sectionVisible = false;
  let pointerStart;
  let heartHovered = false;

  const serviceDots = serviceKeys.map((key) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'service-dot';
    dot.setAttribute('aria-label', SERVICES[key].title);
    if (key === activeKey) dot.setAttribute('aria-current', 'true');
    dot.addEventListener('click', () => {
      selectService(key);
      scheduleRotation();
    });
    pagination.append(dot);
    return dot;
  });

  function stepService(direction) {
    const index = serviceKeys.indexOf(activeKey);
    selectService(serviceKeys[(index + direction + serviceKeys.length) % serviceKeys.length]);
  }

  function scheduleRotation() {
    clearTimeout(rotationTimer);
    const canRotate = sectionVisible && !document.hidden && !prefersReducedMotion.matches
      && !pointerStart && !heartHovered && !pagination.contains(document.activeElement);
    servicePanel.setAttribute('aria-live', canRotate ? 'off' : 'polite');
    if (!canRotate) return;

    rotationTimer = setTimeout(() => {
      stepService(1);
      scheduleRotation();
    }, rotationDelay);
  }

  pagination.addEventListener('focusin', scheduleRotation);
  pagination.addEventListener('focusout', () => requestAnimationFrame(scheduleRotation));
  heart.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    heartHovered = true;
    scheduleRotation();
  });
  heart.addEventListener('pointerleave', () => {
    heartHovered = false;
    scheduleRotation();
  });
  heart.addEventListener('dragstart', (event) => event.preventDefault());
  heart.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
    heart.setPointerCapture(event.pointerId);
    heart.classList.add('is-dragging');
    scheduleRotation();
  });

  function finishSwipe(event) {
    if (event.pointerId !== pointerStart?.id) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = undefined;
    heart.classList.remove('is-dragging');
    if (event.type === 'pointerup' && Math.abs(dx) >= 32 && Math.abs(dx) > Math.abs(dy)) {
      stepService(dx < 0 ? 1 : -1);
    }
    scheduleRotation();
  }

  heart.addEventListener('pointerup', finishSwipe);
  heart.addEventListener('pointercancel', finishSwipe);
  heart.addEventListener('lostpointercapture', finishSwipe);
  document.addEventListener('visibilitychange', scheduleRotation);
  prefersReducedMotion.addEventListener('change', scheduleRotation);
  const rotationObserver = new IntersectionObserver(([entry]) => {
    sectionVisible = entry.intersectionRatio >= .3;
    scheduleRotation();
  }, { threshold: .3 });
  rotationObserver.observe(servicePanel);
  scheduleRotation();

  // Conexão dos cartões da Hero e da seção editorial Banho e tosa / Pet shop
  document.querySelectorAll('[data-select-service]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetKey = trigger.dataset.selectService;
      selectService(targetKey, { scrollToSection: true });
    });
  });

  // Menu móvel acessível
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.getElementById('site-nav');

  if (navToggle && siteNav) {
    const setMenuOpen = (open) => {
      navToggle.setAttribute('aria-expanded', String(open));
      siteNav.classList.toggle('is-open', open);
    };

    navToggle.addEventListener('click', () => {
      setMenuOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    siteNav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenuOpen(false);
    });

    document.addEventListener('pointerdown', (event) => {
      if (!siteNav.contains(event.target) && !navToggle.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  // Efeito sutil no cabeçalho ao rolar a página
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    const syncHeaderState = () => {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', syncHeaderState, { passive: true });
    syncHeaderState();
  }

  // Animação profissional da ração e petiscos na Hero:
  // 1) Entrada suave caindo de cima ao carregar
  // 2) Saída reversa suave (subindo de volta de onde entrou) ao rolar para fora da hero
  function initHeroTreatsAnimation() {
    const hero = document.getElementById('inicio');
    const treatsWrap = document.getElementById('hero-treats');
    if (!hero || !treatsWrap) return;

    const items = Array.from(treatsWrap.querySelectorAll('.hero-treat'), (item) => ({
      style: item.style,
      power: 1.65 - Number(item.dataset.stagger || 0),
      x: Number(item.dataset.exitX || 0),
      y: Number(item.dataset.exitY || -340),
      rotation: Number(item.dataset.exitRot || 45),
    }));
    if (!items.length) return;

    if (prefersReducedMotion.matches) {
      treatsWrap.classList.add('is-entered');
      return;
    }

    // Dispara a entrada suave caindo logo após o primeiro frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        treatsWrap.classList.add('is-entered');
      });
    });

    let rafId = null;
    let lastProgress = -1;
    let distance = 180;
    const measureHero = () => {
      distance = Math.max(hero.offsetHeight * .52, 180);
      onScroll();
    };
    const clamp = (value) => Math.min(1, Math.max(0, value));

    const applyFrame = () => {
      rafId = null;
      // Começa no primeiro pixel da página, inclusive com o cabeçalho fixo.
      const progress = clamp(window.scrollY / distance);
      if (progress === lastProgress) return;
      lastProgress = progress;
      treatsWrap.classList.toggle('is-scrolling', progress > 0);
      treatsWrap.classList.toggle('is-dismissed', progress === 1);

      items.forEach(({ style, power, x, y, rotation }) => {
        if (progress === 0) {
          for (const property of ['--tx', '--ty', '--rot', '--scale', '--alpha']) {
            style.removeProperty(property);
          }
          return;
        }
        const eased = 1 - (1 - progress) ** power;
        style.setProperty('--tx', `${(x * eased).toFixed(2)}px`);
        style.setProperty('--ty', `${(y * eased).toFixed(2)}px`);
        style.setProperty('--rot', `${(rotation * eased).toFixed(2)}deg`);
        style.setProperty('--scale', (1 - .55 * eased).toFixed(3));
        style.setProperty('--alpha', clamp(1 - eased * 1.2).toFixed(3));
      });
    };

    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(applyFrame);
    };

    measureHero();
    new ResizeObserver(measureHero).observe(hero);
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  initHeroTreatsAnimation();
})();

/* Mede as linhas antes da escala para alinhar as bordas com fontes reais. */
const heroHeading = document.querySelector('.hero-title');
const heroTitleLines = heroHeading.querySelectorAll('.hero-title-lead, .hero-title-word');

function alignHeroTitle() {
  const wordWidth = heroTitleLines[1].offsetWidth;
  const targetWidth = Math.min(heroHeading.clientWidth, wordWidth);

  heroTitleLines.forEach(line => {
    if (line.offsetWidth) {
      line.style.setProperty('--title-line-scale', targetWidth / line.offsetWidth);
    }
  });
}

const heroTitleObserver = new ResizeObserver(alignHeroTitle);
heroTitleObserver.observe(heroHeading);
heroTitleLines.forEach(line => heroTitleObserver.observe(line));
document.fonts.ready.then(alignHeroTitle);
alignHeroTitle();

/* Mantém a máscara da estampa alinhada com o SVG da hero. */
{
  const hero = document.querySelector('.hero');
  const heart = hero?.querySelector('.hero-brand-heart');
  if (heart) {
    const syncHeartMask = () => {
      const section = hero.getBoundingClientRect();
      const logo = heart.getBoundingClientRect();
      hero.style.setProperty('--heart-x', `${logo.left - section.left}px`);
      hero.style.setProperty('--heart-y', `${logo.top - section.top}px`);
      hero.style.setProperty('--heart-width', `${logo.width}px`);
      hero.style.setProperty('--heart-height', `${logo.height}px`);
    };
    const maskObserver = new ResizeObserver(syncHeartMask);
    maskObserver.observe(hero);
    maskObserver.observe(heart);
    document.fonts.ready.then(syncHeartMask);
    syncHeartMask();
  }
}

// Seções longas revelam cada grupo quando ele chega à área visível.
if ('IntersectionObserver' in window) {
  const entranceGroups = [
    ['.header-inner'],
    // A hero entra como um conjunto para preservar a sobreposicao das camadas.
    ['.hero-container'],
    ['.about-visual', '.about-content .section-title', '.about-content .accent-bar',
      '.about-text', '.about-content .btn-outline'],
    ['#service-title', '.heart-frame-wrap', '.service-info', '.service-pagination'],
    ['.highlight-card:first-child', '.highlight-card:last-child'],
    ['.contact-title', '.contact-copy .whatsapp-btn', '.contact-dog-wrap'],
    ['.brand-logo--footer', '.footer-divider', '.footer-info'],
  ];
  const entrances = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      target.classList.toggle('is-entering-section', isIntersecting);
    });
  }, { rootMargin: '36px 0px' });

  entranceGroups.forEach((group) => {
    group.forEach((selector, index) => {
      const element = document.querySelector(selector);
      if (!element) return;
      element.style.setProperty('--entrance-delay', Math.min(index * 45, 135) + 'ms');
      entrances.observe(element);
    });
  });
}

// Mantém a foto e seus detalhes visuais juntos até o arquivo estar decodificado.
if (document.documentElement.classList.contains('awaiting-mobile-images')) {
  const photoGroups = [
    ['.hero-puppy-wrap', '.hero-puppy'],
    ['.about-visual', '.about-photo'],
    ['.heart-frame-wrap', '#service-photo'],
    ['.highlight-card', '.highlight-photo'],
    ['.contact-dog-wrap', '.contact-dog'],
  ];
  photoGroups.forEach(([groupSelector, photoSelector]) => {
    document.querySelectorAll(groupSelector).forEach((group) => {
      const photo = group.querySelector(photoSelector);
      if (!photo) {
        group.classList.add('image-ready');
        return;
      }
      const show = () => group.classList.add('image-ready');
      photo.decode().then(show, show);
    });
  });
}
