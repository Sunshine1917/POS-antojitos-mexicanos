import type { PlatilloMenu } from "../hooks/useMenu";
import { globalStyles } from "../styles/global-styles";

interface Props {
  platillos: PlatilloMenu[];
  onSeleccionarPlatillo?: (platillo: PlatilloMenu) => void;
  onAgregarRapido?: (platillo: PlatilloMenu) => void;
}

function formatearPrecio(precio: number | string): string {
  const numero = typeof precio === "string" ? parseFloat(precio) : precio;
  const enPesos =
    Number.isInteger(numero) && numero >= 100 ? numero / 100 : numero;
  return `$${enPesos.toFixed(2)}`;
}

export function CatalogoPlatillos({
  platillos,
  onSeleccionarPlatillo,
  onAgregarRapido,
}: Props) {
  if (platillos.length === 0) {
    return (
      <p role="status" style={globalStyles.catalogoVacio}>
        No se encontraron platillos con ese filtro.
      </p>
    );
  }

  return (
    <div style={globalStyles.catalogoGrid}>
      {platillos.map((platillo) => (
        <div
          key={platillo.PlatilloID}
          role="button"
          tabIndex={0}
          onClick={() => onSeleccionarPlatillo?.(platillo)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSeleccionarPlatillo?.(platillo);
            }
          }}
          style={globalStyles.platilloCard}
        >
          {/* Contenedor amarillo listo para imagen */}
          <div style={globalStyles.platilloImagenPlaceholder}>
            {/* Cuando agregues URLs de imagen al menú, descomenta esto:
            {platillo.ImagenUrl && (
              <img
                src={platillo.ImagenUrl}
                alt={platillo.Name}
                style={globalStyles.platilloImagen}
              />
            )} */}
          </div>

          <p style={globalStyles.platilloNombre}>{platillo.Name}</p>

          <div style={globalStyles.platilloPie}>
            <span style={globalStyles.platilloPrecio}>
              {formatearPrecio(platillo.PrecioActual)}
            </span>

            <button
              type="button"
              aria-label={`Agregar ${platillo.Name}`}
              onClick={(e) => {
                e.stopPropagation();
                (onAgregarRapido ?? onSeleccionarPlatillo)?.(platillo);
              }}
              style={globalStyles.botonAgregarCircular}
            >
              +
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}