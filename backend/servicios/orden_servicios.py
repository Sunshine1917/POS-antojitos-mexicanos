from schemas.orden import Orden
from errores import ErrorEstadoOrdenInvalido, ErrorIdNoEncontrado

def eliminar_contenido_orden(cursor, orden_id: int):
    cursor.execute(
        "DELETE FROM ORDEN_DETALLE_MODIFICADOR WHERE DetalleID IN "
        "(SELECT DetalleID FROM ORDEN_DETALLADO WHERE OrdenID = ?);",
        (orden_id,)
    )
    cursor.execute(
        "DELETE FROM ORDEN_DETALLADO WHERE OrdenID = ?;",
        (orden_id,)
    )

def actualizar_orden(cursor,orden_id: int,comanda: Orden):
    cursor.execute(
        "SELECT Estado FROM ORDEN WHERE OrdenID=?;",
        (orden_id,)
    )
    row = cursor.fetchone()
    if row is None:
        raise ErrorIdNoEncontrado("Orden",orden_id, "La orden no existe en nuestra base de datos")
    if row["Estado"] != "ABIERTA":
        raise ErrorEstadoOrdenInvalido(orden_id, row["Estado"])

    return True