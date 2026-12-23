import type { CSSProperties } from "react";
import { Colors } from "../constants/Colors";

export const usuariosStyles = {
  listaUsuarios: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    marginTop: "14px",
  },

  tarjetaUsuario: {
    backgroundColor: Colors.bgCard,
    border: `1 solide ${Colors.talaveraBlue}`,
    borderRadius: "20px",
    padding: "8px 16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    boxShadow: "0 4px 4px rgba(51, 16, 11, 0.15)",
  },

  usuarioInfoGrupo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    minWidth: 0,
  },

  usuarioAvatar: {
    width: "50px",
    height: "50px",
    borderRadius: "50px",
    objectFit: "cover",
    flexShrink: 0,
  },

  usuarioTextos: {
    display: "flex",
    flexDirection: "column",
    textAlign: "left",
  },

  usuarioNombre: {
    margin: 0,
    color: Colors.textDark,
    fontWeight: "bold",
    fontSize: "16pt",
  },

  usuarioRol: {
    margin: 0,
    color: Colors.textLight3,
    fontSize: "12pt",
  },

  badgeEstadoActivo: {
    backgroundColor: Colors.bgCard,
    border: `1px solid ${Colors.talaveraBlueLight}`,
    borderRadius: "50px",
    padding: "8px 12px",
    color: Colors.talaveraBlue,
    fontWeight: "bold",
    fontSize: "12pt",
    cursor: "pointer",
    flexShrink: 0,
  },

  formCampoGrupo: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },

  formLabel: {
    fontSize: "14px",
    fontWeight: "bold",
    color: Colors.textDark,
    textAlign: "left",
  },

  formInputCaja: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    backgroundColor: Colors.bgCard,
    borderRadius: "50px",
    padding: "16px 16px",
  },

  errores: {
    margin: 0,
    color: Colors.brandPrimary,
    fontSize: "10pt",
    textAlign: "center",
    fontWeight: 500,
  },
} satisfies Record<string, CSSProperties>;
