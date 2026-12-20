import { useState } from "react";
import heroBienvenida from "../assets/bienvenida_imagenes/hero-bienvenida.webp";
import talaveraFooter from "../assets/bienvenida_imagenes/talavera-footer.webp";
import { bienvenidaStyles as s } from "../styles/bienvenida-styles";
import { Icons } from "../assets/icons";
import { VistaLogin } from "./VistaLogin";

interface Props {
    onIniciarSesion: () => void;
}

export function VistaBienvenida({ onIniciarSesion }: Props) {
    const [mostrarLogin, setMostrarLogin] = useState(false);
    const [botonPresionado, setBotonPresionado] = useState(false);

    return (
        <main style={s.pantalla} className="bienvenida-pantalla-ios">
            <div
                style={{
                    ...s.heroContenedor,
                    cursor: mostrarLogin ? "pointer" : "default",
                }}
                className="bienvenida-hero-ios"
                onClick={() => {
                    if (mostrarLogin) {
                        setMostrarLogin(false);
                    }
                }}
            >
                <img
                    src={heroBienvenida}
                    alt="Antojitos Mexicanos Kari"
                    style={s.heroImagen}
                    className="bienvenida-hero-img-ios"
                />
                <div style={s.heroDegradado} />
            </div>

            <section
                style={{
                    ...s.contenido,
                    opacity: mostrarLogin ? 0 : 1,
                    transition: "opacity 0.25s ease",
                    pointerEvents: mostrarLogin ? "none" : "auto",
                }}
            >
                <div style={s.bloqueTextos}>
                    <div style={s.badge}>
                        <img
                            src={Icons.cubiertos}
                            alt=""
                            aria-hidden="true"
                            width={14}
                            height={14}
                        />
                        <span>Auténtica Comida Mexicana</span>
                    </div>

                    <h1 style={s.titulo}>
                        Detrás de cada gran sabor
                        <br />
                        hay un gran equipo
                    </h1>

                    <p style={s.subtitulo}>
                        El sabor de nuestra tradición comienza con el esfuerzo de todos.
                    </p>
                </div>

                <div style={s.filaAccion}>
                    <button
                        type="button"
                        onPointerDown={() => setBotonPresionado(true)}
                        onPointerUp={() => setBotonPresionado(false)}
                        onPointerLeave={() => setBotonPresionado(false)}
                        onClick={() => setMostrarLogin(true)}
                        style={{
                            ...s.botonIniciar,
                            opacity: botonPresionado ? 0.72 : 1,
                            transform: botonPresionado ? "scale(0.94)" : "scale(1)",
                        }}
                    >
                        <span>Iniciar sesión</span>
                        <span aria-hidden="true">→</span>
                    </button>
                </div>
            </section>

            <img
                src={talaveraFooter}
                alt=""
                aria-hidden="true"
                style={{
                    ...s.adornoInferior,
                    opacity: mostrarLogin ? 0 : 1,
                    transition: "opacity 0.15s ease",
                }}
                className="bienvenida-adorno-ios"
            />

            <VistaLogin
                visible={mostrarLogin}
                onLoginExitoso={onIniciarSesion}
                onCerrar={() => setMostrarLogin(false)}
            />
        </main>
    );
}