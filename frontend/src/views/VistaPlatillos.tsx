import { useState } from "react";
import { CarruselCategorias, type CategoriaMenu } from "../components/CarruselCategorias";
import { useMenu, type PlatilloMenu } from "../hooks/useMenu";
import { filtrarPlatillos } from "../utils/filtrarPlatillo";
import { BuscarPlatillos } from "../components/BuscadorPlatillos";
import { Colors } from "../constants/Colors";
import { CatalogoPlatillos } from "../components/CatalogoPlatillos";


export function VistaPlatillos() {
    const [categoriaActiva, setCategoriaActiva] = useState<CategoriaMenu>("Todos");
    const [busqueda, setBusqueda] = useState("");

    const {
        platillos,
        cargando: cargandoMenu,
        error: errorMenu,
    } = useMenu();

    const platillosFiltrados = filtrarPlatillos(
        platillos,
        categoriaActiva,
        busqueda,
    );

    return (
        <div>
            <BuscarPlatillos valor={busqueda} onCambiar={setBusqueda} />
            <CarruselCategorias
                categoriaActiva={categoriaActiva}
                onSeleccionar={setCategoriaActiva} />

            {cargandoMenu && (<p role="status" style={{ color: Colors.textMuted, marginTop: "16px" }}>
                Cargando catálogo de platillos...
            </p>)}

            {!cargandoMenu && errorMenu && (
                <p role="alert" style={{ color: Colors.brandPrimary, marginTop: "16px" }}>
                    Error al cargar menú: {errorMenu}
                </p>
            )}

            {!cargandoMenu && !errorMenu && ( <CatalogoPlatillos
                platillos={platillosFiltrados}
                onSeleccionarPlatillo={(platillo: PlatilloMenu) => console.log("Platillo seleccionado", platillo)}/>
            )}
        </div>
    );
}