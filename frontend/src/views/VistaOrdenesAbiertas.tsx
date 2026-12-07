import { TarjetaOrdenActivas } from "../components/TarjetaOrdenActivas";
import { Colors } from "../constants/Colors";
import { useOrdenesAbiertas } from "../hooks/useOrdenesAbiertas";



export function VistaOrdenesAbiertas() {
    const { ordenes, cargando, error } = useOrdenesAbiertas();

    if (cargando) {
        return (
            <p role="status" style={{ color: Colors.textMuted }}>
                Cargando órdenes abiertas...
            </p>
        );
    }

    if (error) {
        return (
            <div role="alert" style={{ color: Colors.brandPrimary }}>
                <p>No se pudieron cargar las ordenes: {error}</p>
            </div>
        );
    }

    if (ordenes.length === 0) {
        return (
            <p role="status" style={{ color: Colors.textMuted }}>
                No hay órdenes abiertas en este momento
            </p>
        );
    }

    return (
        <div style={{ display: "grid", gap: "1rem" }}>
            {ordenes.map((orden) => (
                <TarjetaOrdenActivas key={orden.OrdenID} orden={orden} />
            ))}
        </div>
    );
}