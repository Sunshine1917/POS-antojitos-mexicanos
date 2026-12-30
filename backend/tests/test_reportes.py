import datetime as dt
import sqlite3
import pytest
from db import dict_factory, get_db
from database import inicializar_db
from fastapi.testclient import TestClient
from main import app
from security import hashear_password


@pytest.fixture
def db_reportes(tmp_path):
    ruta_temp = tmp_path / "test_reportes.db"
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

    # Órdenes de prueba: 2 PAGADA en rango, 1 ABIERTA, 1 CANCELADA, 1 fuera de rango
    conexion.executemany(
        """
        INSERT INTO ORDEN (OrdenID, FechaHora, NombreCliente, Total, Estado)
        VALUES (?, ?, ?, ?, ?);
        """,
        [
            (1, "2026-12-19 10:00:00", "Cliente 1", 10000, "PAGADA"),
            (2, "2026-12-19 12:30:00", "Cliente 2", 20000, "PAGADA"),
            (3, "2026-12-19 13:00:00", "Cliente 3", 5000, "ABIERTA"),
            (4, "2026-12-19 14:00:00", "Cliente 4", 8000, "CANCELADA"),
            (5, "2026-12-18 15:00:00", "Cliente Ayer", 50000, "PAGADA"),
        ],
    )
    conexion.commit()

    yield conexion

    conexion.close()


@pytest.fixture
def cliente_reportes(db_reportes):
    def override_get_db():
        cursor = db_reportes.cursor()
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


def test_corte_caja_por_fecha_calcula_solo_pagadas(cliente_reportes):
    headers = obtener_headers(cliente_reportes, "admin@pos.com", "Secret123!")
    resp = cliente_reportes.get(
        "/reportes/corte-caja?fecha_inicio=2026-12-19&fecha_fin=2026-12-19",
        headers=headers,
    )
    assert resp.status_code == 200
    datos = resp.json()
    assert datos["TotalOrdenesPagadas"] == 2
    assert datos["TotalOrdenesAbiertas"] == 1
    assert datos["TotalOrdenesCanceladas"] == 1
    assert datos["TotalVendido"] == "300.00"
    assert datos["TicketPromedio"] == "150.00"


def test_corte_caja_rango_sin_ventas_devuelve_ceros(cliente_reportes):
    headers = obtener_headers(cliente_reportes, "admin@pos.com", "Secret123!")
    resp = cliente_reportes.get(
        "/reportes/corte-caja?fecha_inicio=2026-01-01&fecha_fin=2026-01-02",
        headers=headers,
    )
    assert resp.status_code == 200
    datos = resp.json()
    assert datos["TotalOrdenesPagadas"] == 0
    assert datos["TotalVendido"] == "0.00"
    assert datos["TicketPromedio"] == "0.00"


def test_corte_caja_rango_invalido_devuelve_400(cliente_reportes):
    headers = obtener_headers(cliente_reportes, "admin@pos.com", "Secret123!")
    resp = cliente_reportes.get(
        "/reportes/corte-caja?fecha_inicio=2026-12-20&fecha_fin=2026-12-19",
        headers=headers,
    )
    assert resp.status_code == 400


def test_mesero_no_puede_ver_corte_caja_devuelve_403(cliente_reportes):
    headers = obtener_headers(cliente_reportes, "mesero@pos.com", "Secret123!")
    resp = cliente_reportes.get("/reportes/corte-caja", headers=headers)
    assert resp.status_code == 403
