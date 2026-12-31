import { useEffect, useState } from "react";
import { formatearPesos, type ModificadorCatalogo } from "../api/menu";
import type { PlatilloMenu } from "../hooks/useMenu";
import {
  calcularTotalLinea,
  type ItemComanda,
  type ModificadorSeleccionado,
} from "../utils/comandaCalculos";
import { globalStyles } from "../styles/global-styles";
import { obtenerImagenPlatillo } from "../utils/imagenesMenu";
import {
  esModificadorSalsa,
  esModificadorSabor,
  esModificadorComplemento,
  esModificador,
  limpiarEtiquetaModificador,
} from "../utils/modificadores";

interface Props {
  abierto: boolean;
  platillo: PlatilloMenu | null;
  cantidadInicial?: number;
  tituloPersonalizado?: string | null;
  itemEditando?: ItemComanda | null;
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

function esPlatilloBebida(platillo: PlatilloMenu): boolean {
  const nombre = platillo.Name.toLowerCase();
  return (
    nombre.includes("refresco") ||
    nombre.includes("boing") ||
    nombre.includes("agua") ||
    nombre.includes("café") ||
    nombre.includes("cafe") ||
    nombre.includes("jugo")
  );
}

function esSoloCantidad(platillo: PlatilloMenu): boolean {
  const nombre = platillo.Name.toLowerCase();
  return nombre.includes("semilla")
}

function esTortaChalupa(platillo: PlatilloMenu): boolean {
  const nombre = platillo.Name.toLowerCase();
  return nombre.includes("torta") && nombre.includes("chalupa");
}

export function ModalPersonalizarPlatillo({
  abierto,
  platillo,
  cantidadInicial = 1,
  tituloPersonalizado = null,
  itemEditando = null,
  catalogoPlatillos,
  modificadoresDisponibles,
  onCerrar,
  onConfirmar,
}: Props) {
  const [cantidad, setCantidad] = useState(1);
  const [modificadoresSeleccionados, setModificadoresSeleccionados] = useState<
    ModificadorSeleccionado[]
  >([]);
  const [notas, setNotas] = useState("");
  const [contiene, setContiene] = useState<ItemComanda[]>([]);
  const [subPlatilloIdSeleccionado, setSubPlatilloIdSeleccionado] = useState("");

  useEffect(() => {
    if (abierto && platillo) {
      if (itemEditando) {
        setCantidad(itemEditando.Cantidad);
        setModificadoresSeleccionados(itemEditando.Modificadores);
        setNotas(itemEditando.Notas);
        setContiene(itemEditando.Contiene);
      } else {
        setCantidad(cantidadInicial);
        setModificadoresSeleccionados([]);
        setNotas("");
        setContiene([]);
      }
      setSubPlatilloIdSeleccionado("");
    }
  }, [abierto, platillo, cantidadInicial, itemEditando]);

  if (!abierto || !platillo) {
    return null;
  }

  const precioBase = Number(platillo.PrecioActual);
  const esBebida = esPlatilloBebida(platillo);
  const soloCantidad = esSoloCantidad(platillo);
  const esTorta = esTortaChalupa(platillo);
  const subPlatillosPermitidos =
    esTorta ? catalogoPlatillos.filter((p) => {
      const nombre = p.Name.toLowerCase();
      return nombre.includes("taco") || nombre.includes("tostada");
    }) : [];
  const ocultarExtrasYNotas = esBebida || soloCantidad
  const modificadoresFiltrados = filtrarModificadoresPorPlatillo(
    platillo,
    modificadoresDisponibles,
  );
  const salsas = modificadoresFiltrados.filter((mod) => esModificadorSalsa(mod.Name),);
  const sabores = esBebida ? modificadoresFiltrados
    : modificadoresFiltrados.filter((mod) => esModificadorSabor(mod.Name))
  const complementos = modificadoresFiltrados.filter((mod) => esModificadorComplemento(mod.Name),);
  const modificadores = modificadoresFiltrados.filter((mod) => esModificador(mod.Name),);
  const seccionesModificadores = [
    { titulo: "Sabor", items: sabores }, ...(!esBebida ? [
      { titulo: "Salsa", items: salsas },
      { titulo: "Complemento", items: complementos },
      { titulo: "Modificador", items: modificadores },
    ] : []),
  ]

  const hayContenidoEnMedio = modificadoresFiltrados.length > 0 || esTorta || !ocultarExtrasYNotas

  // Obtiene la imagen actual tomando en cuenta los modificadores seleccionados
  const nombresModificadores = modificadoresSeleccionados.map((m) => m.Name);
  const nombreParaImagen = tituloPersonalizado || platillo.Name; // o el nombre de tu prop
  const imagenActual = obtenerImagenPlatillo(
    nombreParaImagen,
    nombresModificadores,
  );

  function alternarModificador(mod: ModificadorCatalogo) {
    setModificadoresSeleccionados((prev) => {
      const existe = prev.some((m) => m.ModificadorID === mod.ModificadorID);
      if (existe) {
        return prev.filter((m) => m.ModificadorID !== mod.ModificadorID);
      }

      const nuevoMod: ModificadorSeleccionado = {
        ModificadorID: mod.ModificadorID,
        Name: mod.Name,
        PrecioExtra: Number(mod.PrecioExtra),
      };

      // En bebidas solo se permite un sabor a la vez (cambia al tocar otro)
      if (esBebida) {
        return [nuevoMod];
      }

      return [...prev, nuevoMod];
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
      Modificadores: soloCantidad ? [] : modificadoresSeleccionados,
      Notas: ocultarExtrasYNotas ? "" : notas.trim(),
      Contiene: esTorta ? contiene : [],
    });
    onCerrar();
  }

  return (
    <div
      style={globalStyles.modalOverlay}
      onClick={onCerrar}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-personalizar"
    >
      <div style={globalStyles.modalContenedorScroll}
        onClick={(e) => e.stopPropagation()}>
        {/* Encabezado */}
        <div style={globalStyles.modalHeader}>
          <div>
            <h2 id="titulo-personalizar" style={globalStyles.modalTitulo}>
              {tituloPersonalizado ?? platillo.Name}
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

        {/* Vista previa de imagen (se actualiza al elegir sabor) */}
        {/* Vista previa de imagen */}
        {imagenActual && (
          <div style={globalStyles.modalVistaPreviaImagenCaja}>
            <img
              src={imagenActual}
              alt={
                nombresModificadores.length > 0
                  ? `${platillo.Name} - ${nombresModificadores.join(", ")}`
                  : platillo.Name
              }
              style={globalStyles.modalVistaPreviaImagen}
            />
          </div>
        )}

        {/* Selector de Cantidad */}
        <div style={hayContenidoEnMedio ? globalStyles.modalFilaCantidadPrincipal
          : { ...globalStyles.modalFilaCantidadPrincipal, borderBottom: "none" }
        }>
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

        {/* Modificadores del platillo principal*/}
        {seccionesModificadores.map(
          (seccion) => seccion.items.length > 0 && (
            <div key={seccion.titulo}>
              <p style={globalStyles.modalSeccionEtiqueta}>{seccion.titulo}</p>
              <div style={globalStyles.modalChipsContenedor}>
                {seccion.items.map((mod) => {
                  const activo = modificadoresSeleccionados.some(
                    (m) => m.ModificadorID === mod.ModificadorID,
                  );
                  return (
                    <button
                      key={mod.ModificadorID}
                      type="button"
                      onClick={() => alternarModificador(mod)}
                      style={activo ? globalStyles.modalChipModificadorActivo
                        : globalStyles.modalChipModificador
                      }>
                      {limpiarEtiquetaModificador(mod.Name)}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        )}
        {/* Platillos Anidados (Contiene) - oculto en bebidas */}
        {esTorta && (
          <div>
            <p style={globalStyles.modalSeccionEtiqueta}>
              Agregar contenido extra
            </p>
            <div style={globalStyles.modalFilaSelectorSubplatillo}>
              <select
                value={subPlatilloIdSeleccionado}
                onChange={(e) => setSubPlatilloIdSeleccionado(e.target.value)}
                style={globalStyles.modalSelectSubplatillo}
              >
                <option value="">Selecciona platillo incluido...</option>
                {subPlatillosPermitidos.map((p) => (
                  <option key={p.PlatilloID} value={p.PlatilloID}>
                    {p.Name}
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
                  const salsasSub = modsPermitidosSub.filter((mod) =>
                    esModificadorSalsa(mod.Name),
                  );
                  const saboresSub = modsPermitidosSub.filter((mod) =>
                    esModificadorSabor(mod.Name),
                  );
                  const complementosSub = modsPermitidosSub.filter((mod) =>
                    esModificadorComplemento(mod.Name),
                  );
                  const modificadoresSub = modsPermitidosSub.filter((mod) =>
                    esModificador(mod.Name),
                  );

                  const seccionesSub = [
                    { titulo: "Sabor", items: saboresSub },
                    { titulo: "Salsa", items: salsasSub },
                    { titulo: "Complemento", items: complementosSub },
                    { titulo: "Modificador", items: modificadoresSub },
                  ];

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

                      {seccionesSub.map(
                        (seccion) =>
                          seccion.items.length > 0 && (
                            <div key={seccion.titulo} style={globalStyles.modalSubSeccion}>
                              <p style={globalStyles.modalSubSeccionEtiqueta}>
                                {seccion.titulo}
                              </p>
                              <div style={globalStyles.modalChipsContenedor}>
                                {seccion.items.map((mod) => {
                                  const activo = sub.Modificadores.some(
                                    (m) => m.ModificadorID === mod.ModificadorID,
                                  );
                                  return (
                                    <button
                                      key={mod.ModificadorID}
                                      type="button"
                                      onClick={() => alternarModificadorSubPlatillo(idx, mod)}
                                      style={
                                        activo
                                          ? globalStyles.modalChipSubModificadorActivo
                                          : globalStyles.modalChipSubModificador
                                      }
                                    >
                                      {limpiarEtiquetaModificador(mod.Name)}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ),
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* Notas Especiales - oculto en bebidas */}
        {!ocultarExtrasYNotas && (
          <label htmlFor="notas-platillo" style={globalStyles.modalLabelCliente}>
            Notas para COCINERO
            <input
              id="notas-platillo"
              type="text"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej. Bien dorada, sin cebolla, salsa aparte..."
              style={globalStyles.modalInputCliente}
            />
          </label>
        )}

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
            {itemEditando ? "Guardar cambios" : "Agregar a la comanda"}
          </button>
        </div>
      </div>
    </div>
  );
} 