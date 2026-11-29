import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cambioCategoria, pop } from "../lib/animar.ts";
import { agregar, carrito, soles } from "../lib/carrito.ts";
import { etiquetasDe, opciones, subtitulos, type Plato } from "../lib/carta.ts";
import { btn2 } from "../lib/clases.ts";
import { encuadrar } from "../lib/foto.ts";
import { cartaViva, esUrl } from "../lib/hoja.ts";

// `fotos`: nombre de foto local → URL optimizada (igual que Destacados).
export default function Carta({ platos: inicial, fotos }: { platos: Plato[]; fotos: Record<string, string> }) {
  const [platos, setPlatos] = useState(inicial);
  useEffect(() => void cartaViva().then((p) => p && setPlatos(p)), []);
  const categorias = [...new Set(platos.map((p) => p.categoria))];
  const [elegida, setCat] = useState(categorias[0]);
  const cat = categorias.includes(elegida) ? elegida : categorias[0]; // por si la hoja quitó la categoría
  const items = useSyncExternalStore(carrito.subscribe, carrito.get, carrito.get);
  const banda = useRef<HTMLDivElement>(null);
  const listaRef = useRef<HTMLUListElement>(null);
  const primera = useRef(true);
  useEffect(() => {
    if (primera.current) primera.current = false;
    else {
      cambioCategoria(banda.current, listaRef.current);
      // Si cambió de categoría estando abajo en la lista, vuelve al inicio de la nueva.
      if (banda.current && banda.current.getBoundingClientRect().top < 0) {
        const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
        banda.current.scrollIntoView({ block: "start", behavior: quieto ? "auto" : "smooth" });
      }
    }
  }, [cat]);
  const cuenta = (id: string) => items.find((x) => x.id === id)?.cantidad ?? 0;
  const src = (f = "") => (esUrl(f) ? f : fotos[f]);
  const dialogo = useRef<HTMLDialogElement>(null);
  const [detalle, setDetalle] = useState<Plato>();
  const verDetalle = (p: Plato) => { setDetalle(p); dialogo.current?.showModal(); };

  // Los agotados van al final de su categoría.
  const lista = platos.filter((p) => p.categoria === cat).sort((a, b) => Number(b.disponible) - Number(a.disponible));

  return (
    <>
      <div role="group" aria-label="Categorías" data-stagger="zoom" className="sticky top-0 z-10 -mx-4 mb-5 flex gap-2 overflow-x-auto bg-fondo-alterno px-4 py-2 sm:justify-center-safe">
        {categorias.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={c === cat}
            onClick={() => setCat(c)}
            className={`min-h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-full border-[1.5px] px-[18px] font-semibold transition-colors duration-200 ease-salida focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco motion-reduce:transition-none ${
              c === cat ? "border-texto bg-texto text-fondo" : "border-borde-fuerte text-texto hover:bg-boton2-hover"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div ref={banda} data-anim="zoom" className="mb-4 origin-center scroll-mt-20 rounded-sm border border-banda-borde bg-banda p-3.5 text-center">
        <h3 className="text-[26px] tracking-wide text-banda-texto">{cat}</h3>
        {subtitulos[cat] && (
          <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.24em] text-acento">{subtitulos[cat]}</p>
        )}
      </div>

      <ul ref={listaRef} data-stagger="up" className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {lista.map((p) => (
          <li
            key={p.plato}
            className="flex flex-col gap-1.5 rounded-lg border border-borde bg-tarjeta p-3 transition md:gap-2 md:p-4 duration-200 ease-salida hover:border-borde-fuerte hover:shadow-md motion-reduce:transition-none dark:hover:bg-tarjeta-hover dark:hover:shadow-none"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h4 className={`font-display text-lg leading-tight ${p.disponible ? "" : "text-texto-suave"}`}>{p.plato}</h4>
              <span className={`shrink-0 font-semibold tabular-nums ${p.disponible ? "" : "text-texto-suave"}`}>
                {p.precioEntero ? `desde ${soles(p.precio)}` : soles(p.precio)}
              </span>
            </div>
            {/* ponytail: en móvil la descripción y etiquetas viven solo en "Ver detalle". */}
            <p className="hidden text-sm text-texto-suave md:block">{p.descripcion}</p>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 md:pt-0.5">
              {!p.disponible && <span className="text-sm text-texto-suave md:hidden">Agotado hoy</span>}
              <div className="hidden flex-wrap gap-1.5 md:flex">
                {etiquetasDe(p).map((e) => (
                  <span key={e.texto} className={e.clase}>{e.texto}</span>
                ))}
              </div>
              <div className="ml-auto flex flex-wrap justify-end gap-2">
                <button type="button" onClick={() => verDetalle(p)} className={`${btn2} border-transparent text-sm underline underline-offset-2`}>
                  Ver detalle
                </button>
                {p.disponible && <Agregar p={p} cuenta={cuenta} />}
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Detalle del plato: un solo <dialog> nativo (Esc cierra); clic fuera del panel también. */}
      <dialog
        ref={dialogo}
        aria-labelledby="detalle-t"
        onClick={(e) => e.target === e.currentTarget && dialogo.current?.close()}
        className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-[520px] overflow-hidden rounded-xl bg-fondo p-0 text-texto shadow-flotante"
      >
        {detalle && (
          <div className="flex max-h-[92dvh] flex-col overflow-y-auto">
            {src(detalle.foto) && (
              <div className="relative h-[280px] w-full shrink-0 overflow-hidden">
                <img key={detalle.plato} src={src(detalle.foto)} alt={detalle.plato} onLoad={(e) => encuadrar(e.currentTarget)} className="relative block size-full object-cover" />
              </div>
            )}
            <div className="flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-acento">{detalle.categoria}</p>
                  <h3 id="detalle-t" className="font-display text-2xl leading-tight">{detalle.plato}</h3>
                </div>
                <button type="button" aria-label="Cerrar" onClick={() => dialogo.current?.close()} className={`${btn2} size-11 shrink-0 px-0 text-xl`}>×</button>
              </div>
              {etiquetasDe(detalle).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {etiquetasDe(detalle).map((e) => <span key={e.texto} className={e.clase}>{e.texto}</span>)}
                </div>
              )}
              <p className="text-texto-suave">{detalle.descripcion}</p>
              <dl className="divide-y divide-borde rounded-md border border-borde">
                {opciones(detalle).map((o) => (
                  <div key={o.id} className="flex justify-between gap-3 px-3 py-2">
                    <dt>{o.etiqueta === "½" ? "½ cuy" : o.etiqueta || "Precio"}</dt>
                    <dd className="font-semibold tabular-nums">{soles(o.precio)}</dd>
                  </div>
                ))}
              </dl>
              {detalle.disponible ? (
                <div className="flex flex-wrap justify-end gap-2"><Agregar p={detalle} cuenta={cuenta} /></div>
              ) : (
                <p className="text-sm text-texto-suave">Agotado por hoy.</p>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

function Agregar({ p, cuenta }: { p: Plato; cuenta: (id: string) => number }) {
  return opciones(p).map((o) => (
    <button key={o.id} type="button" onClick={(e) => { pop(e.currentTarget); agregar(o); }} className={`${btn2} text-sm tabular-nums`}>
      {o.etiqueta ? `${o.etiqueta} · ${soles(o.precio)}` : "Agregar"}
      {cuenta(o.id) > 0 && ` (${cuenta(o.id)})`}
    </button>
  ));
}
