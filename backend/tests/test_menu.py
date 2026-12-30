import datetime as dt
import sqlite3
import pytest
from db import dict_factory, get_db
from database import inicializar_db
from fastapi.testclient import TestClient
from main import app
from security import hashear_password


@pytest.fixture
def db_menu(tmp_path):
    ruta_temp = tmp_path / "test_menu.db"
    inicializar_db(ruta_temp)

    conexion = sqlite3.connect(ruta_temp, check_same_thread=False)
    conexion.row_factory = dict_factory
    conexion.execute("PRAGMA foreign_keys = ON;")

    conexion.executemany(
        "INSERT INTO ROL (Nombre) VALUES (?);",
        [("ADMINISTRADOR",), ("MESERO",), ("COCINERO",)],
    )
    rol_admin_id = conexion.execute(
        "SELECT RolID FROM ROL WHERE Nombre = 'ADMINISTRADOR';"
    ).fetchone()["RolID"]
    rol_mesero_id = conexion.execute(
        "SELECT RolID FROM ROL WHERE Nombre = 'MESERO';"
    ).fetchone()["RolID"]

    ahora = dt.datetime.now(dt.timezone.utc).isoformat()
    conexion.execute(
        """
        INSERT INTO USUARIO (Nombre, Email, PasswordHash, RolID, Activo, FechaCreacion)
        VALUES (?, ?, ?, ?, 1, ?);
        """,
        (
            "Ana Admin",
            "admin@pos.com",
            hashear_password("Secret123!"),
            rol_admin_id,
            ahora,
        ),
    )
    conexion.execute(
        """
        INSERT INTO USUARIO (Nombre, Email, PasswordHash, RolID, Activo, FechaCreacion)
        VALUES (?, ?, ?, ?, 1, ?);
        """,
        (
            "Juan Mesero",
            "mesero@pos.com",
            hashear_password("Secret123!"),
            rol_mesero_id,
            ahora,
        ),
    )

    conexion.executemany(
        "INSERT INTO MODIFICADOR (ModificadorID, Name, PrecioExtra) VALUES (?, ?, ?);",
        [
            (1, "Salsa verde", 0),
            (2, "Extra queso", 500),
        ],
    )
    conexion.commit()

    yield conexion

    conexion.close()


@pytest.fixture
def cliente_menu(db_menu):
    def override_get_db():
        cursor = db_menu.cursor()
        try:
            yield cursor
        finally:
            cursor.close()

    app.dependency_overrides[get_db] = override_get_db
    client = TestClient(app)
    try:
        yield client
    finally:
        client.close()
        app.dependency_overrides.pop(get_db, None)


def obtener_headers(client: TestClient, email: str, password: str) -> dict:
    resp = client.post("/auth/login", data={"username": email, "password": password})
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


def test_admin_crea_edita_y_cambia_estado_platillo(cliente_menu):
    headers = obtener_headers(cliente_menu, "admin@pos.com", "Secret123!")

    # 1. Crear platillo
    resp_crear = cliente_menu.post(
        "/menu/platillos",
        json={
            "Name": "Quesadilla de flor",
            "PrecioActual": 3500,
            "ModificadoresPermitidos": [1, 2],
        },
        headers=headers,
    )
    assert resp_crear.status_code == 201
    platillo = resp_crear.json()
    pid = platillo["PlatilloID"]
    assert platillo["Name"] == "Quesadilla de flor"
    assert platillo["PrecioActual"] == 3500
    assert platillo["Activo"] == 1
    assert platillo["ModificadoresPermitidos"] == [1, 2]

    # 2. Editar platillo
    resp_edit = cliente_menu.put(
        f"/menu/platillos/{pid}",
        json={
            "Name": "Quesadilla especial",
            "PrecioActual": 4000,
            "ModificadoresPermitidos": [2],
        },
        headers=headers,
    )
    assert resp_edit.status_code == 200
    editado = resp_edit.json()
    assert editado["Name"] == "Quesadilla especial"
    assert editado["PrecioActual"] == 4000
    assert editado["ModificadoresPermitidos"] == [2]

    # 3. Desactivar platillo
    resp_off = cliente_menu.patch(
        f"/menu/platillos/{pid}/estado",
        json={"Activo": False},
        headers=headers,
    )
    assert resp_off.status_code == 200
    assert resp_off.json()["Activo"] == 0

    # 4. Reactivar platillo
    resp_on = cliente_menu.patch(
        f"/menu/platillos/{pid}/estado",
        json={"Activo": True},
        headers=headers,
    )
    assert resp_on.status_code == 200
    assert resp_on.json()["Activo"] == 1


def test_crear_platillo_con_modificador_inexistente_devuelve_400(cliente_menu):
    headers = obtener_headers(cliente_menu, "admin@pos.com", "Secret123!")
    resp = cliente_menu.post(
        "/menu/platillos",
        json={
            "Name": "Sope",
            "PrecioActual": 2500,
            "ModificadoresPermitidos": [999],
        },
        headers=headers,
    )
    assert resp.status_code == 400


def test_mesero_no_puede_modificar_menu_devuelve_403(cliente_menu):
    headers = obtener_headers(cliente_menu, "mesero@pos.com", "Secret123!")

    assert (
        cliente_menu.post(
            "/menu/platillos",
            json={"Name": "Huarache", "PrecioActual": 4500},
            headers=headers,
        ).status_code
        == 403
    )
    assert (
        cliente_menu.put(
            "/menu/platillos/1",
            json={"Name": "Huarache", "PrecioActual": 4500},
            headers=headers,
        ).status_code
        == 403
    )
    assert (
        cliente_menu.patch(
            "/menu/platillos/1/estado",
            json={"Activo": False},
            headers=headers,
        ).status_code
        == 403
    )


def test_editar_y_cambiar_estado_platillo_inexistente_devuelve_404(cliente_menu):
    headers = obtener_headers(cliente_menu, "admin@pos.com", "Secret123!")

    assert (
        cliente_menu.put(
            "/menu/platillos/9999",
            json={"Name": "No existe", "PrecioActual": 1000},
            headers=headers,
        ).status_code
        == 404
    )
    assert (
        cliente_menu.patch(
            "/menu/platillos/9999/estado",
            json={"Activo": False},
            headers=headers,
        ).status_code
        == 404
    )


def test_admin_crea_y_edita_modificador(cliente_menu):
    headers = obtener_headers(cliente_menu, "admin@pos.com", "Secret123!")

    # 1. Crear modificador (gratis, PrecioExtra = 0)
    resp_crear = cliente_menu.post(
        "/menu/modificadores",
        json={"Name": "Salsa macha", "PrecioExtra": 0},
        headers=headers,
    )
    assert resp_crear.status_code == 201
    mod = resp_crear.json()
    mid = mod["ModificadorID"]
    assert mod["Name"] == "Salsa macha"
    assert mod["PrecioExtra"] == 0

    # 2. Editar modificador (ahora con costo extra)
    resp_edit = cliente_menu.put(
        f"/menu/modificadores/{mid}",
        json={"Name": "Salsa macha especial", "PrecioExtra": 1000},
        headers=headers,
    )
    assert resp_edit.status_code == 200
    editado = resp_edit.json()
    assert editado["Name"] == "Salsa macha especial"
    assert editado["PrecioExtra"] == 1000


def test_crear_modificador_precio_negativo_devuelve_422(cliente_menu):
    headers = obtener_headers(cliente_menu, "admin@pos.com", "Secret123!")
    resp = cliente_menu.post(
        "/menu/modificadores",
        json={"Name": "Descuento raro", "PrecioExtra": -100},
        headers=headers,
    )
    assert resp.status_code == 422


def test_mesero_no_puede_gestionar_modificadores_devuelve_403(cliente_menu):
    headers = obtener_headers(cliente_menu, "mesero@pos.com", "Secret123!")

    assert (
        cliente_menu.post(
            "/menu/modificadores",
            json={"Name": "Aguacate", "PrecioExtra": 1500},
            headers=headers,
        ).status_code
        == 403
    )
    assert (
        cliente_menu.put(
            "/menu/modificadores/1",
            json={"Name": "Salsa roja", "PrecioExtra": 0},
            headers=headers,
        ).status_code
        == 403
    )


def test_editar_modificador_inexistente_devuelve_404(cliente_menu):
    headers = obtener_headers(cliente_menu, "admin@pos.com", "Secret123!")
    resp = cliente_menu.put(
        "/menu/modificadores/9999",
        json={"Name": "No existe", "PrecioExtra": 500},
        headers=headers,
    )
    assert resp.status_code == 404
