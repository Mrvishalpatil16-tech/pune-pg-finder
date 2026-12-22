import { esc, mapsUrl } from './format.js';

const dialog = document.querySelector('#gallery');
const track = dialog.querySelector('.gallery-track');
const count = dialog.querySelector('#gallery-count');
const arrows = dialog.querySelectorAll('[data-step]');

const index = () => Math.round(track.scrollLeft / track.clientWidth);

function update() {
  const total = track.children.length;
  const at = index();
  count.textContent = `Photo ${at + 1} of ${total}`;
  arrows[0].disabled = at === 0;
  arrows[1].disabled = at === total - 1;
}

const step = (by) => track.scrollTo({ left: (index() + by) * track.clientWidth, behavior: 'smooth' });

export function openGallery(pg, root) {
  dialog.querySelector('h2').textContent = pg.name;
  dialog.querySelector('#gallery-more').href = mapsUrl(pg);
  track.innerHTML = pg.photos
    .map((src, i) => `<img src="${root}${src}" alt="Photo ${i + 1} of ${esc(pg.name)}">`).join('');
  dialog.showModal();
  track.scrollLeft = 0;
  update();
}

track.addEventListener('scroll', update, { passive: true });
arrows.forEach((arrow) => arrow.addEventListener('click', () => step(Number(arrow.dataset.step))));
dialog.addEventListener('keydown', ({ key }) => {
  if (key === 'ArrowRight') step(1);
  if (key === 'ArrowLeft') step(-1);
});
