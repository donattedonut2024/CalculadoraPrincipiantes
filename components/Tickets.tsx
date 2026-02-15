import React from "react";
import { DatosGlobales } from "@/types";
import { formatMoney } from "@/lib/utils";
import s from "./Tickets.module.css";

interface TicketProps {
    data: DatosGlobales;
    innerRef: React.RefObject<HTMLDivElement | null>;
}

export const TicketCliente = ({ data, innerRef }: TicketProps) => {
    return (
        <div ref={innerRef} className={`${s.ticketBase} ${s.ticketCliente}`}>
            <div className={s.header}>
                <p className={s.logoText}>Donatte Donut</p>
            </div>
            <div className={s.box}>
                <p className={s.label}>DETALLE DEL PEDIDO</p>
                <p className={s.projectName}>{data.nombre || "Sin nombre"}</p>
                <p className={s.date}>Fecha: {data.fecha}</p>
                <div className={s.itemsContainer}>
                    <ul className={s.itemList}>
                        {data.listaMateriales.map((item, i) => (
                            <li key={i} className={s.item}>
                                ✨ {item.nombre}
                            </li>
                        ))}
                    </ul>
                </div>
                <p className={s.label} style={{ marginTop: '20px' }}>TOTAL A PAGAR</p>
                <p className={s.price}>{formatMoney(data.total)}</p>
            </div>
            <div className={s.footer}>
                ¡Gracias por elegirnos!<br />
                <strong>Trabajamos con 50% de seña para congelar precio.</strong><br />
                Este presupuesto tiene una validez de 48hs.
            </div>
        </div>
    );
};

export const TicketInterno = ({ data, innerRef }: TicketProps) => {
    return (
        <div ref={innerRef} className={`${s.ticketBase} ${s.ticketInterno}`}>
            <h2 className={s.titleInterno}>FICHA INTERNA</h2>
            <div className={s.sectionHeader}>
                <strong>Proyecto:</strong> {data.nombre || "Sin nombre"}<br />
                <span className={s.dateSmall}>{data.fecha}</span>
            </div>
            <strong className={s.subTitle}>Materiales:</strong>
            <ul className={s.internList}>
                {data.listaMateriales.map((item, i) => (
                    <li key={i}>{item.nombre}: {formatMoney(item.precio)}</li>
                ))}
            </ul>
            <div className={s.breakdown}>
                <div>Desgaste: {formatMoney(data.totalDesgaste)}</div>
                <div>Mano Obra: {formatMoney(data.totalMano)}</div>
                <div>Diseño: {formatMoney(data.diseno)}</div>
            </div>
            <div className={s.costsHighlight}>COSTO: {formatMoney(data.costoPuro)}</div>
            <div className={s.profitHighlight}>GANANCIA: {formatMoney(data.ganancia)}</div>
            <div className={s.finalPriceHighlight}>
                PRECIO DE VENTA: {formatMoney(data.total)}
            </div>
        </div>
    );
};
