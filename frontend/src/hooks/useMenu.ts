import { useEffect, useState } from "react";
import {
  obtenerModificadores,
  obtenerPlatillos,
  type ModificadorCatalogo,
  type PlatilloCatalogo,
} from "../api/menu";

export type PlatilloMenu = PlatilloCatalogo;

export function useMenu() {
  const [platillos, setPlatillos] = useState<PlatilloMenu[]>([]);
  const [modificadores, setModificadores] = useState<ModificadorCatalogo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;

    async function cargarMenu() {
      try {
        setCargando(true);
        setError(null);
        const [listaPlatillos, listaModificadores] = await Promise.all([
          obtenerPlatillos(),
          obtenerModificadores(),
        ]);

        if (!cancelado) {
          setPlatillos(listaPlatillos);
          setModificadores(listaModificadores);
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

  return { platillos, modificadores, cargando, error };
}