"use client";

import React from "react";
import { Header } from "@/components/Header";
import { AuthCheck } from "@/components/AuthCheck";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { ArrowLeft, TrendingUp, DollarSign, ShoppingBag, Clock } from "lucide-react";
import Link from "next/link";
import { useData } from "@/context/DataContext";
import { formatMoney, classNames } from "@/lib/utils";
import s from "../page.module.css";

export default function DashboardPage() {
    const { historial } = useData();

    const vendidos = historial.filter(h => h.status === 'vendido');
    const ingresosTotales = vendidos.reduce((acc, curr) => acc + curr.total, 0);
    const gananciasTotales = vendidos.reduce((acc, curr) => acc + curr.ganancia, 0);
    const horasTrabajadas = vendidos.reduce((acc, curr) => acc + (curr.minutos / 60), 0);

    return (
        <AuthCheck>
            <div className={s.page}>
                <div className={s.container}>
                    <Header />

                    <div className={s.backRow}>
                        <Link href="/">
                            <Button variant="ghost" size="sm">
                                <ArrowLeft size={16} /> Volver al Inicio
                            </Button>
                        </Link>
                    </div>

                    <div className={s.statGrid}>
                        <Card>
                            <CardHeader className={s.statHeader}>
                                <CardTitle className={s.statTitle}>Ingresos Totales</CardTitle>
                                <DollarSign size={16} style={{ color: "var(--brand-green)" }} />
                            </CardHeader>
                            <CardContent>
                                <div className={s.statValue}>{formatMoney(ingresosTotales)}</div>
                                <p className={s.statLabel}>Productos vendidos</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className={s.statHeader}>
                                <CardTitle className={s.statTitle}>Ganancia Neta</CardTitle>
                                <TrendingUp size={16} style={{ color: "var(--brand-pink)" }} />
                            </CardHeader>
                            <CardContent>
                                <div className={classNames(s.statValue)} style={{ color: "var(--brand-pink)" }}>{formatMoney(gananciasTotales)}</div>
                                <p className={s.statLabel}>Beneficio real</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className={s.statHeader}>
                                <CardTitle className={s.statTitle}>Ventas</CardTitle>
                                <ShoppingBag size={16} style={{ color: "var(--brand-purple)" }} />
                            </CardHeader>
                            <CardContent>
                                <div className={s.statValue}>{vendidos.length}</div>
                                <p className={s.statLabel}>Kits entregados</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className={s.statHeader}>
                                <CardTitle className={s.statTitle}>Tiempo Invertido</CardTitle>
                                <Clock size={16} style={{ color: "var(--brand-mint)" }} />
                            </CardHeader>
                            <CardContent>
                                <div className={s.statValue}>{horasTrabajadas.toFixed(1)} hs</div>
                                <p className={s.statLabel}>Productividad</p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className={s.activityGrid}>
                        <Card>
                            <CardHeader>
                                <CardTitle>Actividad Reciente</CardTitle>
                                <CardDescription>Últimos movimientos registrados</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                    {historial.slice(0, 5).map((item, i) => (
                                        <div key={i} className={s.activityRow}>
                                            <div>
                                                <p className={s.activityName}>{item.nombre}</p>
                                                <p className={s.activityDate}>{item.fecha}</p>
                                            </div>
                                            <div style={{ textAlign: "right" }}>
                                                <p className={s.activityAmount}>{formatMoney(item.total)}</p>
                                                <span className={classNames(s.activityBadge, item.status === 'vendido' ? s.activityBadgeVendido : s.activityBadgeOther)}>
                                                    {item.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                    {historial.length === 0 && <p className={s.activityEmpty}>Sin actividad</p>}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <footer className={s.footer}>
                        <p>© 2024 Donatte Donut • Calculadora vNext</p>
                    </footer>
                </div>
            </div>
        </AuthCheck>
    );
}
