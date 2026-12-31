import { useEffect, useState } from "react";
import {
  CarruselCategorias,
  type CategoriaMenu,
} from "../components/CarruselCategorias";
import { useMenu, type PlatilloMenu } from "../hooks/useMenu";
import { filtrarPlatillos } from "../utils/filtrarPlatillo";
import { BuscarPlatillos } from "../components/BuscadorPlatillos";
import { Colors } from "../constants/Colors";
import { CatalogoPlatillos } from "../components/CatalogoPlatillos";
import { useComanda } from "../hooks/useComanda";
import { BarraOrdenActiva } from "../components/BarrraOrdenActiva";
import { ModalResumenOrden } from "../components/ModalResumenOrden";
import {
  crearOrden,
  editarOrden,
  mapearPedido,
  type ComandaDetalle,
} from "../api/ordenes";
import { ModalPersonalizarPlatillo } from "../components/ModalPersonalizarPlatillos";
import { globalStyles } from "../styles/global-styles";
import {
  ORDENES_RAPIDAS,
  type OrdenRapidaConfig,
} from "../config/accesosRapidos";
import type { ItemComanda } from "../utils/comandaCalculos";

interface Props {
  ordenEditando?: ComandaDetalle | null;
  onCancelarEdicion?: () => void;
  onEdicionGuardada?: () => void;
}

export function VistaPlatillos({
  ordenEditando = null,
  onCancelarEdicion,
  onEdicionGuardada,
}: Props) {
  const [categoriaActiva, setCategoriaActiva] = useState<CategoriaMenu>("Todos");
  const [busqueda, setBusqueda] = useState("");

  const [modalResumenAbierto, setModalResumenAbierto] = useState(false);
  const [nombreCliente, setNombreCliente] = useState("");
  const [enviandoOrden, setEnviandoOrden] = useState(false);
  const [errorEnvioOrden, setErrorEnvioOrden] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [platilloPersonalizando, setPlatilloPersonalizando] =
    useState<PlatilloMenu | null>(null);
  const [cantidadInicialModal, setCantidadInicialModal] = useState(1);
  const [tituloModalPersonalizar, setTituloModalPersonalizar] = useState<string | null>(null);
  const [itemEditandoComanda, setItemEditandoComanda] = useState<ItemComanda | null>(null);

  const {
    platillos,
    cargando: cargandoMenu,
    error: errorMenu,
    modificadores,
  } = useMenu();

  const {
    items,
    totalArticulos,
    subtotal,
    cambiarCantidad,
    eliminarItem,
    limpiarComanda,
    agregarPersonalizado,
    actualizarItem,
    cargarDesdeComanda,
  } = useComanda();

  useEffect(() => {
    if (ordenEditando && platillos.length > 0) {
      cargarDesdeComanda(ordenEditando, platillos);
      setNombreCliente(ordenEditando.NombreCliente);
      setMensajeExito(null);
    }
  }, [ordenEditando, platillos]);

  const platillosFiltrados = filtrarPlatillos(
    platillos,
    categoriaActiva,
    busqueda,
  );

  function manejarSelecionarOrdenRapida(
    platillo: PlatilloMenu,
    opcion: OrdenRapidaConfig,
  ) {
    setMensajeExito(null);
    setCantidadInicialModal(opcion.cantidad);
    setTituloModalPersonalizar(`${opcion.etiqueta} (${opcion.subtitulo})`);
    setPlatilloPersonalizando(platillo);
  }

  async function manejarConfirmarOrden() {
    setEnviandoOrden(true);
    setErrorEnvioOrden(null);
    try {
      const payload = {
        NombreCliente: nombreCliente.trim(),
        Platillos: items.map(mapearPedido),
      };

      if (ordenEditando) {
        await editarOrden(ordenEditando.OrdenID, payload);
        limpiarComanda();
        setNombreCliente("");
        setModalResumenAbierto(false);
        onEdicionGuardada?.();
        return;
      }

      const respuesta = await crearOrden(payload);

      limpiarComanda();
      setNombreCliente("");
      setModalResumenAbierto(false);
      setMensajeExito(
        `Orden #${respuesta.OrdenID} creada (${respuesta.Message})`,
      );
    } catch (err) {
      const mensaje =
        err instanceof Error
          ? err.message
          : "No se pudo enviar la orden. Intenta de nuevo.";
      setErrorEnvioOrden(mensaje);
    } finally {
      setEnviandoOrden(false);
    }
  }

  const ordenesRapidasActivas =
    !cargandoMenu && !errorMenu && busqueda.trim() === ""
      ? ORDENES_RAPIDAS.filter(
        (opcion) =>
          categoriaActiva === "Todos" ||
          opcion.categoria === categoriaActiva,
      )
      : [];

  return (
    <div>
      {ordenEditando && (
        <div style={globalStyles.bannerEdicionActiva}>
          <span>
            Editando orden #{ordenEditando.OrdenID} (
            {ordenEditando.NombreCliente})
          </span>
          <button
            type="button"
            onClick={() => {
              limpiarComanda();
              setNombreCliente("");
              onCancelarEdicion?.();
            }}
            style={globalStyles.botonCancelarEdicion}
          >
            Cancelar
          </button>
        </div>
      )}

      <BuscarPlatillos
        valor={busqueda}
        onCambiar={(texto) => {
          setMensajeExito(null);
          setBusqueda(texto);
        }}
      />

      <CarruselCategorias
        categoriaActiva={categoriaActiva}
        onSeleccionar={setCategoriaActiva}
      />

      {mensajeExito && (
        <p
          role="status"
          style={{
            color: Colors.statusSuccess,
            fontWeight: "bold",
            marginTop: "12px",
          }}
        >
          {mensajeExito}
        </p>
      )}

      {cargandoMenu && (
        <p role="status" style={{ color: Colors.textMuted, marginTop: "16px" }}>
          Cargando catálogo de platillos...
        </p>
      )}

      {!cargandoMenu && errorMenu && (
        <p role="alert" style={{ color: Colors.brandPrimary, marginTop: "16px" }}>
          Error al cargar menú: {errorMenu}
        </p>
      )}

      {!cargandoMenu && !errorMenu && (
        <CatalogoPlatillos
          platillos={platillosFiltrados}
          catalogoCompleto={platillos}
          ordenesRapidas={ordenesRapidasActivas}
          onSeleccionarOrdenRapida={manejarSelecionarOrdenRapida}
          onSeleccionarPlatillo={(platillo: PlatilloMenu) => {
            setMensajeExito(null);
            setCantidadInicialModal(1);
            setTituloModalPersonalizar(null);
            setPlatilloPersonalizando(platillo);
          }}
        />
      )}

      <BarraOrdenActiva
        totalArticulos={totalArticulos}
        subtotal={subtotal}
        onAbrirResumen={() => {
          setErrorEnvioOrden(null);
          setModalResumenAbierto(true);
        }}
      />

      <ModalPersonalizarPlatillo
        abierto={platilloPersonalizando !== null}
        platillo={platilloPersonalizando}
        cantidadInicial={cantidadInicialModal}
        tituloPersonalizado={tituloModalPersonalizar}
        itemEditando={itemEditandoComanda}
        catalogoPlatillos={platillos}
        modificadoresDisponibles={modificadores}
        onCerrar={() => {
          const veniaDeResumen = itemEditandoComanda !== null;
          setPlatilloPersonalizando(null);
          setItemEditandoComanda(null);
          setCantidadInicialModal(1);
          setTituloModalPersonalizar(null);
          if (veniaDeResumen) setModalResumenAbierto(true);
        }}
        onConfirmar={(platilloPersonalizado) => {
          setMensajeExito(null);
          if (itemEditandoComanda) {
            actualizarItem(itemEditandoComanda.comandaID, platilloPersonalizado);
          } else {
            agregarPersonalizado(platilloPersonalizado);
          }
        }}
      />

      <ModalResumenOrden
        abierto={modalResumenAbierto}
        platillo={items}
        nombreCliente={nombreCliente}
        subtotal={subtotal}
        enviando={enviandoOrden}
        errorEnvio={errorEnvioOrden}
        onCambiarNombreCliente={setNombreCliente}
        onCambiarCantidad={cambiarCantidad}
        onEliminaPlatillo={eliminarItem}
        onEditarPlatillo={(item) => {
          const platilloEncontrado = platillos.find(
            (p) => p.PlatilloID === item.PlatilloID,
          );
          if (!platilloEncontrado) return;

          setModalResumenAbierto(false);
          setItemEditandoComanda(item);
          setCantidadInicialModal(item.Cantidad);
          setTituloModalPersonalizar(null);
          setPlatilloPersonalizando(platilloEncontrado);
        }}
        onCerrar={() => {
          if (!enviandoOrden) {
            setModalResumenAbierto(false);
          }
        }}
        onConfirmarOrden={manejarConfirmarOrden}
      />
    </div>
  );
}