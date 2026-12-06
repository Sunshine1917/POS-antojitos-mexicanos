import type { OrdenAbierta } from "../api/ordenes";
import { globalStyles } from "../styles/global-styles";
import { BotonAccionPOS } from "./BotonAccionPOS";
import { Icons } from "../assets/icons";


interface Props {
    orden: OrdenAbierta
}

function formatearHora(fechaISO: string): string {
    const fecha = new Date(fechaISO)
    return (
        fecha.toLocaleTimeString("es-MX", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
        }) + " hrs"
    );
}

export const TarjetaOrdenActivas = ({ orden }: Props) => {
    return (
        <article style={globalStyles.tarjetaOrden}>
            {/* Número de orden, Cliente/Hora/Estado y Total */}
            <div style={globalStyles.tarjetaHeader}>
                <div style={globalStyles.tarjetaInfoGrupo}>
                    <span style={globalStyles.badgeOrden}> {orden.OrdenID}</span>

                    <div style={{ textAlign: "left" }}>
                        <div style={globalStyles.clienteNombre}>{orden.NombreCliente}</div>
                        <div style={globalStyles.clienteSubtexto}>
                            {formatearHora(orden.FechaHora)}{" "}
                            <span style={globalStyles.estadoAbierta}> Abierta </span>
                        </div>
                    </div>
                </div>

                <span style={globalStyles.ordenTotal}>${orden.Total}</span>
            </div>
            {/*  Botones de Editar, Comanda y Cobrar */}
            <div style={globalStyles.filaBotones}>
                <BotonAccionPOS
                    label="Editar"
                    icon={Icons.editar}
                    altIcon="Boton de editar"
                    variante="amarillo"
                    onPress={() => console.log("Editar orden", orden.OrdenID)}
                />
                <BotonAccionPOS
                    label="Comanda"
                    icon={Icons.comanda}
                    altIcon="Boton de comanda"
                    variante="blanco"
                    onPress={() => console.log("Comanda orden", orden.OrdenID)}
                />

                 <BotonAccionPOS
                label="Cobrar"
                icon={Icons.cobrar}
                altIcon="Boton de cobrar"
                variante="rojo"
                onPress={()=> console.log("Cobrar orden", orden.OrdenID)}
                />
            </div>
        </article>
    );
};