import type { ComandaDetalle, NodoPlatilloDetalle } from "../api/ordenes";
import { Colors } from "../constants/Colors";
import { globalStyles } from "../styles/global-styles";

interface ModalComandaCOCINEROProps {
  comanda: ComandaDetalle | null;
  onCerrar: () => void;
}

function formatearHoraComanda(fechaISO: string): string {
  const fecha = new Date(fechaISO);
  if (Number.isNaN(fecha.getTime())) return fechaISO;
  return (
    fecha.toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }) + " hrs"
  );
}

function obtenerNombrePlatillo(nodo: NodoPlatilloDetalle): string {
  const raw = nodo as NodoPlatilloDetalle & Record<string, unknown>;
  return String(
    raw.NombrePlatillo ??
    raw.Name ??
    raw.nombre ??
    `Platillo #${raw.PlatilloID ?? ""}`,
  ).trim();
}

function obtenerNombreModificador(mod: unknown): string {
  const raw = mod as Record<string, unknown>;
  return String(
    raw.NombreModificador ?? raw.Name ?? raw.nombre ?? "",
  ).trim();
}

function RenderNodoCOCINERO({
  nodo,
  nivel = 0,
}: {
  nodo: NodoPlatilloDetalle;
  nivel?: number;
}) {
  const nombre = obtenerNombrePlatillo(nodo);
  const modificadores = (nodo.Modificadores ?? [])
    .map(obtenerNombreModificador)
    .filter(Boolean);
  const hijos = nodo.Contiene ?? [];
  const notas = (nodo.Notas ?? "").trim();

  const esHijo = nivel > 0;

  return (
    <div style={esHijo ? { marginTop: "6px" } : undefined}>
      {/* Cantidad y nombre del platillo */}
      <div
        style={
          esHijo
            ? globalStyles.detalleNodoHijo
            : globalStyles.detalleNodoFilaTitulo
        }
      >
        <span>
          {esHijo
            ? `Incluye ${nodo.Cantidad}x ${nombre}`
            : `${nodo.Cantidad}x ${nombre}`}
        </span>
      </div>

      {/* Modificadores */}
      {modificadores.map((modNombre, idx) => (
        <div
          key={idx}
          style={
            esHijo
              ? globalStyles.detalleNodoHijoMod
              : globalStyles.detalleNodoSubItem
          }
        >
          • {modNombre}
        </div>
      ))}

      {/* Notas especiales para COCINERO */}
      {notas && (
        <div
          style={{
            ...globalStyles.modalItemNota,
            paddingLeft: esHijo ? "32px" : "10px",
            color: Colors.brandPrimary,
            fontWeight: "bold",
          }}
        >
          Nota: {notas}
        </div>
      )}

      {/* Platillos incluidos (Contiene) */}
      {hijos.map((hijo, idx) => (
        <RenderNodoCOCINERO
          key={`${hijo.DetalleID ?? hijo.PlatilloID}-${idx}`}
          nodo={hijo}
          nivel={nivel + 1}
        />
      ))}
    </div>
  );
}

export function ModalComandaCOCINERO({
  comanda,
  onCerrar,
}: ModalComandaCOCINEROProps) {
  if (!comanda) return null;

  return (
    <div style={globalStyles.modalOverlay} onClick={onCerrar}>
      <div
        style={globalStyles.modalContenedor}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-comanda-COCINERO"
      >
        {/* Encabezado de comanda */}
        {/* Encabezado centrado de comanda */}
        <div
          style={{
            ...globalStyles.modalHeader,
            display: "grid",
            gridTemplateColumns: "36px 1fr 36px",
            alignItems: "center",
          }}
        >
          {/* Espaciador izquierdo para equilibrar el botón cerrar */}
          <div aria-hidden="true" />

          <div style={{ textAlign: "center" }}>
            <div
              style={{
                ...globalStyles.clienteSubtexto,
                fontSize: "10pt",
                fontWeight: "bold",
                letterSpacing: "0.06em",
              }}
            >
              COMANDA DE COCINERO · FOLIO {comanda.OrdenID}
            </div>
            <h2
              id="titulo-comanda-COCINERO"
              style={{
                ...globalStyles.modalTitulo,
                fontSize: "17pt",
                marginTop: "2px",
              }}
            >
              {comanda.NombreCliente}
            </h2>
            <p
              style={{
                ...globalStyles.modalSubtituloPrecio,
                marginTop: "2px",
              }}
            >
              Hora de pedido: {formatearHoraComanda(comanda.FechaPeticion)}
            </p>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            style={{
              ...globalStyles.modalBotonCerrar,
              justifySelf: "end",
            }}
            aria-label="Cerrar comanda"
          >
            ✕
          </button>
        </div>

        {/* Cuerpo de la comanda para COCINERO */}
        <div style={globalStyles.modalListaScroll}>
          {comanda.Platillos.length === 0 ? (
            <p style={globalStyles.modalTextoVacio}>
              Esta comanda no tiene platillos registrados.
            </p>
          ) : (
            <div style={globalStyles.detalleArbolContenedor}>
              {comanda.Platillos.map((platillo, index) => (
                <div
                  key={`${platillo.DetalleID ?? platillo.PlatilloID}-${index}`}
                  style={globalStyles.detalleNodoTarjeta}
                >
                  <RenderNodoCOCINERO nodo={platillo} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Botón Listo */}
        <button
          type="button"
          onClick={onCerrar}
          style={globalStyles.modalBotonConfirmar}
        >
          Listo
        </button>
      </div>
    </div>
  );
}