import { obtenerToken } from "./auth";
import type { ItemComanda } from "../utils/comandaCalculos";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

// --- Tipos ---

export type EstadoOrden = "ABIERTA" | "PAGADA" | "CANCELADA";

export interface OrdenAbierta {
  OrdenID: number;
  NombreCliente: string;
  FechaHora: string;
  Total: string | number;
  Estado: EstadoOrden;
}

export interface ContenidoPedido {
  Platillo: number;
  Cantidad: number;
  Modificador: number[];
  Notas: string;
  Contiene: ContenidoPedido[];
}

export interface CrearContenidoOrden {
  NombreCliente: string;
  Platillos: ContenidoPedido[];
}

export interface OrdenCreadaRespuesta {
  Message: string;
  OrdenID: number;
  Total: string;
}

export interface ModificadorDetalle {
  ModificadorID: number;
  Name?: string;
  NombreModificador?: string;
  Cantidad?: number;
  PrecioExtra?: number;
  PrecioExtraHistorico?: number;
}

export interface NodoPlatilloDetalle {
  DetalleID?: number;
  PlatilloID?: number;
  Name?: string;
  NombrePlatillo?: string;
  Cantidad: number;
  PrecioUnitario?: number;
  PrecioTotalPlatillo?: number;
  Notas?: string | null;
  Modificadores: ModificadorDetalle[];
  Contiene: NodoPlatilloDetalle[];
}

export interface ComandaDetalle {
  OrdenID: number;
  FechaPeticion: string;
  NombreCliente: string;
  Platillos: NodoPlatilloDetalle[];
}

export interface TicketDetalle extends ComandaDetalle {
  Total: number | string;
}

// --- Helpers internos ---

function headersConAuth(incluirJson = true): HeadersInit {
  const token = obtenerToken();
  return {
    ...(incluirJson ? { "Content-Type": "application/json" } : {}),
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function manejarRespuesta<T>(
  respuesta: Response,
  mensajePorDefecto: string,
): Promise<T> {
  if (!respuesta.ok) {
    const errorData = await respuesta.json().catch(() => null);
    let mensaje = mensajePorDefecto;

    if (typeof errorData?.detail === "string") {
      mensaje = errorData.detail;
    } else if (Array.isArray(errorData?.detail)) {
      mensaje = errorData.detail
        .map((err: any) => `${err.loc?.slice(1).join(".")}: ${err.msg}`)
        .join(" | ");
    }

    throw new Error(mensaje);
  }
  return (await respuesta.json()) as T;
}

// --- Mapper ---

export function mapearPedido(pedido: ItemComanda): ContenidoPedido {
  return {
    Platillo: pedido.PlatilloID,
    Cantidad: pedido.Cantidad,
    Modificador: pedido.Modificadores.map((mod) => mod.ModificadorID),
    Notas: pedido.Notas.trim(),
    Contiene: pedido.Contiene.map(mapearPedido),
  };
}

// --- Endpoints ---

export async function obtenerOrdenesAbiertas(
  estado: EstadoOrden = "ABIERTA",
): Promise<OrdenAbierta[]> {
  const respuesta = await fetch(
    `${API_BASE_URL}/ordenes?estado=${encodeURIComponent(estado)}`,
    {
      method: "GET",
      headers: headersConAuth(false),
    },
  );
  return manejarRespuesta<OrdenAbierta[]>(
    respuesta,
    "Error al obtener las ordenes",
  );
}

export async function crearOrden(
  contenido: CrearContenidoOrden,
): Promise<OrdenCreadaRespuesta> {
  const respuesta = await fetch(`${API_BASE_URL}/ordenes`, {
    method: "POST",
    headers: headersConAuth(true),
    body: JSON.stringify(contenido),
  });
  return manejarRespuesta<OrdenCreadaRespuesta>(
    respuesta,
    "Error al crear la orden",
  );
}

export async function editarOrden(
  ordenID: number,
  contenido: CrearContenidoOrden,
): Promise<OrdenCreadaRespuesta> {
  const respuesta = await fetch(`${API_BASE_URL}/ordenes/${ordenID}`, {
    method: "PUT",
    headers: headersConAuth(true),
    body: JSON.stringify(contenido),
  });
  return manejarRespuesta<OrdenCreadaRespuesta>(
    respuesta,
    `Error al actualizar orden #${ordenID}`,
  );
}

export async function obtenerComanda(ordenID: number): Promise<ComandaDetalle> {
  const respuesta = await fetch(`${API_BASE_URL}/ordenes/${ordenID}/comanda`, {
    method: "GET",
    headers: headersConAuth(false),
  });
  return manejarRespuesta<ComandaDetalle>(
    respuesta,
    `No se pudo cargar la comanda #${ordenID}`,
  );
}

export async function obtenerTicket(ordenId: number): Promise<TicketDetalle> {
  const respuesta = await fetch(`${API_BASE_URL}/ordenes/${ordenId}/ticket`, {
    method: "GET",
    headers: headersConAuth(false),
  });
  return manejarRespuesta<TicketDetalle>(
    respuesta,
    `No se pudo cargar el ticket #${ordenId}`,
  );
}

export async function cobrarOrden(
  ordenID: number,
): Promise<OrdenCreadaRespuesta> {
  const respuesta = await fetch(`${API_BASE_URL}/ordenes/${ordenID}/cobrar`, {
    method: "POST",
    headers: headersConAuth(false),
  });
  return manejarRespuesta<OrdenCreadaRespuesta>(
    respuesta,
    `Error al cobrar orden #${ordenID}`,
  );
}

export async function cancelarOrden(
  ordenId: number,
): Promise<OrdenCreadaRespuesta> {
  const respuesta = await fetch(`${API_BASE_URL}/ordenes/${ordenId}`, {
    method: "DELETE",
    headers: headersConAuth(false),
  });
  return manejarRespuesta<OrdenCreadaRespuesta>(
    respuesta,
    `Error al cancelar orden #${ordenId}`,
  );
}