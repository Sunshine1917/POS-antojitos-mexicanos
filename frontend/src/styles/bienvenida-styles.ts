import type { CSSProperties } from "react";
import { Colors } from "../constants/Colors";

export const bienvenidaStyles = {
  pantalla: {
    position: "fixed",
    inset: 0,
    width: "100%",
    height: "100dvh",
    margin: 0,
    padding: 0,
    background: `linear-gradient(to bottom, #487EBA 0%, #659BE2 35%, ${Colors.bgScreen} 35%, ${Colors.bgScreen} 100%)`,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    overflow: "hidden",
    overscrollBehaviorY: "auto",
    touchAction: "pan-y",
    boxSizing: "border-box",
  },

  heroContenedor: {
    position: "relative",
    width: "100%",
    flex: "0 1 58%",
    minHeight: 0,
    overflow: "hidden",
  },

  heroImagen: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: "center 35%",
    display: "block",
  },

  heroDegradado: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "22%",
    background: `linear-gradient(to bottom, rgba(255,251,235,0) 0%, ${Colors.bgScreen} 100%)`,
    pointerEvents: "none",
  },

  contenido: {
    flex: "1 0 auto",
    width: "100%",
    maxWidth: "480px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    padding: "4px 24px 0 24px",
    position: "relative",
    zIndex: 2,
    boxSizing: "border-box",
  },

  bloqueTextos: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "14px",
  },

  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: Colors.bgHighlight,
    color: Colors.textDark,
    padding: "6px 14px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: 600,
    boxShadow: "0px 4px 4px 0 rgba(0,0,0,0.1)",
  },

  badgeIcono: {
    color: Colors.brandPrimary,
    fontSize: "14px",
    lineHeight: 1,
  },

  titulo: {
    margin: 0,
    color: Colors.talaveraBlue,
    fontSize: "28px",
    fontWeight: 800,
    lineHeight: 1.15,
    letterSpacing: "-0.02em",
    textAlign: "left",
  },

  subtitulo: {
    margin: 0,
    color: Colors.textMuted,
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: 1.45,
    textAlign: "left",
    maxWidth: "280px",
  },

  filaAccion: {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: "12px",
    marginBottom: "8px",
  },

  botonIniciar: {
    backgroundColor: Colors.brandPrimary,
    color: Colors.textLight,
    border: "none",
    borderRadius: "999px",
    padding: "14px 28px",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    boxShadow: "0 4px 12px rgba(200, 29, 37, 0.25)",
    transition: "transform 0.1s ease, opacity 0.12s ease",
  },

  adornoInferior: {
    width: "100%",
    height: "auto",
    display: "block",
    objectFit: "cover",
    objectPosition: "bottom center",
    pointerEvents: "none",
    flexShrink: 0,
    margin: 0,
  },
} satisfies Record<string, CSSProperties>;