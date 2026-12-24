import { useState, useEffect, useCallback } from "react";
import {
  obtenerOrdenesAbiertas,
  type EstadoOrden,
  type OrdenAbierta,
} from "../api/ordenes";

export const useOrdenesAbiertas = (estado: EstadoOrden = "ABIERTA") => {
  const [ordenes, setOrdenes] = useState<OrdenAbierta[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const cargarOrdenes = useCallback(async () => {
    setCargando(true);
    try {
      const datos = await obtenerOrdenesAbiertas(estado);
      setOrdenes(datos);
      setError(null);
    } catch (error: unknown) {
      const mensaje =
        error instanceof Error ? error.message : "Error al cargar las ordenes";
      setError(mensaje);
    } finally {
      setCargando(false);
    }
  }, [estado]);

  useEffect(() => {
    cargarOrdenes();
  }, [cargarOrdenes]);

  return { ordenes, cargando, error, recargar: cargarOrdenes };
};