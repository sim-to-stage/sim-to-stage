const dialog = document.querySelector('#concept-viewer');
const image = dialog.querySelector('.viewer-image');
const title = dialog.querySelector('#viewer-title');
const original = dialog.querySelector('.viewer-original');
let trigger;

for (const link of document.querySelectorAll('[data-concept-title]')) {
  link.addEventListener('click', event => {
    if (typeof dialog.showModal !== 'function' ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger = link;
    title.textContent = link.dataset.conceptTitle;
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
    original.href = link.href;
    dialog.showModal();
  });
}

dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener('close', () => {
  if (!dialog.open) trigger?.focus({ preventScroll: true });
});
