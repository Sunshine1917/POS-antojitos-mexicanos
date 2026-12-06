import sqlite3
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException
from db import get_db

router = APIRouter(
    prefix="/menu",
    tags=["menu"],
    responses={404: {"message": "Not found"}},
)


@router.get("/")
def get_menu(cursor: Annotated[sqlite3.Cursor, Depends(get_db)]):
    try:
        cursor.execute("SELECT PlatilloID, Name, PrecioActual, Activo FROM PLATILLO;")
        return cursor.fetchall()
    except sqlite3.Error:
        raise HTTPException(status_code=500, detail="Error al consultar base de datos")


@router.get("/modificadores")
def get_modificadores(cursor: Annotated[sqlite3.Cursor, Depends(get_db)]):
    try:
        cursor.execute("SELECT ModificadorID, Name, PrecioExtra FROM MODIFICADOR;")
        return cursor.fetchall()
    except sqlite3.Error:
        raise HTTPException(status_code=500, detail="Error al consultar modificadores")
