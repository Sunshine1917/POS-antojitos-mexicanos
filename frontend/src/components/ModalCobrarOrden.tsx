import { useEffect, useState } from "react";
import type { NodoPlatilloDetalle, TicketDetalle } from "../api/ordenes";
import { globalStyles } from "../styles/global-styles";

interface Props {
  ticket: TicketDetalle | null;
  cobrando: boolean;
  errorCobro: string | null;
  onCerrar: () => void;
  onConfirmarCobro: (ordenId: number) => void;
}

function formatearHoraTicket(fechaISO: string): string {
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

function formatearMonedaPesos(valor: string | number | undefined): string {
  const num = Number(valor ?? 0);
  if (Number.isNaN(num)) return "$0.00";
  return `$${num.toFixed(2)}`;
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

function renderizarNodoTicket(nodo: NodoPlatilloDetalle, index: number) {
  const raw = nodo as NodoPlatilloDetalle & Record<string, unknown>;
  const nombre = obtenerNombrePlatillo(nodo);
  const precioTotalPlatillo = raw.PrecioTotalPlatillo as
    | string
    | number
    | undefined;
  const modificadores = nodo.Modificadores ?? [];
  const contiene = nodo.Contiene ?? [];

  return (
    <div
      key={`${nodo.DetalleID ?? nombre}-${index}`}
      style={globalStyles.detalleNodoTarjeta}
    >
      <div style={globalStyles.detalleNodoFilaTitulo}>
        <span>
          {nodo.Cantidad}x {nombre}
        </span>
        {precioTotalPlatillo !== undefined && (
          <span style={globalStyles.modalItemPrecio}>
            {formatearMonedaPesos(precioTotalPlatillo)}
          </span>
        )}
      </div>

      {modificadores.map((mod, idx) => {
        const modNombre = obtenerNombreModificador(mod);
        if (!modNombre) return null;
        return (
          <div key={idx} style={globalStyles.detalleNodoSubItem}>
            - {modNombre}
          </div>
        );
      })}

      {contiene.map((hijo, idxHijo) => {
        const nombreHijo = obtenerNombrePlatillo(hijo);
        const modsHijo = hijo.Modificadores ?? [];
        return (
          <div key={`${hijo.DetalleID ?? nombreHijo}-${idxHijo}`}>
            <div style={globalStyles.detalleNodoHijo}>
              Incluye: {hijo.Cantidad}x {nombreHijo}
            </div>
            {modsHijo.map((modHijo, idxModHijo) => {
              const modHijoNombre = obtenerNombreModificador(modHijo);
              if (!modHijoNombre) return null;
              return (
                <div key={idxModHijo} style={globalStyles.detalleNodoHijoMod}>
                  - {modHijoNombre}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function ModalCobrarOrden({
  ticket,
  cobrando,
  errorCobro,
  onCerrar,
  onConfirmarCobro,
}: Props) {
  const [efectivoRecibido, setEfectivoRecibido] = useState("");

  useEffect(() => {
    if (ticket) {
      setEfectivoRecibido("");
    }
  }, [ticket]);

  if (!ticket) return null;

  const totalPesos = Number(ticket.Total ?? 0);
  const recibidoPesos = Number(efectivoRecibido);
  const tieneEfectivo =
    efectivoRecibido.trim() !== "" && !Number.isNaN(recibidoPesos);
  const cambioPesos = tieneEfectivo ? recibidoPesos - totalPesos : null;

  return (
    <div
      style={globalStyles.modalOverlay}
      onClick={() => {
        if (!cobrando) onCerrar();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-cobrar-orden"
    >
      <div
        style={globalStyles.modalContenedor}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={globalStyles.modalHeaderCentrado}>
          <div aria-hidden="true" />
          <div style={globalStyles.modalHeaderCentroBloque}>
            <div style={globalStyles.modalFolioEtiqueta}>
              TICKET DE CONSUMO · FOLIO #{ticket.OrdenID}
            </div>
            <h2 id="titulo-cobrar-orden" style={globalStyles.modalTituloGrande}>
              {ticket.NombreCliente || "Mostrador"}
            </h2>
            <p style={globalStyles.modalHoraTexto}>
              Hora: {formatearHoraTicket(ticket.FechaPeticion)}
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            disabled={cobrando}
            style={globalStyles.modalBotonCerrarDerecha}
            aria-label="Cerrar ticket"
          >
            ✕
          </button>
        </div>

        <div style={globalStyles.modalListaScroll}>
          <div style={globalStyles.detalleArbolContenedor}>
            {ticket.Platillos.map((platillo, index) =>
              renderizarNodoTicket(platillo, index),
            )}
          </div>
        </div>

        <div style={globalStyles.cobroCalculadoraCaja}>
          <label
            htmlFor="efectivo-recibido"
            style={globalStyles.modalLabelCliente}
          >
            Efectivo recibido
            <input
              id="efectivo-recibido"
              type="number"
              min="0"
              step="1"
              inputMode="decimal"
              value={efectivoRecibido}
              onChange={(e) => setEfectivoRecibido(e.target.value)}
              placeholder={`Ej. ${Math.ceil(totalPesos / 50) * 50 || 100}`}
              style={globalStyles.modalInputCliente}
            />
          </label>

          {cambioPesos !== null && (
            <div
              style={
                cambioPesos >= 0
                  ? globalStyles.cobroCambioFila
                  : globalStyles.cobroFaltanteFila
              }
            >
              <span>
                {cambioPesos >= 0
                  ? "Cambio a devolver:"
                  : "Falta por cubrir:"}
              </span>
              <span>${Math.abs(cambioPesos).toFixed(2)}</span>
            </div>
          )}
        </div>

        <div style={globalStyles.modalFormulario}>
          {errorCobro && (
            <p role="alert" style={globalStyles.modalErrorTexto}>
              {errorCobro}
            </p>
          )}

          <div style={globalStyles.modalFilaTotal}>
            <span>Total a cobrar:</span>
            <span style={globalStyles.modalTotalGrande}>
              {formatearMonedaPesos(totalPesos)}
            </span>
          </div>

          <button
            type="button"
            disabled={cobrando}
            onClick={() => onConfirmarCobro(ticket.OrdenID)}
            style={
              cobrando
                ? globalStyles.modalBotonConfirmarDeshabilitado
                : globalStyles.modalBotonConfirmar
            }
          >
            {cobrando
              ? "Cobrando..."
              : `Confirmar cobro (${formatearMonedaPesos(totalPesos)})`}
          </button>
        </div>
      </div>
    </div>
  );
}