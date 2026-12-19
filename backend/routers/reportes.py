import sqlite3
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, Query, status
from db import get_db
from dependencies import requerir_rol
from schemas.reportes import CorteCajaRespuesta
from servicios.reporte_servicios import generar_corte_caja

router = APIRouter(
    prefix="/reportes",
    tags=["reportes"],
)


@router.get(
    "/corte-caja",
    response_model=CorteCajaRespuesta,
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(requerir_rol("ADMINISTRADOR"))],
)
def obtener_corte_caja(
    cursor: Annotated[sqlite3.Cursor, Depends(get_db)],
    fecha_inicio: Annotated[str | None, Query(pattern=r"^\d{4}-\d{2}-\d{2}$")] = None,
    fecha_fin: Annotated[str | None, Query(pattern=r"^\d{4}-\d{2}-\d{2}$")] = None,
):
    try:
        return generar_corte_caja(cursor, fecha_inicio, fecha_fin)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except sqlite3.Error as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error en la base de datos: {e}",
        )