import { useState } from "react";
import { calcularTotalLinea, type ItemComanda } from "../utils/comandaCalculos";
import { globalStyles } from "../styles/global-styles";
import { formatearPesos } from "../api/menu";

interface Props {
  abierto: boolean;
  platillo: ItemComanda[];
  nombreCliente: string;
  subtotal: number;
  enviando: boolean;
  errorEnvio: string | null;
  onCambiarNombreCliente: (nombre: string) => void;
  onCambiarCantidad: (comandaID: string, delta: number) => void;
  onEliminaPlatillo: (comandaID: string) => void;
  onEditarPlatillo: (item: ItemComanda) => void;
  onCerrar: () => void;
  onConfirmarOrden: () => Promise<void>;
}

export function ModalResumenOrden({
  abierto,
  platillo,
  nombreCliente,
  subtotal,
  enviando,
  errorEnvio,
  onCambiarNombreCliente,
  onCambiarCantidad,
  onEliminaPlatillo,
  onEditarPlatillo,
  onCerrar,
  onConfirmarOrden,
}: Props) {
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);

  if (!abierto) return null;

  const deshabilitado = enviando || platillo.length === 0;

  async function manejarSubmit() {
    if (platillo.length === 0) {
      setErrorValidacion("Agrega al menos un platillo a la comanda");
      return;
    }
    if (!nombreCliente.trim()) {
      setErrorValidacion("Ingresa el nombre del cliente o mesa");
      return;
    }
    setErrorValidacion(null);
    await onConfirmarOrden();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-resumen-orden"
      onClick={onCerrar}
      style={globalStyles.modalOverlay}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={globalStyles.modalContenedor}
      >
        <div style={globalStyles.modalHeader}>
          <h2 id="titulo-resumen-orden" style={globalStyles.modalTitulo}>
            Resumen de la orden
          </h2>
          <button
            type="button"
            onClick={onCerrar}
            disabled={enviando}
            aria-label="Cerrar resumen"
            style={globalStyles.modalBotonCerrar}
          >
            x
          </button>
        </div>

        <div style={globalStyles.modalListaScroll}>
          {platillo.length === 0 ? (
            <p style={globalStyles.modalTextoVacio}>
              No hay platillos en la comanda actual
            </p>
          ) : (
            platillo.map((item) => {
              const totalRenglon = calcularTotalLinea(item);
              return (
                <div key={item.comandaID} style={globalStyles.modalRenglonItem}>
                  <div
                    style={{ ...globalStyles.modalItemInfo, cursor: "pointer" }}
                    onClick={() => {
                      if (!enviando) onEditarPlatillo(item);
                    }}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation(); // 👈 evita que se abra la edición al picar "Quitar"
                        onEliminaPlatillo(item.comandaID);
                      }}
                      disabled={enviando}
                      aria-label={`Eliminar ${item.NombrePlatillo}`}
                      style={globalStyles.modalBotonQuitar}
                    >
                      Quitar
                    </button>
                    <div style={globalStyles.modalItemNombre}>{item.NombrePlatillo}</div>

                    {item.Modificadores.map((mod) => (
                      <div key={mod.ModificadorID} style={globalStyles.modalItemSubtexto}>
                        - {mod.Name}
                      </div>
                    ))}

                    {item.Contiene.map((sub) => {
                      const modsSub =
                        sub.Modificadores.length > 0
                          ? ` (${sub.Modificadores.map((m) => m.Name).join(", ")})`
                          : "";
                      return (
                        <div
                          key={sub.comandaID}
                          style={globalStyles.modalItemSubtextoIndentado}
                        >
                          - Incluye: {sub.Cantidad}x {sub.NombrePlatillo}
                          {modsSub}
                        </div>
                      );
                    })}

                    {item.Notas && (
                      <div style={globalStyles.modalItemNota}>Nota: {item.Notas}</div>
                    )}

                    <div style={globalStyles.modalItemPrecio}>
                      {formatearPesos(totalRenglon)}
                    </div>
                  </div>

                  <div style={globalStyles.modalControlesCantidad}>
                    <button
                      type="button"
                      onClick={() => onCambiarCantidad(item.comandaID, -1)}
                      disabled={enviando}
                      aria-label={`Disminuir ${item.NombrePlatillo}`}
                      style={globalStyles.modalBotonMenos}
                    >
                      -
                    </button>

                    <span style={globalStyles.modalCantidadValor}>
                      {item.Cantidad}
                    </span>

                    <button
                      type="button"
                      onClick={() => onCambiarCantidad(item.comandaID, 1)}
                      disabled={enviando}
                      aria-label={`Aumentar ${item.NombrePlatillo}`}
                      style={globalStyles.modalBotonMas}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div style={globalStyles.modalFormulario}>
          <label style={globalStyles.modalLabelCliente}>
            Nombre del cliente o mesa
            <input
              type="text"
              value={nombreCliente}
              onChange={(e) => {
                setErrorValidacion(null);
                onCambiarNombreCliente(e.target.value);
              }}
              placeholder="Ej. Mesa 3 o Juan Pérez"
              disabled={enviando}
              style={globalStyles.modalInputCliente}
            />
          </label>

          {(errorValidacion || errorEnvio) && (
            <p role="alert" style={globalStyles.modalErrorTexto}>
              {errorValidacion ?? errorEnvio}
            </p>
          )}

          <div style={globalStyles.modalFilaTotal}>
            <span>Total</span>
            <span>{formatearPesos(subtotal)}</span>
          </div>

          <button
            type="button"
            disabled={deshabilitado}
            onClick={manejarSubmit}
            style={
              deshabilitado
                ? globalStyles.modalBotonConfirmarDeshabilitado
                : globalStyles.modalBotonConfirmar
            }
          >
            {enviando ? "Enviando orden..." : "Enviar orden"}
          </button>
        </div>
      </div>
    </div>
  );
}