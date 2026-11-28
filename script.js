(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('[data-header]');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  const cursor = document.querySelector('.cursor');

  if (!reduceMotion && window.Lenis) {
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true, touchMultiplier: 1.3 });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }

  window.addEventListener('scroll', () => header.classList.toggle('is-compact', window.scrollY > 35), { passive: true });

  const closeMobile = () => {
    menuToggle?.classList.remove('is-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    mobileMenu?.classList.remove('is-open');
    mobileMenu?.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  };
  menuToggle?.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    menuToggle.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    document.body.classList.toggle('modal-open', isOpen);
  });
  mobileMenu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMobile));

  if (cursor && window.matchMedia('(pointer:fine)').matches) {
    window.addEventListener('mousemove', (event) => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    });
    document.querySelectorAll('a, button').forEach((element) => {
      element.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      element.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });
  }

  const magneticButtons = document.querySelectorAll('.magnetic-btn');
  magneticButtons.forEach((button) => {
    button.addEventListener('mousemove', (event) => {
      if (reduceMotion || !window.matchMedia('(pointer:fine)').matches) return;
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.18;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.18;
      button.style.transform = `translate(${x}px, ${y}px)`;
    });
    button.addEventListener('mouseleave', () => { button.style.transform = ''; });
  });

  const revealItems = document.querySelectorAll('.reveal-up');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else revealItems.forEach((item) => item.classList.add('is-visible'));

  document.querySelectorAll('[data-count]').forEach((counter) => {
    const target = Number(counter.dataset.count);
    const suffix = counter.dataset.suffix || '';
    const animate = () => {
      if (counter.dataset.done) return;
      counter.dataset.done = 'true';
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / 1300, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = `${Math.round(target * eased).toLocaleString('id-ID')}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if ('IntersectionObserver' in window) new IntersectionObserver((entries, observer) => { if (entries[0].isIntersecting) { animate(); observer.disconnect(); } }, { threshold: .7 }).observe(counter);
    else animate();
  });

  const canvas = document.getElementById('hero-canvas');
  function initThree() {
    if (!canvas || !window.THREE || !window.WebGLRenderingContext) {
      document.querySelector('.hero-fallback')?.style.setProperty('display', 'block');
      return;
    }
    try {
      const scene = new THREE.Scene();
      const visual = canvas.closest('.hero-visual');
      const camera = new THREE.PerspectiveCamera(35, visual.clientWidth / visual.clientHeight, .1, 100);
      camera.position.set(0, 0, 9);
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      scene.add(new THREE.HemisphereLight(0xfff8ee, 0xc4a580, 2.3));
      const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(-3, 5, 5); scene.add(key);
      const group = new THREE.Group(); scene.add(group);
      const isMobile = window.innerWidth < 680;
      const matte = (color) => new THREE.MeshStandardMaterial({ color, roughness: .8, metalness: 0 });
      const blockGeo = new THREE.BoxGeometry(1.5, 1.5, 1.5);
      const createBlock = (color, letter, position, rotation) => {
        const block = new THREE.Mesh(blockGeo, matte(color));
        block.position.set(...position); block.rotation.set(...rotation); group.add(block);
        const canvasLetter = document.createElement('canvas'); canvasLetter.width = 128; canvasLetter.height = 128;
        const ctx = canvasLetter.getContext('2d'); ctx.fillStyle = '#fff8ee'; ctx.font = 'bold 84px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, 64, 69);
        const texture = new THREE.CanvasTexture(canvasLetter); const plane = new THREE.Mesh(new THREE.PlaneGeometry(.75, .75), new THREE.MeshBasicMaterial({ map: texture, transparent: true }));
        plane.position.z = .76; plane.position.y = -.01; plane.rotation.z = rotation[2]; block.add(plane); return block;
      };
      const scale = isMobile ? .6 : 1;
      group.scale.setScalar(scale);
      const blockA = createBlock(0xf4694c, 'A', [-.65, -.45, 0], [.08, -.08, -.18]);
      const blockB = createBlock(0x7fb59a, 'B', [1.2, .55, -.3], [-.1, .14, .2]);
      if (!isMobile) createBlock(0xffc83d, 'C', [.35, 1.7, -.7], [.14, .2, .12]);
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(.48, 24, 16), matte(0xffc83d)); sphere.position.set(2.25, -1.35, .4); group.add(sphere);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(.32, 0), matte(0xf4694c)); star.position.set(-2.3, 1.8, -.2); star.rotation.z = .4; group.add(star);
      const cloud = new THREE.Group();
      [[-.5, 0, 0], [0, .2, 0], [.5, 0, 0]].forEach(([x, y, z], index) => { const puff = new THREE.Mesh(new THREE.SphereGeometry(index === 1 ? .45 : .35, 16, 12), matte(0xfffdf8)); puff.position.set(x, y, z); cloud.add(puff); });
      cloud.position.set(1.7, 2.2, -.8); group.add(cloud);
      let mouseX = 0, mouseY = 0;
      window.addEventListener('pointermove', (event) => { mouseX = (event.clientX / window.innerWidth - .5) * 2; mouseY = (event.clientY / window.innerHeight - .5) * 2; }, { passive: true });
      const resize = () => { const bounds = visual.getBoundingClientRect(); const width = Math.max(1, bounds.width); const height = Math.max(1, bounds.height); camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height, false); };
      window.addEventListener('resize', resize); resize();
      const clock = new THREE.Clock();
      const render = () => {
        const elapsed = clock.getElapsedTime();
        group.rotation.y += ((mouseX * .18) - group.rotation.y) * .025;
        group.rotation.x += ((mouseY * -.12) - group.rotation.x) * .025;
        blockA.rotation.y += .002; blockB.rotation.y -= .0015; sphere.position.y = -1.35 + Math.sin(elapsed * 1.4) * .12; star.rotation.y += .006; cloud.position.y = 2.2 + Math.sin(elapsed * .5) * .08;
        renderer.render(scene, camera); requestAnimationFrame(render);
      };
      render();
    } catch (error) { document.querySelector('.hero-fallback')?.style.setProperty('display', 'block'); canvas.style.display = 'none'; }
  }
  if (document.readyState === 'complete') initThree(); else window.addEventListener('load', initThree, { once: true });

  document.querySelectorAll('img[onerror]').forEach((image) => image.addEventListener('error', () => image.classList.add('img-failed'), { once: true }));

  const backdrop = document.querySelector('[data-modal-backdrop]');
  const modal = backdrop?.querySelector('.reservation-modal');
  const openModal = () => { backdrop.classList.add('is-open'); backdrop.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open'); modal?.querySelector('.reservation-step.active input')?.focus(); };
  const closeModal = () => { backdrop.classList.remove('is-open'); backdrop.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-open'); };
  document.querySelectorAll('[data-open-reservation]').forEach((button) => button.addEventListener('click', openModal));
  document.querySelectorAll('[data-close-modal]').forEach((button) => button.addEventListener('click', closeModal));
  backdrop?.addEventListener('click', (event) => { if (event.target === backdrop) closeModal(); });
  let currentStep = 1;
  const updateProgress = () => document.querySelectorAll('.progress-step').forEach((step, index) => step.classList.toggle('active', index < currentStep));
  document.querySelectorAll('.form-next').forEach((button) => button.addEventListener('click', () => { document.querySelector(`[data-step="${currentStep}"]`)?.classList.remove('active'); currentStep += 1; document.querySelector(`[data-step="${currentStep}"]`)?.classList.add('active'); updateProgress(); }));
  document.querySelectorAll('.choice').forEach((choice) => choice.addEventListener('click', () => choice.classList.toggle('selected')));
  document.querySelector('.form-submit')?.addEventListener('click', () => { document.querySelector('[data-step="3"]')?.classList.remove('active'); document.querySelector('.reservation-success').style.display = 'block'; document.querySelector('.modal-progress').style.display = 'none'; });
  backdrop?.querySelector('.modal-close')?.addEventListener('click', () => { currentStep = 1; document.querySelectorAll('.reservation-step').forEach((step) => step.classList.toggle('active', step.dataset.step === '1')); document.querySelector('.reservation-success').style.display = 'none'; document.querySelector('.modal-progress').style.display = 'flex'; updateProgress(); });

  const galleryModal = document.querySelector('[data-gallery-modal]');
  const openGallery = (title = 'Ruang bermain') => { galleryModal.classList.add('is-open'); galleryModal.setAttribute('aria-hidden', 'false'); document.querySelector('[data-lightbox-title]').textContent = title; const source = document.querySelector(`[data-gallery="${title}"] img`); const lightbox = galleryModal.querySelector('.lightbox-image'); if (source?.src) { lightbox.style.backgroundImage = `url("${source.src}")`; } document.body.classList.add('modal-open'); };
  document.querySelectorAll('[data-open-gallery]').forEach((button) => button.addEventListener('click', () => openGallery()));
  document.querySelectorAll('[data-gallery]').forEach((button) => button.addEventListener('click', () => openGallery(button.dataset.gallery)));
  document.querySelectorAll('[data-close-gallery]').forEach((button) => button.addEventListener('click', () => { galleryModal.classList.remove('is-open'); galleryModal.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-open'); }));
  galleryModal?.addEventListener('click', (event) => { if (event.target === galleryModal) galleryModal.querySelector('[data-close-gallery]').click(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { closeModal(); galleryModal?.querySelector('[data-close-gallery]')?.click(); closeMobile(); } });

  const scheduleTabs = document.querySelectorAll('.schedule-tab');
  const scheduleLabel = document.querySelector('.schedule-day-label span');
  const formatScheduleDate = (date) => date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const weekdays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
  const scheduleDates = [];
  let cursorDate = new Date();
  cursorDate.setHours(12, 0, 0, 0);
  while (scheduleDates.length < 5) { if (cursorDate.getDay() !== 0 && cursorDate.getDay() !== 6) scheduleDates.push(new Date(cursorDate)); cursorDate.setDate(cursorDate.getDate() + 1); }
  const updateScheduleDate = (index) => { const date = scheduleDates[index] || scheduleDates[0]; scheduleLabel.textContent = `${weekdays[index]}, ${formatScheduleDate(date)}`; scheduleTabs.forEach((tab, tabIndex) => { tab.querySelector('small').textContent = formatScheduleDate(scheduleDates[tabIndex]).replace(/\s\d{4}$/, ''); }); };
  updateScheduleDate(0);
  scheduleTabs.forEach((tab) => tab.addEventListener('click', () => { scheduleTabs.forEach((item) => item.classList.remove('active')); tab.classList.add('active'); updateScheduleDate(Number(tab.dataset.dayIndex || 0)); }));
  document.querySelectorAll('.schedule-select').forEach((button) => button.addEventListener('click', () => { const reservation = document.getElementById('reservasi'); reservation?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }); openModal(); const doctorField = document.querySelector('[data-step="1"] input[placeholder="Nama orang tua"]'); if (doctorField) doctorField.value = `${button.dataset.doctor} · ${button.dataset.time}`; }));
})();
