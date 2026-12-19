import sqlite3
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, status
from db import get_db
from dependencies import requerir_rol
from schemas.usuarios import UsuarioCrear, UsuarioRespuesta, UsuarioEstadoActualizar
from servicios.usuario_servicios import crear_usuario, actualizar_estado_usuario, listar_usuarios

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

@router.get(
    "",
    response_model=list[UsuarioRespuesta],
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR"))],
)
def obtener_usuarios(cursor: Annotated[sqlite3.Cursor, Depends(get_db)]):
    return listar_usuarios(cursor)


@router.patch(
    "/{usuario_id}/estado",
    response_model=UsuarioRespuesta,
    status_code=status.HTTP_200_OK,
)
def cambiar_estado_usuario(
    usuario_id: int,
    datos: UsuarioEstadoActualizar,
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
    usuario_actual: Annotated[dict, Depends(requerir_rol("ADMINISTRADOR"))],
):
    if usuario_actual["UsuarioID"] == usuario_id and not datos.Activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes desactivar tu propia cuenta",
        )

    exito = False
    try:
        usuario = actualizar_estado_usuario(cursor, usuario_id, datos.Activo)
        if usuario is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Usuario no encontrado",
            )
        cursor.connection.commit()
        exito = True
        return usuario
    except HTTPException:
        raise
    except sqlite3.Error as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error en la base de datos: {e}",
        )
    finally:
        if not exito:
            cursor.connection.rollback()