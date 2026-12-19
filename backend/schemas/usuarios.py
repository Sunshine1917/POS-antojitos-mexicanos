from pydantic import BaseModel, ConfigDict, EmailStr, Field

class UsuarioCrear(BaseModel):
    model_config = ConfigDict(extra="forbid")

    Nombre: str = Field(min_length=2, max_length=100)
    Email: EmailStr
    Password: str = Field(min_length=8)
    Rol: str = Field(min_length=2, max_length=50)

class UsuarioRespuesta(BaseModel):
    UsuarioID: int
    Nombre: str
    Email: str
    Rol: str
    Activo: int
    FechaCreacion: str

class UsuarioEstadoActualizar(BaseModel):
    model_config = ConfigDict(extra="forbid")
    Activo: bool