import { useEffect, useRef, useState } from "react";
import { Icons } from "../assets/icons";
import { globalStyles } from "../styles/global-styles";
import { usuariosStyles } from "../styles/users-styles";
import { Colors } from "../constants/Colors";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

interface Usuario {
    UsuarioID: number;
    Nombre: string;
    Email: string;
    Rol: string;
    Activo: number;
    FechaCreacion: string;
    FotoURL: string | null;
}

type FiltroPuesto = "todos" | "meseros" | "cocineros";

interface Props {
    modalAbierto: boolean;
    onCerrarModal: () => void;
}
function comprimirImagen(file: File): Promise<{ file: File; previewUrl: string }> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const urlTemporal = URL.createObjectURL(file);

        img.onload = () => {
            const MAX_SIZE = 200;
            let { width, height } = img;

            if (width > height && width > MAX_SIZE) {
                height = Math.round((height * MAX_SIZE) / width);
                width = MAX_SIZE;
            } else if (height > MAX_SIZE) {
                width = Math.round((width * MAX_SIZE) / height);
                height = MAX_SIZE;
            }

            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            if (!ctx) return reject(new Error("No se pudo procesar la imagen"));

            ctx.drawImage(img, 0, 0, width, height);
            URL.revokeObjectURL(urlTemporal);

            canvas.toBlob(
                (blob) => {
                    if (!blob) return reject(new Error("Error al comprimir"));
                    const archivoLigero = new File([blob], "avatar.webp", {
                        type: "image/webp",
                    });
                    const previewUrl = URL.createObjectURL(blob);
                    resolve({ file: archivoLigero, previewUrl });
                },
                "image/webp",
                0.75
            );
        };

        img.onerror = () => reject(new Error("No se pudo leer la imagen"));
        img.src = urlTemporal;
    });
}

export function VistaUsuarios({ modalAbierto, onCerrarModal }: Props) {
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [cargandoLista, setCargandoLista] = useState(true);
    const [busqueda, setBusqueda] = useState("");
    const [puesto, setPuesto] = useState<FiltroPuesto>("todos");

    const [nombre, setNombre] = useState("");
    const [rolNuevo, setRolNuevo] = useState("mesero");
    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("");
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [fotoPreview, setFotoPreview] = useState<string | null>(null);
    const [fotoArchivo, setFotoArchivo] = useState<File | null>(null);
    const [errorForm, setErrorForm] = useState<string | null>(null);
    const [guardando, setGuardando] = useState(false);

    const inputFotoRef = useRef<HTMLInputElement>(null);
    async function manejarSeleccionFoto(e: React.ChangeEvent<HTMLInputElement>) {
        const archivo = e.target.files?.[0];
        if (!archivo) return;

        try {
            const { file, previewUrl } = await comprimirImagen(archivo);
            setFotoArchivo(file);
            setFotoPreview(previewUrl);
        } catch (err) {
            console.error("Error al procesar la foto:", err);
        }
    }

    async function cargarUsuarios() {
    setCargandoLista(true);
    try {
        const token = localStorage.getItem("token");

        const res = await fetch(`${API_BASE_URL}/usuarios`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (!res.ok) {
            const errData = await res.json().catch(() => null);
            throw new Error(errData?.detail || `Error ${res.status}`);
        }

        const data: Usuario[] = await res.json();
        setUsuarios(data);
    } catch (err) {
        console.error("Error al cargar usuarios:", err);
    } finally {
        setCargandoLista(false);
    }
}

    useEffect(() => {
        cargarUsuarios();
    }, []);

    async function manejarRegistrar() {
        const nombreLimpio = nombre.trim();
        const correoLimpio = correo.trim();
        const passwordLimpia = password.trim();

        if (!nombreLimpio) {
            setErrorForm("Por favor ingresa el nombre completo.");
            return;
        }

        if (!correoLimpio || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
            setErrorForm("Por favor ingresa un correo electrónico válido.");
            return;
        }

        // Tu schema UsuarioCrear pide min_length=8
        if (passwordLimpia.length < 8) {
            setErrorForm("La contraseña debe tener al menos 8 caracteres.");
            return;
        }

        setErrorForm(null);
        setGuardando(true);

        try {
            const formData = new FormData();
            formData.append("nombre", nombreLimpio);
            formData.append("rol", rolNuevo);
            formData.append("correo", correoLimpio);
            formData.append("password", passwordLimpia);

            if (fotoArchivo) {
                formData.append("foto", fotoArchivo);
            }

            const token = localStorage.getItem("token");
            const respuesta = await fetch(`${API_BASE_URL}/usuarios`, {
                method: "POST",
                headers: token ? { Authorization: `Bearer ${token}` } : {},
                body: formData,
            });

            const data = await respuesta.json();

            if (!respuesta.ok) {
                const mensaje =
                    typeof data.detail === "string"
                        ? data.detail
                        : "Revisa los datos ingresados.";
                setErrorForm(mensaje);
                return;
            }

            // Agregamos el usuario recién creado a la lista al instante
            setUsuarios((prev) => [...prev, data]);

            // Limpiar formulario y cerrar modal
            setNombre("");
            setRolNuevo("mesero");
            setCorreo("");
            setPassword("");
            setFotoPreview(null);
            setFotoArchivo(null);
            onCerrarModal();
        } catch (err) {
            console.error("Error de red:", err);
            setErrorForm("No se pudo conectar con el servidor.");
        } finally {
            setGuardando(false);
        }
    }

    const usuariosFiltrados = usuarios.filter((usuario) => {
        const texto = busqueda.trim().toLowerCase();
        const coincideTexto =
            usuario.Nombre.toLowerCase().includes(texto) ||
            usuario.Rol.toLowerCase().includes(texto);

        const rolMin = usuario.Rol.toLowerCase();
        const coincidePuesto =
            puesto === "todos" ||
            (puesto === "meseros" && rolMin.startsWith("meser")) ||
            (puesto === "cocineros" && rolMin.startsWith("cocin"));

        return coincideTexto && coincidePuesto;
    });

    return (
        <>
            <main>
                <div style={globalStyles.buscadorContenedor}>
                    <img src={Icons.lupa} alt="" width={18} height={18} />
                    <input
                        type="text"
                        placeholder="Buscar trabajador..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        style={globalStyles.buscadorInput}
                    />
                </div>

                <div style={globalStyles.categoriasFila}>
                    <button
                        type="button"
                        onClick={() => setPuesto("todos")}
                        style={
                            puesto === "todos"
                                ? globalStyles.categoriaPillActiva
                                : globalStyles.categoriaPill
                        }
                    >
                        Todos
                    </button>

                    <button
                        type="button"
                        onClick={() => setPuesto("meseros")}
                        style={
                            puesto === "meseros"
                                ? globalStyles.categoriaPillActiva
                                : globalStyles.categoriaPill
                        }
                    >
                        Meseros
                    </button>

                    <button
                        type="button"
                        onClick={() => setPuesto("cocineros")}
                        style={
                            puesto === "cocineros"
                                ? globalStyles.categoriaPillActiva
                                : globalStyles.categoriaPill
                        }
                    >
                        Cocineros
                    </button>
                </div>

                <section style={usuariosStyles.listaUsuarios}>
                    {cargandoLista ? (
                        <p style={globalStyles.catalogoVacio}> Cargando trabajadores...</p>) :
                        usuariosFiltrados.length === 0 ? (
                            <p style={globalStyles.catalogoVacio}>
                                No se encontraron trabajadores con "{busqueda}".
                            </p>
                        ) : (
                            usuariosFiltrados.map((usuario) => (
                                <article key={usuario.UsuarioID} style={usuariosStyles.tarjetaUsuario}>
                                    <div style={usuariosStyles.usuarioInfoGrupo}>
                                        <img
                                            src={
                                                usuario.FotoURL
                                                    ? `${API_BASE_URL}${usuario.FotoURL}`
                                                    : Icons.btnFotoUsuario
                                            }
                                            alt={usuario.Nombre}
                                            style={{
                                                ...usuariosStyles.usuarioAvatar,
                                                objectFit: "cover",
                                            }}
                                        />
                                        <div style={usuariosStyles.usuarioTextos}>
                                            <p style={usuariosStyles.usuarioNombre}>{usuario.Nombre}</p>
                                            <p style={usuariosStyles.usuarioRol}>{usuario.Rol}</p>
                                        </div>
                                    </div>

                                    <span style={usuariosStyles.badgeEstadoActivo}>
                                        {usuario.Activo === 1 ? "Activo" : "Inactivo"}
                                    </span>
                                </article>
                            ))
                        )}
                </section>

                {modalAbierto && (
                    <div
                        style={globalStyles.modalOverlay}
                        onClick={onCerrarModal}
                    >
                        <div
                            style={globalStyles.modalContenedorScroll}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div style={{ textAlign: "center" }}>
                                <input
                                    ref={inputFotoRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={manejarSeleccionFoto}
                                    style={{ display: "none" }}
                                />

                                <button
                                    type="button"
                                    onClick={() => inputFotoRef.current?.click()}
                                    style={{
                                        border: "none",
                                        background: "transparent",
                                        cursor: "pointer",
                                        padding: 0,
                                    }}
                                >
                                    <img
                                        src={fotoPreview || Icons.btnFotoUsuario}
                                        alt="Seleccionar foto de perfil"
                                        width={68}
                                        height={68}
                                        style={{
                                            borderRadius: "50%",
                                            objectFit: "cover",
                                        }}
                                    />
                                </button>

                                <h2 style={globalStyles.modalTitulo}>Crear usuario</h2>
                                <p style={{ margin: "4px 0 0", color: Colors.textMuted, fontSize: "11pt" }}>
                                    Completa los datos del nuevo trabajador
                                </p>
                            </div>

                            <div style={usuariosStyles.formCampoGrupo}>
                                <label style={usuariosStyles.formLabel}>Nombre completo</label>
                                <div style={usuariosStyles.formInputCaja}>
                                    <img src={Icons.btnTrabajadores} alt="" width={24} height={24} />
                                    <input
                                        type="text"
                                        placeholder="Juan Perez Sanchez"
                                        value={nombre}
                                        onChange={(e) => setNombre(e.target.value)}
                                        style={globalStyles.buscadorInput}
                                    />
                                </div>
                            </div>

                            <div style={usuariosStyles.formCampoGrupo}>
                                <label style={usuariosStyles.formLabel}>Puesto</label>
                                <div style={usuariosStyles.formInputCaja}>
                                    <img src={Icons.puesto} alt="" width={24} height={24} />
                                    <select
                                        value={rolNuevo}
                                        onChange={(e) => setRolNuevo(e.target.value)}
                                        style={{ ...globalStyles.buscadorInput, appearance: "none" }}
                                    >
                                        <option value="cocinero">Cocinero</option>
                                        <option value="mesero">Mesero</option>
                                        <option value="admin">Administrador</option>
                                    </select>
                                    <img src={Icons.opciones} alt="" width={24} height={24} />
                                </div>
                            </div>

                            <div style={usuariosStyles.formCampoGrupo}>
                                <label style={usuariosStyles.formLabel}>Correo</label>
                                <div style={usuariosStyles.formInputCaja}>
                                    <img src={Icons.email} alt="" width={24} height={24} />
                                    <input
                                        type="email"
                                        placeholder="usuario@gmail.com"
                                        value={correo}
                                        onChange={(e) => setCorreo(e.target.value)}
                                        style={globalStyles.buscadorInput}
                                    />
                                </div>
                            </div>

                            <div style={usuariosStyles.formCampoGrupo}>
                                <label style={usuariosStyles.formLabel}>Contraseña</label>
                                <div style={usuariosStyles.formInputCaja}>
                                    <img src={Icons.candado} alt="" width={24} height={24} />
                                    <input
                                        type={mostrarPassword ? "text" : "password"}
                                        placeholder="introduce tu contraseña"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        style={globalStyles.buscadorInput}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setMostrarPassword(!mostrarPassword)}
                                        style={{
                                            border: "none",
                                            background: "transparent",
                                            cursor: "pointer",
                                            padding: 0,
                                            display: "flex",
                                        }}
                                    >
                                        <img
                                            src={mostrarPassword ? Icons.ojoAbierto : Icons.ojoCerrado}
                                            alt="Mostrar u ocultar contraseña"
                                            width={24}
                                            height={24}
                                        />
                                    </button>
                                </div>
                            </div>

                            {errorForm && (
                                <p
                                    style={usuariosStyles.errores}
                                >
                                    {errorForm}
                                </p>
                            )}

                            <button
                                type="button"
                                onClick={manejarRegistrar}
                                disabled={guardando}
                                style={{
                                    ...globalStyles.modalBotonConfirmar,
                                    opacity: guardando ? 0.7 : 1,
                                    cursor: guardando ? "not-allowed" : "pointer",
                                }}
                            >
                                {guardando ? "Registrando..." : "Registrar"}
                            </button>
                        </div>
                    </div>
                )}
            </main>
        </>
    );
}