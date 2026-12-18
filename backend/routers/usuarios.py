import sqlite3
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, status
from db import get_db
from dependencies import requerir_rol
from schemas.usuarios import UsuarioCrear, UsuarioRespuesta
from servicios.usuario_servicios import crear_usuario

router = APIRouter(
    prefix="/usuarios",
    tags=["usuarios"],
)


@router.post(
    "",
    response_model=UsuarioRespuesta,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR"))],
)
def registrar_usuario(
    datos: UsuarioCrear,
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
):
    exito = False
    try:
        usuario = crear_usuario(cursor, datos)
        cursor.connection.commit()
        exito = True
        return usuario
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un usuario registrado con ese correo electrónico",
        )
    except sqlite3.Error as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error en la base de datos: {e}",
        )
    finally:
        if not exito:
            cursor.connection.rollback()