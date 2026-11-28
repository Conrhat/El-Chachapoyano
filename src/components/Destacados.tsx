import { useEffect, useState, useSyncExternalStore } from "react";
import { pop } from "../lib/animar.ts";
import { agregar, carrito, soles } from "../lib/carrito.ts";
import { etiquetasDe, opciones, type Plato } from "../lib/carta.ts";
import { btn2 } from "../lib/clases.ts";
import { encuadrar } from "../lib/foto.ts";
import { cartaViva, esUrl } from "../lib/hoja.ts";

// "Los que más piden": destacados y disponibles con foto. Se arma con la hoja en vivo (como la carta),
// así que marcar un plato como destacado en la hoja basta. `fotos`: nombre de foto local → URL optimizada.
export default function Destacados({ carta, fotos }: { carta: Plato[]; fotos: Record<string, string> }) {
  const [platos, setPlatos] = useState(carta);
  useEffect(() => void cartaViva().then((p) => p && setPlatos(p)), []);
  const items = useSyncExternalStore(carrito.subscribe, carrito.get, carrito.get);
  const src = (f = "") => (esUrl(f) ? f : fotos[f]);
  const lista = platos.filter((p) => p.destacado && p.disponible && src(p.foto));
  if (!lista.length) return null;

  return (
    <section aria-labelledby="estrella-t">
      <div className="mx-auto max-w-[1120px] px-5 pt-8 pb-12">
        <div className="mb-[18px] flex flex-wrap items-end justify-between gap-4">
          <h2 data-anim="up" id="estrella-t" className="text-3xl">Los que más piden</h2>
          <p className="text-sm text-texto-suave">Desliza para ver más <span className="inline-block" data-anim="nudge">→</span></p>
        </div>
        <ul data-stagger="right" className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3">
          {lista.map((p) => {
            const o = opciones(p)[0];
            const n = items.find((x) => x.id === o.id)?.cantidad ?? 0;
            return (
              <li key={p.plato} className="flex w-[260px] shrink-0 snap-start flex-col overflow-hidden rounded-lg border border-borde bg-tarjeta shadow-sm dark:shadow-none">
                <div className="relative h-[300px] w-full overflow-hidden">
                  <img src={src(p.foto)} alt={p.plato} loading="lazy" onLoad={(e) => encuadrar(e.currentTarget)} className="relative block size-full object-cover" />
                </div>
                <div className="flex flex-1 flex-col gap-2 px-4 pt-3.5 pb-4">
                  <div className="flex min-h-[22px] flex-wrap gap-1.5">
                    {etiquetasDe(p).map((e) => <span key={e.texto} className={e.clase}>{e.texto}</span>)}
                  </div>
                  <h3 className="text-[19px] leading-tight">{p.plato}</h3>
                  <div className="mt-auto flex items-center justify-between gap-2">
                    <span className="text-[17px] font-semibold tabular-nums">{p.precioEntero ? `desde ${soles(p.precio)}` : soles(p.precio)}</span>
                    <button type="button" className={btn2} onClick={(e) => { pop(e.currentTarget); agregar(o); }}>
                      Agregar{n > 0 && ` (${n})`}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
