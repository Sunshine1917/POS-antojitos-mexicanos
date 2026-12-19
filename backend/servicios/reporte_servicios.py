import datetime as dt
import sqlite3


def generar_corte_caja(
    cursor: sqlite3.Cursor,
    fecha_inicio: str | None = None,
    fecha_fin: str | None = None,
) -> dict:
    hoy = dt.date.today().isoformat()
    inicio = fecha_inicio or hoy
    fin = fecha_fin or inicio

    if inicio > fin:
        raise ValueError("fecha_inicio no puede ser mayor que fecha_fin")

    # Conteo por estado en el rango de fechas
    cursor.execute(
        """
        SELECT Estado, COUNT(*) AS Cantidad, COALESCE(SUM(Total), 0) AS SumaTotal
        FROM ORDEN
        WHERE DATE(FechaHora) BETWEEN ? AND ?
        GROUP BY Estado;
        """,
        (inicio, fin),
    )
    filas = cursor.fetchall()

    conteos = {"PAGADA": 0, "ABIERTA": 0, "CANCELADA": 0}
    total_vendido = 0

    for fila in filas:
        estado = fila["Estado"]
        if estado in conteos:
            conteos[estado] = fila["Cantidad"]
        if estado == "PAGADA":
            total_vendido = fila["SumaTotal"]

    pagadas = conteos["PAGADA"]
    ticket_promedio = round(total_vendido / pagadas) if pagadas > 0 else 0

    return {
        "FechaInicio": inicio,
        "FechaFin": fin,
        "TotalOrdenesPagadas": pagadas,
        "TotalOrdenesAbiertas": conteos["ABIERTA"],
        "TotalOrdenesCanceladas": conteos["CANCELADA"],
        "TotalVendido": total_vendido,
        "TicketPromedio": ticket_promedio,
    }