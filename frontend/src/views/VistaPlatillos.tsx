import { useState } from "react";
import { CarruselCategorias, type CategoriaMenu } from "../components/CarruselCategorias";
import { useMenu, type PlatilloMenu } from "../hooks/useMenu";
import { filtrarPlatillos } from "../utils/filtrarPlatillo";
import { BuscarPlatillos } from "../components/BuscadorPlatillos";
import { Colors } from "../constants/Colors";
import { CatalogoPlatillos } from "../components/CatalogoPlatillos";
import { useComanda } from "../hooks/useComanda";
import { globalStyles } from "../styles/global-styles";
import { BarraOrdenActiva } from "../components/BarrraOrdenActiva";


export function VistaPlatillos() {
    const [categoriaActiva, setCategoriaActiva] = useState<CategoriaMenu>("Todos");
    const [busqueda, setBusqueda] = useState("");

    const {
        platillos,
        cargando: cargandoMenu,
        error: errorMenu,
    } = useMenu();

    const{
        items,
        totalArticulos,
        subtotal,
        agregarRapido,
    } = useComanda();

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
                onSeleccionarPlatillo={(platillo: PlatilloMenu) => console.log("Platillo seleccionado", platillo)}
                onAgregarRapido={agregarRapido}/>
            )}

            <BarraOrdenActiva totalArticulos={totalArticulos}
            subtotal={subtotal}
            onAbrirResumen={() => console.log("Abrir resumen:", items)}/>
        </div>
    );
}