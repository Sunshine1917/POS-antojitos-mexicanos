import { formatearPesos } from "../api/menu";
import type { OrdenRapidaConfig } from "../config/accesosRapidos";
import type { PlatilloMenu } from "../hooks/useMenu";
import { globalStyles } from "../styles/global-styles";
import { obtenerImagenPlatillo } from "../utils/imagenesMenu";

interface Props {
  platillos: PlatilloMenu[];
  catalogoCompleto: PlatilloMenu[];
  ordenesRapidas?: OrdenRapidaConfig[];
  onSeleccionarOrdenRapida?: (
    platillo: PlatilloMenu,
    opcion: OrdenRapidaConfig,
  ) => void;
  onAgregarOrdenRapida?: (opcion: OrdenRapidaConfig) => void;
  onSeleccionarPlatillo: (platillo: PlatilloMenu) => void;
  onAgregarRapido: (platillo: PlatilloMenu) => void;
}

export function CatalogoPlatillos({
  platillos,
  catalogoCompleto,
  ordenesRapidas = [],
  onSeleccionarOrdenRapida,
  onAgregarOrdenRapida,
  onSeleccionarPlatillo,
  onAgregarRapido,
}: Props) {
  const tarjetasRapidas = ordenesRapidas
    .map((opcion) => ({
      opcion,
      platillo: catalogoCompleto.find(
        (p) => p.PlatilloID === opcion.platilloId,
      ),
    }))
    .filter(
      (item): item is { opcion: OrdenRapidaConfig; platillo: PlatilloMenu } =>
        item.platillo !== undefined,
    );

  if (platillos.length === 0 && tarjetasRapidas.length === 0) {
    return (
      <p style={globalStyles.catalogoVacio}>
        No se encontraron platillos con ese filtro.
      </p>
    );
  }

  return (
    <div style={globalStyles.catalogoGrid}>
      {tarjetasRapidas.map(({ opcion, platillo }) => {
        const precioTotalOrden =
          Number(platillo.PrecioActual) * opcion.cantidad;
        const imagenSrc = obtenerImagenPlatillo(opcion.etiqueta);

        return (
          <div
            key={opcion.id}
            role="button"
            tabIndex={0}
            onClick={() => {
              if (onSeleccionarOrdenRapida) {
                onSeleccionarOrdenRapida(platillo, opcion);
              } else {
                onAgregarOrdenRapida?.(opcion);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (onSeleccionarOrdenRapida) {
                  onSeleccionarOrdenRapida(platillo, opcion);
                } else {
                  onAgregarOrdenRapida?.(opcion);
                }
              }
            }}
            style={globalStyles.platilloCard}
          >
            <div style={globalStyles.platilloImagenPlaceholder}>
              {imagenSrc && (
                <img
                  src={imagenSrc}
                  alt={opcion.etiqueta}
                  style={globalStyles.platilloImagen}
                  loading="lazy"
                />
              )}
            </div>

            <h3 style={globalStyles.platilloNombre}>
              {opcion.etiqueta} ({opcion.subtitulo})
            </h3>

            <div style={globalStyles.platilloPie}>
              <span style={globalStyles.platilloPrecio}>
                {formatearPesos(precioTotalOrden)}
              </span>

              <button
                type="button"
                aria-label={`Agregar ${opcion.etiqueta}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onAgregarOrdenRapida?.(opcion);
                }}
                style={globalStyles.botonAgregarCircular}
              >
                +
              </button>
            </div>
          </div>
        );
      })}

      {platillos.map((platillo) => {
        const imagenSrc = obtenerImagenPlatillo(platillo.Name);

        return (
          <div
            key={platillo.PlatilloID}
            role="button"
            tabIndex={0}
            onClick={() => onSeleccionarPlatillo(platillo)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSeleccionarPlatillo(platillo);
              }
            }}
            style={globalStyles.platilloCard}
          >
            <div style={globalStyles.platilloImagenPlaceholder}>
              {imagenSrc && (
                <img
                  src={imagenSrc}
                  alt={platillo.Name}
                  style={globalStyles.platilloImagen}
                  loading="lazy"
                />
              )}
            </div>

            <h3 style={globalStyles.platilloNombre}>{platillo.Name}</h3>

            <div style={globalStyles.platilloPie}>
              <span style={globalStyles.platilloPrecio}>
                {formatearPesos(platillo.PrecioActual)}
              </span>

              <button
                type="button"
                aria-label={`Agregar ${platillo.Name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onAgregarRapido(platillo);
                }}
                style={globalStyles.botonAgregarCircular}
              >
                +
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}