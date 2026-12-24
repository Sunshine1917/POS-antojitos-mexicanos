import { obtenerToken } from "./auth";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

// --- Tipos ---

export type EstadoOrden = "ABIERTA" | "PAGADA" | "CANCELADA";

export interface OrdenAbierta {
  OrdenID: number;
  NombreCliente: string;
  Total: number;
  Estado: EstadoOrden;
  FechaHora: string;
}

export interface ContenidoPedido {
  Platillo: number;
  Cantidad: number;
  Notas: string;
  Contiene: ContenidoPedido[];
}

export interface CrearContenidoOrden {
  NombreCliente: string;
  Platillos: ContenidoPedido[];
}

export interface RespuestaCrearOrden {
  OrdenID: number;
  Message: string;
}

export interface ComandaDetalle {
  OrdenID: number;
  NombreCliente: string;
  Platillos: Array<{
    PlatilloID: number;
    Nombre: string;
    Cantidad: number;
    Notas?: string | null;
    Modificadores?: Array<{ ModificadorID: number; Nombre: string }>;
  }>;
}

export interface TicketDetalle {
  OrdenID: number;
  NombreCliente: string;
  Total: number;
  Platillos: Array<{
    Nombre: string;
    Cantidad: number;
    PrecioUnitario: number;
    Subtotal: number;
  }>;
}

// --- Helpers internos ---

function headersConAuth(incluirJson = true): HeadersInit {
  const token = obtenerToken();
  return {
    ...(incluirJson ? { "Content-Type": "application/json" } : {}),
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
  return respuesta.json();
}

// --- Mapper de items del carrito/comanda al payload del backend ---

export function mapearPedido(item: {
  PlatilloID: number;
  Cantidad: number;
  Notas?: string;
  Contiene?: any[];
}): ContenidoPedido {
  return {
    Platillo: item.PlatilloID,
    Cantidad: item.Cantidad,
    Notas: (item.Notas ?? "").trim(),
    Contiene: (item.Contiene ?? []).map(mapearPedido),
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
    "No se pudieron cargar las órdenes",
  );
}

export async function crearOrden(
  payload: CrearContenidoOrden,
): Promise<RespuestaCrearOrden> {
  const respuesta = await fetch(`${API_BASE_URL}/ordenes`, {
    method: "POST",
    headers: headersConAuth(true),
    body: JSON.stringify(payload),
  });
  return manejarRespuesta<RespuestaCrearOrden>(
    respuesta,
    "No se pudo crear la orden",
  );
}

export async function editarOrden(
  ordenId: number,
  payload: CrearContenidoOrden,
): Promise<RespuestaCrearOrden> {
  const respuesta = await fetch(`${API_BASE_URL}/ordenes/${ordenId}`, {
    method: "PUT",
    headers: headersConAuth(true),
    body: JSON.stringify(payload),
  });
  return manejarRespuesta<RespuestaCrearOrden>(
    respuesta,
    "No se pudo actualizar la orden",
  );
}

export async function obtenerComanda(ordenId: number): Promise<ComandaDetalle> {
  const respuesta = await fetch(`${API_BASE_URL}/ordenes/${ordenId}/comanda`, {
    method: "GET",
    headers: headersConAuth(false),
  });
  return manejarRespuesta<ComandaDetalle>(
    respuesta,
    "No se pudo cargar la comanda",
  );
}

export async function obtenerTicket(ordenId: number): Promise<TicketDetalle> {
  const respuesta = await fetch(`${API_BASE_URL}/ordenes/${ordenId}/ticket`, {
    method: "GET",
    headers: headersConAuth(false),
  });
  return manejarRespuesta<TicketDetalle>(
    respuesta,
    "No se pudo cargar el ticket",
  );
}

export async function cobrarOrden(
  ordenId: number,
): Promise<{ Message: string }> {
  const respuesta = await fetch(`${API_BASE_URL}/ordenes/${ordenId}/cobrar`, {
    method: "POST",
    headers: headersConAuth(false),
  });
  return manejarRespuesta<{ Message: string }>(
    respuesta,
    "No se pudo cobrar la orden",
  );
}

export async function cancelarOrden(
  ordenId: number,
): Promise<{ Message: string }> {
  const respuesta = await fetch(`${API_BASE_URL}/ordenes/${ordenId}`, {
    method: "DELETE",
    headers: headersConAuth(false),
  });
  return manejarRespuesta<{ Message: string }>(
    respuesta,
    "No se pudo cancelar la orden",
  );
}