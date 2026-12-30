import { useState } from "react";
import { Icons } from "../assets/icons";
import { Colors } from "../constants/Colors";
import { globalStyles } from "../styles/global-styles";

export type VistaPOS = "platillos" | "ordenes" | "trabajadores";

interface Props {
  vistaActiva: VistaPOS;
  onCambiarVista: (vista: VistaPOS) => void;
  esAdmin?: boolean;
}

export const NavInferiorPOS = ({
  vistaActiva,
  onCambiarVista,
  esAdmin = false,
}: Props) => {
  const [presionado, setPresionado] = useState<VistaPOS | null>(null);

  const items: { id: VistaPOS; label: string; icon: string }[] = [
    { id: "platillos", label: "Platillos", icon: Icons.btnPlatillos },
    { id: "ordenes", label: "Ordenes", icon: Icons.btnOrdenes },
    ...(esAdmin
      ? [{ id: "trabajadores" as VistaPOS, label: "Trabajadores", icon: Icons.btnTrabajadores }]
      : []),
  ];

  return (
    <nav
      aria-label="Navegación principal del POS"
      style={globalStyles.navFlotanteContenedor}
    >
      {items.map((item) => {
        const esActiva = vistaActiva === item.id;
        const estaPresionado = presionado === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onPointerDown={() => setPresionado(item.id)}
            onPointerUp={() => setPresionado(null)}
            onPointerLeave={() => setPresionado(null)}
            onClick={() => onCambiarVista(item.id)}
            style={{
              ...globalStyles.navFlotanteBoton,
              opacity: estaPresionado ? 0.75 : 1,
              transform: estaPresionado ? "scale(0.95)" : "scale(1)",
            }}
          >
            <span
              style={{
                ...globalStyles.navFlotanteCirculo,
                backgroundColor: esActiva ? Colors.brandAccent : "transparent",
                border: esActiva
                  ? "1.5px solid transparent"
                  : `1.5px solid ${Colors.bgCard}`,
              }}
            >
              <img
                src={item.icon}
                alt=""
                width={24}
                height={24}
                style={{
                  filter: esActiva
                    ? "brightness(0) saturate(100%) invert(14%) sepia(63%) saturate(3014%) hue-rotate(213deg) brightness(89%) contrast(96%)"
                    : "brightness(0) invert(1)",
                }}
              />
            </span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};