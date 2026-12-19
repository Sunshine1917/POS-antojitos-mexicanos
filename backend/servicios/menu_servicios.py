import sqlite3
from schemas.menu import (
    PlatilloActualizar,
    PlatilloCrear,
    ModificadorActualizar,
    ModificadorCrear,
)


def obtener_platillo_por_id(
    cursor: sqlite3.Cursor, platillo_id: int
) -> dict | None:
    fila = cursor.execute(
        "SELECT PlatilloID, Name, PrecioActual, Activo FROM PLATILLO WHERE PlatilloID = ?;",
        (platillo_id,),
    ).fetchone()
    if fila is None:
        return None

    mods = cursor.execute(
        "SELECT ModificadorID FROM PLATILLO_MODIFICADOR WHERE PlatilloID = ? ORDER BY ModificadorID;",
        (platillo_id,),
    ).fetchall()

    platillo = dict(fila)
    platillo["ModificadoresPermitidos"] = [m["ModificadorID"] for m in mods]
    return platillo


def crear_platillo(cursor: sqlite3.Cursor, datos: PlatilloCrear) -> dict:
    cursor.execute(
        "INSERT INTO PLATILLO (Name, PrecioActual, Activo) VALUES (?, ?, 1);",
        (datos.Name.strip(), datos.PrecioActual),
    )
    platillo_id = cursor.lastrowid

    if datos.ModificadoresPermitidos:
        cursor.executemany(
            "INSERT INTO PLATILLO_MODIFICADOR (PlatilloID, ModificadorID) VALUES (?, ?);",
            [(platillo_id, mid) for mid in set(datos.ModificadoresPermitidos)],
        )

    return obtener_platillo_por_id(cursor, platillo_id)


def actualizar_platillo(
    cursor: sqlite3.Cursor, platillo_id: int, datos: PlatilloActualizar
) -> dict | None:
    cursor.execute(
        "UPDATE PLATILLO SET Name = ?, PrecioActual = ? WHERE PlatilloID = ?;",
        (datos.Name.strip(), datos.PrecioActual, platillo_id),
    )
    if cursor.rowcount == 0:
        return None

    cursor.execute(
        "DELETE FROM PLATILLO_MODIFICADOR WHERE PlatilloID = ?;",
        (platillo_id,),
    )
    if datos.ModificadoresPermitidos:
        cursor.executemany(
            "INSERT INTO PLATILLO_MODIFICADOR (PlatilloID, ModificadorID) VALUES (?, ?);",
            [(platillo_id, mid) for mid in set(datos.ModificadoresPermitidos)],
        )

    return obtener_platillo_por_id(cursor, platillo_id)


def actualizar_estado_platillo(
    cursor: sqlite3.Cursor, platillo_id: int, activo: bool
) -> dict | None:
    estado_int = 1 if activo else 0
    cursor.execute(
        "UPDATE PLATILLO SET Activo = ? WHERE PlatilloID = ?;",
        (estado_int, platillo_id),
    )
    if cursor.rowcount == 0:
        return None

    return obtener_platillo_por_id(cursor, platillo_id)



def obtener_modificador_por_id(
    cursor: sqlite3.Cursor, modificador_id: int
) -> dict | None:
    fila = cursor.execute(
        "SELECT ModificadorID, Name, PrecioExtra FROM MODIFICADOR WHERE ModificadorID = ?;",
        (modificador_id,),
    ).fetchone()
    if fila is None:
        return None
    return dict(fila)


def crear_modificador(cursor: sqlite3.Cursor, datos: ModificadorCrear) -> dict:
    cursor.execute(
        "INSERT INTO MODIFICADOR (Name, PrecioExtra) VALUES (?, ?);",
        (datos.Name.strip(), datos.PrecioExtra),
    )
    modificador_id = cursor.lastrowid
    return obtener_modificador_por_id(cursor, modificador_id)


def actualizar_modificador(
    cursor: sqlite3.Cursor, modificador_id: int, datos: ModificadorActualizar
) -> dict | None:
    cursor.execute(
        "UPDATE MODIFICADOR SET Name = ?, PrecioExtra = ? WHERE ModificadorID = ?;",
        (datos.Name.strip(), datos.PrecioExtra, modificador_id),
    )
    if cursor.rowcount == 0:
        return None
    return obtener_modificador_por_id(cursor, modificador_id)