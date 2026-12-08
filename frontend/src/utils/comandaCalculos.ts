export interface ModificadorSeleccionado {
  ModificadorID: number;
  Name: string;
  PrecioExtra: number;
}

export interface ItemComanda {
  comandaID: string;
  PlatilloID: number;
  NombrePlatillo: string;
  PrecioBase: number;
  Cantidad: number;
  Modificadores: ModificadorSeleccionado[];
  Notas: string;
  Contiene: ItemComanda[];
}

export function calcularTotalLinea(item: ItemComanda): number {
  let sumaModificadores = item.Modificadores.reduce(
    (acumulado, mod) => acumulado + mod.PrecioExtra,
    0,
  );

  let sumaHijos = item.Contiene.reduce(
    (acumulado, hijo) => acumulado + calcularTotalLinea(hijo),
    0,
  );

  return (item.PrecioBase + sumaModificadores + sumaHijos) * item.Cantidad;
}

export function calcularSubtotalComanda(items: ItemComanda[]): number {
  return items.reduce(
    (acumulado, item) => acumulado + calcularTotalLinea(item),
    0,
  );
}

export function contarArticulosComanda(items: ItemComanda[]): number {
  return items.reduce((acumulado, item) => acumulado + item.Cantidad, 0);
}
