import type { ItemComanda } from "../utils/comandaCalculos";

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
  const response = await fetch(`${API_BASE_URL}/ordenes`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Error al obtener las ordenes abiertas (HTTP ${response.status})`,
    );
  }

  return (await response.json()) as OrdenAbierta[];
}

export async function crearOrden(
    contenido: CrearContenidoOrden
): Promise<OrdenCreadaRespuesta>{
    const response = await fetch(`${API_BASE_URL}/ordenes`,{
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