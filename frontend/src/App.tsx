import { useState } from "react";
import { obtenerRolActual } from "./api/auth";
import type { ComandaDetalle } from "./api/ordenes";
import { HeaderPOS } from "./components/HeaderPOS";
import { NavInferiorPOS, type VistaPOS } from "./components/NavInferiorPOS";
import { Colors } from "./constants/Colors";
import { VistaBienvenida } from "./views/VistaBienvenida";
import { VistaOrdenesAbiertas } from "./views/VistaOrdenesAbiertas";
import { VistaPlatillos } from "./views/VistaPlatillos";
import { VistaUsuarios } from "./views/VistaUsuarios";

type PantallaApp = "bienvenida" | "login" | "pos";

export function App() {
  const [pantalla, setPantalla] = useState<PantallaApp>("bienvenida");
  const [vistaActiva, setVistaActiva] = useState<VistaPOS>("platillos");
  const [modalUsuarioAbierto, setModalUsuarioAbierto] = useState(false);
  const [ordenEditando, setOrdenEditando] = useState<ComandaDetalle | null>(
    null,
  );

  const rolActual = obtenerRolActual();
  const esCOCINERO = rolActual === "COCINERO";
  const esAdmin = rolActual === "ADMINISTRADOR";
  const vistaVisible: VistaPOS = esCOCINERO
    ? "ordenes"
    : vistaActiva === "trabajadores" && !esAdmin
      ? "ordenes"
      : vistaActiva;

  function iniciarNuevaOrden() {
    if (esCOCINERO) return;
    setOrdenEditando(null);
    setModalUsuarioAbierto(false);
    setVistaActiva("platillos");
  }

  function iniciarEdicionOrden(comanda: ComandaDetalle) {
    if (esCOCINERO) return;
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
        paddingBottom: esCOCINERO ? "2rem" : "8rem",
      }}
    >
      <HeaderPOS
        subtitulo={
          vistaVisible === "ordenes"
            ? "Ordenes abiertas"
            : vistaVisible === "trabajadores"
              ? "Trabajadores"
              : ordenEditando
                ? `Editando #${ordenEditando.OrdenID}`
                : "Platillos"
        }
        textoBoton={vistaVisible === "trabajadores" ? "Nuevo" : "Nueva"}
        onNuevaOrden={() => {
          if (esCOCINERO) return;
          if (vistaVisible === "trabajadores" && esAdmin) {
            setModalUsuarioAbierto(true);
          } else {
            iniciarNuevaOrden();
          }
        }}
      />

      <main
        style={{ maxWidth: "480px", margin: "0 auto", padding: "1.5rem 1rem" }}
      >
        {vistaVisible === "ordenes" ? (
          <VistaOrdenesAbiertas onEditarOrden={iniciarEdicionOrden} />
        ) : vistaVisible === "trabajadores" && esAdmin ? (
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

      {!esCOCINERO && (
        <NavInferiorPOS
          vistaActiva={vistaVisible}
          esAdmin={esAdmin}
          onCambiarVista={(vista) => {
            if (vista === "ordenes") setOrdenEditando(null);
            setModalUsuarioAbierto(false);
            setVistaActiva(vista);
          }}
        />
      )}
    </div>
  );
}

export default App;