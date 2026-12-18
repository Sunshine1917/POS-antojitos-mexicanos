import sqlite3
from typing import Annotated

from db import get_db
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from servicios.auth_servicios import obtener_usuario_desde_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def obtener_usuario_actual(
    token: Annotated[str, Depends(oauth2_scheme)],
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
) -> dict:
    usuario = obtener_usuario_desde_token(cursor, token)
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido o expirado",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not usuario["Activo"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario desactivado",
        )
    return usuario


def requerir_rol(*roles_permitidos: str):
    def verificador(
        usuario_actual: Annotated[dict, Depends(obtener_usuario_actual)],
    ) -> dict:
        if usuario_actual["Rol"] not in roles_permitidos:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes permisos para realizar esta acción",
            )
        return usuario_actual

    return verificador
