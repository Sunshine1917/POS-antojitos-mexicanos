import { Icons } from "../assets/icons";
import { globalStyles } from "../styles/global-styles";


interface Props{
    valor: string;
    onCambiar: (nuevoTexto: string) => void;
}

export function BuscarPlatillos({
    valor,
    onCambiar,
}: Props){
    return(
        <div style={globalStyles.buscadorContenedor}>
            <img src={Icons.lupa} alt="lupa" width={15} height={15} />
            <input type="text" placeholder="Buscar antojito ..."
            value={valor}
            onChange={(e) => onCambiar(e.target.value)}
            style={globalStyles.buscadorInput} />
            {valor.length > 0 &&(
                <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => onCambiar("")}
                style={{
                    border: "none",
                    background: "transparent",
                    fontSize: "16px",
                    cursor: "pointer",
                    padding:"0 4px"
                }}
                >
                    x
                </button>
            )}
        </div>
    )
}