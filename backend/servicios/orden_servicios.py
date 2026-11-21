from schemas.orden import Orden
from errores import ErrorEstadoOrdenInvalido, ErrorIdNoEncontrado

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