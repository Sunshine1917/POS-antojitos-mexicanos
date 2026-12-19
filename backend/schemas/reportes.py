from pydantic import BaseModel, field_serializer
from schemas.orden import centavos_a_pesos


class CorteCajaRespuesta(BaseModel):
    FechaInicio: str
    FechaFin: str
    TotalOrdenesPagadas: int
    TotalOrdenesAbiertas: int
    TotalOrdenesCanceladas: int
    TotalVendido: int  # se serializa a pesos "0.00" en JSON
    TicketPromedio: int  # se serializa a pesos "0.00" en JSON

    @field_serializer("TotalVendido", "TicketPromedio", when_used="json")
    def serializar_a_pesos(self, valor: int) -> str:
        return centavos_a_pesos(valor)