import sqlite3
from typing import Annotated
from db import get_db
from fastapi import APIRouter, Depends, HTTPException, status
from dependencies import requerir_rol
from schemas.menu import (
    ModificadorActualizar,
    ModificadorCrear,
    ModificadorRespuesta,
    PlatilloActualizar,
    PlatilloCrear,
    PlatilloEstadoActualizar,
    PlatilloRespuesta,
)
from servicios.menu_servicios import (
    actualizar_estado_platillo,
    actualizar_modificador,
    actualizar_platillo,
    crear_modificador,
    crear_platillo,
)

router = APIRouter(
    prefix="/menu",
    tags=["menu"],
    responses={404: {"message": "Not found"}},
)


@router.get("/")
def get_menu(cursor: Annotated[sqlite3.Cursor, Depends(get_db)]):
    try:
        cursor.execute("SELECT PlatilloID, Name, PrecioActual, Activo FROM PLATILLO;")
        platillos = [dict(row) for row in cursor.fetchall()]

        cursor.execute("SELECT PlatilloID, ModificadorID FROM PLATILLO_MODIFICADOR;")
        relaciones = cursor.fetchall()

        mapa_modificadores: dict[int, list[int]] = {}
        for rel in relaciones:
            pid = rel["PlatilloID"]
            mid = rel["ModificadorID"]
            mapa_modificadores.setdefault(pid, []).append(mid)

        for platillo in platillos:
            platillo["ModificadoresPermitidos"] = mapa_modificadores.get(
                platillo["PlatilloID"], []
            )

        return platillos
    except sqlite3.Error:
        raise HTTPException(status_code=500, detail="Error al consultar base de datos")


@router.get("/modificadores")
def get_modificadores(cursor: Annotated[sqlite3.Cursor, Depends(get_db)]):
    try:
        cursor.execute("SELECT ModificadorID, Name, PrecioExtra FROM MODIFICADOR;")
        return cursor.fetchall()
    except sqlite3.Error:
        raise HTTPException(status_code=500, detail="Error al consultar modificadores")

@router.post(
    "/platillos",
    response_model=PlatilloRespuesta,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR"))],
)
def registrar_platillo(
    datos: PlatilloCrear,
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
):
    exito = False
    try:
        platillo = crear_platillo(cursor, datos)
        cursor.connection.commit()
        exito = True
        return platillo
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Alguno de los modificadores indicados no existe",
        )
    except sqlite3.Error as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error en la base de datos: {e}",
        )
    finally:
        if not exito:
            cursor.connection.rollback()


@router.put(
    "/platillos/{platillo_id}",
    response_model=PlatilloRespuesta,
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR"))],
)
def editar_platillo(
    platillo_id: int,
    datos: PlatilloActualizar,
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
):
    exito = False
    try:
        platillo = actualizar_platillo(cursor, platillo_id, datos)
        if platillo is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Platillo no encontrado",
            )
        cursor.connection.commit()
        exito = True
        return platillo
    except HTTPException:
        raise
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Alguno de los modificadores indicados no existe",
        )
    except sqlite3.Error as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error en la base de datos: {e}",
        )
    finally:
        if not exito:
            cursor.connection.rollback()


@router.patch(
    "/platillos/{platillo_id}/estado",
    response_model=PlatilloRespuesta,
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR"))],
)
def cambiar_estado_platillo(
    platillo_id: int,
    datos: PlatilloEstadoActualizar,
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
):
    exito = False
    try:
        platillo = actualizar_estado_platillo(cursor, platillo_id, datos.Activo)
        if platillo is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Platillo no encontrado",
            )
        cursor.connection.commit()
        exito = True
        return platillo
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

@router.post(
    "/modificadores",
    response_model=ModificadorRespuesta,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR"))],
)
def registrar_modificador(
    datos: ModificadorCrear,
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
):
    exito = False
    try:
        modificador = crear_modificador(cursor, datos)
        cursor.connection.commit()
        exito = True
        return modificador
    except sqlite3.Error as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error en la base de datos: {e}",
        )
    finally:
        if not exito:
            cursor.connection.rollback()


@router.put(
    "/modificadores/{modificador_id}",
    response_model=ModificadorRespuesta,
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR"))],
)
def editar_modificador(
    modificador_id: int,
    datos: ModificadorActualizar,
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
):
    exito = False
    try:
        modificador = actualizar_modificador(cursor, modificador_id, datos)
        if modificador is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Modificador no encontrado",
            )
        cursor.connection.commit()
        exito = True
        return modificador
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