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

// The drawing must stay in view long enough to read before its layers move.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const papers = document.querySelectorAll('.assembly .paper');

function watchDrawing(paper) {
  const project = paper.closest('.assembly');
  let timer;

  function finish() {
    clearTimeout(timer);
    project.classList.remove('waiting', 'assembling');
  }

  function playWhenReady(previousTop) {
    const top = paper.getBoundingClientRect().top;
    // A quick swipe can cross several projects. Animate the one it lands on.
    if (Math.abs(top - previousTop) > window.innerHeight * .34) {
      timer = setTimeout(() => playWhenReady(top), 100);
      return;
    }
    project.classList.replace('waiting', 'assembling');
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      clearTimeout(timer);
      if (entry.intersectionRatio < .15) {
        // Re-arm near the edge so small reversals never restart a visible drawing.
        finish();
        project.classList.add('waiting');
      } else if (entry.intersectionRatio >= .5 && project.classList.contains('waiting')) {
        timer = setTimeout(() => playWhenReady(entry.boundingClientRect.top), 100);
      }
    }
  }, { threshold: [.15, .5] });

  function updateMotion() {
    observer.disconnect();
    finish();
    if (reducedMotion.matches) return;
    project.classList.add('waiting');
    observer.observe(paper);
  }

  project.addEventListener('animationend', event => {
    if (event.target.classList.contains('p3')) finish();
  });
  project.addEventListener('click', finish);
  reducedMotion.addEventListener('change', updateMotion);
  updateMotion();
}

if ('IntersectionObserver' in window) {
  for (const paper of papers) watchDrawing(paper);
}
