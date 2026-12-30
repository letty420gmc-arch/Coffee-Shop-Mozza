/* Menu, header colours and the scene loader for the main site. */
const M = MOZZA, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
$$('#armado .st').forEach((e, i) => e.classList.add(i % 2 ? 'l' : 'r'));

/* ---- menu: the section takes the colour of the drink you point at ---- */
const C = { achachairu: ['#E8480C', '#fff'], pumpkin: ['#B9410A', '#fff'], coldbrew: ['#2B0F07', '#FFE1C2'], matcha: ['#3F7A26', '#fff'], caramel: ['#F4B42B', '#3B1A06'], bombon: ['#7A2E1A', '#fff'], honey: ['#FFC94A', '#3B1A06'], coconut: ['#9ED4FF', '#14163d'], dirtychai: ['#C2541B', '#fff'], flatwhite: ['#1D21A9', '#fff'], espresso: ['#1A1008', '#FFD9A8'], cortado: ['#FFB2C6', '#4A0D22'], americano: ['#FF3B1D', '#fff'], cappuccino: ['#22A8F2', '#0B1557'], chocolate: ['#4A0D22', '#FFB2C6'], chai: ['#FFD21F', '#5A0A00'], mocha: ['#5A2412', '#fff'], latte: ['#FFE3C2', '#3B1A06'] };
const ls = $('#ls'), sec = $('#menu'), pic = $('#mi'), wide = matchMedia('(min-width:901px)'), mouse = matchMedia('(hover:hover)');
let cur = '';
const paint = id => {
  if (id === cur) return; cur = id;
  const [b, i] = C[id]; ls.querySelectorAll('button').forEach(e => e.classList.toggle('on', e.dataset.d === id));
  if (!wide.matches) return;
  sec.style.setProperty('--mb', b); sec.style.setProperty('--mi', i); sec.dataset.nav = sec.dataset.pill = i; sec.dataset.on = b; tint();
  if (calm) { pic.src = `img/r/${id}.webp`; return; }
  gsap.killTweensOf(pic);
  gsap.timeline().to(pic, { yPercent: 26, rotate: 14, opacity: 0, duration: .13, ease: 'power2.in', onComplete() { pic.src = `img/r/${id}.webp`; } })
    .fromTo(pic, { yPercent: -42, rotate: -16, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, duration: .7, ease: 'back.out(1.7)' });
};
const list = kind => {
  ls.innerHTML = M.drinks.filter(d => d.kind === kind).map(d => `<li><button data-d="${d.id}" style="--c:${C[d.id][0] === '#1D21A9' ? '#22A8F2' : C[d.id][0]};--i:${C[d.id][0] === '#1D21A9' ? '#0B1557' : C[d.id][1]}"><img src="img/r/${d.id}.webp" alt="" loading="lazy">${d.name}<span>${M.bs(d.price)}</span><p><i>${d.desc} ${mouse.matches ? 'Tocá para pedirlo.' : 'Tocá otra vez para pedirlo.'}</i></p></button></li>`).join('');
  M.drinks.filter(d => d.kind === kind).forEach(d => { if (wide.matches) new Image().src = `img/r/${d.id}.webp`; });
  cur = ''; paint(ls.querySelector('button').dataset.d);
  $$('.tg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === kind));
};
ls.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse' && wide.matches) paint(b.dataset.d); });
ls.addEventListener('focusin', e => { const b = e.target.closest('button'); if (b?.matches(':focus-visible') && wide.matches) paint(b.dataset.d); });
ls.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (wide.matches && b.dataset.d !== cur) return paint(b.dataset.d); Mozza.order({ drink: b.dataset.d }); });
$$('.tg button').forEach(b => b.onclick = () => { list(b.dataset.f); ScrollTrigger.refresh(); if (!calm) gsap.from('#ls li', { y: 50, opacity: 0, stagger: .03, duration: .5, ease: 'back.out(1.5)' }); });

/* ---- header takes its colours from whatever is under it ---- */
const hd = $('#hd'), parts = $$('[data-nav]');
let under = null, lastY = 0;
function tint() {
  const y = 44, p = parts.find(e => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom > y; }) || parts[0];
  const n = p.dataset.nav === 'ink' ? getComputedStyle(p).getPropertyValue('--ink') : p.dataset.nav, k = n + p.dataset.pill + p.dataset.on;
  hd.classList.toggle('top', p.id === 'inicio');
  const s = scrollY, down = s > lastY + 2, up = s < lastY - 2; if (down || up) { hd.classList.toggle('away', down && /menu|campus|grupo|^$/.test(p.id) && p.getBoundingClientRect().top < -40); lastY = s; }
  if (k === under) return; under = k;
  hd.style.setProperty('--nav', n); hd.style.setProperty('--np', p.dataset.pill); hd.style.setProperty('--no', p.dataset.on);
}
addEventListener('scroll', tint, { passive: true }); addEventListener('resize', tint);
list('cold'); wide.addEventListener('change', () => { cur = ''; paint(ls.querySelector('button').dataset.d); }); tint();
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); window.lenis ? lenis.scrollTo(t, { duration: 1.4, force: true }) : t.scrollIntoView(); });

/* ---- 3D scenes wait until they are close, then the rest warm up while the page is idle ---- */
const jobs = new Map(); let chain = Promise.resolve();
const load = el => {
  if (!jobs.has(el)) jobs.set(el, (async () => {
    try {
      const S = await (await import(`./${el.dataset.scene}.js`)).mount(el);
      el.classList.add('on'); S?.r.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
    } catch (e) { console.warn('scene', el.dataset.scene, e); el.classList.add('off'); }
  })());
  return jobs.get(el);
};
const scenes = $$('[data-scene]');
const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); chain = chain.then(() => load(e.target)); } }), { rootMargin: '120% 0px' });
scenes.forEach(e => near.observe(e));
const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 4000 }) : f => setTimeout(f, 700);
const saver = navigator.connection?.saveData || !wide.matches;
if (!saver) addEventListener('load', () => setTimeout(() => scenes.forEach(e => { chain = chain.then(() => new Promise(r => idle(() => load(e).then(r)))); }), 1500));

/* ---- entrances ---- */
if (!calm) {
  $$('#campus h2,#grupo h2,.mt h2').forEach(h => gsap.from(h, { y: 110, rotate: 2, opacity: 0, duration: .85, ease: 'back.out(1.5)', scrollTrigger: { trigger: h, start: 'top 94%' } }));
  gsap.from('.cp', { y: 120, rotate: i => (i - 1) * 6, opacity: 0, stagger: .08, duration: .8, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.cps', start: 'top 88%' } });
  $$('.gr img').forEach((f, i) => gsap.from(f, { clipPath: 'inset(100% 0 0 0 round 40px)', duration: 1.1, delay: i * .1, ease: 'power4.out', scrollTrigger: { trigger: '.gr', start: 'top 78%' } }));
  gsap.from('.kd button', { y: 120, opacity: 0, stagger: .08, duration: .8, ease: 'back.out(1.5)', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.kd', start: 'top 90%' } });
  gsap.from('.flg', { yPercent: 45, scale: .8, ease: 'none', scrollTrigger: { trigger: '.fo', start: 'top bottom', end: 'bottom bottom', scrub: .6 } });
}
