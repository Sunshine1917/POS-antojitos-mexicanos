import pytest
from servicios.orden_servicios import (
    actualizar_orden,
    eliminar_contenido_orden,
    guardar_contenido_orden,
    listar_ordenes_por_estado,
    cobrar_orden,
)
from schemas.orden import Orden, Pedido
from errores import (
    ErrorIdNoEncontrado,
    ErrorEstadoOrdenInvalido,
    ErrorTotalOrdenInvalida,
    ErrorModificadorNoPermitido,
)


@pytest.fixture
def comanda_valida():
    return Orden(
        NombreCliente="Cliente Prueba",
        Platillos=[
            Pedido(
                Platillo=1,
                Cantidad=1,
            )
        ],
    )


@pytest.fixture
def dos_ordenes_con_contenido(db_conexion):
    cursor = db_conexion.cursor()
    cursor.executemany(
        "INSERT INTO PLATILLO (PlatilloID, Name, PrecioActual, Activo) VALUES(?,?,?,?);",
        [
            (1, "Torta", 2500, 1),
            (2, "Taco", 1500, 1),
        ],
    )
    cursor.executemany(
        "INSERT INTO MODIFICADOR (ModificadorID, Name, PrecioExtra) VALUES(?,?,?)",
        [
            (1, "Extra pollo", 800),
            (2, "Sin cebolla", 0),
        ],
    )
    cursor.executemany(
        "INSERT INTO PLATILLO_MODIFICADOR (PlatilloID, ModificadorID) VALUES(?,?);",
        [
            (1, 1),
            (2, 2),
        ],
    )
    cursor.executemany(
        "INSERT INTO ORDEN (OrdenID, FechaHora, NombreCliente, Total, Estado) VALUES(?,?,?,?,?);",
        [
            (1, "2026-11-21 16:09:00", "Prueba A", 50000, "ABIERTA"),
            (2, "2026-11-21 16:11:00", "Prueba B", 2500, "ABIERTA"),
        ],
    )
    cursor.executemany(
        "INSERT INTO ORDEN_DETALLADO (DetalleID,OrdenID,PlatilloID,DetallePadreID,Cantidad,PrecioBaseHistorico) VALUES(?,?,?,?,?,?);",
        [
            (1, 1, 1, None, 1, 2500),
            (2, 1, 2, 1, 1, 1500),
            (3, 2, 2, None, 3, 1500),
        ],
    )
    cursor.executemany(
        "INSERT INTO ORDEN_DETALLE_MODIFICADOR (DetalleModificadorID, DetalleID, ModificadorID, Cantidad, PrecioExtraHistorico)"
        "VALUES(?,?,?,?,?);",
        [(1, 1, 1, 1, 800), (2, 2, 2, 1, 0), (3, 3, 1, 1, 800)],
    )

    return {"orden_a": 1, "orden_b": 2}


def test_actualizar_orden_lanza_error_si_no_existe(db_conexion, comanda_valida):
    cursor = db_conexion.cursor()
    orden_inexistente = 999999
    with pytest.raises(ErrorIdNoEncontrado) as excinfo:
        actualizar_orden(cursor, orden_inexistente, comanda_valida)

    errores = excinfo.value
    assert errores.tipo_articulo == "Orden"
    assert errores.campo == orden_inexistente


def test_actualizar_orden_lanza_error_si_no_esta_abierta(db_conexion, comanda_valida):
    cursor = db_conexion.cursor()
    cursor.execute(
        "INSERT INTO ORDEN (FechaHora,NombreCliente, Estado, Total) VALUES(?,?,?,?);",
        ("2026-11-21 10:15:00", "Cliente Prueba", "CERRADA", 15000),
    )
    orden_id = cursor.lastrowid
    db_conexion.commit()

    with pytest.raises(ErrorEstadoOrdenInvalido) as excinfo:
        actualizar_orden(cursor, orden_id, comanda_valida)

    errores = excinfo.value
    assert errores.orden_id == orden_id
    assert errores.estado_actual == "CERRADA"
    assert "CERRADA" in str(errores)


def test_eliminar_contenido_orden(db_conexion, dos_ordenes_con_contenido):
    cursor = db_conexion.cursor()
    orden_a_id = dos_ordenes_con_contenido["orden_a"]
    orden_b_id = dos_ordenes_con_contenido["orden_b"]

    eliminar_contenido_orden(cursor, orden_a_id)

    cursor.execute(
        "SELECT COUNT(*) AS FilasTotales FROM ORDEN_DETALLADO WHERE OrdenID = ?;",
        (orden_a_id,),
    )
    assert cursor.fetchone()["FilasTotales"] == 0
    cursor.execute(
        " SELECT COUNT(*) AS OrdenesTotales FROM ORDEN_DETALLE_MODIFICADOR WHERE DetalleID IN (?,?)",
        (1, 2),
    )
    assert cursor.fetchone()["OrdenesTotales"] == 0
    cursor.execute("SELECT OrdenID FROM ORDEN WHERE OrdenID = ?;", (orden_a_id,))
    assert cursor.fetchone()["OrdenID"] == 1

    cursor.execute(
        "SELECT COUNT(*) AS FilasTotales FROM ORDEN_DETALLADO WHERE OrdenID = ?;",
        (orden_b_id,),
    )
    assert cursor.fetchone()["FilasTotales"] == 1
    cursor.execute(
        """
            SELECT COUNT(*) AS OrdenesTotales
            FROM ORDEN_DETALLE_MODIFICADOR ODM
            INNER JOIN ORDEN_DETALLADO OD ON ODM.DetalleID = OD.DetalleID
            WHERE OD.OrdenID = ?;
            """,
        (orden_b_id,),
    )
    assert cursor.fetchone()["OrdenesTotales"] == 1


def test_guardar_contenido_orden_devuelve_total_a_guardar(
    db_conexion, dos_ordenes_con_contenido
):
    cursor = db_conexion.cursor()
    cursor.execute(
        "INSERT INTO ORDEN (OrdenID, FechaHora, NombreCliente, Total, Estado) VALUES(?,?,?,?,?);",
        (3, "2026-11-23 15:52:00", "Cliente Vacio", 0, "ABIERTA"),
    )

    platillos = [
        Pedido(
            Platillo=1,
            Cantidad=2,
            Modificador=[1],
            Contiene=[
                Pedido(
                    Platillo=2,
                    Cantidad=3,
                    Modificador=[2],
                )
            ],
        )
    ]

    total = guardar_contenido_orden(cursor, 3, platillos)

    assert total == (((1500 + 0) * 3) + 2500 + 800) * 2
    cursor.execute(
        """
        SELECT DetalleID, PlatilloID, DetallePadreID, Cantidad, PrecioBaseHistorico
        FROM ORDEN_DETALLADO WHERE OrdenID = ?
        ORDER BY DetalleID ASC;
        """,
        (3,),
    )
    detalles = cursor.fetchall()
    assert len(detalles) == 2

    raiz, hijo = detalles[0], detalles[1]
    assert raiz["PlatilloID"] == 1
    assert raiz["DetallePadreID"] is None
    assert raiz["Cantidad"] == 2
    assert raiz["PrecioBaseHistorico"] == 2500

    assert hijo["PlatilloID"] == 2
    assert hijo["DetallePadreID"] == raiz["DetalleID"]
    assert hijo["Cantidad"] == 3
    assert hijo["PrecioBaseHistorico"] == 1500

    cursor.execute(
        """
        SELECT ODM.DetalleID, ODM.ModificadorID, ODM.Cantidad, ODM.PrecioExtraHistorico
        FROM ORDEN_DETALLE_MODIFICADOR ODM
        INNER JOIN ORDEN_DETALLADO OD ON ODM.DetalleID = OD.DetalleID
        WHERE OD.OrdenID = ?
        ORDER BY ODM.DetalleModificadorID ASC;
        """,
        (3,),
    )
    modificadores = cursor.fetchall()
    assert len(modificadores) == 2

    assert modificadores[0]["DetalleID"] == raiz["DetalleID"]
    assert modificadores[0]["ModificadorID"] == 1
    assert modificadores[0]["Cantidad"] == 1
    assert modificadores[0]["PrecioExtraHistorico"] == 800

    assert modificadores[1]["DetalleID"] == hijo["DetalleID"]
    assert modificadores[1]["ModificadorID"] == 2
    assert modificadores[1]["Cantidad"] == 1
    assert modificadores[1]["PrecioExtraHistorico"] == 0


def test_actualizar_orden_remplaza_contenido_anterior_actualiza_cliente_total_conserva_id_fecha(
    db_conexion, dos_ordenes_con_contenido
):
    cursor = db_conexion.cursor()
    cursor.execute("SELECT FechaHora, Estado FROM ORDEN WHERE OrdenID = ?", (1,))
    resultado = cursor.fetchall()
    fecha = resultado[0]["FechaHora"]
    estado = resultado[0]["Estado"]

    modificacion = Orden(
        NombreCliente="Cliente actualizado",
        Platillos=[
            Pedido(
                Platillo=1,
                Cantidad=2,
                Modificador=[1],
                Contiene=[
                    Pedido(
                        Platillo=2,
                        Cantidad=1,
                        Modificador=[2],
                    )
                ],
            )
        ],
    )

    total_orden_actualizada = (((1500 + 0) * 1) + 2500 + 800) * 2

    actualizar_orden(cursor, 1, modificacion)

    cursor.execute(
        "SELECT OrdenID, FechaHora, NombreCliente, Total, Estado FROM ORDEN WHERE OrdenID = ?",
        (1,),
    )
    actualizacion = cursor.fetchall()

    assert actualizacion[0]["NombreCliente"] == "Cliente actualizado"
    assert actualizacion[0]["Total"] == total_orden_actualizada
    assert actualizacion[0]["FechaHora"] == fecha
    assert actualizacion[0]["OrdenID"] == 1
    assert actualizacion[0]["Estado"] == estado

    cursor.execute(
        """
        SELECT DetalleID, PlatilloID, DetallePadreID, Cantidad, PrecioBaseHistorico
        FROM ORDEN_DETALLADO
        WHERE OrdenID = ?
        ORDER BY DetalleID ASC;
        """,
        (1,),
    )
    detalles = cursor.fetchall()
    assert len(detalles) == 2
    raiz, hijo = detalles[0], detalles[1]
    assert raiz["PlatilloID"] == 1
    assert raiz["DetallePadreID"] is None
    assert raiz["Cantidad"] == 2
    assert raiz["PrecioBaseHistorico"] == 2500

    assert hijo["PlatilloID"] == 2
    assert hijo["DetallePadreID"] == raiz["DetalleID"]
    assert hijo["Cantidad"] == 1
    assert hijo["PrecioBaseHistorico"] == 1500

    cursor.execute(
        """
        SELECT ODM.DetalleID, ODM.ModificadorID, ODM.Cantidad, ODM.PrecioExtraHistorico
        FROM ORDEN_DETALLE_MODIFICADOR ODM
        INNER JOIN ORDEN_DETALLADO OD ON ODM.DetalleID = OD.DetalleID
        WHERE OD.OrdenID = ?
        ORDER BY ODM.DetalleModificadorID ASC;
        """,
        (1,),
    )
    modificadores = cursor.fetchall()
    assert len(modificadores) == 2
    assert modificadores[0]["DetalleID"] == raiz["DetalleID"]
    assert modificadores[0]["ModificadorID"] == 1
    assert modificadores[0]["PrecioExtraHistorico"] == 800

    assert modificadores[1]["DetalleID"] == hijo["DetalleID"]
    assert modificadores[1]["ModificadorID"] == 2
    assert modificadores[1]["PrecioExtraHistorico"] == 0


def test_actualizar_orden_rechaza_total_cero_y_permite_rollback(
    db_conexion, dos_ordenes_con_contenido
):
    cursor = db_conexion.cursor()

    db_conexion.commit()
    cursor.execute("SELECT NombreCliente, Total FROM ORDEN WHERE OrdenID = ?", (1,))
    estado_inicial = cursor.fetchone()
    cursor.execute(
        "INSERT INTO PLATILLO (PlatilloID, Name, PrecioActual, Activo) VALUES (?,?,?,?);",
        (99, "Cortesio", 0, 1),
    )
    comanda_cero = Orden(
        NombreCliente="Cliente Total Cero",
        Platillos=[
            Pedido(
                Platillo=99,
                Cantidad=1,
                Modificador=[],
            ),
        ],
    )

    with pytest.raises(ErrorTotalOrdenInvalida) as excinfo:
        actualizar_orden(cursor, 1, comanda_cero)

    assert excinfo.value.total == 0
    assert ("La orden debe tener un total mayor a cero") in str(excinfo.value)
    db_conexion.rollback()

    cursor.execute("SELECT NombreCliente, Total FROM ORDEN WHERE OrdenID = ?;", (1,))
    estado_tras_rollback = cursor.fetchone()
    assert estado_tras_rollback["NombreCliente"] == estado_inicial["NombreCliente"]
    assert estado_tras_rollback["Total"] == estado_inicial["Total"]

    cursor.execute(
        "SELECT COUNT(*) AS TotalDetalles FROM ORDEN_DETALLADO WHERE OrdenID = ?;", (1,)
    )
    assert cursor.fetchone()["TotalDetalles"] > 0


def test_listar_ordenes_abiertas_filtradas_por_estado_y_ordena_por_antiguedad(
    db_conexion,
):
    cursor = db_conexion.cursor()
    cursor.executemany(
        """
    INSERT INTO ORDEN (OrdenId,FechaHora,NombreCliente, Total, Estado) VALUES(?,?,?,?,?);
    """,
        [
            (10, "2026-12-02 10:30:00", "Cliente Mas Reciente", 4500, "ABIERTA"),
            (11, "2026-12-02 09:00:00", "Cliente Pagado", 8000, "PAGADA"),
            (12, "2026-12-02 09:15:00", "Cliente Mas Antiguo", 3000, "ABIERTA"),
            (13, "2026-12-02 09:45:00", "Cliente Intermedio", 6200, "ABIERTA"),
            (14, "2026-12-02 08:50:00", "Cliente Cerrado", 1500, "CERRADA"),
        ],
    )
    db_conexion.commit()

    ordenes = listar_ordenes_por_estado(cursor)

    assert [orden["OrdenID"] for orden in ordenes] == [12, 13, 10]
    assert [orden["NombreCliente"] for orden in ordenes] == [
        "Cliente Mas Antiguo",
        "Cliente Intermedio",
        "Cliente Mas Reciente",
    ]
    assert [orden["Total"] for orden in ordenes] == [3000, 6200, 4500]
    assert [orden["FechaHora"] for orden in ordenes] == [
        "2026-12-02 09:15:00",
        "2026-12-02 09:45:00",
        "2026-12-02 10:30:00",
    ]


def test_cobrar_orden_cambia_estado_a_pagada_y_conserva_total_y_detalles(
    db_conexion, dos_ordenes_con_contenido
):
    cursor = db_conexion.cursor()
    orden_id = 1

    orden_antes_cobro = cursor.execute(
        "SELECT OrdenID, FechaHora, NombreCliente, Total, Estado FROM ORDEN WHERE OrdenID = ?;",
        (orden_id,),
    ).fetchone()
    assert orden_antes_cobro["Estado"] == "ABIERTA"

    detalles_antes_cobro = cursor.execute(
        """
        SELECT DetalleID, OrdenID, PlatilloID, DetallePadreID, Cantidad, PrecioBaseHistorico, Notas
        FROM ORDEN_DETALLADO
        WHERE OrdenID = ?
        ORDER BY DetalleID ASC;
        """,
        (orden_id,),
    ).fetchall()

    modificadores_antes_cobro = cursor.execute(
        """
        SELECT ODM.DetalleModificadorID, ODM.DetalleID, ODM.ModificadorID, ODM.Cantidad, ODM.PrecioExtraHistorico
        FROM ORDEN_DETALLE_MODIFICADOR ODM
        INNER JOIN ORDEN_DETALLADO OD ON ODM.DetalleID = OD.DetalleID
        WHERE OD.OrdenID = ?
        ORDER BY ODM.DetalleModificadorID ASC;
        """,
        (orden_id,),
    ).fetchall()

    total_cobrado = cobrar_orden(cursor, orden_id)

    assert total_cobrado == orden_antes_cobro["Total"]

    orden_despues_cobro = cursor.execute(
        "SELECT OrdenID, FechaHora, NombreCliente, Total, Estado FROM ORDEN WHERE OrdenID = ?;",
        (orden_id,),
    ).fetchone()

    assert orden_despues_cobro["Estado"] == "PAGADA"
    assert orden_despues_cobro["Total"] == orden_antes_cobro["Total"]
    assert orden_despues_cobro["FechaHora"] == orden_antes_cobro["FechaHora"]
    assert orden_despues_cobro["NombreCliente"] == orden_antes_cobro["NombreCliente"]

    detalles_despues_cobro = cursor.execute(
        """
        SELECT DetalleID, OrdenID, PlatilloID, DetallePadreID, Cantidad, PrecioBaseHistorico, Notas
        FROM ORDEN_DETALLADO
        WHERE OrdenID = ?
        ORDER BY DetalleID ASC;
        """,
        (orden_id,),
    ).fetchall()
    assert detalles_despues_cobro == detalles_antes_cobro

    modificadores_despues_cobro = cursor.execute(
        """
        SELECT ODM.DetalleModificadorID, ODM.DetalleID, ODM.ModificadorID, ODM.Cantidad, ODM.PrecioExtraHistorico
        FROM ORDEN_DETALLE_MODIFICADOR ODM
        INNER JOIN ORDEN_DETALLADO OD ON ODM.DetalleID = OD.DetalleID
        WHERE OD.OrdenID = ?
        ORDER BY ODM.DetalleModificadorID ASC;
        """,
        (orden_id,),
    ).fetchall()
    assert modificadores_despues_cobro == modificadores_antes_cobro


def test_guardar_contenido_orden_rechaza_modificador_no_permitido(
    db_conexion, dos_ordenes_con_contenido
):
    cursor = db_conexion.cursor()
    cursor.execute(
        "INSERT INTO ORDEN (OrdenID, FechaHora, NombreCliente, Total, Estado) VALUES(?,?,?,?,?);",
        (3, "2026-12-15 11:27:00", "Cliente Trampa", 0, "ABIERTA"),
    )

    platillos_invalidos = [
        Pedido(
            Platillo=2,
            Cantidad=1,
            Modificador=[1],
        )
    ]

    with pytest.raises(ErrorModificadorNoPermitido) as excinfo:
        guardar_contenido_orden(cursor, 3, platillos_invalidos)

    assert excinfo.value.platillo_id == 2
    assert excinfo.value.modificador_id == 1


def test_actualizar_orden_rechaza_modificador_no_permitido(
    db_conexion, dos_ordenes_con_contenido
):
    cursor = db_conexion.cursor()
    db_conexion.commit()

    cursor.execute(
        """
        SELECT FechaHora, NombreCliente, Total, Estado
        FROM ORDEN
        WHERE OrdenID = ?;
        """,
        (1,),
    )
    orden_inicial = cursor.fetchone()

    cursor.execute(
        """
        SELECT
            DetalleID,
            OrdenID,
            PlatilloID,
            DetallePadreID,
            Cantidad,
            PrecioBaseHistorico,
            Notas
        FROM ORDEN_DETALLADO
        WHERE OrdenID = ?
        ORDER BY DetalleID ASC;
        """,
        (1,),
    )
    detalles_iniciales = cursor.fetchall()

    cursor.execute(
        """
        SELECT
            ODM.DetalleModificadorID,
            ODM.DetalleID,
            ODM.ModificadorID,
            ODM.Cantidad,
            ODM.PrecioExtraHistorico
        FROM ORDEN_DETALLE_MODIFICADOR ODM
        INNER JOIN ORDEN_DETALLADO OD ON ODM.DetalleID = OD.DetalleID
        WHERE OD.OrdenID = ?
        ORDER BY ODM.DetalleModificadorID ASC;
        """,
        (1,),
    )
    modificadores_iniciales = cursor.fetchall()

    modificacion_invalida = Orden(
        NombreCliente="Cliente Actualizado Trampa",
        Platillos=[
            Pedido(
                Platillo=2,
                Cantidad=1,
                Modificador=[1],
            )
        ],
    )

    with pytest.raises(ErrorModificadorNoPermitido) as excinfo:
        actualizar_orden(cursor, 1, modificacion_invalida)

    db_conexion.rollback()

    assert excinfo.value.platillo_id == 2
    assert excinfo.value.modificador_id == 1

    cursor.execute(
        """
        SELECT FechaHora, NombreCliente, Total, Estado
        FROM ORDEN
        WHERE OrdenID = ?;
        """,
        (1,),
    )
    assert cursor.fetchone() == orden_inicial

    cursor.execute(
        """
        SELECT
            DetalleID,
            OrdenID,
            PlatilloID,
            DetallePadreID,
            Cantidad,
            PrecioBaseHistorico,
            Notas
        FROM ORDEN_DETALLADO
        WHERE OrdenID = ?
        ORDER BY DetalleID ASC;
        """,
        (1,),
    )
    assert cursor.fetchall() == detalles_iniciales

    cursor.execute(
        """
        SELECT
            ODM.DetalleModificadorID,
            ODM.DetalleID,
            ODM.ModificadorID,
            ODM.Cantidad,
            ODM.PrecioExtraHistorico
        FROM ORDEN_DETALLE_MODIFICADOR ODM
        INNER JOIN ORDEN_DETALLADO OD ON ODM.DetalleID = OD.DetalleID
        WHERE OD.OrdenID = ?
        ORDER BY ODM.DetalleModificadorID ASC;
        """,
        (1,),
    )
    assert cursor.fetchall() == modificadores_iniciales
