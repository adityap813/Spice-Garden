const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const photo = (id, w = 700) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70`;
const img = (id, alt) => `<img src="${photo(id)}" alt="${alt}" loading="lazy" width="700" height="875">`;

// Sample dishes and prices: edit these
const signature = [
  ['Butter chicken', '1603894584373-5ac82b2ae398', 'Tandoor chicken in a slow-cooked tomato and butter gravy.'],
  ['Dum biryani', '1589302168068-964664d93dc0', 'Sealed pot rice with saffron, mint and fried onion.'],
  ['Paneer tikka', '1599487488170-d11ec9c172f0', 'Charred cottage cheese with ajwain and hung curd.']
];
const dishes = [
  ['Paneer tikka', 'Starters', 320, 'Smoky, charred and tangy'],
  ['Samosa chaat', 'Starters', 180, 'Crisp samosa, curd and tamarind'],
  ['Dal makhani', 'Mains', 290, 'Black lentils simmered overnight'],
  ['Butter chicken', 'Mains', 420, 'Tomato, butter and fenugreek'],
  ['Palak paneer', 'Mains', 310, 'Spinach, garlic and cumin'],
  ['Masala dosa', 'South Indian', 220, 'With sambar and coconut chutney'],
  ['Garlic naan', 'Breads', 90, 'Fresh from the clay oven'],
  ['Gulab jamun', 'Desserts', 140, 'Warm, in cardamom syrup']
];
const galleryIds = ['1596797038530-2c107229654b','1567188040759-fb8a883dc6d8','1601050690597-df0568f70950','1414235077428-338989a2e8c0','1565557623262-b51c2513a641','1596040033229-a9821ebd058d'];

function render() {
  $('#signature').innerHTML = signature.map(([n, id, d]) => `<article class="card"><figure>${img(id, n)}</figure><h3>${n}</h3><p>${d}</p></article>`).join('');
  $('#grid').innerHTML = galleryIds.map((id, i) => `<figure>${img(id, 'Spice Garden gallery photo ' + (i + 1))}</figure>`).join('');
  $('#track').innerHTML = [...signature.map(s => s[1]), ...galleryIds.slice(0, 3)].map(id => `<figure>${img(id, 'From our kitchen')}</figure>`).join('');
}

function initMenu() {
  let category = 'All';
  const filters = $('#filters'), search = $('#search'), list = $('#menuList');
  filters.innerHTML = ['All', ...new Set(dishes.map(d => d[1]))]
    .map(c => `<button type="button" aria-pressed="${c === 'All'}">${c}</button>`).join('');
  const draw = () => {
    const q = search.value.trim().toLowerCase();
    const found = dishes.filter(([n, c, , d]) => (category === 'All' || c === category) && `${n} ${d}`.toLowerCase().includes(q));
    list.innerHTML = found.map(([n, , p, d]) => `<li><div><span>${n}</span><span>₹${p}</span></div>${d}</li>`).join('');
    $('#empty').hidden = found.length > 0;
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      gsap.from(list.children, { y: 20, opacity: 0, stagger: .05, duration: .4 });
    window.ScrollTrigger?.refresh(); // page height changed, recalculate triggers
  };
  filters.onclick = e => {
    if (!e.target.matches('button')) return;
    category = e.target.textContent;
    $$('button', filters).forEach(b => b.setAttribute('aria-pressed', b === e.target));
    draw();
  };
  search.oninput = draw;
  draw();
}

function initUI() {
  const links = $('#links'), burger = $('.burger');
  const toggle = open => { links.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.onclick = () => toggle(!links.classList.contains('open'));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); toggle(false);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    $(a.getAttribute('href')).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  }));

  const quotes = $$('blockquote'); let i = 0;
  $('#next').onclick = () => {
    quotes[i].classList.remove('on');
    i = (i + 1) % quotes.length;
    quotes[i].classList.add('on');
  };

  const form = $('#form');
  form.elements.date.min = new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD
  form.onsubmit = e => {
    e.preventDefault();
    // Demo only: send FormData to your booking service here
    $('#status').textContent = 'This is a demo, so no table has been booked yet. Please call us to reserve.';
  };
}

// Wrap each word in a span so GSAP can stagger them
function splitWords(el) {
  el.setAttribute('aria-label', el.textContent);
  el.innerHTML = el.textContent.split(' ').map(w => `<span class="word" aria-hidden="true">${w}</span>`).join(' ');
}

function initScroll() {
  // .from() means content stays visible if animation never runs
  $$('.split').forEach(h => {
    splitWords(h);
    gsap.from($$('.word', h), { yPercent: 80, opacity: 0, rotate: 4, stagger: .07, duration: .8, ease: 'power3.out',
      scrollTrigger: { trigger: h, start: 'top 90%' } });
  });
  const reveal = (targets, vars) => $$(targets).forEach(el =>
    gsap.from(el, { opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' }, ...vars }));
  reveal('.reveal p', { y: 40 });
  reveal('.card', { y: 80, scale: .9 });
  reveal('.grid figure', { clipPath: 'inset(100% 0 0 0)', opacity: 1 });
  reveal('form label', { x: -30 });

  // scrub ties progress to the scroll position
  const scrub = (target, trigger, from, to) =>
    gsap.fromTo(target, from, { ...to, ease: 'none', scrollTrigger: { trigger, scrub: true, start: 'top bottom', end: 'bottom top' } });
  scrub('.zoom', '.about', { scale: 1 }, { scale: 1.25 });
  scrub('.parallax', '.experience', { yPercent: -10 }, { yPercent: 10 });
  gsap.to('.hero-art', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.from('.plate', { scale: .7, rotate: -40, opacity: 0, duration: 1.4, ease: 'power3.out' });
  gsap.from('.hero-copy .btn', { y: 30, opacity: 0, stagger: .15, delay: .6 });
}

// Pin the strip and convert vertical scroll into horizontal movement (wide screens)
function initHorizontal() {
  const strip = $('.strip'), track = $('#track');
  const distance = () => track.scrollWidth - strip.clientWidth;
  strip.style.overflow = 'hidden';
  gsap.to(track, { x: () => -distance(), ease: 'none',
    scrollTrigger: { trigger: strip, start: 'center center', end: () => '+=' + distance(), pin: true, scrub: 1, invalidateOnRefresh: true } });
  return () => { strip.style.overflow = ''; };
}

// Mouse effects. quickTo reuses one tween per property, run by GSAP's ticker.
function initPointer() {
  const off = new AbortController(), opt = { signal: off.signal };
  const to = (el, prop, duration = .8) => gsap.quickTo(el, prop, { duration, ease: 'power3' });

  const layers = $$('[data-depth]').map(el => ({ d: +el.dataset.depth, x: to(el, 'x'), y: to(el, 'y') }));
  const cursor = $('.cursor'), cx = to(cursor, 'x', .3), cy = to(cursor, 'y', .3);
  addEventListener('pointermove', e => {
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5; // -0.5 to 0.5
    layers.forEach(l => { l.x(nx * l.d); l.y(ny * l.d); });
    cx(e.clientX); cy(e.clientY);
    gsap.set(cursor, { opacity: 1 });
    gsap.to(cursor, { scale: e.target.closest('a,button,figure') ? 1.6 : 1, duration: .25, overwrite: 'auto' });
  }, opt);

  // Position of the pointer inside an element, -0.5 to 0.5
  const local = (e, el) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5]; };

  // 3D tilt on cards and a slight drift on gallery photos
  $$('.card, .grid figure, .experience').forEach(el => {
    const card = el.matches('.card'), target = card ? el : el.firstElementChild;
    const a = to(target, card ? 'rotationY' : 'x'), b = to(target, card ? 'rotationX' : 'y');
    const k = card ? [14, -14] : [-16, -16];
    el.addEventListener('pointermove', e => { const [x, y] = local(e, el); a(x * k[0]); b(y * k[1]); }, opt);
    el.addEventListener('pointerleave', () => { a(0); b(0); }, opt);
  });
  // Give gallery photos spare edge so drifting never shows a gap
  gsap.set('.grid img', { width: 'calc(100% + 20px)', height: 'calc(100% + 20px)', margin: -10 });

  $$('.magnetic').forEach(btn => {
    const x = to(btn, 'x', .4), y = to(btn, 'y', .4);
    btn.addEventListener('pointermove', e => { const [px, py] = local(e, btn); x(px * 18); y(py * 14); }, opt);
    btn.addEventListener('pointerleave', () => { x(0); y(0); }, opt);
  });
  return () => { off.abort(); gsap.set(cursor, { opacity: 0 }); };
}

render();
initUI();
initMenu();

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia(); // cleans up automatically when a query stops matching
  const motion = '(prefers-reduced-motion: no-preference)';
  mm.add(motion, () => {
    initScroll();
    gsap.to('.leaf', { rotation: 35, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });
  mm.add(`${motion} and (min-width: 901px)`, initHorizontal);
  mm.add(`${motion} and (hover: hover) and (pointer: fine)`, initPointer);
  addEventListener('load', () => ScrollTrigger.refresh());
}
