from typing import Annotated, Literal
from fastapi import APIRouter, HTTPException, Depends, Query
from servicios.orden_servicios import (
    guardar_contenido_orden,
    actualizar_orden,
    listar_ordenes_por_estado,
    cobrar_orden,
)

from errores import (
    ErrorIdNoEncontrado,
    ErrorPadreInexistente,
    ErrorEstadoOrdenInvalido,
    ErrorTotalOrdenInvalida,
    ErrorModificadorNoPermitido,
)
from schemas.orden import (
    Orden,
    Pedido,
    OrdenRespuesta,
    ComandaRespuesta,
    TicketRespuesta,
    OrdenAbiertaRespuesta,
)
from servicios.arbol_orden import (
    search_platillo,
    search_modificador,
    ensamblaje_primera_pasada,
    ensamblaje_segunda_pasada,
    calcular_precio_nodo,
)
from dependencies import requerir_rol

from fastapi import APIRouter, HTTPException, Depends
from typing import Annotated
from db import get_db
import datetime as dt
import sqlite3

# Router Orden
router = APIRouter(
    prefix="/ordenes", tags=["ordenes"], responses={404: {"message": "Do not found"}}
)


# END POINTS


# ======= POST =======
@router.post(
    "",
    response_model=OrdenRespuesta,
    status_code=201,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR", "MESERO"))],
)
def crear_pedido(comanda: Orden, cursor: Annotated[sqlite3.Cursor, Depends(get_db)]):
    exito = False
    try:
        currentTime = dt.datetime.now()
        precio_total = 0
        cursor.execute(
            "INSERT INTO ORDEN (FechaHora, NombreCliente,Total,Estado) VALUES(?,?,?,?);",
            (currentTime, comanda.NombreCliente, precio_total, "ABIERTA"),
        )
        orden_id = cursor.lastrowid

        precio_total = guardar_contenido_orden(cursor, orden_id, comanda.Platillos)

        if precio_total <= 0:
            raise HTTPException(
                status_code=422, detail="La orden debe tener un total mayor a cero"
            )
        cursor.execute(
            "UPDATE ORDEN SET Total = ?  WHERE OrdenID = ?;", (precio_total, orden_id)
        )
        cursor.connection.commit()
        exito = True
        return {
            "Message": "Orden creada exitosamente",
            "OrdenID": orden_id,
            "Total": precio_total,
        }

    except ErrorIdNoEncontrado as e:
        raise HTTPException(status_code=422, detail=str(e))
    except ErrorModificadorNoPermitido as e:
        raise HTTPException(status_code=422, detail=str(e))
    except HTTPException as e:
        raise e
    except sqlite3.Error as e:
        raise HTTPException(status_code=500, detail=f"Error en la base de datos: {e}")
    except Exception as e:
        print(f"Ocurrio un error imprevisto: {e}")
        raise HTTPException(status_code=500, detail="Error interno del servidor")
    finally:
        if not exito:
            cursor.connection.rollback()


@router.post(
    "/{orden_id}/cobrar",
    response_model=OrdenRespuesta,
    status_code=200,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR", "MESERO"))],
)
def cobrar_pedido(
    orden_id: int,
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
):
    exito = False
    try:
        precio_total = cobrar_orden(cursor, orden_id)
        cursor.connection.commit()
        exito = True
        return {
            "Message": "Orden cobrada exitosamente",
            "OrdenID": orden_id,
            "Total": precio_total,
        }
    except ErrorIdNoEncontrado as e:
        raise HTTPException(status_code=404, detail=e.mensaje)
    except ErrorEstadoOrdenInvalido as e:
        raise HTTPException(status_code=409, detail=e.mensaje)
    except HTTPException as e:
        raise e
    except sqlite3.Error as e:
        raise HTTPException(status_code=500, detail=f"Error en la base de datos: {e}")
    except Exception as e:
        print(f"Ocurrio un error imprevisto: {e}")
        raise HTTPException(status_code=500, detail="Error interno del servidor")
    finally:
        if not exito:
            cursor.connection.rollback()


# ======= GET'S=======


@router.get(
    "/{orden_id}/comanda",
    response_model=ComandaRespuesta,
    status_code=200,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR", "MESERO", "COCINERO"))],
)
def generar_comanda(orden_id: int, cursor: Annotated[sqlite3.Cursor, Depends(get_db)]):
    try:
        cursor.execute(
            "SELECT NombreCliente, FechaHora FROM ORDEN WHERE OrdenID=?;", (orden_id,)
        )
        row = cursor.fetchone()
        if row is None:
            raise ErrorIdNoEncontrado(
                "Orden", orden_id, "La orden solicitada no existe"
            )

        dic_nodos = ensamblaje_primera_pasada(cursor, orden_id)
        raices = ensamblaje_segunda_pasada(dic_nodos)
        return {
            "OrdenID": orden_id,
            "FechaPeticion": row["FechaHora"],
            "NombreCliente": row["NombreCliente"],
            "Platillos": raices,
        }

    except ErrorIdNoEncontrado as e:
        raise HTTPException(status_code=404, detail=e.mensaje)
    except ErrorPadreInexistente as e:
        print(f"Log interno: {e.mensaje}")
        raise HTTPException(status_code=500, detail="Error interno del servidor")
    except Exception as e:
        print(f"Ocurrio un error imprevisto: {e}")
        raise HTTPException(status_code=500, detail="Error interno del servidor")


@router.get(
    "/{orden_id}/ticket",
    response_model=TicketRespuesta,
    status_code=200,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR", "MESERO"))],
)
def generar_ticket(orden_id: int, cursor: Annotated[sqlite3.Cursor, Depends(get_db)]):
    try:
        cursor.execute(
            "SELECT NombreCliente, FechaHora, Total FROM ORDEN WHERE OrdenID=?;",
            (orden_id,),
        )
        row = cursor.fetchone()
        if row is None:
            raise ErrorIdNoEncontrado(
                "Orden", orden_id, "La orden solicitada no existe"
            )

        dic_nodos = ensamblaje_primera_pasada(cursor, orden_id)
        raices = ensamblaje_segunda_pasada(dic_nodos)

        for raiz in raices:
            raiz["PrecioTotalPlatillo"] = calcular_precio_nodo(raiz)
        return {
            "OrdenID": orden_id,
            "FechaPeticion": row["FechaHora"],
            "NombreCliente": row["NombreCliente"],
            "Platillos": raices,
            "Total": row["Total"],
        }

    except ErrorIdNoEncontrado as e:
        raise HTTPException(status_code=404, detail=e.mensaje)
    except ErrorPadreInexistente as e:
        print(f"Log interno: {e.mensaje}")
        raise HTTPException(status_code=500, detail="Error interno del servidor")
    except Exception as e:
        print(f"Ocurrio un error imprevisto: {e}")
        raise HTTPException(status_code=500, detail="Error interno del servidor")


@router.get(
    "",
    response_model=list[OrdenAbiertaRespuesta],
    status_code=200,
)
def devolver_ordenes(
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
    usuario_actual: Annotated[
        dict, Depends(requerir_rol("ADMINISTRADOR", "MESERO", "COCINERO"))
    ],
    estado: Literal["ABIERTA", "PAGADA", "CANCELADA"] = Query(default="ABIERTA"),
):
    rol = str(usuario_actual.get("Rol", "")).upper()

    if estado == "CANCELADA" and rol != "ADMINISTRADOR":
        raise HTTPException(
            status_code=403,
            detail="Solo el administrador puede ver órdenes canceladas",
        )

    return listar_ordenes_por_estado(cursor, estado)

    # ======= PUT =======


@router.put(
    "/{orden_id}",
    response_model=OrdenRespuesta,
    status_code=200,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR", "MESERO"))],
)
def editar_pedido(
    orden_id: int,
    comanda: Orden,
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
):
    exito = False
    try:
        precio_total = actualizar_orden(cursor, orden_id, comanda)
        cursor.connection.commit()
        exito = True
        return {
            "Message": "Orden actualizada exitosamente",
            "OrdenID": orden_id,
            "Total": precio_total,
        }
    except ErrorIdNoEncontrado as e:
        if e.tipo_articulo == "Orden":
            raise HTTPException(status_code=404, detail=e.mensaje)
        raise HTTPException(status_code=422, detail=str(e))
    except ErrorEstadoOrdenInvalido as e:
        raise HTTPException(status_code=409, detail=e.mensaje)
    except ErrorTotalOrdenInvalida as e:
        raise HTTPException(status_code=422, detail=e.mensaje)
    except ErrorModificadorNoPermitido as e:
        raise HTTPException(status_code=422, detail=str(e))
    except HTTPException as e:
        raise e
    except sqlite3.Error as e:
        raise HTTPException(status_code=500, detail=f"Error en la base de datos{e}")
    except Exception as e:
        print(f"Ocurrio un error imprevisto: {e}")
        raise HTTPException(status_code=500, detail="Error interno del servidor")
    finally:
        if not exito:
            cursor.connection.rollback()

    # ======= DELETE =======


@router.delete(
    "/{orden_id}",
    response_model=OrdenRespuesta,
    status_code=200,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR", "MESERO"))],
)
def cancelar_pedido(
    orden_id: int,
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
):
    exito = False
    try:
        cursor.execute(
            "SELECT Estado, Total FROM ORDEN WHERE OrdenID = ?;", (orden_id,)
        )
        row = cursor.fetchone()
        if row is None:
            raise ErrorIdNoEncontrado(
                "Orden", orden_id, "La orden solicitada no existe"
            )
        if row["Estado"] != "ABIERTA":
            raise ErrorEstadoOrdenInvalido(
                f"No se puede cancelar una orden en estado {row['Estado']}"
            )

        cursor.execute(
            "UPDATE ORDEN SET Estado = 'CANCELADA' WHERE OrdenID = ?;",
            (orden_id,),
        )
        cursor.connection.commit()
        exito = True
        return {
            "Message": "Orden cancelada exitosamente",
            "OrdenID": orden_id,
            "Total": row["Total"],
        }
    except ErrorIdNoEncontrado as e:
        raise HTTPException(status_code=404, detail=e.mensaje)
    except ErrorEstadoOrdenInvalido as e:
        raise HTTPException(status_code=409, detail=e.mensaje)
    except sqlite3.Error as e:
        raise HTTPException(status_code=500, detail=f"Error en la base de datos: {e}")
    except Exception as e:
        print(f"Ocurrio un error imprevisto: {e}")
        raise HTTPException(status_code=500, detail="Error interno del servidor")
    finally:
        if not exito:
            cursor.connection.rollback()
