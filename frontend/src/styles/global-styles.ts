import type { CSSProperties } from "react";
import { Colors } from "../constants/Colors";

export const globalStyles = {
  tarjetaOrden: {
    backgroundColor: Colors.bgCard,
    border: `1px solid ${Colors.talaveraBlue}`,
    borderRadius: "20px",
    padding: "10pt",
    display: "flex",
    flexDirection: "column",
    gap: "12pt",
    position: "relative",
    boxShadow: "0px 2px 8px 0px rgba(51, 16, 11, 0.3)",
  },

  tarjetaHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "22pt 12pt 12pt 12pt",
    gap: "12pt",
  },

  tarjetaInfoGrupo: {
    display: "flex",
    alignItems: "center",
    gap: "12pt",
  },

  badgeOrden: {
    width: "38pt",
    height: "38pt",
    borderRadius: "50pt",
    backgroundColor: Colors.brandPrimary,
    color: Colors.textLight,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: "15pt",
  },

  clienteNombre: {
    color: Colors.textDark,
    fontWeight: "bold",
    fontSize: "18pt",
  },

  clienteSubtexto: {
    fontSize: "12pt",
    color: Colors.textMuted,
  },

  estadoAbierta: {
    color: Colors.statusSuccess,
    fontWeight: "bold",
  },

  ordenTotal: {
    color: Colors.brandAccent,
    fontWeight: "bold",
    fontSize: "13.5pt",
  },

  filaBotones: {
    display: "flex",
    gap: "8px",
    justifyContent: "space-between",
  },

  botonAccionBase: {
    flex: 0.8,
    borderRadius: "50px",
    padding: "8px",
    fontWeight: "bold",
    fontSize: "13.5pt",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "5pt",
    justifyContent: "center",
    transition: "opacity 0.12s ease, transform 0.1s ease",
  },

  headerContenedor: {
    backgroundColor: Colors.talaveraBlue,
    border: `3px solid ${Colors.brandAccent}`,
    borderRadius: "0 0 24px 24px",
    boxShadow: "0px 2px 8px 0px rgba(51, 16, 11, 0.5)",
    padding: "11px 16px",
    minHeight: "64px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    boxSizing: "border-box",
  },

  headerLogo: {
    height: "42pt",
    width: "auto",
    objectFit: "contain",
    flexShrink: 0,
  },

  headerPildoraTitulo: {
    backgroundColor: Colors.bgCard,
    border: `3pt solid ${Colors.brandAccent}`,
    borderRadius: "18px",
    padding: "8px 22px",
    color: Colors.talaveraBlue,
    fontSize: "15pt",
    fontWeight: "bold",
    margin: 0,
    textAlign: "center",
  },

  headerEspaciador: {
    width: "42pt",
  },

  headerBotonNueva: {
    backgroundColor: Colors.brandAccent,
    color: Colors.textDark,
    border: "none",
    borderRadius: "999px",
    padding: "10px 18px",
    fontSize: "13pt",
    fontWeight: "bold",
    cursor: "pointer",
    boxShadow: "0 4px 0 rgba(0, 0, 0, 0.25)",
    whiteSpace: "nowrap",
    flexShrink: 0,
    transition: "opacity 0.12s ease, transform 0.1s ease",
  },

  navFlotanteContenedor: {
    position: "fixed",
    bottom: "20px",
    left: "50%",
    transform: "translateX(-50%)",
    backgroundColor: Colors.talaveraBlue,
    border: `3px solid ${Colors.brandAccent}`,
    borderRadius: "999px",
    boxShadow: "0px 4px 12px rgba(51, 16, 11, 0.9)",
    padding: "12px 27px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "68px",
    zIndex: 100,
  },
  navFlotanteCirculo: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background-color 0.15s ease, border-color 0.15s ease",
  },

  navFlotanteBoton: {
    backgroundColor: "transparent",
    border: "none",
    padding: 0,
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "4px",
    color: Colors.bgCard,
    fontWeight: "bold",
    transition: "opacity 0.12s ease, transform 0.1s ease",
  },

  // === Pantalla Toma de Orden ===

  buscadorContenedor: {
    display: "flex",
    alignItems: "center",
    gap: "10pt",
    backgroundColor: Colors.bgCard,
    border: `1.5px solid ${Colors.talaveraBlue}`,
    borderRadius: "52px",
    padding: "10pt 12pt",
    marginBottom: "12px",
  },

  buscadorInput: {
    flex: 1,
    border: "none",
    outline: "none",
    backgroundColor: "transparent",
    fontSize: "12.5pt",
    color: Colors.textDark,
  },

  categoriasFila: {
    display: "flex",
    flexDirection: "row",
    gap: "8pt",
    overflowX: "auto",
    WebkitOverflowScrolling: "touch",
    paddingBottom: "4pt",
    scrollbarWidth: "none",
    marginBottom: "18px",
  },

  categoriaPill: {
    flexShrink: 0,
    padding: "7pt 16pt",
    borderRadius: "50px",
    border: `1.5px solid ${Colors.talaveraBlue}`,
    backgroundColor: Colors.bgCard,
    color: Colors.talaveraBlue,
    fontSize: "12pt",
    fontWeight: "bold",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },

  categoriaPillActiva: {
    flexShrink: 0,
    padding: "7pt 16pt",
    borderRadius: "50px",
    border: `1.5px solid ${Colors.brandPrimary}`,
    backgroundColor: Colors.brandPrimary,
    color: Colors.textLight,
    fontSize: "12pt",
    fontWeight: "bold",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },

  catalogoVacio: {
    textAlign: "center",
    color: Colors.textMuted,
    marginTop: "24px",
    fontSize: "15px",
  },

  catalogoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "12px",
    marginTop: "14px",
  },

  platilloCard: {
    display: "flex",
    backgroundColor: Colors.bgCard,
    border: `1px solid ${Colors.talaveraBlue}`,
    color: Colors.textDark,
    textAlign: "left",
    cursor: "pointer",
    borderRadius: "16px",
    padding: "10pt",
    flexDirection: "column",
    gap: "8pt",
    boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
  },

  platilloImagenPlaceholder: {
    width: "100%",
    height: "130px",
    borderRadius: "12px",
    backgroundColor: Colors.brandAccent,
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "4px",
    boxSizing: "border-box",
  },

  platilloImagen: {
    width: "100%",
    height: "100%",
    maxWidth: "100%",
    maxHeight: "100%",
    objectFit: "contain",
    display: "block",
  },

  modalVistaPreviaImagenCaja: {
    width: "120px",
    height: "120px",
    margin: "0 auto",
    borderRadius: "16px",
    backgroundColor: Colors.brandAccent,
    border: `1.5px solid ${Colors.talaveraBlue}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "8px",
    boxSizing: "border-box",
  },

  modalVistaPreviaImagen: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },

  platilloNombre: {
    fontSize: "12.5pt",
    fontWeight: "bold",
    color: Colors.textDark,
    margin: 0,
  },

  platilloPie: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "auto",
    paddingTop: "4px",
  },

  platilloPrecio: {
    fontSize: "15px",
    fontWeight: 700,
    color: Colors.brandPrimary,
  },

  botonAgregarCircular: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    backgroundColor: Colors.brandPrimary,
    color: Colors.textLight,
    border: "none",
    fontSize: "20px",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    lineHeight: 1,
    flexShrink: 0,
  },

  barraOrdenActual: {
    position: "fixed",
    bottom: "96pt",
    left: "50%",
    transform: "translateX(-50%)",
    width: "calc(100% - 32px)",
    maxWidth: "448px",
    backgroundColor: Colors.brandPrimary,
    border: `2px solid ${Colors.brandAccent}`,
    borderRadius: "18px",
    padding: "10pt 14pt",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    color: Colors.textLight,
    cursor: "pointer",
    zIndex: 90,
    boxShadow: "0 4px 10px rgba(51, 16, 11, 0.35)",
  },

  barraOrdenBadge: {
    width: "26px",
    height: "26px",
    borderRadius: "50%",
    backgroundColor: Colors.brandAccent,
    color: Colors.textDark,
    fontWeight: "bold",
    fontSize: "12pt",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  barraOrdenTexto: {
    fontSize: "14pt",
    fontWeight: "bold",
    color: Colors.textLight,
  },

  barraOrdenTotal: {
    fontSize: "13.5pt",
    fontWeight: "bold",
    color: Colors.brandAccent,
  },

  // === Modal Resumen de Orden ===

  modalOverlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(51, 16, 11, 0.55)",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    zIndex: 1100,
  },

  modalContenedor: {
    width: "100%",
    maxWidth: "560px",
    maxHeight: "88vh",
    backgroundColor: Colors.bgCard,
    borderTop: `3px solid ${Colors.brandAccent}`,
    borderLeft: `2px solid ${Colors.talaveraBlue}`,
    borderRight: `2px solid ${Colors.talaveraBlue}`,
    borderTopLeftRadius: "24px",
    borderTopRightRadius: "24px",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    boxShadow: "0 -8px 24px rgba(51, 16, 11, 0.35)",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: `1.5px solid ${Colors.talaveraBlue}`,
    paddingBottom: "12px",
  },

  modalTitulo: {
    margin: 0,
    fontSize: "15pt",
    fontWeight: "bold",
    color: Colors.talaveraBlue,
  },

  modalBotonCerrar: {
    border: "none",
    backgroundColor: "transparent",
    fontSize: "20pt",
    lineHeight: 1,
    cursor: "pointer",
    color: Colors.textMuted,
    padding: "4px 8px",
  },

  modalListaScroll: {
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    flex: 1,
    paddingRight: "4px",
  },

  modalTextoVacio: {
    textAlign: "center",
    color: Colors.textMuted,
    padding: "24px 0",
    fontSize: "12pt",
  },

  modalRenglonItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    padding: "12px",
    borderRadius: "14px",
    border: `1.5px solid ${Colors.talaveraBlue}`,
    backgroundColor: Colors.bgCard,
    position: "relative",
  },

  modalItemInfo: {
    flex: 1,
    textAlign: "left",
  },

  modalItemNombre: {
    fontWeight: "bold",
    fontSize: "12.5pt",
    color: Colors.textDark,
  },

  modalItemSubtexto: {
    fontSize: "10.5pt",
    color: Colors.textMuted,
    marginTop: "2px",
    paddingLeft: "8px",
  },

  modalItemSubtextoIndentado: {
    fontSize: "10.5pt",
    color: Colors.textMuted,
    marginTop: "2px",
    paddingLeft: "22px",
  },

  modalItemNota: {
    fontSize: "10pt",
    fontStyle: "italic",
    color: Colors.textMuted,
    marginTop: "2px",
  },

  modalItemPrecio: {
    fontWeight: "bold",
    fontSize: "12pt",
    color: Colors.brandPrimary,
    marginTop: "4px",
  },

  modalControlesCantidad: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  modalBotonMenos: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    border: `1.5px solid ${Colors.brandPrimary}`,
    backgroundColor: Colors.bgCard,
    color: Colors.brandPrimary,
    fontWeight: "bold",
    fontSize: "14pt",
    cursor: "pointer",
  },

  modalCantidadValor: {
    minWidth: "24px",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: "12.5pt",
    color: Colors.textDark,
  },

  modalBotonMas: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    border: "none",
    backgroundColor: Colors.brandPrimary,
    color: Colors.textLight,
    fontWeight: "bold",
    fontSize: "14pt",
    cursor: "pointer",
  },

  modalBotonQuitar: {
    position: "absolute",
    top: "12px",
    right: "12px",
    marginLeft: "4px",
    border: "none",
    backgroundColor: "transparent",
    color: Colors.textMuted,
    fontSize: "10.5pt",
    textDecoration: "underline",
    cursor: "pointer",
  },

  modalFormulario: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    borderTop: `1.5px solid ${Colors.talaveraBlue}`,
    paddingTop: "12px",
  },

  modalLabelCliente: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    fontWeight: "bold",
    fontSize: "11.5pt",
    color: Colors.textDark,
  },

  modalInputCliente: {
    padding: "12px 14px",
    borderRadius: "12px",
    border: `1.5px solid ${Colors.talaveraBlue}`,
    backgroundColor: Colors.bgCard,
    color: Colors.textDark,
    fontSize: "12pt",
    outline: "none",
  },

  modalErrorTexto: {
    margin: 0,
    color: Colors.brandPrimary,
    fontSize: "11pt",
    fontWeight: "bold",
  },

  modalFilaTotal: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "14pt",
    fontWeight: "bold",
    color: Colors.textDark,
  },

  modalBotonConfirmar: {
    width: "100%",
    padding: "14px",
    borderRadius: "999px",
    border: `2px solid ${Colors.brandAccent}`,
    backgroundColor: Colors.brandPrimary,
    color: Colors.textLight,
    fontWeight: "bold",
    fontSize: "13pt",
    cursor: "pointer",
  },

  modalBotonConfirmarDeshabilitado: {
    width: "100%",
    padding: "14px",
    borderRadius: "999px",
    border: "none",
    backgroundColor: Colors.textMuted,
    color: Colors.textLight,
    fontWeight: "bold",
    fontSize: "13pt",
    cursor: "not-allowed",
    opacity: 0.7,
  },

  // === Modal Personalizar Platillo ===

  modalContenedorScroll: {
    width: "100%",
    maxWidth: "560px",
    maxHeight: "90vh",
    overflowY: "auto",
    backgroundColor: Colors.bgScreen,
    borderTop: `3px solid ${Colors.brandAccent}`,
    borderLeft: `2px solid ${Colors.talaveraBlue}`,
    borderRight: `2px solid ${Colors.talaveraBlue}`,
    borderTopLeftRadius: "24px",
    borderTopRightRadius: "24px",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    boxShadow: "0 -8px 24px rgba(51, 16, 11, 0.35)",
  },

  modalSubtituloPrecio: {
    margin: "4px 0 0",
    color: Colors.textMuted,
    fontSize: "11pt",
  },

  modalFilaCantidadPrincipal: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: "12px",
    borderBottom: `1.5px solid ${Colors.talaveraBlue}`,
  },

  modalSeccionEtiqueta: {
    fontWeight: "bold",
    fontSize: "11.5pt",
    color: Colors.talaveraBlue,
    margin: "0 0 8px 0",
    textAlign: "left"
  },

  modalChipsContenedor: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },

  modalChipModificador: {
    padding: "8px 14px",
    borderRadius: "50px",
    border: `1.5px solid ${Colors.talaveraBlue}`,
    backgroundColor: Colors.bgCard,
    color: Colors.textDark,
    fontWeight: "bold",
    fontSize: "10pt",
    cursor: "pointer",
    boxShadow: "0px 2px 8px 0px rgba(51, 16, 11, 0.2)",
  },

  modalChipModificadorActivo: {
    padding: "8px 14px",
    borderRadius: "50px",
    border: `1.5px solid ${Colors.brandPrimary}`,
    backgroundColor: Colors.brandPrimary,
    color: Colors.textLight,
    fontWeight: "bold",
    fontSize: "10pt",
    cursor: "pointer",
    boxShadow: "0px 2px 8px 0px rgba(51, 16, 11, 0.3)",
  },

  modalFilaSelectorSubplatillo: {
    display: "flex",
    gap: "8px",
  },

  modalSelectSubplatillo: {
    flex: 1,
    padding: "10px 12px",
    borderRadius: "12px",
    border: `1.5px solid ${Colors.talaveraBlue}`,
    backgroundColor: Colors.bgCard,
    color: Colors.textDark,
    fontSize: "11pt",
    outline: "none",
  },

  modalBotonAnadirSub: {
    padding: "10px 16px",
    borderRadius: "12px",
    border: "none",
    backgroundColor: Colors.brandAccent,
    color: Colors.textDark,
    fontWeight: "bold",
    fontSize: "11pt",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },

  modalBotonAnadirSubDeshabilitado: {
    padding: "10px 16px",
    borderRadius: "12px",
    border: "none",
    backgroundColor: Colors.textMuted,
    color: Colors.textLight,
    fontWeight: "bold",
    fontSize: "11pt",
    cursor: "not-allowed",
    opacity: 0.6,
    whiteSpace: "nowrap",
  },

  modalListaSubplatillos: {
    listStyle: "none",
    padding: 0,
    margin: "10px 0 0",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  modalRenglonSubplatillo: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "8px 12px",
    borderRadius: "12px",
    border: `1px solid ${Colors.talaveraBlue}`,
    backgroundColor: Colors.bgCard,
    fontSize: "11pt",
    color: Colors.textDark,
  },

  modalSubplatilloCabecera: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },

  modalSubSeccion: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "6px",
  },
  modalSubSeccionEtiqueta: {
    margin: 0,
    fontSize: "12px",
    fontWeight: 700,
    textTransform: "uppercase" as const,
    letterSpacing: "0.04em",
    color: Colors.textMuted,
  },

  modalRenglonSubplatilloColumna: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    padding: "10px 12px",
    borderRadius: "12px",
    border: `1px solid ${Colors.talaveraBlue}`,
    backgroundColor: Colors.bgCard,
    fontSize: "11pt",
    color: Colors.textDark,
  },

  modalChipSubModificador: {
    padding: "4px 10px",
    borderRadius: "999px",
    border: `1px solid ${Colors.talaveraBlue}`,
    backgroundColor: Colors.bgCard,
    color: Colors.textDark,
    fontWeight: "bold",
    fontSize: "9.5pt",
    cursor: "pointer",
  },

  modalChipSubModificadorActivo: {
    padding: "4px 10px",
    borderRadius: "999px",
    border: `1px solid ${Colors.brandPrimary}`,
    backgroundColor: Colors.brandPrimary,
    color: Colors.textLight,
    fontWeight: "bold",
    fontSize: "9.5pt",
    cursor: "pointer",
  },

  // === Modales de Órdenes Abiertas ===

  listaOrdenesGrid: {
    display: "grid",
    gap: "1rem",
  },

  tarjetaHeaderAcciones: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  botonEliminarOrden: {
    position: "absolute",
    top: "12px",
    right: "12px",
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    border: `1px solid ${Colors.brandPrimary}`,
    backgroundColor: Colors.bgCard,
    color: Colors.brandPrimary,
    fontWeight: "bold",
    fontSize: "12pt",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
  },

  detalleArbolContenedor: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  detalleNodoTarjeta: {
    padding: "12px",
    borderRadius: "14px",
    border: `1.5px solid ${Colors.talaveraBlue}`,
    backgroundColor: Colors.bgCard,
    textAlign: "left",
  },

  detalleNodoFilaTitulo: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontWeight: "bold",
    fontSize: "12.5pt",
    color: Colors.textDark,
  },

  detalleNodoSubItem: {
    fontSize: "10.5pt",
    color: Colors.textMuted,
    marginTop: "3px",
    paddingLeft: "10px",
  },

  detalleNodoHijo: {
    fontSize: "10.5pt",
    color: Colors.textDark,
    marginTop: "4px",
    paddingLeft: "20px",
    fontWeight: "bold",
  },

  detalleNodoHijoMod: {
    fontSize: "10pt",
    color: Colors.textMuted,
    marginTop: "2px",
    paddingLeft: "32px",
  },

  cobroCalculadoraCaja: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    padding: "12px",
    borderRadius: "14px",
    border: `1.5px solid ${Colors.talaveraBlue}`,
    backgroundColor: Colors.bgScreen,
  },

  cobroCambioFila: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "12.5pt",
    fontWeight: "bold",
    color: Colors.statusSuccess,
  },

  bannerEdicionActiva: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 14px",
    marginBottom: "12px",
    borderRadius: "14px",
    border: `2px solid ${Colors.brandAccent}`,
    backgroundColor: Colors.talaveraBlue,
    color: Colors.textLight,
    fontSize: "11.5pt",
    fontWeight: "bold",
  },

  botonCancelarEdicion: {
    border: "none",
    borderRadius: "999px",
    padding: "5px 12px",
    backgroundColor: Colors.brandAccent,
    color: Colors.textDark,
    fontWeight: "bold",
    fontSize: "10.5pt",
    cursor: "pointer",
  },

  modalHeaderCentrado: {
    display: "grid",
    gridTemplateColumns: "36px 1fr 36px",
    alignItems: "center",
    borderBottom: `1.5px solid ${Colors.talaveraBlue}`,
    paddingBottom: "12px",
  },

  modalHeaderCentroBloque: {
    textAlign: "center",
  },

  modalFolioEtiqueta: {
    fontSize: "10pt",
    fontWeight: "bold",
    letterSpacing: "0.06em",
    color: Colors.textMuted,
  },

  modalTituloGrande: {
    margin: "2px 0 0",
    fontSize: "17pt",
    fontWeight: "bold",
    color: Colors.talaveraBlue,
  },

  modalHoraTexto: {
    margin: "2px 0 0",
    color: Colors.textMuted,
    fontSize: "11pt",
  },

  modalBotonCerrarDerecha: {
    border: "none",
    backgroundColor: "transparent",
    fontSize: "20pt",
    lineHeight: 1,
    cursor: "pointer",
    color: Colors.textMuted,
    padding: "4px 8px",
    justifySelf: "end",
  },

  cobroFaltanteFila: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "12.5pt",
    fontWeight: "bold",
    color: Colors.brandPrimary,
  },

  modalTotalGrande: {
    fontWeight: "bold",
    fontSize: "15pt",
    color: Colors.brandPrimary,
  },
} satisfies Record<string, CSSProperties>;
