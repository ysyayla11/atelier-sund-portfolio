const dialog = document.querySelector('dialog');
const image = dialog.querySelector('.viewer-image');

for (const link of document.querySelectorAll('.project-link')) {
  link.addEventListener('click', (event) => {
    if (!dialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const project = link.closest('.project');
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    dialog.querySelector('h2').textContent = project.querySelector('h2').textContent;
    dialog.querySelector('.location').textContent = project.querySelector('.location').textContent;
    dialog.querySelector('.viewer-notes').textContent = project.querySelector('.notes').textContent;
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}

dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});

const assembly = document.querySelector('.assembly');
const panel = assembly.querySelector('.assembly-inner');
const cue = assembly.querySelector('.scroll-cue');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let frameRequest = 0;
let pinTop = 0;

function drawAssembly() {
  frameRequest = 0;
  if (!assembly.classList.contains('is-moving')) return;
  const travel = assembly.offsetHeight - panel.offsetHeight;
  const progress = (pinTop - assembly.getBoundingClientRect().top) / travel;
  // Overlap adjacent steps so each joint settles as the next piece starts moving.
  for (const [part, start, end] of [['deck', 0, .35], ['frame', .23, .68], ['roof', .52, .96]]) {
    const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
    assembly.style.setProperty('--' + part, 1 - t * t * (3 - 2 * t));
  }
}

function scheduleDrawing() {
  if (!frameRequest) frameRequest = requestAnimationFrame(drawAssembly);
}

function sizeAssembly() {
  cue.hidden = reducedMotion.matches;
  assembly.classList.toggle('is-moving', !reducedMotion.matches);
  const space = document.documentElement.clientHeight - panel.offsetHeight;
  // Short landscape screens and enlarged text still get the complete plate.
  if (space < 12 || reducedMotion.matches) {
    assembly.classList.remove('is-moving');
    cue.hidden = true;
    for (const part of ['deck', 'frame', 'roof']) assembly.style.removeProperty('--' + part);
    return;
  }
  pinTop = Math.min(56, Math.floor(space / 2));
  assembly.style.setProperty('--pin-top', pinTop + 'px');
  drawAssembly();
}

sizeAssembly();
document.fonts.ready.then(sizeAssembly);
window.addEventListener('resize', sizeAssembly);
reducedMotion.addEventListener('change', sizeAssembly);
window.addEventListener('scroll', scheduleDrawing, { passive: true });
