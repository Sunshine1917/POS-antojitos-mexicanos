import { useEffect, useState } from "react";
import { formatearPesos, type ModificadorCatalogo } from "../api/menu";
import type { PlatilloMenu } from "../hooks/useMenu";
import {
  calcularTotalLinea,
  type ItemComanda,
  type ModificadorSeleccionado,
} from "../utils/comandaCalculos";
import { globalStyles } from "../styles/global-styles";

interface ModalPersonalizarPlatilloProps {
  abierto: boolean;
  platillo: PlatilloMenu | null;
  catalogoPlatillos: PlatilloMenu[];
  modificadoresDisponibles: ModificadorCatalogo[];
  onCerrar: () => void;
  onConfirmar: (item: Omit<ItemComanda, "comandaID">) => void;
}

function filtrarModificadoresPorPlatillo(
  platillo: PlatilloMenu | undefined,
  modificadoresDisponibles: ModificadorCatalogo[],
): ModificadorCatalogo[] {
  if (!platillo?.ModificadoresPermitidos) {
    return [];
  }
  const permitidosSet = new Set(platillo.ModificadoresPermitidos);
  return modificadoresDisponibles.filter((mod) =>
    permitidosSet.has(mod.ModificadorID),
  );
}

function formatearEtiquetaPrecioExtra(extra: number): string {
  if (extra > 0) return ` (+${formatearPesos(extra)})`;
  if (extra < 0) return ` (-${formatearPesos(Math.abs(extra))})`;
  return "";
}

export function ModalPersonalizarPlatillo({
  abierto,
  platillo,
  catalogoPlatillos,
  modificadoresDisponibles,
  onCerrar,
  onConfirmar,
}: ModalPersonalizarPlatilloProps) {
  const [cantidad, setCantidad] = useState(1);
  const [modificadoresSeleccionados, setModificadoresSeleccionados] = useState<
    ModificadorSeleccionado[]
  >([]);
  const [notas, setNotas] = useState("");
  const [contiene, setContiene] = useState<ItemComanda[]>([]);
  const [subPlatilloIdSeleccionado, setSubPlatilloIdSeleccionado] = useState("");

  useEffect(() => {
    if (abierto && platillo) {
      setCantidad(1);
      setModificadoresSeleccionados([]);
      setNotas("");
      setContiene([]);
      setSubPlatilloIdSeleccionado("");
    }
  }, [abierto, platillo]);

  if (!abierto || !platillo) {
    return null;
  }

  const precioBase = Number(platillo.PrecioActual);
  const modificadoresFiltrados = filtrarModificadoresPorPlatillo(
    platillo,
    modificadoresDisponibles,
  );

  function alternarModificador(mod: ModificadorCatalogo) {
    setModificadoresSeleccionados((prev) => {
      const existe = prev.some((m) => m.ModificadorID === mod.ModificadorID);
      if (existe) {
        return prev.filter((m) => m.ModificadorID !== mod.ModificadorID);
      }
      return [
        ...prev,
        {
          ModificadorID: mod.ModificadorID,
          Name: mod.Name,
          PrecioExtra: Number(mod.PrecioExtra),
        },
      ];
    });
  }

  function agregarSubPlatillo() {
    const idNum = Number(subPlatilloIdSeleccionado);
    if (!idNum) return;

    const subPlatillo = catalogoPlatillos.find((p) => p.PlatilloID === idNum);
    if (!subPlatillo) return;

    setContiene((prev) => [
      ...prev,
      {
        comandaID: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        PlatilloID: subPlatillo.PlatilloID,
        NombrePlatillo: subPlatillo.Name,
        PrecioBase: Number(subPlatillo.PrecioActual),
        Cantidad: 1,
        Modificadores: [],
        Notas: "",
        Contiene: [],
      },
    ]);

    setSubPlatilloIdSeleccionado("");
  }

  function alternarModificadorSubPlatillo(
    subIndex: number,
    mod: ModificadorCatalogo,
  ) {
    setContiene((prev) =>
      prev.map((sub, i) => {
        if (i !== subIndex) return sub;

        const existe = sub.Modificadores.some(
          (m) => m.ModificadorID === mod.ModificadorID,
        );
        const nuevosMods = existe
          ? sub.Modificadores.filter((m) => m.ModificadorID !== mod.ModificadorID)
          : [
              ...sub.Modificadores,
              {
                ModificadorID: mod.ModificadorID,
                Name: mod.Name,
                PrecioExtra: Number(mod.PrecioExtra),
              },
            ];

        return { ...sub, Modificadores: nuevosMods };
      }),
    );
  }

  function cambiarCantidadSubPlatillo(index: number, delta: number) {
    setContiene((prev) =>
      prev
        .map((item, i) =>
          i === index ? { ...item, Cantidad: item.Cantidad + delta } : item,
        )
        .filter((item) => item.Cantidad > 0),
    );
  }

  const vistaPreviaItem: ItemComanda = {
    comandaID: "preview",
    PlatilloID: platillo.PlatilloID,
    NombrePlatillo: platillo.Name,
    PrecioBase: precioBase,
    Cantidad: cantidad,
    Modificadores: modificadoresSeleccionados,
    Notas: notas.trim(),
    Contiene: contiene,
  };

  const totalCalculado = calcularTotalLinea(vistaPreviaItem);

  function manejarConfirmar() {
    onConfirmar({
      PlatilloID: platillo!.PlatilloID,
      NombrePlatillo: platillo!.Name,
      PrecioBase: precioBase,
      Cantidad: cantidad,
      Modificadores: modificadoresSeleccionados,
      Notas: notas.trim(),
      Contiene: contiene,
    });
    onCerrar();
  }

  return (
    <div
      style={globalStyles.modalOverlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-personalizar"
    >
      <div style={globalStyles.modalContenedorScroll}>
        {/* Encabezado */}
        <div style={globalStyles.modalHeader}>
          <div>
            <h2 id="titulo-personalizar" style={globalStyles.modalTitulo}>
              {platillo.Name}
            </h2>
            <p style={globalStyles.modalSubtituloPrecio}>
              Precio base: {formatearPesos(precioBase)}
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            style={globalStyles.modalBotonCerrar}
            aria-label="Cerrar personalización"
          >
            ✕
          </button>
        </div>

        {/* Selector de Cantidad */}
        <div style={globalStyles.modalFilaCantidadPrincipal}>
          <span style={globalStyles.modalItemNombre}>Cantidad</span>
          <div style={globalStyles.modalControlesCantidad}>
            <button
              type="button"
              onClick={() => setCantidad((c) => Math.max(1, c - 1))}
              style={globalStyles.modalBotonMenos}
              aria-label="Disminuir cantidad"
            >
              −
            </button>
            <span style={globalStyles.modalCantidadValor}>{cantidad}</span>
            <button
              type="button"
              onClick={() => setCantidad((c) => c + 1)}
              style={globalStyles.modalBotonMas}
              aria-label="Aumentar cantidad"
            >
              +
            </button>
          </div>
        </div>

        {/* Modificadores del platillo principal */}
        {modificadoresFiltrados.length > 0 && (
          <div>
            <p style={globalStyles.modalSeccionEtiqueta}>Salsas y extras</p>
            <div style={globalStyles.modalChipsContenedor}>
              {modificadoresFiltrados.map((mod) => {
                const activo = modificadoresSeleccionados.some(
                  (m) => m.ModificadorID === mod.ModificadorID,
                );
                const extra = Number(mod.PrecioExtra);
                return (
                  <button
                    key={mod.ModificadorID}
                    type="button"
                    onClick={() => alternarModificador(mod)}
                    style={
                      activo
                        ? globalStyles.modalChipModificadorActivo
                        : globalStyles.modalChipModificador
                    }
                  >
                    {mod.Name}
                    {formatearEtiquetaPrecioExtra(extra)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Platillos Anidados (Contiene) con sus propios modificadores */}
        <div>
          <p style={globalStyles.modalSeccionEtiqueta}>
            Agregar contenido extra (opcional)
          </p>
          <div style={globalStyles.modalFilaSelectorSubplatillo}>
            <select
              value={subPlatilloIdSeleccionado}
              onChange={(e) => setSubPlatilloIdSeleccionado(e.target.value)}
              style={globalStyles.modalSelectSubplatillo}
            >
              <option value="">Selecciona platillo incluido...</option>
              {catalogoPlatillos.map((p) => (
                <option key={p.PlatilloID} value={p.PlatilloID}>
                  {p.Name} (+{formatearPesos(Number(p.PrecioActual))})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={agregarSubPlatillo}
              disabled={!subPlatilloIdSeleccionado}
              style={
                subPlatilloIdSeleccionado
                  ? globalStyles.modalBotonAnadirSub
                  : globalStyles.modalBotonAnadirSubDeshabilitado
              }
            >
              + Añadir
            </button>
          </div>

          {contiene.length > 0 && (
            <ul style={globalStyles.modalListaSubplatillos}>
              {contiene.map((sub, idx) => {
                const catalogoSub = catalogoPlatillos.find(
                  (p) => p.PlatilloID === sub.PlatilloID,
                );
                const modsPermitidosSub = filtrarModificadoresPorPlatillo(
                  catalogoSub,
                  modificadoresDisponibles,
                );
                const totalSub = calcularTotalLinea(sub);

                return (
                  <li
                    key={sub.comandaID}
                    style={globalStyles.modalRenglonSubplatilloColumna}
                  >
                    <div style={globalStyles.modalSubplatilloCabecera}>
                      <span>
                        <strong>{sub.Cantidad}x</strong> {sub.NombrePlatillo} (
                        {formatearPesos(totalSub)})
                      </span>
                      <div style={globalStyles.modalControlesCantidad}>
                        <button
                          type="button"
                          onClick={() => cambiarCantidadSubPlatillo(idx, -1)}
                          style={globalStyles.modalBotonMenos}
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => cambiarCantidadSubPlatillo(idx, 1)}
                          style={globalStyles.modalBotonMas}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {modsPermitidosSub.length > 0 && (
                      <div style={globalStyles.modalChipsContenedor}>
                        {modsPermitidosSub.map((mod) => {
                          const activo = sub.Modificadores.some(
                            (m) => m.ModificadorID === mod.ModificadorID,
                          );
                          const extra = Number(mod.PrecioExtra);
                          return (
                            <button
                              key={mod.ModificadorID}
                              type="button"
                              onClick={() =>
                                alternarModificadorSubPlatillo(idx, mod)
                              }
                              style={
                                activo
                                  ? globalStyles.modalChipSubModificadorActivo
                                  : globalStyles.modalChipSubModificador
                              }
                            >
                              {mod.Name}
                              {formatearEtiquetaPrecioExtra(extra)}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Notas Especiales */}
        <label htmlFor="notas-platillo" style={globalStyles.modalLabelCliente}>
          Notas para cocina
          <input
            id="notas-platillo"
            type="text"
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Ej. Bien dorada, sin cebolla, salsa aparte..."
            style={globalStyles.modalInputCliente}
          />
        </label>

        {/* Pie con Total y Botón Confirmar */}
        <div style={globalStyles.modalFormulario}>
          <div style={globalStyles.modalFilaTotal}>
            <span>Total del platillo:</span>
            <span style={globalStyles.modalItemPrecio}>
              {formatearPesos(totalCalculado)}
            </span>
          </div>

          <button
            type="button"
            onClick={manejarConfirmar}
            style={globalStyles.modalBotonConfirmar}
          >
            Agregar a la comanda
          </button>
        </div>
      </div>
    </div>
  );
}