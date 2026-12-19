from pydantic import BaseModel, ConfigDict, Field

class PlatilloCrear(BaseModel):
    model_config = ConfigDict(extra="forbid")

    Name: str = Field(min_length=2, max_length=100)
    PrecioActual: int = Field(gt=0)  # en centavos, igual que en tu BD
    ModificadoresPermitidos: list[int] = Field(default_factory=list)


class PlatilloActualizar(BaseModel):
    model_config = ConfigDict(extra="forbid")

    Name: str = Field(min_length=2, max_length=100)
    PrecioActual: int = Field(gt=0)
    ModificadoresPermitidos: list[int] = Field(default_factory=list)


class PlatilloEstadoActualizar(BaseModel):
    model_config = ConfigDict(extra="forbid")

    Activo: bool


class PlatilloRespuesta(BaseModel):
    PlatilloID: int
    Name: str
    PrecioActual: int
    Activo: int
    ModificadoresPermitidos: list[int]

class ModificadorCrear(BaseModel):
    model_config = ConfigDict(extra="forbid")

    Name: str = Field(min_length=2, max_length=100)
    PrecioExtra: int = Field(ge=0)  # en centavos; 0 si no tiene costo extra


class ModificadorActualizar(BaseModel):
    model_config = ConfigDict(extra="forbid")

    Name: str = Field(min_length=2, max_length=100)
    PrecioExtra: int = Field(ge=0)


class ModificadorRespuesta(BaseModel):
    ModificadorID: int
    Name: str
    PrecioExtra: int