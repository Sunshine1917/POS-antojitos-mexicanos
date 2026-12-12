import type { CategoriaMenu } from "../components/CarruselCategorias";

export interface OrdenRapidaConfig {
  id: string;
  etiqueta: string;
  subtitulo: string;
  platilloId: number;
  cantidad: number;
  categoria: CategoriaMenu;
}

export const ORDENES_RAPIDAS: OrdenRapidaConfig[] = [
  {
    id: "orden-chalupas",
    etiqueta: "Orden de Chalupas",
    subtitulo: "5 piezas",
    platilloId: 1,
    cantidad: 5,
    categoria: "Chalupas",
  },
  {
    id: "orden-tacos-dorados",
    etiqueta: "Orden de Tacos Dorados",
    subtitulo: "5 piezas",
    platilloId: 3,
    cantidad: 5,
    categoria: "Tacos",
  },
];