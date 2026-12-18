import jwt
from security import decodificar_token, verificar_password


def buscar_usuario_por_email(cursor, email: str) -> dict | None:
    cursor.execute(
        """
        SELECT u.UsuarioID, u.Nombre, u.Email, u.PasswordHash, u.Activo, r.Nombre AS Rol
        FROM USUARIO u
        JOIN ROL r ON u.RolID = r.RolID
        WHERE u.Email = ?;
        """,
        (email.strip().lower(),),
    )
    row = cursor.fetchone()
    return dict(row) if row else None


def buscar_usuario_por_id(cursor, usuario_id: int) -> dict | None:
    cursor.execute(
        """
        SELECT u.UsuarioID, u.Nombre, u.Email, u.Activo, r.Nombre AS Rol
        FROM USUARIO u
        JOIN ROL r ON u.RolID = r.RolID
        WHERE u.UsuarioID = ?;
        """,
        (usuario_id,),
    )
    row = cursor.fetchone()
    return dict(row) if row else None

def autenticar_usuario(cursor, email: str, password: str) -> dict | None:
    usuario = buscar_usuario_por_email(cursor, email)
    if not usuario or not verificar_password(password, usuario["PasswordHash"]):
        return None
    return usuario

def obtener_usuario_desde_token(cursor,token:str) -> dict | None:
    try:
        datos = decodificar_token(token)
        usuario_id = datos.get("sub")
        if usuario_id is None:
            return None
        return buscar_usuario_por_id(cursor, int(usuario_id))
    except (jwt.InvalidTokenError, ValueError):
        return None


