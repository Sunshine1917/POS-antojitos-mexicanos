import type { CSSProperties } from "react";
import { Colors } from "../constants/Colors";

export const globalStyles = {
  tarjetaOrden: {
    backgroundColor: Colors.bgCard,
    border: `1.5px solid ${Colors.talaveraBlue}`,
    borderRadius: "20px",
    padding: "16pt",
    display: "flex",
    flexDirection: "column",
    gap: "12pt",
  },

  tarjetaHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14pt",
    gap: "12pt",
  },

  tarjetaInfoGrupo: {
    display: "flex",
    alignItems: "center",
    gap: "10pt",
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
    boxShadow: "0px 2px 8px 0px rgba(51, 16, 11, 0.9)",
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

  navFlotanteContenedor:{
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

  navFlotanteBoton:{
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
} satisfies Record<string, CSSProperties>;
