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
