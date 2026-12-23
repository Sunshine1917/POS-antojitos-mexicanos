import os
import uuid
import sqlite3
from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)
from pydantic import ValidationError

from db import get_db
from dependencies import requerir_rol
from schemas.usuarios import (
    UsuarioCrear,
    UsuarioRespuesta,
    UsuarioEstadoActualizar,
)
from servicios.usuario_servicios import (
    crear_usuario,
    actualizar_estado_usuario,
    listar_usuarios,
)

router = APIRouter(
    prefix="/usuarios",
    tags=["usuarios"],
)

CARPETA_AVATARES = "static/avatars"
os.makedirs(CARPETA_AVATARES, exist_ok=True)


@router.post(
    "",
    response_model=UsuarioRespuesta,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR"))],
)
async def registrar_usuario(
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
    nombre: str = Form(...),
    correo: str = Form(...),
    password: str = Form(...),
    rol: str = Form(...),
    foto: UploadFile | None = File(None),
):
    # 1. Validamos usando tu mismo schema Pydantic
    try:
        datos = UsuarioCrear(
            Nombre=nombre,
            Email=correo,
            Password=password,
            Rol=rol,
        )
    except ValidationError as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=e.errors(),
        )

    # 2. Guardamos la foto comprimida en disco (solo si el usuario subió una)
    foto_url = None
    ruta_destino = None

    if foto:
        nombre_archivo = f"{uuid.uuid4().hex}.webp"
        ruta_destino = os.path.join(CARPETA_AVATARES, nombre_archivo)
        contenido = await foto.read()
        with open(ruta_destino, "wb") as f:
            f.write(contenido)
        foto_url = f"/static/avatars/{nombre_archivo}"

    exito = False
    try:
        # 3. Llamamos a tu servicio pasándole la ruta de la foto
        usuario = crear_usuario(cursor, datos, foto_url=foto_url)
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
            # Si la BD falló (ej. correo duplicado), borramos la foto huérfana
            if ruta_destino and os.path.exists(ruta_destino):
                os.remove(ruta_destino)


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
