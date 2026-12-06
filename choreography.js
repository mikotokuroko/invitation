import { animate } from './assets/motion-mini.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const ink = [...document.querySelectorAll('.ink')];
const cover = document.querySelector('.open-poster');
const page = document.querySelector('main');
const settle = [.16, 1, .3, 1];
const snap = [.48, 0, .9, .45];
const running = new Set();
let leaving = false;

function move(element, frames, options) {
  const animation = animate(element, frames, options);
  running.add(animation);
  animation.finished.then(() => running.delete(animation), () => running.delete(animation));
  return animation;
}

function arrive() {
  if (reduced.matches) return;
  if (cover) {
    ink.forEach((line, i) => {
      move(line, { transform: ['translateY(105%) skewY(5deg)', 'translateY(-2%) skewY(-1deg)', 'none'] },
        { duration: .64, delay: i * .075, ease: settle });
    });
  } else if (page.classList.contains('menu')) {
    move(page.querySelector('h1'), { transform: ['translateY(24px) skewY(-4deg)', 'none'] }, { duration: .46, ease: settle });
    page.querySelectorAll('.choice').forEach((card, i) => {
      move(card, { transform: ['translateX(' + (i ? '105%' : '-105%') + ') rotate(' + (i ? 4 : -4) + 'deg)', 'none'] },
        { duration: .51, delay: .045 + i * .065, ease: settle });
    });
  } else {
    move(page.querySelector('.pass'), { transform: ['translateY(72%) rotate(9deg)', 'translateY(-2%) rotate(-2deg)', 'rotate(-1deg)'] },
      { duration: .64, ease: settle });
    move(page.querySelector('.stub strong'), { transform: ['scale(1.26) rotate(-8deg)', 'none'], opacity: [0, 1] },
      { duration: .29, delay: .25, ease: settle });
  }
}

function restore() {
  leaving = false;
  for (const animation of running) animation.cancel();
  running.clear();
  page.querySelector('.wash')?.remove();
  page.querySelectorAll('.ink,.tap,.pass,.choice').forEach(node => {
    node.style.removeProperty('transform');
    node.style.removeProperty('opacity');
  });
}

document.addEventListener('click', async event => {
  const link = event.target.closest('a');
  if (!link || event.defaultPrevented || link.hasAttribute('download') ||
      link.origin !== location.origin || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      reduced.matches || event.detail === 0) return;
  event.preventDefault();
  if (leaving) return;
  leaving = true;
  try {
    if (cover) {
      move(cover.querySelector('.tap'), { opacity: 0 }, { duration: .1 });
      await Promise.all(ink.map((line, i) =>
        move(line, { transform: [getComputedStyle(line).transform, 'translateX(' + (i % 2 ? '105%' : '-105%') + ')'] },
          { duration: .26, delay: i * .025, ease: snap }).finished));
    } else {
      // Unfold the chosen colour from the actual tap position.
      const wash = document.createElement('div');
      wash.className = 'wash';
      const box = page.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      const color = link.classList.contains('choice') ? '#3f22ec' :
        page.classList.contains('ticket') ? '#f4b5de' : '#0206e3';
      wash.style.backgroundColor = color;
      page.append(wash);
      const radius = Math.hypot(Math.max(x, box.width-x), Math.max(y, box.height-y));
      const circle = size => 'circle(' + size + 'px at ' + x + 'px ' + y + 'px)';
      await move(wash, { clipPath: [circle(0), circle(Math.ceil(radius)+2)] }, { duration: .31, ease: [.55, .04, .72, .5] }).finished;
    }
  } finally {
    location.assign(link.href);
  }
});

window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
arrive();
