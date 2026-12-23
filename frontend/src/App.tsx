import { useState } from "react";
import type { ComandaDetalle } from "./api/ordenes";
import { HeaderPOS } from "./components/HeaderPOS";
import { NavInferiorPOS, type VistaPOS } from "./components/NavInferiorPOS";
import { Colors } from "./constants/Colors";
import { VistaBienvenida } from "./views/VistaBienvenida"
import { VistaOrdenesAbiertas } from "./views/VistaOrdenesAbiertas";
import { VistaPlatillos } from "./views/VistaPlatillos";
import { VistaUsuarios } from "./views/VistaUsuarios"

type PantallaApp = "bienvenida" | "login" | "pos";

export function App() {
  const [pantalla, setPantalla] = useState<PantallaApp>("bienvenida");
  const [vistaActiva, setVistaActiva] = useState<VistaPOS>("ordenes");
  const [modalUsuarioAbierto, setModalUsuarioAbierto] = useState(false);
  const [ordenEditando, setOrdenEditando] = useState<ComandaDetalle | null>(
    null,
  );

  function iniciarNuevaOrden() {
    setOrdenEditando(null);
    setModalUsuarioAbierto(false);
    setVistaActiva("platillos");
  }

  function iniciarEdicionOrden(comanda: ComandaDetalle) {
    setOrdenEditando(comanda);
    setVistaActiva("platillos");
  }

  function finalizarEdicion() {
    setOrdenEditando(null);
    setVistaActiva("ordenes");
  }

  // 1. Pantalla de Bienvenida
  if (pantalla === "bienvenida") {
    return <VistaBienvenida onIniciarSesion={() => setPantalla("pos")} />;
  }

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
          vistaActiva === "ordenes"
            ? "Ordenes abiertas"
            : vistaActiva === "trabajadores"
              ? "Trabajadores"
              : ordenEditando
                ? `Editando #${ordenEditando.OrdenID}`
                : "Platillos"
        }
        textoBoton={vistaActiva === "trabajadores" ? "Nuevo" : "Nueva"}
        onNuevaOrden={() => {
          if (vistaActiva === "trabajadores") {
            setModalUsuarioAbierto(true);
          } else {
            iniciarNuevaOrden();
          }
        }}
      />

      <main
        style={{ maxWidth: "480px", margin: "0 auto", padding: "1.5rem 1rem" }}
      >
        {vistaActiva === "ordenes" ? (
          <VistaOrdenesAbiertas onEditarOrden={iniciarEdicionOrden} />
        ) : vistaActiva === "trabajadores" ? (
          <VistaUsuarios
            modalAbierto={modalUsuarioAbierto}
            onCerrarModal={() => setModalUsuarioAbierto(false)}
          />
        ) : (
          <VistaPlatillos
            ordenEditando={ordenEditando}
            onCancelarEdicion={finalizarEdicion}
            onEdicionGuardada={finalizarEdicion}
          />
        )}
      </main>

      <NavInferiorPOS
        vistaActiva={vistaActiva}
        onCambiarVista={(vista) => {
          if (vista === "ordenes") setOrdenEditando(null);
          setModalUsuarioAbierto(false);
          setVistaActiva(vista);
        }}
      />
    </div>
  );
}

export default App;