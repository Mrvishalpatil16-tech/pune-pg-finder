const VISIBLE_MS = 6000;

const box = document.querySelector('#toast');
const label = box.querySelector('span');
const undo = box.querySelector('button');

let timer;
let onUndo = null;

export function showToast(message, undoAction = null) {
  clearTimeout(timer);
  onUndo = undoAction;
  label.textContent = message;
  undo.hidden = !undoAction;
  box.hidden = false;
  timer = setTimeout(() => { box.hidden = true; }, VISIBLE_MS);
}

undo.addEventListener('click', () => {
  box.hidden = true;
  onUndo?.();
});
