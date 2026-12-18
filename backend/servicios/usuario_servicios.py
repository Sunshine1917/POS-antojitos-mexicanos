import datetime as dt
import sqlite3
from schemas.usuarios import UsuarioCrear
from security import hashear_password


def crear_usuario(cursor: sqlite3.Cursor, datos: UsuarioCrear) -> dict:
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
        INSERT INTO USUARIO (Nombre, Email, PasswordHash, RolID, Activo, FechaCreacion)
        VALUES (?, ?, ?, ?, 1, ?);
        """,
        (datos.Nombre.strip(), email_normalizado, password_hash, rol["RolID"], ahora),
    )
    usuario_id = cursor.lastrowid

    return {
        "UsuarioID": usuario_id,
        "Nombre": datos.Nombre.strip(),
        "Email": email_normalizado,
        "Rol": rol["Nombre"],
        "Activo": 1,
        "FechaCreacion": ahora,
    }