"use client";

import React from "react";
import { useData } from "@/context/DataContext";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import { formatMoney, classNames } from "@/lib/utils";
import { Clock } from "lucide-react";
import s from "./HistoryList.module.css";

export function HistoryList() {
    const { historial } = useData();
    const latest = historial.slice(0, 5);

    const badgeClass = (status: string) => {
        if (status === 'vendido') return s.badgeVendido;
        if (status === 'modelo') return s.badgeModelo;
        return s.badgePendiente;
    };

    return (
        <Card className={s.card}>
            <CardHeader className={s.header}>
                <CardTitle className={s.title}>
                    <Clock size={20} /> Últimos Pedidos
                </CardTitle>
            </CardHeader>
            <CardContent>
                {latest.length === 0 ? (
                    <div className={s.empty}>Sin historial reciente</div>
                ) : (
                    <div className={s.tableWrap}>
                        <table className={s.table}>
                            <thead className={s.thead}>
                                <tr>
                                    <th className={classNames(s.th, s.thFirst)}>Estado</th>
                                    <th className={s.th}>Fecha</th>
                                    <th className={s.th}>Proyecto</th>
                                    <th className={classNames(s.th, s.thLast)}>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {latest.map((item) => (
                                    <tr key={item.id} className={s.tr}>
                                        <td className={s.td}>
                                            <span className={classNames(s.badge, badgeClass(item.status || 'pendiente'))}>{item.status || 'pendiente'}</span>
                                        </td>
                                        <td className={s.td}>{new Date(item.fecha).toLocaleDateString()}</td>
                                        <td className={s.td}>{item.nombre}</td>
                                        <td className={classNames(s.td, s.tdRight)}>{formatMoney(item.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
