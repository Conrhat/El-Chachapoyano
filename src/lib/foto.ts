// Encuadre adaptativo: si llenar el recuadro recortaría más del 15 % de la foto (p. ej. una vertical
// en un recuadro horizontal), se muestra entera con la misma foto desenfocada de fondo ([data-entera] en global.css).
// El recuadro (padre de la img) no cambia de tamaño.
export function encuadrar(img: HTMLImageElement) {
  const caja = img.parentElement!;
  if (!img.naturalWidth || !caja.clientHeight) return;
  const foto = img.naturalWidth / img.naturalHeight, hueco = caja.clientWidth / caja.clientHeight;
  const entera = Math.min(foto, hueco) / Math.max(foto, hueco) < 0.85;
  img.classList.toggle("object-contain", entera);
  img.classList.toggle("object-cover", !entera);
  caja.toggleAttribute("data-entera", entera);
  caja.style.setProperty("--foto", entera ? `url("${img.currentSrc || img.src}")` : "");
}
