import { useState } from "react";
import {
  cancelarOrden,
  cobrarOrden,
  obtenerComanda,
  obtenerTicket,
  type ComandaDetalle,
  type OrdenAbierta,
  type TicketDetalle,
} from "../api/ordenes";
import { ModalCobrarOrden } from "../components/ModalCobrarOrden";
import { ModalComandaCocina } from "../components/ModalComandaCocina";
import { TarjetaOrdenActivas } from "../components/TarjetaOrdenActivas";
import { Colors } from "../constants/Colors";
import { useOrdenesAbiertas } from "../hooks/useOrdenesAbiertas";
import { globalStyles } from "../styles/global-styles";

interface VistaOrdenesAbiertasProps {
  onEditarOrden: (comanda: ComandaDetalle) => void;
}

export function VistaOrdenesAbiertas({
  onEditarOrden,
}: VistaOrdenesAbiertasProps) {
  const { ordenes, cargando, error, recargar } = useOrdenesAbiertas();

  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [comandaActiva, setComandaActiva] = useState<ComandaDetalle | null>(
    null,
  );
  const [ticketActivo, setTicketActivo] = useState<TicketDetalle | null>(null);
  const [cobrando, setCobrando] = useState(false);
  const [errorCobro, setErrorCobro] = useState<string | null>(null);

  async function manejarAbrirComanda(orden: OrdenAbierta) {
    setErrorAccion(null);
    setProcesandoId(orden.OrdenID);
    try {
      const detalle = await obtenerComanda(orden.OrdenID);
      setComandaActiva(detalle);
    } catch (err) {
      setErrorAccion(
        err instanceof Error ? err.message : "Error al cargar la comanda",
      );
    } finally {
      setProcesandoId(null);
    }
  }

  async function manejarAbrirCobro(orden: OrdenAbierta) {
    setErrorAccion(null);
    setErrorCobro(null);
    setProcesandoId(orden.OrdenID);
    try {
      const detalle = await obtenerTicket(orden.OrdenID);
      setTicketActivo(detalle);
    } catch (err) {
      setErrorAccion(
        err instanceof Error ? err.message : "Error al cargar el ticket",
      );
    } finally {
      setProcesandoId(null);
    }
  }

  async function manejarConfirmarCobro(ordenId: number) {
    setCobrando(true);
    setErrorCobro(null);
    try {
      await cobrarOrden(ordenId);
      setTicketActivo(null);
      await recargar();
    } catch (err) {
      setErrorCobro(
        err instanceof Error ? err.message : "No se pudo cobrar la orden",
      );
    } finally {
      setCobrando(false);
    }
  }

async function manejarEditar(orden: OrdenAbierta) {
    setErrorAccion(null);
    setProcesandoId(orden.OrdenID);
    try {
      const detalle = await obtenerComanda(orden.OrdenID);
      onEditarOrden(detalle);
    } catch (err) {
      setErrorAccion(
        err instanceof Error
          ? err.message
          : "No se pudo cargar la orden para editar",
      );
    } finally {
      setProcesandoId(null);
    }
  }

  async function manejarEliminar(orden: OrdenAbierta) {
    const confirmado = window.confirm(
      `¿Cancelar la orden #${orden.OrdenID} de ${orden.NombreCliente}?`,
    );
    if (!confirmado) return;

    setErrorAccion(null);
    setProcesandoId(orden.OrdenID);
    try {
      await cancelarOrden(orden.OrdenID);
      await recargar();
    } catch (err) {
      setErrorAccion(
        err instanceof Error ? err.message : "No se pudo cancelar la orden",
      );
    } finally {
      setProcesandoId(null);
    }
  }

  if (cargando) {
    return (
      <p role="status" style={{ color: Colors.textMuted }}>
        Cargando órdenes abiertas...
      </p>
    );
  }

  if (error) {
    return (
      <div role="alert" style={{ color: Colors.brandPrimary }}>
        <p>No se pudieron cargar las ordenes: {error}</p>
      </div>
    );
  }

  if (ordenes.length === 0) {
    return (
      <p role="status" style={{ color: Colors.textMuted }}>
        No hay órdenes abiertas en este momento
      </p>
    );
  }

  return (
    <>
      {errorAccion && (
        <p role="alert" style={globalStyles.modalErrorTexto}>
          {errorAccion}
        </p>
      )}

      <div style={globalStyles.listaOrdenesGrid}>
        {ordenes.map((orden, index) => (
          <TarjetaOrdenActivas
            key={orden.OrdenID}
            orden={orden}
            numeroTurno={index + 1}
            deshabilitado={procesandoId === orden.OrdenID}
            onEditar={manejarEditar}
            onVerComanda={manejarAbrirComanda}
            onCobrar={manejarAbrirCobro}
            onEliminar={manejarEliminar}
          />
        ))}
      </div>

      <ModalComandaCocina
        comanda={comandaActiva}
        onCerrar={() => setComandaActiva(null)}
      />

      <ModalCobrarOrden
        ticket={ticketActivo}
        cobrando={cobrando}
        errorCobro={errorCobro}
        onCerrar={() => {
          if (!cobrando) setTicketActivo(null);
        }}
        onConfirmarCobro={manejarConfirmarCobro}
      />
    </>
  );
}