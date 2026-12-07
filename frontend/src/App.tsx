import { useState } from "react";
import { Colors } from "./constants/Colors";
import { useOrdenesAbiertas } from "./hooks/useOrdenesAbiertas";
import { useMenu, type PlatilloMenu } from "./hooks/useMenu";
import { HeaderPOS } from "./components/HeaderPOS";
import { TarjetaOrdenActivas } from "./components/TarjetaOrdenActivas";
import { NavInferiorPOS, type VistaPOS } from "./components/NavInferiorPOS";
import {
  CarruselCategorias,
  type CategoriaMenu,
} from "./components/CarruselCategorias";
import { BuscarPlatillos } from "./components/BuscadorPlatillos";
import { CatalogoPlatillos } from "./components/CatalogoPlatillos";

export function App() {
  const [vistaActiva, setVistaActiva] = useState<VistaPOS>("ordenes");
  const [categoriaActiva, setCategoriaActiva] =
    useState<CategoriaMenu>("Todos");
  const [busqueda, setBusqueda] = useState("");

  const { ordenes, cargando, error } = useOrdenesAbiertas();
  const {
    platillos,
    cargando: cargandoMenu,
    error: errorMenu,
  } = useMenu();

  const platillosFiltrados = platillos.filter((p) => {
    const nombre = p.Name.toLowerCase();
    const coincideTexto = nombre.includes(busqueda.trim().toLowerCase());
    if (!coincideTexto) return false;

    if (categoriaActiva === "Todos") return true;
    if (categoriaActiva === "Tortas") return nombre.includes("torta");
    if (categoriaActiva === "Chalupas")
      return nombre.includes("chalupa") && !nombre.includes("torta");
    if (categoriaActiva === "Tacos") return nombre.includes("taco");
    if (categoriaActiva === "Tostadas") return nombre.includes("tostada");
    if (categoriaActiva === "Pozole") return nombre.includes("pozole");
    if (categoriaActiva === "Refrescos")
      return nombre.includes("refresco") || nombre.includes("agua");

    return true;
  });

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
          <div>
            <BuscarPlatillos valor={busqueda} onCambiar={setBusqueda} />

            <CarruselCategorias
              categoriaActiva={categoriaActiva}
              onSeleccionar={setCategoriaActiva}
            />

            {cargandoMenu && (
              <p
                role="status"
                style={{ color: Colors.textMuted, marginTop: "16px" }}
              >
                Cargando catálogo de platillos...
              </p>
            )}

            {!cargandoMenu && errorMenu && (
              <p
                role="alert"
                style={{ color: Colors.brandPrimary, marginTop: "16px" }}
              >
                Error al cargar menú: {errorMenu}
              </p>
            )}

            {!cargandoMenu && !errorMenu && (
              <CatalogoPlatillos
                platillos={platillosFiltrados}
                onSeleccionarPlatillo={(platillo: PlatilloMenu) =>
                  console.log("Platillo seleccionado:", platillo)
                }
              />
            )}
          </div>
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