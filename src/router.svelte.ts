// Küçük hash yönlendirici: #/kutuphane, #/test/<id> ...
// Hash kullanmak GitHub Pages'te sayfa yenilemede 404 almayı önler.

function current() {
  return location.hash.replace(/^#/, '') || '/';
}

export const route = $state({ path: current() });

window.addEventListener('hashchange', () => {
  route.path = current();
  window.scrollTo(0, 0);
});

export function go(path: string) {
  location.hash = path;
}
