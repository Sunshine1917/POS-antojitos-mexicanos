import { useState } from "react";
import { Colors } from "./constants/Colors";
import { HeaderPOS } from "./components/HeaderPOS";
import { NavInferiorPOS, type VistaPOS } from "./components/NavInferiorPOS";
import { VistaOrdenesAbiertas } from "./views/VistaOrdenesAbiertas";
import { VistaPlatillos } from "./views/VistaPlatillos";

export function App() {
  const [vistaActiva, setVistaActiva] = useState<VistaPOS>("ordenes");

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

      <main
        style={{ maxWidth: "480px", margin: "0 auto", padding: "1.5rem 1rem" }}
      >
        {vistaActiva === "ordenes" ? (
          <VistaOrdenesAbiertas />
        ) : (
          <VistaPlatillos />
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