import datetime as dt
import sqlite3
import pytest
from db import dict_factory, get_db
from database import inicializar_db
from fastapi.testclient import TestClient
from main import app
from security import hashear_password


@pytest.fixture
def db_usuarios(tmp_path):
    ruta_temp = tmp_path / "test_usuarios.db"
    inicializar_db(ruta_temp)

    conexion = sqlite3.connect(ruta_temp, check_same_thread=False)
    conexion.row_factory = dict_factory
    conexion.execute("PRAGMA foreign_keys = ON;")

    conexion.executemany(
        "INSERT INTO ROL (Nombre) VALUES (?);",
        [("ADMINISTRADOR",), ("MESERO",), ("COCINA",)],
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
        ("Ana Admin", "admin@pos.com", hashear_password("Secret123!"), rol_admin_id, ahora),
    )
    conexion.execute(
        """
        INSERT INTO USUARIO (Nombre, Email, PasswordHash, RolID, Activo, FechaCreacion)
        VALUES (?, ?, ?, ?, 1, ?);
        """,
        ("Juan Mesero", "mesero@pos.com", hashear_password("Secret123!"), rol_mesero_id, ahora),
    )
    conexion.commit()

    yield conexion

    conexion.close()


@pytest.fixture
def cliente_usuarios(db_usuarios):
    def override_get_db():
        cursor = db_usuarios.cursor()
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


def test_admin_crea_usuario_exitosamente(cliente_usuarios):
    headers = obtener_headers(cliente_usuarios, "admin@pos.com", "Secret123!")
    resp = cliente_usuarios.post(
        "/usuarios",
        json={
            "Nombre": "Pedro Cocina",
            "Email": "PEDRO@POS.COM",
            "Password": "PasswordSegura123",
            "Rol": "cocina",
        },
        headers=headers,
    )
    assert resp.status_code == 201
    datos = resp.json()
    assert datos["Email"] == "pedro@pos.com"
    assert datos["Rol"] == "COCINA"
    assert datos["Activo"] == 1
    assert "PasswordHash" not in datos
    assert "Password" not in datos


def test_crear_usuario_email_duplicado_devuelve_409(cliente_usuarios):
    headers = obtener_headers(cliente_usuarios, "admin@pos.com", "Secret123!")
    resp = cliente_usuarios.post(
        "/usuarios",
        json={
            "Nombre": "Otro Mesero",
            "Email": "mesero@pos.com",
            "Password": "PasswordSegura123",
            "Rol": "MESERO",
        },
        headers=headers,
    )
    assert resp.status_code == 409


def test_crear_usuario_rol_inexistente_devuelve_400(cliente_usuarios):
    headers = obtener_headers(cliente_usuarios, "admin@pos.com", "Secret123!")
    resp = cliente_usuarios.post(
        "/usuarios",
        json={
            "Nombre": "Alguien",
            "Email": "nuevo@pos.com",
            "Password": "PasswordSegura123",
            "Rol": "GERENTE",
        },
        headers=headers,
    )
    assert resp.status_code == 400


def test_mesero_no_puede_crear_usuarios_devuelve_403(cliente_usuarios):
    headers = obtener_headers(cliente_usuarios, "mesero@pos.com", "Secret123!")
    resp = cliente_usuarios.post(
        "/usuarios",
        json={
            "Nombre": "Intruso",
            "Email": "intruso@pos.com",
            "Password": "PasswordSegura123",
            "Rol": "MESERO",
        },
        headers=headers,
    )
    assert resp.status_code == 403