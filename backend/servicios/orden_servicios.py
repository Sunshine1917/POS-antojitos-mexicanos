from schemas.orden import Orden, Pedido
from errores import (
    ErrorEstadoOrdenInvalido,
    ErrorIdNoEncontrado,
    ErrorTotalOrdenInvalida,
)
from servicios.arbol_orden import search_platillo, search_modificador


def eliminar_contenido_orden(cursor, orden_id: int):
    cursor.execute(
        "DELETE FROM ORDEN_DETALLE_MODIFICADOR WHERE DetalleID IN "
        "(SELECT DetalleID FROM ORDEN_DETALLADO WHERE OrdenID = ?);",
        (orden_id,),
    )
    cursor.execute("DELETE FROM ORDEN_DETALLADO WHERE OrdenID = ?;", (orden_id,))


def guardar_contenido_orden(cursor, orden_id: int, platillos: list[Pedido]) -> int:
    precio_total = 0

    def desglose_orden(platillo: Pedido, padre_id: int | None, cantidad_real: int):
        nonlocal precio_total
        cantidad = platillo.Cantidad * cantidad_real
        precio_base = search_platillo(cursor, platillo.Platillo)
        precio_total = (precio_base * cantidad) + precio_total

        insert_orden_detallado = """
                    INSERT INTO ORDEN_DETALLADO (OrdenID,PlatilloID,DetallePadreID,Cantidad, PrecioBaseHistorico, Notas) 
                    VALUES (?,?,?,?,?,?);
                    """
        cursor.execute(
            insert_orden_detallado,
            (
                orden_id,
                platillo.Platillo,
                padre_id,
                platillo.Cantidad,
                precio_base,
                platillo.Notas,
            ),
        )

        detalle_id = cursor.lastrowid

        for modificador_id in platillo.Modificador:
            precio_modificacion = search_modificador(cursor, platillo.Platillo ,modificador_id)
            precio_total = (precio_modificacion * cantidad) + precio_total

            insert_orden_detalle_modificador = """
                    INSERT INTO ORDEN_DETALLE_MODIFICADOR (DetalleID,ModificadorID,Cantidad,PrecioExtraHistorico)
                    VALUES (?,?,?,?);
                    """
            cursor.execute(
                insert_orden_detalle_modificador,
                (detalle_id, modificador_id, 1, precio_modificacion),
            )

        for sub_platillos in platillo.Contiene:
            desglose_orden(sub_platillos, padre_id=detalle_id, cantidad_real=cantidad)

    for platillo in platillos:
        desglose_orden(platillo, padre_id=None, cantidad_real=1)

    return precio_total


def actualizar_orden(cursor, orden_id: int, comanda: Orden):
    cursor.execute("SELECT Estado FROM ORDEN WHERE OrdenID=?;", (orden_id,))
    row = cursor.fetchone()
    if row is None:
        raise ErrorIdNoEncontrado(
            "Orden", orden_id, "La orden no existe en nuestra base de datos"
        )
    if row["Estado"] != "ABIERTA":
        raise ErrorEstadoOrdenInvalido(orden_id, row["Estado"])

    eliminar_contenido_orden(cursor, orden_id)
    total = guardar_contenido_orden(cursor, orden_id, comanda.Platillos)
    if total <= 0:
        raise ErrorTotalOrdenInvalida(total)

    cursor.execute(
        "UPDATE ORDEN SET NombreCliente = ?, Total = ? WHERE OrdenID = ?",
        (comanda.NombreCliente, total, orden_id),
    )

    return total


def listar_ordenes_abiertas(cursor):
    """
    To-Do
    * Recibe: conexión a la base de datos.
    * Acciónes: Devuelve ordenes unicamente con el estado de 'ABIERTA' en un orden de FIFO
    * Devuelve: Un modelo de respuesta con las ordenes
    """
    cursor.execute(
        """
        SELECT OrdenID, NombreCliente, FechaHora, Total
        FROM ORDEN WHERE Estado = ?
        ORDER BY FechaHora, OrdenID ASC;
        """,
        ("ABIERTA",),
    )

    resultado = cursor.fetchall()

    return resultado

def cobrar_orden(cursor, orden_id: int):
    cursor.execute(
        "SELECT Estado, Total FROM ORDEN WHERE OrdenID = ?;",
        (orden_id,),
    )
    row = cursor.fetchone()

    if row is None:
        raise ErrorIdNoEncontrado("Orden", orden_id, "La orden solicitada no existe")

    if row["Estado"] != "ABIERTA":
        raise ErrorEstadoOrdenInvalido(orden_id, row["Estado"])

    cursor.execute(
        "UPDATE ORDEN SET Estado = ? WHERE OrdenID = ?;",
        ("PAGADA",orden_id),
    )
    return row["Total"]