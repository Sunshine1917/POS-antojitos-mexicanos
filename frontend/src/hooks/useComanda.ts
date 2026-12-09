import { useState } from "react";
import { calcularSubtotalComanda, contarArticulosComanda, type ItemComanda } from "../utils/comandaCalculos";
import type { PlatilloMenu } from "./useMenu";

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

export function useComanda() {
  const [items, setItems] = useState<ItemComanda[]>([]);
  const [nombreCliente, setNombreCliente] = useState("");

  function agregarRapido(platillo: PlatilloMenu) {
    setItems((prevItems) => {
      let indiceExistente = prevItems.findIndex((item) =>
        esRenglonSencilloMismoPlatillo(item, platillo.PlatilloID),
      );

      if (indiceExistente !== -1) {
        return prevItems.map((item, indice) =>
          indice === indiceExistente
            ? { ...item, Cantidad: item.Cantidad + 1 }
            : item,
        );
      }

      let nuevoItem: ItemComanda = {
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

  function agregarPersonalizado(nuevoItem: Omit<ItemComanda, "comandaID">) {
    setItems((prevItems) => [...prevItems, { ...nuevoItem, comandaID: generarUid() }]);
  }

  function cambiarCantidad(uid: string, delta:number){
    setItems((prevItems) =>
    prevItems.map((item) =>
    item.comandaID === uid ? {...item, Cantidad: item.Cantidad + delta} : item)
.filter((item) => item.Cantidad > 0));
  }

  function eliminarItem(uid:string){
    setItems((prevItems) => prevItems.filter((item) => item.comandaID !== uid));
  }

  function limpiarComanda(){
    setItems([]);
    setNombreCliente("");
  }

  const totalArticulos = contarArticulosComanda(items);
  const subtotal = calcularSubtotalComanda(items);

  return{
    items,
    nombreCliente,
    setNombreCliente,
    totalArticulos,
    subtotal,
    agregarRapido,
    agregarPersonalizado,
    cambiarCantidad,
    eliminarItem,
    limpiarComanda,
  };
}
