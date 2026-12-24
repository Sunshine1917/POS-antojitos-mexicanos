const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

export interface TokenRespuesta {
  access_token: string;
  token_type: string;
}

export async function iniciarSesion(
  correo: string,
  contrasena: string
): Promise<TokenRespuesta> {
  const formData = new URLSearchParams();
  formData.append("username", correo);
  formData.append("password", contrasena);

  const respuesta = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  });

  if (!respuesta.ok) {
    const errorData = await respuesta.json().catch(() => null);
    throw new Error(errorData?.detail || "Correo o contraseña incorrectos");
  }

  const data: TokenRespuesta = await respuesta.json();
  localStorage.setItem("token", data.access_token);
  return data;
}

export function obtenerToken(): string | null {
  return localStorage.getItem("token");
}

export function obtenerRolActual(): string | null {
  const token = obtenerToken();
  if (!token) return null;

  try {
    const payloadBase64 = token.split(".")[1];
    if (!payloadBase64) return null;
    const base64 = payloadBase64.replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(base64));
    return (json.rol ?? json.Rol ?? json.puesto ?? json.role ?? null)?.toUpperCase() ?? null;
  } catch {
    return null;
  }
}