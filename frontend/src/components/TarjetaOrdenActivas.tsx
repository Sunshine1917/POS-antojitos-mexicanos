import type { OrdenAbierta } from "../api/ordenes";
import { globalStyles } from "../styles/global-styles";
import { BotonAccionPOS } from "./BotonAccionPOS";
import { Icons } from "../assets/icons";

interface Props {
  orden: OrdenAbierta;
  numeroTurno: number;
  deshabilitado?: boolean;
  onEditar: (orden: OrdenAbierta) => void;
  onVerComanda: (orden: OrdenAbierta) => void;
  onCobrar: (orden: OrdenAbierta) => void;
  onEliminar: (orden: OrdenAbierta) => void;
}

function formatearHora(fechaISO: string): string {
  const fecha = new Date(fechaISO);
  return (
    fecha.toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }) + " hrs"
  );
}

export const TarjetaOrdenActivas = ({
  orden,
  numeroTurno,
  deshabilitado = false,
  onEditar,
  onVerComanda,
  onCobrar,
  onEliminar,
}: Props) => {
  return (
    <article style={globalStyles.tarjetaOrden}>
      {/* Número de turno visual, Cliente/Folio/Hora/Estado, Total y Botón Cancelar */}
      <div style={globalStyles.tarjetaHeader}>
        <div style={globalStyles.tarjetaInfoGrupo}>
          <span style={globalStyles.badgeOrden}>{numeroTurno}</span>

          <div style={globalStyles.modalItemInfo}>
            <div style={globalStyles.clienteNombre}>{orden.NombreCliente}</div>
            <div style={globalStyles.clienteSubtexto}>
              Folio #{orden.OrdenID} · {formatearHora(orden.FechaHora)}{" "}
              <span style={globalStyles.estadoAbierta}>Abierta</span>
            </div>
          </div>
        </div>

        <div style={globalStyles.tarjetaHeaderAcciones}>
          <span style={globalStyles.ordenTotal}>${orden.Total}</span>
          <button
            type="button"
            disabled={deshabilitado}
            onClick={() => onEliminar(orden)}
            style={globalStyles.botonEliminarOrden}
            aria-label={`Cancelar orden #${orden.OrdenID}`}
            title="Cancelar orden"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Botones de Editar, Comanda y Cobrar */}
      <div style={globalStyles.filaBotones}>
        <BotonAccionPOS
          label="Editar"
          icon={Icons.editar}
          altIcon="Boton de editar"
          variante="amarillo"
          onPress={() => onEditar(orden)}
        />
        <BotonAccionPOS
          label="Comanda"
          icon={Icons.comanda}
          altIcon="Boton de comanda"
          variante="blanco"
          onPress={() => onVerComanda(orden)}
        />
        <BotonAccionPOS
          label="Cobrar"
          icon={Icons.cobrar}
          altIcon="Boton de cobrar"
          variante="rojo"
          onPress={() => onCobrar(orden)}
        />
      </div>
    </article>
  );
};