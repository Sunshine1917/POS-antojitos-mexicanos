const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export interface PlatilloCatalogo{
    PlatilloID: number;
    Name: string;
    PrecioActual: number;
    ModificadoresPermitidos?: number[];
    Activo: number;
}

export interface ModificadorCatalogo{
    ModificadorID: number;
    Name: string;
    PrecioExtra: number;
}

export function formatearPesos(centavos:number): string{
    return `$${(centavos/100).toFixed(2)}`;
}

export async function obtenerPlatillos(): Promise<PlatilloCatalogo[]>{
    const res = await fetch(`${API_URL}/menu/`);
    if(!res.ok){
        throw new Error(`Error ${res.status}al cargar el menú`);
    }
    const datos: PlatilloCatalogo[] = await res.json();
    return datos.filter((p) => p.Activo === 1);
}

export async function obtenerModificadores(): Promise<ModificadorCatalogo[]>{
    const res = await fetch(`${API_URL}/menu/modificadores`);
    if(!res.ok){
        throw new Error(`Error ${res.status} al cargar modificadores`);
    }
    return res.json()
}