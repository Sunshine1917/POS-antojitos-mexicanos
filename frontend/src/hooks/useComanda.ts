import { useState } from "react";
import {
  calcularSubtotalComanda,
  contarArticulosComanda,
  type ItemComanda,
} from "../utils/comandaCalculos";
import type { PlatilloMenu } from "./useMenu";
import { obtenerModificadores, type ModificadorCatalogo } from "../api/menu";
import type { ComandaDetalle, NodoPlatilloDetalle } from "../api/ordenes";

function generarUid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function esRenglonSencilloMismoPlatillo(
  item: ItemComanda,
  platilloID: number,
): boolean {
  return (
    item.PlatilloID === platilloID &&
    item.Modificadores.length === 0 &&
    item.Notas.trim() === "" &&
    item.Contiene.length === 0
  );
}

function resolverModificadorCatalogo(
  nombreMod: string,
  catalogoModificadores: ModificadorCatalogo[],
): ModificadorCatalogo | null {
  const normalizado = nombreMod.trim().toLowerCase();
  return (
    catalogoModificadores.find(
      (m) => m.Name.trim().toLowerCase() === normalizado,
    ) ?? null
  );
}

function mapearNodoAItemComanda(
  nodo: NodoPlatilloDetalle,
  catalogoPlatillos: PlatilloMenu[],
  catalogoModificadores: ModificadorCatalogo[],
): ItemComanda {
  const raw = nodo as NodoPlatilloDetalle & Record<string, unknown>;
  const platilloId = Number(raw.PlatilloID ?? raw.platillo_id ?? 0);

  const nombreBruto = String(
    raw.NombrePlatillo ?? raw.Name ?? raw.nombre ?? "",
  ).trim();

  // Busca por ID o por nombre normalizado en el catálogo del menú
  const platilloCatalogo =
    catalogoPlatillos.find((p) => p.PlatilloID === platilloId) ??
    catalogoPlatillos.find(
      (p) => p.Name.trim().toLowerCase() === nombreBruto.toLowerCase(),
    );

  const idResuelto = platilloCatalogo?.PlatilloID ?? platilloId;
  const nombrePlatillo =
    nombreBruto || platilloCatalogo?.Name || `Platillo #${idResuelto}`;

  const precioBase = platilloCatalogo
    ? Number(platilloCatalogo.PrecioActual)
    : 0;

  const modsRaw = (raw.Modificadores ??
    raw.modificadores ??
    []) as unknown as Array<Record<string, unknown>>;

  const contieneRaw = (raw.Contiene ??
    raw.contiene ??
    []) as NodoPlatilloDetalle[];

  const modificadoresResueltos = modsRaw
    .map((m) => {
      const modNombre = String(
        m.NombreModificador ?? m.Name ?? m.nombre ?? "",
      ).trim();

      const idDirecto = Number(m.ModificadorID ?? m.modificador_id ?? 0);
      const modCatalogo =
        idDirecto > 0
          ? (catalogoModificadores.find(
              (mc) => mc.ModificadorID === idDirecto,
            ) ?? null)
          : resolverModificadorCatalogo(modNombre, catalogoModificadores);

      const idResueltoMod =
        idDirecto > 0 ? idDirecto : (modCatalogo?.ModificadorID ?? 0);

      // Si no tiene ID válido (> 0), lo omitimos para no enviar 0 al backend
      if (idResueltoMod <= 0) {
        return null;
      }

      const extraRaw =
        m.PrecioExtra ??
        m.PrecioExtraHistorico ??
        modCatalogo?.PrecioExtra ??
        0;

      return {
        ModificadorID: idResueltoMod,
        Name: modNombre || modCatalogo?.Name || "",
        PrecioExtra: Number(extraRaw),
      };
    })
    .filter((mod): mod is NonNullable<typeof mod> => mod !== null);

  return {
    comandaID: generarUid(),
    PlatilloID: idResuelto,
    NombrePlatillo: nombrePlatillo,
    PrecioBase: precioBase,
    Cantidad: Number(raw.Cantidad ?? raw.cantidad ?? 1),
    Modificadores: modificadoresResueltos,
    Notas: String(raw.Notas ?? raw.notas ?? ""),
    Contiene: contieneRaw.map((hijo) =>
      mapearNodoAItemComanda(hijo, catalogoPlatillos, catalogoModificadores),
    ),
  };
}

export function useComanda() {
  const [items, setItems] = useState<ItemComanda[]>([]);
  const [nombreCliente, setNombreCliente] = useState("");

  function agregarRapido(platillo: PlatilloMenu) {
    setItems((prevItems) => {
      const indiceExistente = prevItems.findIndex((item) =>
        esRenglonSencilloMismoPlatillo(item, platillo.PlatilloID),
      );

      if (indiceExistente !== -1) {
        return prevItems.map((item, indice) =>
          indice === indiceExistente
            ? { ...item, Cantidad: item.Cantidad + 1 }
            : item,
        );
      }

      const nuevoItem: ItemComanda = {
        comandaID: generarUid(),
        PlatilloID: platillo.PlatilloID,
        NombrePlatillo: platillo.Name,
        PrecioBase: Number(platillo.PrecioActual),
        Cantidad: 1,
        Modificadores: [],
        Notas: "",
        Contiene: [],
      };

      return [...prevItems, nuevoItem];
    });
  }

  function agregarConCantidad(platillo: PlatilloMenu, cantidad: number) {
    if (cantidad <= 0) return;

    setItems((prevItems) => {
      const indiceExistente = prevItems.findIndex((item) =>
        esRenglonSencilloMismoPlatillo(item, platillo.PlatilloID),
      );

      if (indiceExistente !== -1) {
        return prevItems.map((item, indice) =>
          indice === indiceExistente
            ? { ...item, Cantidad: item.Cantidad + cantidad }
            : item,
        );
      }

      const nuevoItem: ItemComanda = {
        comandaID: generarUid(),
        PlatilloID: platillo.PlatilloID,
        NombrePlatillo: platillo.Name,
        PrecioBase: Number(platillo.PrecioActual),
        Cantidad: cantidad,
        Modificadores: [],
        Notas: "",
        Contiene: [],
      };

      return [...prevItems, nuevoItem];
    });
  }

  function agregarPersonalizado(nuevoItem: Omit<ItemComanda, "comandaID">) {
    setItems((prevItems) => [
      ...prevItems,
      { ...nuevoItem, comandaID: generarUid() },
    ]);
  }

  function cambiarCantidad(uid: string, delta: number) {
    setItems((prevItems) =>
      prevItems
        .map((item) =>
          item.comandaID === uid
            ? { ...item, Cantidad: item.Cantidad + delta }
            : item,
        )
        .filter((item) => item.Cantidad > 0),
    );
  }

  function eliminarItem(uid: string) {
    setItems((prevItems) => prevItems.filter((item) => item.comandaID !== uid));
  }

  function limpiarComanda() {
    setItems([]);
    setNombreCliente("");
  }

  async function cargarDesdeComanda(
    comanda: ComandaDetalle,
    catalogoPlatillos: PlatilloMenu[],
    catalogoModificadoresOpcional?: ModificadorCatalogo[],
  ) {
    const catalogoModificadores =
      catalogoModificadoresOpcional ??
      (await obtenerModificadores().catch(() => [] as ModificadorCatalogo[]));

    setNombreCliente(comanda.NombreCliente ?? "");
    setItems(
      comanda.Platillos.map((nodo) =>
        mapearNodoAItemComanda(nodo, catalogoPlatillos, catalogoModificadores),
      ),
    );
  }

  const totalArticulos = contarArticulosComanda(items);
  const subtotal = calcularSubtotalComanda(items);

  return {
    items,
    nombreCliente,
    setNombreCliente,
    totalArticulos,
    subtotal,
    agregarRapido,
    agregarConCantidad,
    agregarPersonalizado,
    cambiarCantidad,
    eliminarItem,
    limpiarComanda,
    cargarDesdeComanda,
  };
}
