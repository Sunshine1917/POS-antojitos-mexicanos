import pytest
import sqlite3
import datetime as dt
from db import dict_factory, get_db
from database import inicializar_db
from fastapi.testclient import TestClient
from security import hashear_password
from main import app


@pytest.fixture
def db_e2e(tmp_path):
    ruta_temp = tmp_path / "test_antojitos.db"
    inicializar_db(ruta_temp)

    conexion = sqlite3.connect(ruta_temp, check_same_thread=False)
    conexion.row_factory = dict_factory
    conexion.execute("PRAGMA foreign_keys = ON;")

    platillos = [
        (1, "Chalupa Prueba", 800, 1),
        (2, "Torta de chalupa Prueba", 2500, 1),
        (3, "Taco dorado Prueba", 1500, 1),
    ]

    modificador = [
        (1, "Sabor: Queso Prueba", 0),
        (2, "Extra: Pollo", 800),
        (3, "Sin cebolla", 0),
    ]
    conexion.executemany(
        "INSERT INTO PLATILLO (PlatilloID,Name,PrecioActual, Activo) VALUES (?,?,?,?);",
        (platillos),
    )
    conexion.executemany(
        "INSERT INTO MODIFICADOR (ModificadorID,Name,PrecioExtra) VALUES (?,?,?);",
        (modificador),
    )
    conexion.executemany(
        "INSERT INTO PLATILLO_MODIFICADOR (PlatilloID, ModificadorID) VALUES(?,?);",
        [
            (1, 1),
            (2, 2),
            (2, 3),
            (3, 1),
            (3, 2),
        ],
    )
    conexion.executemany(
        "INSERT INTO ROL (Nombre) VALUES (?);",
        [("ADMINISTRADOR",), ("MESERO",), ("COCINERO",)],
    )
    rol_admin_id = conexion.execute(
        "SELECT RolID FROM ROL WHERE Nombre = 'ADMINISTRADOR';"
    ).fetchone()["RolID"]
    rol_COCINERO_id = conexion.execute(
        "SELECT RolID FROM ROL WHERE Nombre = 'COCINERO';"
    ).fetchone()["RolID"]

    ahora = dt.datetime.now(dt.timezone.utc).isoformat()
    conexion.execute(
        """
        INSERT INTO USUARIO (Nombre, Email, PasswordHash, RolID, Activo, FechaCreacion)
        VALUES (?, ?, ?, ?, ?, ?);
        """,
        (
            "Admin E2E",
            "admin@e2e.com",
            hashear_password("Secret123!"),
            rol_admin_id,
            1,
            ahora,
        ),
    )
    conexion.execute(
        """
        INSERT INTO USUARIO (Nombre, Email, PasswordHash, RolID, Activo, FechaCreacion)
        VALUES (?, ?, ?, ?, ?, ?);
        """,
        (
            "Cocinero E2E",
            "cocinero@e2e.com",
            hashear_password("Secret123!"),
            rol_COCINERO_id,
            1,
            ahora,
        ),
    )

    conexion.commit()

    yield conexion

    conexion.close()


@pytest.fixture
def cliente_e2e(db_e2e):
    def override_get_db():
        cursor = db_e2e.cursor()
        try:
            yield cursor
        finally:
            cursor.close()

    app.dependency_overrides[get_db] = override_get_db
    client = TestClient(app)
    resp_login = client.post(
        "/auth/login",
        data={"username": "admin@e2e.com", "password": "Secret123!"},
    )
    token = resp_login.json()["access_token"]
    client.headers.update({"Authorization": f"Bearer {token}"})
    try:
        yield client
    finally:
        client.close()
        app.dependency_overrides.pop(get_db, None)


def test_crear_y_leer_ticket(cliente_e2e):
    orden = {
        "NombreCliente": "Omar",
        "Platillos": [
            {
                "Platillo": 2,
                "Cantidad": 2,
                "Modificador": [2, 3],
                "Notas": None,
                "Contiene": [
                    {
                        "Platillo": 3,
                        "Cantidad": 3,
                        "Modificador": [1],
                        "Notas": None,
                        "Contiene": [],
                    }
                ],
            }
        ],
    }
    respuesta_post = cliente_e2e.post("/ordenes", json=orden)
    datos_post = respuesta_post.json()
    assert respuesta_post.status_code == 201
    assert datos_post["Total"] == "156.00"

    id_orden = datos_post["OrdenID"]
    respuesta_get = cliente_e2e.get(f"/ordenes/{id_orden}/ticket")
    datos_ticket = respuesta_get.json()
    assert respuesta_get.status_code == 200
    assert datos_ticket["OrdenID"] == id_orden
    assert datos_ticket["Total"] == datos_post["Total"]
    assert datos_ticket["Platillos"][0]["PrecioTotalPlatillo"] == "156.00"


def test_flujo_e2e_crear_editar_y_consultar_ticket(cliente_e2e):
    contenido_inicial = {
        "NombreCliente": "Cliente Original",
        "Platillos": [
            {
                "Platillo": 2,
                "Cantidad": 2,
                "Modificador": [2],
            }
        ],
    }
    respuesta_post = cliente_e2e.post("/ordenes", json=contenido_inicial)
    assert respuesta_post.status_code == 201
    datos_post = respuesta_post.json()
    orden_id = datos_post["OrdenID"]
    assert datos_post["Total"] == "66.00"

    respuesta_ticket_inicial = cliente_e2e.get(f"/ordenes/{orden_id}/ticket")
    assert respuesta_ticket_inicial.status_code == 200
    fecha_original = respuesta_ticket_inicial.json()["FechaPeticion"]

    contenido_actualizado = {
        "NombreCliente": "Cliente Actualizado",
        "Platillos": [
            {
                "Platillo": 1,
                "Cantidad": 2,
                "Modificador": [1],
                "Contiene": [
                    {
                        "Platillo": 2,
                        "Cantidad": 1,
                        "Modificador": [2],
                    }
                ],
            }
        ],
    }
    respuesta_put = cliente_e2e.put(f"/ordenes/{orden_id}", json=contenido_actualizado)
    assert respuesta_put.status_code == 200
    datos_put = respuesta_put.json()
    assert datos_put["OrdenID"] == orden_id
    assert datos_put["Message"] == "Orden actualizada exitosamente"

    respuesta_ticket = cliente_e2e.get(f"/ordenes/{orden_id}/ticket")
    assert respuesta_ticket.status_code == 200
    ticket = respuesta_ticket.json()
    assert ticket["OrdenID"] == orden_id
    assert ticket["NombreCliente"] == "Cliente Actualizado"
    assert ticket["FechaPeticion"] == fecha_original
    assert ticket["Total"] == "82.00"
    assert len(ticket["Platillos"]) == 1
    assert ticket["Platillos"][0]["NombrePlatillo"] == "Chalupa Prueba"
    assert ticket["Platillos"][0]["Cantidad"] == 2
    assert ticket["Platillos"][0]["PrecioTotalPlatillo"] == "82.00"
    assert len(ticket["Platillos"][0]["Contiene"]) == 1
    assert (
        ticket["Platillos"][0]["Contiene"][0]["NombrePlatillo"]
        == "Torta de chalupa Prueba"
    )


def test_put_rechaza_edicion_de_orden_no_abierta_y_conserva_datos(cliente_e2e, db_e2e):
    contenido_inicial = {
        "NombreCliente": "Cliente Cerrado",
        "Platillos": [
            {
                "Platillo": 2,
                "Cantidad": 2,
                "Modificador": [2],
            }
        ],
    }
    respuesta_post = cliente_e2e.post("/ordenes/", json=contenido_inicial)
    assert respuesta_post.status_code == 201
    orden_id = respuesta_post.json()["OrdenID"]
    total_inicial = respuesta_post.json()["Total"]

    db_e2e.execute(
        "UPDATE ORDEN SET Estado=? WHERE OrdenID = ?;",
        ("CERRADA", orden_id),
    )
    db_e2e.commit()

    intento_edicion = {
        "NombreCliente": "Intento Modificacion",
        "Platillos": [
            {
                "Platillo": 1,
                "Cantidad": 1,
                "Modificador": [1],
            }
        ],
    }
    respuesta_put = cliente_e2e.put(f"/ordenes/{orden_id}", json=intento_edicion)
    assert respuesta_put.status_code == 409

    fila_orden = db_e2e.execute(
        "SELECT NombreCliente, Total, Estado FROM ORDEN WHERE OrdenID = ?;",
        (orden_id,),
    ).fetchone()
    assert fila_orden["NombreCliente"] == "Cliente Cerrado"
    assert fila_orden["Estado"] == "CERRADA"

    respuesta_ticket = cliente_e2e.get(f"/ordenes/{orden_id}/ticket")
    assert respuesta_ticket.status_code == 200
    ticket = respuesta_ticket.json()
    assert ticket["NombreCliente"] == "Cliente Cerrado"
    assert ticket["Total"] == total_inicial
    assert len(ticket["Platillos"]) == 1
    assert ticket["Platillos"][0]["Cantidad"] == 2


def test_get_ordenes_devuelve_solo_abiertas_en_orden_fifo_y_total_como_texto(
    cliente_e2e, db_e2e
):
    db_e2e.executemany(
        """
        INSERT INTO ORDEN (OrdenID, FechaHora, NombreCliente, Total, Estado)
        VALUES (?,?,?,?,?);
        """,
        [
            (101, "2026-12-02 11:00:00", "Cliente Mas Reciente", 12550, "ABIERTA"),
            (102, "2026-12-02 09:00:00", "Cliente Pagado", 8000, "PAGADA"),
            (103, "2026-12-02 09:30:00", "Cliente Mas Antiguo", 4500, "ABIERTA"),
            (104, "2026-12-02 10:15:00", "Cliente Intermedio", 9905, "ABIERTA"),
            (105, "2026-12-02 08:30:00", "Cliente Cerrado", 3000, "CERRADA"),
        ],
    )

    db_e2e.commit()

    respuesta = cliente_e2e.get("/ordenes")
    assert respuesta.status_code == 200
    datos = respuesta.json()

    assert [orden["OrdenID"] for orden in datos] == [103, 104, 101]
    assert [orden["NombreCliente"] for orden in datos] == [
        "Cliente Mas Antiguo",
        "Cliente Intermedio",
        "Cliente Mas Reciente",
    ]

    assert [orden["Total"] for orden in datos] == ["45.00", "99.05", "125.50"]
    assert all(isinstance(orden["Total"], str) for orden in datos)

    assert all(orden["Estado"] == "ABIERTA" for orden in datos)


def test_get_comanda_devuelve_jerarquia_y_nombres_esperados(cliente_e2e):
    contenido_orden = {
        "NombreCliente": "Cliente Comanda",
        "Platillos": [
            {
                "Platillo": 2,
                "Cantidad": 1,
                "Modificador": [3],
                "Notas": "Bien dorada",
                "Contiene": [
                    {
                        "Platillo": 3,
                        "Cantidad": 2,
                        "Modificador": [1, 2],
                        "Notas": "Sin salsa",
                        "Contiene": [],
                    }
                ],
            }
        ],
    }

    respuesta_post = cliente_e2e.post("/ordenes", json=contenido_orden)
    assert respuesta_post.status_code == 201
    orden_id = respuesta_post.json()["OrdenID"]

    respuesta_comanda = cliente_e2e.get(f"/ordenes/{orden_id}/comanda")
    assert respuesta_comanda.status_code == 200
    comanda = respuesta_comanda.json()

    assert comanda["OrdenID"] == orden_id
    assert comanda["NombreCliente"] == "Cliente Comanda"
    assert "FechaPeticion" in comanda
    assert "Total" not in comanda

    assert len(comanda["Platillos"]) == 1
    raiz = comanda["Platillos"][0]
    assert raiz["NombrePlatillo"] == "Torta de chalupa Prueba"
    assert raiz["Cantidad"] == 1
    assert raiz["Notas"] == "Bien dorada"
    assert raiz["Modificadores"] == [
        {"ModificadorID": 3, "NombreModificador": "Sin cebolla", "Cantidad": 1}
    ]
    assert "PrecioTotalPlatillo" not in raiz

    assert len(raiz["Contiene"]) == 1
    hijo = raiz["Contiene"][0]
    assert hijo["NombrePlatillo"] == "Taco dorado Prueba"
    assert hijo["Cantidad"] == 2
    assert hijo["Notas"] == "Sin salsa"
    assert hijo["Modificadores"] == [
        {"ModificadorID": 1, "NombreModificador": "Sabor: Queso Prueba", "Cantidad": 1},
        {"ModificadorID": 2, "NombreModificador": "Extra: Pollo", "Cantidad": 1},
    ]
    assert hijo["Contiene"] == []


def test_get_comanda_con_id_inexistente_responde_404(cliente_e2e):
    id_inexistente = 99999
    respuesta = cliente_e2e.get(f"/ordenes/{id_inexistente}/comanda")

    assert respuesta.status_code == 404
    detalle = respuesta.json()["detail"]
    assert "no existe" in detalle.lower()


def test_get_ticket_con_id_inexistente_responde_404(cliente_e2e):
    id_inexistente = 99999
    respuesta = cliente_e2e.get(f"/ordenes/{id_inexistente}/ticket")

    assert respuesta.status_code == 404
    detalle = respuesta.json()["detail"]
    assert "no existe" in detalle.lower()


def test_flujo_e2e_crear_y_cobrar_orden_conserva_total_y_marca_pagada(
    cliente_e2e, db_e2e
):
    contenido_orden = {
        "NombreCliente": "Cliente Que Paga",
        "Platillos": [
            {
                "Platillo": 2,
                "Cantidad": 2,
                "Modificador": [2],
            }
        ],
    }

    respuesta_post = cliente_e2e.post("/ordenes", json=contenido_orden)
    assert respuesta_post.status_code == 201
    datos_post = respuesta_post.json()
    orden_id = datos_post["OrdenID"]
    total_esperado = datos_post["Total"]

    respuesta_cobro = cliente_e2e.post(f"/ordenes/{orden_id}/cobrar")
    assert respuesta_cobro.status_code == 200
    datos_cobro = respuesta_cobro.json()
    assert datos_cobro["OrdenID"] == orden_id
    assert datos_cobro["Total"] == total_esperado
    assert isinstance(datos_cobro["Total"], str)
    assert "Message" in datos_cobro and len(datos_cobro["Message"]) > 0

    fila_orden = db_e2e.execute(
        "SELECT Estado FROM ORDEN WHERE OrdenID = ?;",
        (orden_id,),
    ).fetchone()
    assert fila_orden["Estado"] == "PAGADA"

    respuesta_ticket = cliente_e2e.get(f"/ordenes/{orden_id}/ticket")
    assert respuesta_ticket.status_code == 200
    assert respuesta_ticket.json()["Total"] == total_esperado


def test_post_cobrar_rechaza_orden_cerrada_con_409_y_conserva_estado(
    cliente_e2e, db_e2e
):
    contenido_orden = {
        "NombreCliente": "Cliente Orden Cerrada",
        "Platillos": [
            {
                "Platillo": 2,
                "Cantidad": 2,
                "Modificador": [2],
            }
        ],
    }

    respuesta_post = cliente_e2e.post("/ordenes", json=contenido_orden)
    assert respuesta_post.status_code == 201
    orden_id = respuesta_post.json()["OrdenID"]

    db_e2e.execute(
        "UPDATE ORDEN SET Estado = ? WHERE OrdenID = ?;",
        ("CERRADA", orden_id),
    )
    db_e2e.commit()

    respuesta_cobro = cliente_e2e.post(f"/ordenes/{orden_id}/cobrar")
    assert respuesta_cobro.status_code == 409
    detalle = respuesta_cobro.json()["detail"]
    assert "no puede modificarse" in detalle.lower()

    fila_orden = db_e2e.execute(
        "SELECT Estado FROM ORDEN WHERE OrdenID = ?;", (orden_id,)
    ).fetchone()
    assert fila_orden["Estado"] == "CERRADA"


def test_get_modificadores_devuelve_catalogo_esperado(cliente_e2e):
    respuesta = cliente_e2e.get("/menu/modificadores")
    assert respuesta.status_code == 200

    modificadores = respuesta.json()
    assert len(modificadores) == 3
    assert modificadores == [
        {"ModificadorID": 1, "Name": "Sabor: Queso Prueba", "PrecioExtra": 0},
        {"ModificadorID": 2, "Name": "Extra: Pollo", "PrecioExtra": 800},
        {"ModificadorID": 3, "Name": "Sin cebolla", "PrecioExtra": 0},
    ]


def test_post_orden_combinacion_invalida_devuelve_422(cliente_e2e, db_e2e):
    orden_invalida = {
        "NombreCliente": "Atacante Directo",
        "Platillos": [
            {
                "Platillo": 2,
                "Cantidad": 1,
                "Modificador": [1],
            }
        ],
    }

    respuesta = cliente_e2e.post("/ordenes", json=orden_invalida)

    assert respuesta.status_code == 422
    assert "no está permitido" in respuesta.json()["detail"]

    cursor = db_e2e.cursor()
    cursor.execute("SELECT COUNT(*) AS total FROM ORDEN;")
    assert cursor.fetchone()["total"] == 0


def test_ordenes_sin_token_responde_401(db_e2e):
    def override_get_db():
        cursor = db_e2e.cursor()
        try:
            yield cursor
        finally:
            cursor.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as client_sin_token:
        assert client_sin_token.get("/ordenes").status_code == 401
    app.dependency_overrides.pop(get_db, None)


def test_COCINERO_no_puede_cobrar_pero_si_ver_ordenes(db_e2e):
    def override_get_db():
        cursor = db_e2e.cursor()
        try:
            yield cursor
        finally:
            cursor.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as client:
        resp_login = client.post(
            "/auth/login",
            data={"username": "cocinero@e2e.com", "password": "Secret123!"},
        )
        token = resp_login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        assert client.get("/ordenes", headers=headers).status_code == 200
        assert client.post("/ordenes/1/cobrar", headers=headers).status_code == 403
    app.dependency_overrides.pop(get_db, None)
