import datetime as dt
import os
import secrets
import uuid
import jwt 
from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()

SECRET_KEY = os.getenv("SECRET_KEY") or secrets.token_urlsafe(32)
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

def hashear_password(password: str) -> str:
    return password_hash.hash(password)

def verificar_password(password_plano: str, password_hash_guardado: str) -> bool:
    return password_hash.verify(password_plano, password_hash_guardado)

def crear_token_acceso(usuario_id: int, rol:str) -> str:
    hora = dt.datetime.now(dt.timezone.utc)
    datos = {
        "sub": str(usuario_id),
        "rol": rol,
        "iat": hora,
        "exp": hora + dt.timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
        "jti": str(uuid.uuid4()),
    }
    return jwt.encode(datos, SECRET_KEY, algorithm=ALGORITHM)

def decodificar_token(token:str) -> dict:
    return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])