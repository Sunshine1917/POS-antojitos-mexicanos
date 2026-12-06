import { useState, useEffect } from "react";
import { obtenerOrdenesAbiertas, type OrdenAbierta } from "../api/ordenes";

export const useOrdenesAbiertas = () => {
  const [ordenes, setOrdenes] = useState<OrdenAbierta[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    obtenerOrdenesAbiertas()
      .then((datos) => {
        if (activo) {
          setOrdenes(datos);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (activo) {
          const mensaje =
            err instanceof Error ? err.message : "Error al cargar las ordenes";
          setError(mensaje);
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false);
        }
      });

    return () => {
      activo = false;
    };
  }, []);
  return { ordenes, cargando, error };
};
