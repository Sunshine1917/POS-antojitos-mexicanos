import type { CategoriaMenu } from "../components/CarruselCategorias";
import type { PlatilloMenu } from "../hooks/useMenu";


const REGLAS_CATEGORIA: Record<Exclude<CategoriaMenu, "Todos">,
(nombre: string) => boolean > = {
    Tortas: (nombre) => nombre.includes("torta"),
    Chalupas: (nombre) => nombre.includes("chalupa") && !nombre.includes("torta"),
    Tacos: (nombre) => nombre.includes("taco"),
    Tostadas: (nombre) => nombre.includes("tostada"),
    Pozole: (nombre) => nombre.includes("pozole"),
    Refrescos: (nombre) => nombre.includes("refresco") || nombre.includes("agua"),
};

export function filtrarPlatillos(
    platillos: PlatilloMenu[],
    categoria: CategoriaMenu,
    busqueda: string,
): PlatilloMenu[]{
    let termino = busqueda.trim().toLocaleLowerCase();

    return platillos.filter((platillo) =>{
        let nombre = platillo.Name.toLowerCase();

        if(termino && !nombre.includes(termino)){
            return false;
        }

        if (categoria === "Todos"){
            return true;
        }

        const cumpleCategoria = REGLAS_CATEGORIA[categoria];
        return cumpleCategoria ? cumpleCategoria(nombre) : true;
    })
}