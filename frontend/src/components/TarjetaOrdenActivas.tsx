import type { CSSProperties } from "react";
import type { EstadoOrden, OrdenAbierta } from "../api/ordenes";
import { globalStyles } from "../styles/global-styles";
import { BotonAccionPOS } from "./BotonAccionPOS";
import { Icons } from "../assets/icons";
import { obtenerRolActual } from "../api/auth";

interface Props {
  orden: OrdenAbierta;
  numeroTurno: number;
  deshabilitado?: boolean;
  onEditar: (orden: OrdenAbierta) => void;
  onVerComanda: (orden: OrdenAbierta) => void;
  onCobrar: (orden: OrdenAbierta) => void;
  onEliminar: (orden: OrdenAbierta) => void;
}

const BADGE_POR_ESTADO: Record<
  EstadoOrden,
  { texto: string; estilo: CSSProperties }
> = {
  ABIERTA: {
    texto: "Abierta",
    estilo: globalStyles.estadoAbierta,
  },
  PAGADA: {
    texto: "Pagada",
    estilo: {
      ...globalStyles.estadoAbierta,
      color: "#1B7A3E",
      backgroundColor: "#E6F4EA",
    },
  },
  CANCELADA: {
    texto: "Cancelada",
    estilo: {
      ...globalStyles.estadoAbierta,
      color: "#A61C1C",
      backgroundColor: "#FCE8E6",
    },
  },
};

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
  const esAbierta = orden.Estado === "ABIERTA";
  const rolActual = obtenerRolActual();
  const esCOCINERO = rolActual === "COCINERO";
  const puedeGestionar = esAbierta && !esCOCINERO;
  const badge = BADGE_POR_ESTADO[orden.Estado] ?? BADGE_POR_ESTADO.ABIERTA;

  return (
    <article style={globalStyles.tarjetaOrden}>
      {/* Boton Cancelar: solo si esta abierta y no es COCINERO */}
      {puedeGestionar && (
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
      )}

      <div style={globalStyles.tarjetaHeader}>
        <div style={globalStyles.tarjetaInfoGrupo}>
          <span style={globalStyles.badgeOrden}>{numeroTurno}</span>

          <div style={globalStyles.modalItemInfo}>
            <div style={globalStyles.clienteNombre}>{orden.NombreCliente}</div>
            <div style={globalStyles.clienteSubtexto}>
              {formatearHora(orden.FechaHora)}{" "}
              <span style={badge.estilo}>{badge.texto}</span>
            </div>
          </div>
        </div>

        <div style={globalStyles.tarjetaHeaderAcciones}>
          <span style={globalStyles.ordenTotal}>${orden.Total}</span>
        </div>
      </div>

      {/* Botones de accion segun el estado y el rol */}
      <div style={globalStyles.filaBotones}>
        {puedeGestionar && (
          <BotonAccionPOS
            label="Editar"
            icon={Icons.editar}
            altIcon="Boton de editar"
            variante="amarillo"
            onPress={() => onEditar(orden)}
          />
        )}
        <BotonAccionPOS
          label="Comanda"
          icon={Icons.comanda}
          altIcon="Boton de comanda"
          variante="blanco"
          onPress={() => onVerComanda(orden)}
        />
        {puedeGestionar && (
          <BotonAccionPOS
            label="Cobrar"
            icon={Icons.cobrar}
            altIcon="Boton de cobrar"
            variante="rojo"
            onPress={() => onCobrar(orden)}
          />
        )}
      </div>
    </article>
  );
};