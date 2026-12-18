import sqlite3
from typing import Annotated

from db import get_db
from dependencies import obtener_usuario_actual
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from schemas.auth import TokenRespuesta, UsuarioRespuesta
from security import crear_token_acceso
from servicios.auth_servicios import autenticar_usuario

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenRespuesta, status_code=200)
def login(
    form: Annotated[OAuth2PasswordRequestForm, Depends()],
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
):
    usuario = autenticar_usuario(cursor, form.username, form.password)

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not usuario["Activo"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario desactivado",
        )

    token = crear_token_acceso(usuario_id=usuario["UsuarioID"], rol=usuario["Rol"])
    return {
        "access_token": token,
        "token_type": "bearer",
    }


@router.get("/me", response_model=UsuarioRespuesta, status_code=200)
def leer_usuario_actual(
    usuario_actual: Annotated[dict, Depends(obtener_usuario_actual)],
):
    return usuario_actual