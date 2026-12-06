import type { CSSProperties } from "react";
import { Colors } from "../constants/Colors";
import { useState } from "react";
import { globalStyles } from "../styles/global-styles";


type VarianteBoton = "amarillo" | "blanco" | "rojo";

interface Props {
    label: string;
    icon: string;
    altIcon?: string;
    variante?: VarianteBoton;
    onPress?: () => void;
}

const estilosPorVariante: Record<VarianteBoton, CSSProperties> = {
    amarillo: {
        backgroundColor: Colors.brandAccent,
        color: Colors.talaveraBlue,
        border: "none"
    },
    blanco: {
        backgroundColor: Colors.bgCard,
        color: Colors.talaveraBlue,
        border: `1.5px solid ${Colors.talaveraBlue}`,
    },
    rojo: {
        backgroundColor: Colors.brandPrimary,
        color: Colors.textLight,
        border: "none",
    },
};

export const BotonAccionPOS = ({
    label,
    icon,
    altIcon = "",
    variante = "amarillo",
    onPress,
}: Props) => {
    const [pressed, setPressed] = useState(false);
    const varianteSytle = estilosPorVariante[variante];

    return (
        <button
            type="button"
            onPointerDown={() => setPressed(true)}
            onPointerUp={() => setPressed(false)}
            onPointerLeave={() => setPressed(false)}
            onClick={onPress}
            style={{
                ...globalStyles.botonAccionBase,
                ...varianteSytle,
                opacity: pressed ? 0.7 : 1,
                transform: pressed ? "scale(0.97)" : "scale(1)",
            }}
        >
            <span>{label}</span>
            <img src={icon} alt={altIcon} width={24} height={24} />
        </button>
    )
}