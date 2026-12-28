// Utilidades DOM compartidas por la interfaz de Escudo del Caribe.
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export const portraitUrl = (id) => `./assets/portraits/${id}.png`;
export const iconUrl = (name) => `./assets/icons/${name}.png`;
export const fullName = (m) => `${m.name} ${m.surname || ''}`.trim();

export function modalRootEl() {
  return document.getElementById('modal-root');
}

/** Monta HTML en el contenedor modal y devuelve el contenedor. */
export function mount(html, mode = '') {
  const root = modalRootEl();
  root.className = `modal-root${mode ? ' ' + mode : ''}`;
  root.innerHTML = html;
  return root;
}

/** Cierra el modal y limpia el foco para que Espacio/Enter no reactiven botones. */
export function unmount() {
  const root = modalRootEl();
  root.className = 'modal-root hidden';
  root.innerHTML = '';
  const active = document.activeElement;
  if (active && active !== document.body && typeof active.blur === 'function') active.blur();
}

let toastSeq = 0;
/** Muestra un aviso breve en la pila superior. */
export function showToast(text, kind = '', ms = 2600) {
  const box = document.getElementById('toasts');
  if (!box) return;
  while (box.children.length >= 3) box.removeChild(box.firstChild);
  const el = document.createElement('div');
  el.className = `toast ${kind}`.trim();
  el.textContent = text;
  el.dataset.id = String(++toastSeq);
  box.appendChild(el);
  window.setTimeout(() => {
    el.classList.add('out');
    window.setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
  }, ms);
}

let quoteTimer = 0;
/** Frase breve del jefe o aviso central. */
export function bossQuote(text, ms = 2400) {
  const el = document.getElementById('boss-quote');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  window.clearTimeout(quoteTimer);
  quoteTimer = window.setTimeout(() => el.classList.remove('show'), ms);
}

export function isCoarsePointer() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
}
