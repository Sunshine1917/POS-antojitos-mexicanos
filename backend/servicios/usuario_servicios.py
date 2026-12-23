import datetime as dt
import sqlite3
from schemas.usuarios import UsuarioCrear
from security import hashear_password


def crear_usuario(
    cursor: sqlite3.Cursor,
    datos: UsuarioCrear,
    foto_url: str | None = None,
) -> dict:
    email_normalizado = datos.Email.strip().lower()
    rol_normalizado = datos.Rol.strip().upper()

    rol = cursor.execute(
        "SELECT RolID, Nombre FROM ROL WHERE Nombre = ?;",
        (rol_normalizado,),
    ).fetchone()
    if rol is None:
        raise ValueError(f"El rol '{rol_normalizado}' no existe")

    password_hash = hashear_password(datos.Password)
    ahora = dt.datetime.now(dt.timezone.utc).isoformat()

    cursor.execute(
        """
        INSERT INTO USUARIO (Nombre, Email, PasswordHash, RolID, Activo, FechaCreacion, FotoURL)
        VALUES (?, ?, ?, ?, 1, ?, ?);
        """,
        (
            datos.Nombre.strip(),
            email_normalizado,
            password_hash,
            rol["RolID"],
            ahora,
            foto_url,
        ),
    )
    usuario_id = cursor.lastrowid

    return {
        "UsuarioID": usuario_id,
        "Nombre": datos.Nombre.strip(),
        "Email": email_normalizado,
        "Rol": rol["Nombre"],
        "Activo": 1,
        "FechaCreacion": ahora,
        "FotoURL": foto_url,
    }


def listar_usuarios(cursor: sqlite3.Cursor) -> list[dict]:
    cursor.execute(
        """
        SELECT
            U.UsuarioID,
            U.Nombre,
            U.Email,
            R.Nombre AS Rol,
            U.Activo,
            U.FechaCreacion,
            U.FotoURL
        FROM USUARIO U
        INNER JOIN ROL R ON U.RolID = R.RolID
        ORDER BY U.UsuarioID ASC;
        """
    )
    return [dict(fila) for fila in cursor.fetchall()]


def actualizar_estado_usuario(
    cursor: sqlite3.Cursor, usuario_id: int, activo: bool
) -> dict | None:
    estado_int = 1 if activo else 0
    cursor.execute(
        "UPDATE USUARIO SET Activo = ? WHERE UsuarioID = ?;",
        (estado_int, usuario_id),
    )
    if cursor.rowcount == 0:
        return None

    fila = cursor.execute(
        """
        SELECT
            U.UsuarioID,
            U.Nombre,
            U.Email,
            R.Nombre AS Rol,
            U.Activo,
            U.FechaCreacion,
            U.FotoURL
        FROM USUARIO U
        INNER JOIN ROL R ON U.RolID = R.RolID
        WHERE U.UsuarioID = ?;
        """,
        (usuario_id,),
    ).fetchone()
    return dict(fila)