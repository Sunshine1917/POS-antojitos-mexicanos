import type { CSSProperties } from "react";
import { Colors } from "../constants/Colors";

export const loginStyles = {
  sheetContenedor: {
    position: "fixed",
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    maxWidth: "480px",
    margin: "0 auto",
    zIndex: 10,
    display: "flex",
    flexDirection: "column",
    transition: "transform 0.48s cubic-bezier(0.22, 1, 0.36, 1)",
    willChange: "transform",
  },

  sheetOculto: {
    transform: "translateY(100%)",
    pointerEvents: "none",
  },

  sheetVisible: {
    transform: "translateY(0%)",
    pointerEvents: "auto",
  },

  adornoAcompanante: {
    width: "100%",
    height: "auto",
    display: "block",
    objectFit: "cover",
    objectPosition: "bottom center",
    pointerEvents: "none",
    marginBottom: "-2px",
  },

  tarjeta: {
    backgroundColor: Colors.bgScreen,
    borderTop: `2px solid ${Colors.talaveraBlue}`,
    borderTopLeftRadius: "28px",
    borderTopRightRadius: "28px",
    padding: "24px 24px 32px 24px",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
    boxShadow: "0 -6px 24px rgba(0, 0, 0, 0.12)",
    boxSizing: "border-box",
  },

  encabezado: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    textAlign: "left",
  },

  titulo: {
    margin: 0,
    color: Colors.talaveraBlue,
    fontSize: "24px",
    fontWeight: 800,
    letterSpacing: "-0.02em",
  },

  subtitulo: {
    margin: 0,
    color: Colors.textMuted,
    fontSize: "14px",
  },

  formulario: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },

  campoGrupo: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    textAlign: "left",
  },

  label: {
    fontSize: "13px",
    fontWeight: 600,
    color: Colors.textDark,
  },

  inputContenedor: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    backgroundColor: Colors.bgCard,
    borderRadius: "999px",
    padding: "12px 16px",
    border: "1px solid rgba(0, 0, 0, 0.06)",
    boxShadow: "0 1px 4px rgba(0, 0, 0, 0.04)",
  },

  input: {
    flex: 1,
    border: "none",
    outline: "none",
    backgroundColor: "transparent",
    fontSize: "16px",
    color: Colors.textDark,
  },

  botonOjo: {
    border: "none",
    backgroundColor: "transparent",
    cursor: "pointer",
    padding: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: Colors.textDark,
  },

  botonAcceder: {
    marginTop: "6px",
    width: "100%",
    backgroundColor: Colors.brandPrimary,
    color: Colors.textLight,
    border: "none",
    borderRadius: "999px",
    padding: "14px",
    fontSize: "16px",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(200, 29, 37, 0.25)",
    transition: "transform 0.1s ease, opacity 0.12s ease",
  },
} satisfies Record<string, CSSProperties>;