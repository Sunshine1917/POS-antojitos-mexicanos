import datetime as dt
import sqlite3
import pytest
from db import dict_factory, get_db
from database import inicializar_db
from fastapi.testclient import TestClient
from main import app
from security import hashear_password


@pytest.fixture
def db_auth(tmp_path):
    ruta_temp = tmp_path / "test_auth.db"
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

    hora = dt.datetime.now(dt.timezone.utc).isoformat()
    conexion.execute(
        """
        INSERT INTO USUARIO (Nombre, Email, PasswordHash, RolID, Activo, FechaCreacion)
        VALUES (?, ?, ?, ?, ?, ?);
        """,
        (
            "Ana Admin",
            "admin@pos.com",
            hashear_password("Secret123!"),
            rol_admin_id,
            1,
            hora,
        ),
    )
    conexion.execute(
        """
        INSERT INTO USUARIO (Nombre, Email, PasswordHash, RolID, Activo, FechaCreacion)
        VALUES (?, ?, ?, ?, ?, ?);
        """,
        (
            "Luis Inactivo",
            "inactivo@pos.com",
            hashear_password("Secret123!"),
            rol_admin_id,
            0,
            hora,
        ),
    )
    conexion.commit()

    yield conexion

    conexion.close()


@pytest.fixture
def cliente_auth(db_auth):
    def override_get_db():
        cursor = db_auth.cursor()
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


def test_login_exitoso_y_obtener_me(cliente_auth):
    resp_login = cliente_auth.post(
        "/auth/login",
        data={"username": "ADMIN@POS.COM", "password": "Secret123!"},
    )
    assert resp_login.status_code == 200
    body = resp_login.json()
    assert body["token_type"] == "bearer"
    token = body["access_token"]

    resp_me = cliente_auth.get(
        "/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp_me.status_code == 200
    usuario = resp_me.json()
    assert usuario["Email"] == "admin@pos.com"
    assert usuario["Rol"] == "ADMINISTRADOR"
    assert "PasswordHash" not in usuario


def test_login_credenciales_invalidas(cliente_auth):
    resp = cliente_auth.post(
        "/auth/login",
        data={"username": "admin@pos.com", "password": "WrongPassword"},
    )
    assert resp.status_code == 401
    assert resp.json()["detail"] == "Credenciales inválidas"


def test_login_usuario_desactivado(cliente_auth):
    resp = cliente_auth.post(
        "/auth/login",
        data={"username": "inactivo@pos.com", "password": "Secret123!"},
    )
    assert resp.status_code == 403


def test_me_sin_token_o_token_invalido(cliente_auth):
    resp_sin_token = cliente_auth.get("/auth/me")
    assert resp_sin_token.status_code == 401

    resp_token_falso = cliente_auth.get(
        "/auth/me",
        headers={"Authorization": "Bearer token.falso.123"},
    )
    assert resp_token_falso.status_code == 401
