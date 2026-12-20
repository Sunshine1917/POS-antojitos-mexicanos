import type { ItemComanda } from "../utils/comandaCalculos";
import { obtenerToken } from "./auth";

export interface OrdenAbierta {
  OrdenID: number;
  NombreCliente: string;
  FechaHora: string;
  Total: string;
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

export interface ModificadorDetalle{
  ModificadorID: number;
  Name: string;
  PrecioExtra?: number;
}

export interface NodoPlatilloDetalle{
  DetalleID: number;
  PlatilloID: number;
  Name: string;
  Cantidad: number;
  PrecioUnitario?: number;
  PrecioTotalPlatillo?: number;
  Notas: string;
  Modificadores: ModificadorDetalle[];
  Contiene: NodoPlatilloDetalle[];
}

export interface ComandaDetalle{
  OrdenID: number;
  FechaPeticion: string;
  NombreCliente: string;
  Platillos: NodoPlatilloDetalle[];
}

export interface TicketDetalle extends ComandaDetalle{
  Total: number;
}

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

export function mapearPedido(pedido: ItemComanda): ContenidoPedido {
  return {
    Platillo: pedido.PlatilloID,
    Cantidad: pedido.Cantidad,
    Modificador: pedido.Modificadores.map((mod) => mod.ModificadorID),
    Notas: pedido.Notas.trim(),
    Contiene: pedido.Contiene.map(mapearPedido),
  };
}

export async function obtenerOrdenesAbiertas(): Promise<OrdenAbierta[]> {
  const token = obtenerToken()
  const response = await fetch(`${API_BASE_URL}/ordenes`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`,);
  }

  return (await response.json()) as OrdenAbierta[];
}

export async function crearOrden(
    contenido: CrearContenidoOrden
): Promise<OrdenCreadaRespuesta>{
    let response = await fetch(`${API_BASE_URL}/ordenes`,{
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify(contenido),
    });

    if(!response.ok){
    let detalle = `Error al crear la orden (HTTP ${response.status})`;
    try{
        const errorData = await response.json();
        if(typeof errorData?.detail === "string"){
            detalle = errorData.detail;
        } else if (Array.isArray(errorData?.detail) && errorData.detail[0]?.msg){
            detalle = errorData.detail[0].msg;
        }
    }catch{

    }
    throw new Error(detalle);
    }

    return (await response.json()) as OrdenCreadaRespuesta
}

export async function obtenerComanda(ordenID: number): Promise<ComandaDetalle>{
  const response = await fetch(`${API_BASE_URL}/ordenes/${ordenID}/comanda`);
  if(!response.ok){
    throw new Error(`No se pudo cargar la comanda #${ordenID}`);
  }
  return (await response.json()) as ComandaDetalle;
}

export async function obtenerTicket(ordenId: number): Promise<TicketDetalle> {
  const response = await fetch(`${API_BASE_URL}/ordenes/${ordenId}/ticket`);
  if (!response.ok) {
    throw new Error(`No se pudo cargar el ticket #${ordenId}`);
  }
  return response.json();
}

export async function cobrarOrden(ordenID: number): Promise<OrdenCreadaRespuesta>{
  let response = await fetch(`${API_BASE_URL}/ordenes/${ordenID}/cobrar`,{
    method: "POST",
    headers: {Accept: "application/json"},
  });

  if(!response.ok){
    let error = await response.json().catch(() => null);
    throw new Error(error?.detail ?? `Error al cobrar orden #${ordenID}`);
  }
  return (await response.json()) as OrdenCreadaRespuesta;
}

export async function editarOrden(ordenID: number, contenido: CrearContenidoOrden): Promise<OrdenCreadaRespuesta>{
  let response = await fetch(`${API_BASE_URL}/ordenes/${ordenID}`,{
    method: "PUT",
    headers:{
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(contenido),
  });
  if(!response.ok){
    let error = await response.json().catch(() => null);
    throw new Error(error?.detail ?? `Error al actualizar orden #${ordenID}`);
  }
  return (await response.json()) as OrdenCreadaRespuesta;
}

export async function cancelarOrden(
  ordenId: number,
): Promise<OrdenCreadaRespuesta> {
  const response = await fetch(`${API_BASE_URL}/ordenes/${ordenId}`, {
    method: "DELETE",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.detail ?? `Error al cancelar orden #${ordenId}`);
  }
  return (await response.json()) as OrdenCreadaRespuesta;
}