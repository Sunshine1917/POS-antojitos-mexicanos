import { globalStyles } from "../styles/global-styles";


export const CATEGORIAS_MENU = [
    "Todos",
    "Chalupas",
    "Tacos",
    "Tostadas",
    "Tortas",
    "Pozole",
    "Refrescos",
] as const;

export type CategoriaMenu = (typeof CATEGORIAS_MENU) [number];

interface Props{
    categoriaActiva: CategoriaMenu;
    onSeleccionar: (categoria: CategoriaMenu) => void;
}

export function CarruselCategorias({
    categoriaActiva,
    onSeleccionar,
}: Props){
    return(
        <div style={globalStyles.categoriasFila}>
            {CATEGORIAS_MENU.map((categoria)=>{
                const esActiva = categoriaActiva === categoria;

                return(
                    <button
                    key={categoria}
                    type= "button"
                    onClick={()=> onSeleccionar(categoria)}
                        style={
                            esActiva ? globalStyles.categoriaPillActiva : globalStyles.categoriaPill
                        }
                    >
                        {categoria}
                    </button>
                );
            })}
        </div>
    );
}