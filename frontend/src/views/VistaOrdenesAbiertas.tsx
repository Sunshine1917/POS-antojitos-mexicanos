import { useState } from "react";
import { Icons } from "../assets/icons";
import {
  cancelarOrden,
  cobrarOrden,
  obtenerComanda,
  obtenerTicket,
  type ComandaDetalle,
  type EstadoOrden,
  type OrdenAbierta,
  type TicketDetalle,
} from "../api/ordenes";
import { obtenerRolActual } from "../api/auth";
import { ModalCobrarOrden } from "../components/ModalCobrarOrden";
import { ModalComandaCOCINERO } from "../components/ModalComandaCocina";
import { TarjetaOrdenActivas } from "../components/TarjetaOrdenActivas";
import { Colors } from "../constants/Colors";
import { useOrdenesAbiertas } from "../hooks/useOrdenesAbiertas";
import { globalStyles } from "../styles/global-styles";

interface Props {
  onEditarOrden: (comanda: ComandaDetalle) => void;
}

const FICHAS_ESTADO: Array<{
  valor: EstadoOrden;
  etiqueta: string;
  vacio: string;
  rolesPermitidos: string[];
}> = [
    {
      valor: "ABIERTA",
      etiqueta: "Activas",
      vacio: "No hay órdenes activas en este momento.",
      rolesPermitidos: ["ADMINISTRADOR", "MESERO", "COCINERO"],
    },
    {
      valor: "PAGADA",
      etiqueta: "Pagadas",
      vacio: "No hay órdenes pagadas en este momento.",
      rolesPermitidos: ["ADMINISTRADOR", "MESERO"],
    },
    {
      valor: "CANCELADA",
      etiqueta: "Canceladas",
      vacio: "No hay órdenes canceladas en este momento.",
      rolesPermitidos: ["ADMINISTRADOR"],
    },
  ];

export function VistaOrdenesAbiertas({ onEditarOrden }: Props) {
  const rolActual = obtenerRolActual() ?? "";

  const fichasDisponibles = FICHAS_ESTADO.filter((ficha) =>
    ficha.rolesPermitidos.includes(rolActual),
  );

  const [estadoActivo, setEstadoActivo] = useState<EstadoOrden>("ABIERTA");
  const [busqueda, setBusqueda] = useState("");

  const { ordenes, cargando, error, recargar } =
    useOrdenesAbiertas(estadoActivo);

  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [comandaActiva, setComandaActiva] = useState<ComandaDetalle | null>(
    null,
  );
  const [ticketActivo, setTicketActivo] = useState<TicketDetalle | null>(null);
  const [cobrando, setCobrando] = useState(false);
  const [errorCobro, setErrorCobro] = useState<string | null>(null);

  const mensajeVacio =
    FICHAS_ESTADO.find((f) => f.valor === estadoActivo)?.vacio ??
    "No hay órdenes en este momento.";

  const ordenesFiltradas = ordenes.filter((orden) => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return true;
    return (
      orden.NombreCliente.toLowerCase().includes(texto) ||
      String(orden.OrdenID).includes(texto)
    );
  });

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

  return (
    <>
      {/* Buscador por cliente, mesa o folio */}
      <div style={globalStyles.buscadorContenedor}>
        <img src={Icons.lupa} alt="" width={18} height={18} />
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por cliente, mesa o folio..."
          aria-label="Buscar orden"
          style={globalStyles.buscadorInput}
        />
      </div>

      {/* Fichas de estado según el rol */}
      {fichasDisponibles.length > 1 && (
        <div
          role="tablist"
          aria-label="Filtrar órdenes por estado"
          style={globalStyles.categoriasFila}
        >
          {fichasDisponibles.map((ficha) => {
            const activa = estadoActivo === ficha.valor;
            return (
              <button
                key={ficha.valor}
                type="button"
                role="tab"
                aria-selected={activa}
                onClick={() => {
                  setErrorAccion(null);
                  setEstadoActivo(ficha.valor);
                }}
                style={
                  activa
                    ? globalStyles.categoriaPillActiva
                    : globalStyles.categoriaPill
                }
              >
                {ficha.etiqueta}
              </button>
            );
          })}
        </div>
      )}

      {errorAccion && (
        <p role="alert" style={globalStyles.modalErrorTexto}>
          {errorAccion}
        </p>
      )}

      {cargando && (
        <p role="status" style={{ color: Colors.textMuted }}>
          Cargando órdenes...
        </p>
      )}

      {!cargando && error && (
        <div role="alert" style={{ color: Colors.brandPrimary }}>
          <p>No se pudieron cargar las órdenes: {error}</p>
        </div>
      )}

      {!cargando && !error && ordenesFiltradas.length === 0 && (
        <p role="status" style={{ color: Colors.textMuted }}>
          {busqueda.trim()
            ? "No se encontraron órdenes con esa búsqueda."
            : mensajeVacio}
        </p>
      )}

      {!cargando && !error && ordenesFiltradas.length > 0 && (
        <div style={globalStyles.listaOrdenesGrid}>
          {ordenesFiltradas.map((orden, index) => (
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
      )}

      <ModalComandaCOCINERO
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