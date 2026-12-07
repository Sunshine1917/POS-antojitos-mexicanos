import { useEffect, useState } from "react";

export interface PlatilloMenu {
  PlatilloID: number;
  Name: string;
  PrecioActual: number | string;
  Activo: number;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export function useMenu() {
  const [platillos, setPlatillos] = useState<PlatilloMenu[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;

    async function cargarMenu() {
      try {
        setCargando(true);
        setError(null);
        const resp = await fetch(`${API_URL}/menu/`);
        if (!resp.ok) {
          throw new Error(`Error HTTP ${resp.status}`);
        }
        const datos: PlatilloMenu[] = await resp.json();
        if (!cancelado) {
          setPlatillos(datos.filter((item) => item.Activo === 1));
        }
      } catch (err) {
        if (!cancelado) {
          setError(
            err instanceof Error ? err.message : "No se pudo cargar el menú",
          );
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
        }
      }
    }

    cargarMenu();
    return () => {
      cancelado = true;
    };
  }, []);
  return { platillos, cargando, error };
}
