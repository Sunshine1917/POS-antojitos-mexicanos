import { useEffect, useState } from "react";
import { loginStyles as s } from "../styles/login-styles";
import { Colors } from "../constants/Colors";
import { iniciarSesion } from "../api/auth";
import talaveraFooter from "../assets/bienvenida_imagenes/talavera-footer.webp";
import { Icons } from "../assets/icons";

interface Props {
    visible: boolean;
    onLoginExitoso: () => void;
    onCerrar?: () => void;
}

export function VistaLogin({ visible, onLoginExitoso, onCerrar }: Props) {
    const [correo, setCorreo] = useState("");
    const [contrasena, setContrasena] = useState("");
    const [mostrarContrasena, setMostrarContrasena] = useState(false);
    const [pressed, setPressed] = useState(false);
    const [offsetTeclado, setOffsetTeclado] = useState(0);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const vv = window.visualViewport;
        if (!vv) return;

        function actualizarAlturaTeclado() {
            if (!vv) return;
            const alturaOculta = Math.max(
                0,
                window.innerHeight - (vv.height + vv.offsetTop)
            );
            setOffsetTeclado(alturaOculta > 80 ? alturaOculta : 0);
        }

        vv.addEventListener("resize", actualizarAlturaTeclado);
        vv.addEventListener("scroll", actualizarAlturaTeclado);

        return () => {
            vv.removeEventListener("resize", actualizarAlturaTeclado);
            vv.removeEventListener("scroll", actualizarAlturaTeclado);
        };
    }, []);

    function handleCerrar() {
    if (offsetTeclado > 0) {
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }
        return;
    }
    setError(null);
    onCerrar?.();
}

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        console.log("1. Submit disparado", { correo, cargando });
        setError(null);
        setCargando(true);

        try {
            console.log("2. Llamando iniciarSesion...");
            await iniciarSesion(correo, contrasena);
            console.log("3. Login OK, llamando onLoginExitoso");
            onLoginExitoso();
        } catch (err) {
            console.error("4. Error en login:", err);
            setError(
                err instanceof Error ? err.message : "No se pudo iniciar sesión"
            );
        } finally {
            console.log("5. Finally ejecutado");
            setCargando(false);
        }
    }

    const transformStyle = !visible
    ? "translateY(100%)"
    : offsetTeclado > 0
      ? `translateY(-${offsetTeclado + 16}px)`
      : "translateY(0)";

    return (
        <>
            {visible && (
                <div
                    onClick={handleCerrar}
                    aria-hidden="true"
                    style={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 9,
                        backgroundColor: "transparent",
                    }}
                />
            )}

            <div
                style={{
                    ...s.sheetContenedor,
                    transform: transformStyle,
                    pointerEvents: visible ? "auto" : "none",
                }}
                aria-hidden={!visible}
            >
                <img
                    src={talaveraFooter}
                    alt=""
                    aria-hidden="true"
                    style={s.adornoAcompanante}
                />

                <section style={s.tarjeta}>
                    <div style={s.encabezado}>
                        <h2 style={s.titulo}>Bienvenido de vuelta</h2>
                        <p style={s.subtitulo}>Inicia sesión para continuar</p>
                    </div>

                    <form onSubmit={handleSubmit} style={s.formulario}>
                        <div style={s.campoGrupo}>
                            <label htmlFor="login-correo" style={s.label}>
                                Correo
                            </label>
                            <div style={s.inputContenedor}>
                                <img
                                    src={Icons.email}
                                    alt=""
                                    aria-hidden="true"
                                    width={18}
                                    height={18}
                                />
                                <input
                                    id="login-correo"
                                    type="email"
                                    autoCapitalize="none"
                                    autoCorrect="off"
                                    spellCheck={false}
                                    placeholder="usuario@gmail.com"
                                    value={correo}
                                    onChange={(e) => setCorreo(e.target.value)}
                                    required
                                    style={s.input}
                                />
                            </div>
                        </div>

                        <div style={s.campoGrupo}>
                            <label htmlFor="login-contrasena" style={s.label}>
                                Contraseña
                            </label>
                            <div style={s.inputContenedor}>
                                <img
                                    src={Icons.candado}
                                    alt=""
                                    aria-hidden="true"
                                    width={18}
                                    height={18}
                                />
                                <input
                                    id="login-contrasena"
                                    type={mostrarContrasena ? "text" : "password"}
                                    placeholder="introduce tu contraseña"
                                    value={contrasena}
                                    onChange={(e) => setContrasena(e.target.value)}
                                    required
                                    style={s.input}
                                />
                                <button
                                    type="button"
                                    aria-label={mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
                                    onClick={() => setMostrarContrasena((prev) => !prev)}
                                    style={s.botonOjo}
                                >
                                    <img
                                        src={mostrarContrasena ? Icons.ojoAbierto : Icons.ojoCerrado}
                                        alt=""
                                        aria-hidden="true"
                                        width={18}
                                        height={18}
                                    />
                                </button>
                            </div>
                        </div>

                        {error && (
                            <p
                                role="alert"
                                style={{
                                    margin: 0,
                                    fontSize: "13px",
                                    color: Colors.brandPrimary,
                                    textAlign: "center",
                                    fontWeight: 500,
                                }}
                            >
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={cargando}
                            onPointerDown={() => setPressed(true)}
                            onPointerUp={() => setPressed(false)}
                            onPointerLeave={() => setPressed(false)}
                            onMouseDown={(e) => e.preventDefault()}
                            style={{
                                ...s.botonAcceder,
                                opacity: cargando ? 0.65 : pressed ? 0.78 : 1,
                                transform: pressed && !cargando ? "scale(0.96)" : "scale(1)",
                                cursor: cargando ? "not-allowed" : "pointer",
                            }}
                        >
                            {cargando ? "Ingresando..." : "Acceder"}
                        </button>
                    </form>
                </section>

                <div
                    style={{
                        position: "fixed",
                        left: 0,
                        right: 0,
                        bottom: "-400px",
                        height: "400px",
                        backgroundColor: Colors.bgScreen,
                        pointerEvents: "none",
                    }}
                />
            </div>
        </>
    );
}