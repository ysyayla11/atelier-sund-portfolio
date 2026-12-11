const dialog = document.querySelector('dialog');
const drawingNames = ['Plan','Snitt A–A','Fasade mot fjorden'];
for (const project of document.querySelectorAll('.assembly')) {
  const switches = [...project.querySelectorAll('[data-mode]')];
  const drawings = [...project.querySelectorAll('.drawing-view')];
  for (const button of switches) {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.mode);
      for (const option of switches) option.setAttribute('aria-pressed', String(option === button));
      drawings.forEach((view,i) => view.hidden = i !== index);
      project.querySelector('.view-name').textContent = drawingNames[index];
    });
  }
  project.querySelector('.finished').addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const visible = drawings.find(view => !view.hidden);
    dialog.querySelector('.viewer-art').replaceChildren(visible.querySelector('svg').cloneNode(true));
    dialog.querySelector('h2').textContent = project.querySelector('h2').textContent + ' · ' + drawingNames[Number(visible.dataset.view)];
    dialog.querySelector('.viewer-notes').textContent = JSON.parse(project.dataset.descriptions)[Number(visible.dataset.view)];
    dialog.showModal();
    dialog.scrollTop=0;
  });
}
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});

const studies = [...document.querySelectorAll('.assembly')].map(element => ({
  element,
  panel: element.querySelector('.assembly-inner'),
  cue: element.querySelector('.scroll-cue'),
  pinned: false,
  pinTop: 0,
  lastProgress: null
}));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const steps = ['one', 'two', 'three'];
const clamp = value => Math.max(0, Math.min(1, value));
let frameRequest = 0;

function drawStudies() {
  frameRequest = 0;
  if (reducedMotion.matches) return;
  const viewport = document.documentElement.clientHeight;
  const scrollLimit = document.scrollingElement.scrollHeight - viewport;
  const scrollPosition = window.scrollY;
  for (const study of studies) {
    const {element, panel, pinned, pinTop} = study;
    const bounds = element.getBoundingClientRect();
    const top = scrollPosition + bounds.top;
    const start = top - (pinned ? pinTop : viewport * .8);
    const distance = pinned ? element.offsetHeight - panel.offsetHeight - 2 : bounds.height * .75;
    const end = Math.min(start + distance, scrollLimit);
    // On tall screens the footer can enter view before the last panel unpins.
    // Start earlier if necessary, and leave time to see the assembled floor plan.
    const last = study === studies[studies.length - 1];
    const from = last ? Math.max(0, Math.min(start, end - viewport * .35)) : start;
    const finish = last ? end - Math.max(0, end - from) * .12 : end;
    const progress = finish > from ? clamp((scrollPosition - from) / (finish - from)) : 1;
    if (progress === study.lastProgress) continue;
    study.lastProgress = progress;
    steps.forEach((name, index) => {
      const local = clamp(progress * 3 - index);
      const eased = local * local * (3 - 2 * local);
      element.style.setProperty('--' + name, 1 - eased);
    });
  }
}

function scheduleDrawing() {
  if (!frameRequest) frameRequest = requestAnimationFrame(drawStudies);
}

function sizeStudies() {
  for (const study of studies) {
    const {element, panel, cue} = study;
    element.classList.toggle('is-moving', !reducedMotion.matches);
    cue.hidden = reducedMotion.matches;
    const space = document.documentElement.clientHeight - panel.offsetHeight;
    study.pinned = !reducedMotion.matches && space >= 12;
    study.pinTop = Math.min(56, Math.max(0, Math.floor(space / 2)));
    study.lastProgress = null;
    element.classList.toggle('pinned', study.pinned);
    element.style.setProperty('--pin-top', study.pinTop + 'px');
    if (reducedMotion.matches) {
      for (const name of steps) element.style.removeProperty('--' + name);
    }
  }
  drawStudies();
}

sizeStudies();
document.fonts.ready.then(sizeStudies);
window.addEventListener('resize', sizeStudies);
reducedMotion.addEventListener('change', sizeStudies);
window.addEventListener('scroll', scheduleDrawing, { passive: true });
