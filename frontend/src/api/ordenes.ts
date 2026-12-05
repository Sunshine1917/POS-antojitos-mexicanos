export interface OrdenAbierta{
    OrdenID: number;
    NombreCliente: string;
    FechaHora: string;
    Total: string;
}

const API_BASE_URL = (
    import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

export async function obtenerOrdenesAbiertas(): Promise<OrdenAbierta[]> {
    const response = await fetch(`${API_BASE_URL}/ordenes`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },});

    if(!response.ok){
        throw new Error(
            `Error al obtener las ordenes abiertas (HTTP ${response.status})`
        );
    }

    return (await response.json() as OrdenAbierta[])
}