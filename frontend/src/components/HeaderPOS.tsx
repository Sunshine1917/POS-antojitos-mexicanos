import { useState } from "react";
import { globalStyles } from "../styles/global-styles";

interface Props {
    subtitulo?: string;
    mostrarBotonNueva?: boolean;
    onNuevaOrden?: () => void;
    textoBoton?: string;
}

export const HeaderPOS = ({
    subtitulo = "Ordenes abiertas",
    mostrarBotonNueva = true,
    onNuevaOrden,
    textoBoton = "Nueva",
}: Props) => {
    const [pressed, setPressed] = useState(false);
    const logoUrl = import.meta.env.VITE_LOGO_URL || "/logo-demo.svg";

    return (
        <header style={globalStyles.headerContenedor}>
            <img
                src={logoUrl}
                alt="Antojitos Mexicanos Kari"
                onError={(e) => {
                    e.currentTarget.src = "/logo-demo.svg";
                }}
                style={globalStyles.headerLogo}
            />

            <h1 style={globalStyles.headerPildoraTitulo}>{subtitulo}</h1>

            {mostrarBotonNueva ? (
                <button
                    type="button"
                    onPointerDown={() => setPressed(true)}
                    onPointerUp={() => setPressed(false)}
                    onPointerLeave={() => setPressed(false)}
                    onClick={onNuevaOrden}
                    style={{
                        ...globalStyles.headerBotonNueva,
                        opacity: pressed ? 0.8 : 1,
                        transform: pressed ? "scale(0.97)" : "scale(1)",
                    }}
                >
                    + {textoBoton}
                </button>
            ) : (
                <div style={{ width: "48px" }} aria-hidden="true" />
            )}
        </header>
    );
};