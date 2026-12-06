import { useState } from "react";
import { Colors } from "./constants/Colors";
import { useOrdenesAbiertas } from "./hooks/useOrdenesAbiertas";
import { HeaderPOS } from "./components/HeaderPOS";
import { TarjetaOrdenActivas } from "./components/TarjetaOrdenActivas";
import { NavInferiorPOS, type VistaPOS } from "./components/NavInferiorPOS";

export function App() {
  const [vistaActiva, setVistaActiva] = useState<VistaPOS>("ordenes");
  const { ordenes, cargando, error } = useOrdenesAbiertas();

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: Colors.bgScreen,
        paddingBottom: "8rem",
      }}
    >
      <HeaderPOS
        subtitulo={
          vistaActiva === "ordenes" ? "Ordenes abiertas" : "Platillos"
        }
        onNuevaOrden={() => setVistaActiva("platillos")}
      />

      <main style={{ maxWidth: "480px", margin: "0 auto", padding: "1.5rem 1rem" }}>
        {vistaActiva === "ordenes" ? (
          <>
            {cargando && (
              <p role="status" style={{ color: Colors.textMuted }}>
                Cargando órdenes abiertas...
              </p>
            )}

            {!cargando && error && (
              <div role="alert" style={{ color: Colors.brandPrimary }}>
                <p>No se pudieron cargar las órdenes: {error}</p>
              </div>
            )}

            {!cargando && !error && ordenes.length === 0 && (
              <p role="status" style={{ color: Colors.textMuted }}>
                No hay órdenes abiertas en este momento.
              </p>
            )}

            {!cargando && !error && ordenes.length > 0 && (
              <div style={{ display: "grid", gap: "1rem" }}>
                {ordenes.map((orden) => (
                  <TarjetaOrdenActivas key={orden.OrdenID} orden={orden} />
                ))}
              </div>
            )}
          </>
        ) : (
          <p style={{ textAlign: "center", color: Colors.textMuted }}>
            Catálogo de platillos (próximo paso)
          </p>
        )}
      </main>

      <NavInferiorPOS
        vistaActiva={vistaActiva}
        onCambiarVista={setVistaActiva}
      />
    </div>
  );
}

export default App;