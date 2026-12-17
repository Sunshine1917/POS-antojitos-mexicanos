
import pytest
import jwt
from security import hashear_password, verificar_password, crear_token_acceso, decodificar_token

def test_hashear_y_verificar_password():
    password_plano = "Tacos1234!"
    password_hasheado = hashear_password(password_plano)

    assert password_hasheado != password_plano
    assert verificar_password(password_plano, password_hasheado) is True
    assert verificar_password("ClaveMala!", password_hasheado) is False

def test_crear_y_decodificar_token_acceso():
    token = crear_token_acceso(usuario_id=7,rol="ADMINISTRADOR")
    datos = decodificar_token(token)

    assert datos["sub"] == "7"
    assert datos["rol"] == "ADMINISTRADOR"
    assert "iat" in datos
    assert "exp" in datos
    assert "jti" in datos


def test_decodificar_token_invalido_lanza_error():
    with pytest.raises(jwt.InvalidTokenError):
        decodificar_token("token.falso.123")