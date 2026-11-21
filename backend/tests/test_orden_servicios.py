import pytest
from servicios.orden_servicios import actualizar_orden
from schemas.orden import Orden, Pedido
from errores import ErrorIdNoEncontrado, ErrorEstadoOrdenInvalido

@pytest.fixture
def comanda_valida():
    return Orden(
        NombreCliente = "Cliente Prueba",
        Platillos=[
            Pedido(
                Platillo = 1,
                Cantidad = 1,
            )
        ],
    )

def test_actualizar_orden_lanza_error_si_no_existe(db_conexion, comanda_valida):
    cursor = db_conexion.cursor()
    orden_inexistente = 999999
    with pytest.raises(ErrorIdNoEncontrado) as excinfo:
        actualizar_orden(cursor,orden_inexistente, comanda_valida)

    errores = excinfo.value
    assert errores.tipo_articulo == "Orden"
    assert errores.campo == orden_inexistente

def test_actualizar_orden_lanza_error_si_no_esta_abierta(db_conexion, comanda_valida):
    cursor = db_conexion.cursor()
    cursor.execute(
        "INSERT INTO ORDEN (FechaHora,NombreCliente, Estado, Total) VALUES(?,?,?,?);",
        ("2026-11-21 10:15:00","Cliente Prueba", "CERRADA", 15000)
    )
    orden_id = cursor.lastrowid
    db_conexion.commit()

    with pytest.raises(ErrorEstadoOrdenInvalido) as excinfo:
        actualizar_orden(cursor,orden_id,comanda_valida)

    errores = excinfo.value
    assert errores.orden_id == orden_id
    assert errores.estado_actual == "CERRADA"
    assert "CERRADA" in str(errores)

def test_actualizar_orden_estado_abierta(db_conexion, comanda_valida):
    cursor = db_conexion.cursor()
    cursor.execute(
        "INSERT INTO ORDEN (OrdenID,FechaHora, NombreCliente, Estado, Total) VALUES(?,?,?,?,?);",
        (1,"2026-11-21 10:27:00", "Cliente Prueba", "ABIERTA", 15000)
    )

    assert actualizar_orden(cursor,1,comanda_valida) is True