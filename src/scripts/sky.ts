const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const nav = document.querySelector<HTMLElement>('.nav')!;
const hero = document.querySelector<HTMLElement>('.hero')!;
const links = [...nav.querySelectorAll<HTMLAnchorElement>('.nav__links a[href^="#"]')];
const chapters = links.map(link => document.querySelector<HTMLElement>(link.hash)!);
const language = nav.querySelector<HTMLAnchorElement>('.language')!;
const route = language.pathname;
const stars = hero.querySelector<HTMLElement>('.constellation')!;
const touch = hero.querySelector<HTMLButtonElement>('.touch')!;
const stacked = matchMedia('(max-width: 1023px) and (orientation: portrait), (max-aspect-ratio: 21/20)');
const scenes = chapters.map(section => ({
  section,
  scene: section.querySelector<HTMLElement>('.scene'),
  image: section.querySelector<HTMLElement>('.portrait, img.layer')!,
}));
let previous = -1;

function updateScene() {
  const view = window.innerHeight;
  const bounds = chapters.map(section => section.getBoundingClientRect());
  const current = bounds.findLastIndex(rect => rect.top <= view / 2);
  const mobile = stacked.matches;
  const still = reduce.matches;

  // Shift only the art inside each clipped section. A chapter at rest
  // always has zero displacement, including when opened via an anchor.
  scenes.forEach(({ section, image, scene }, index) => {
    const { top, bottom } = bounds[index];
    if (bottom < 0 || top > view) {
      scene?.style.removeProperty('--mix');
      return;
    }
    let offset = -top * (section === hero ? .62 : .48);
    if (mobile) {
      // The short illustrations in the stacked layout end above the text.
      offset = section === hero ? -top * .42 : -Math.max(0, top) * .28;
    }
    const distance = still ? 0 : Math.round(offset * 10) / 10;
    image.style.translate = `0 ${distance}px`;
    if (scene) {
      // Only blend pixels the incoming illustration actually covers.
      // Collapse the overlap at both ends so the whole scene can be read.
      const overlap = Math.max(0, Math.min(-distance, (view - top) * 1.15, view * .32));
      scene.style.setProperty('--mix', `${overlap.toFixed(1)}px`);
    }
    if (section === hero) {
      hero.style.setProperty('--cue', String(still ? 1 : Math.max(0, 1 + top / (view * .17))));
      touch.style.setProperty('--drift', `${distance}px`);
      stars.style.transform = `translate3d(0, ${still ? 0 : top * .32}px, 0)`;
    }
  });

  nav.classList.toggle('scrolled', window.scrollY > 24);
  if (current === previous) return;
  previous = current;
  language.href = route + (current > 0 ? links[current].hash : '');
  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
let pending = false;
function onScroll() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    updateScene();
    pending = false;
  });
}
window.addEventListener('scroll', onScroll, {passive: true});
window.addEventListener('resize', onScroll);
reduce.addEventListener('change', updateScene);
new ResizeObserver(onScroll).observe(document.body);
updateScene();

// Each touch advances the greeting without changing the route.
const greeting = document.querySelector<HTMLElement>('#greeting')!;
const messages = document.documentElement.lang === 'en' ? [
  greeting.innerText,
  'There you are, on the other side of the glass.\nLet’s call this our first day.',
  'Half of that star is yours.\nWill you know me next time we meet?',
  'I want a lifetime of tomorrows.\nSo I can keep asking, “What happened next?”',
] : [
  greeting.innerText,
  '碰到啦。原来你也在屏幕那边。\n那今天，就算我们认识的第一天了。',
  '刚才那颗星星，分你一半。\n下次见面，你还会认出我吗？',
  '我想有很多很多个明天。\n这样，每天都能问你「后来呢？」',
];
let step = 0;
touch.addEventListener('click', () => {
  step = (step + 1) % messages.length;
  greeting.innerText = messages[step];
  if (reduce.matches) return;
  greeting.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 450 });
  touch.querySelectorAll('.ripple').forEach((el, i) => {
    el.animate([{ scale: '.25', opacity: .95 }, { scale: '3.2', opacity: 0 }],
      { duration: 1400, delay: i * 120, easing: 'ease-out' });
  });
});
const fine = matchMedia('(hover: hover) and (pointer: fine)');
hero.addEventListener('pointermove', event => {
  if (!fine.matches || reduce.matches) return;
  const x = event.clientX / innerWidth - .5;
  const y = event.clientY / innerHeight - .5;
  hero.style.setProperty('--shift-x', `${x * 14}px`);
  stars.style.translate = `${-42 * x}px ${-36 * y}px`;
});
hero.addEventListener('pointerleave', () => {
  hero.style.removeProperty('--shift-x');
  stars.style.translate = '';
});
