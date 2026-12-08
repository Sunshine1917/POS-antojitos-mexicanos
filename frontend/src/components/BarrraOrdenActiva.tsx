import { globalStyles } from "../styles/global-styles";
import { formatearPesos } from "../api/menu";

interface Props {
    totalArticulos: number;
    subtotal: number;
    onAbrirResumen: () => void;
}

export function BarraOrdenActiva({
    totalArticulos,
    subtotal,
    onAbrirResumen,
}: Props) {
    if (totalArticulos === 0) {
        return null;
    }

    return (
        <button
            type="button"
            style={globalStyles.barraOrdenActual}
            onClick={onAbrirResumen}>
            <div style={globalStyles.tarjetaInfoGrupo}>
                <span style={globalStyles.barraOrdenBadge}>{totalArticulos}</span>
                <span style={globalStyles.barraOrdenTexto}> Ver orden</span>
            </div>
            <span style={globalStyles.barraOrdenTotal}>
                {formatearPesos(subtotal)}
            </span>
        </button>
    );
}