from pydantic import BaseModel

class TokenRespuesta(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UsuarioRespuesta(BaseModel):
    UsuarioID: int
    Nombre: str
    Email: str
    Rol: str
    Activo: bool