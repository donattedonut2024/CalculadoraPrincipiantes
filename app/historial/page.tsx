"use client";

import React from "react";
import { Header } from "@/components/Header";
import { AuthCheck } from "@/components/AuthCheck";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { ArrowLeft, Trash2, CheckCircle } from "lucide-react";
import Link from "next/link";
import { useData } from "@/context/DataContext";
import { formatMoney, classNames } from "@/lib/utils";
import { DatosGlobales } from "@/types";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { HistoryDetailModal } from "@/components/HistoryDetailModal";
import { DownloadModal } from "@/components/DownloadModal";
import { TicketCliente, TicketInterno } from "@/components/Tickets";
import html2canvas from "html2canvas";
import { Eye, Download } from "lucide-react";
import s from "../page.module.css";

export default function HistoryPage() {

    const { historial, deleteHistorial, updateHistorialStatus } = useData();
    const [deleteIndex, setDeleteIndex] = React.useState<number | null>(null);
    const [detailItem, setDetailItem] = React.useState<DatosGlobales | null>(null);
    const [downloadItem, setDownloadItem] = React.useState<DatosGlobales | null>(null);
    const [showDownloadModal, setShowDownloadModal] = React.useState(false);

    const ticketClienteRef = React.useRef<HTMLDivElement>(null);
    const ticketInternoRef = React.useRef<HTMLDivElement>(null);

    const confirmDelete = () => {
        if (deleteIndex !== null) {
            deleteHistorial(deleteIndex);
            setDeleteIndex(null);
        }
    };

    const generateImage = async (ref: React.RefObject<HTMLDivElement | null>, fileName: string) => {
        if (!ref.current) return;
        const canvas = await html2canvas(ref.current, {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff"
        });
        const link = document.createElement('a');
        link.download = `${fileName}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
    };

    const handleDownload = async (item: DatosGlobales, type: 'cliente' | 'interno') => {
        setDownloadItem(item);
        // Wait for render
        setTimeout(async () => {
            const ref = type === 'cliente' ? ticketClienteRef : ticketInternoRef;
            const prefix = type === 'cliente' ? 'Presupuesto' : 'Ficha-Interna';
            await generateImage(ref, `${prefix}-${item.nombre}`);
            setDownloadItem(null);
        }, 100);
    };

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
                        <h2 className={s.pageTitle}>Historial de Presupuestos</h2>
                    </div>

                    <div className={s.historyGrid}>
                        {historial.length === 0 ? (
                            <Card style={{ textAlign: "center", padding: "40px 0" }}>
                                <CardContent>
                                    <p style={{ color: "var(--text-muted)" }}>No hay elementos en el historial aún.</p>
                                    <Link href="/">
                                        <Button variant="link" style={{ marginTop: 8, color: "var(--brand-pink)" }}>
                                            Crear nuevo presupuesto
                                        </Button>
                                    </Link>
                                </CardContent>
                            </Card>
                        ) : (
                            historial.map((item, index) => (
                                <Card key={index} className={classNames(
                                    s.historyCard,
                                    item.status === 'vendido' ? s.historyVendido :
                                        item.status === 'modelo' ? s.historyModelo : undefined
                                )}>
                                    <CardContent className={s.historyContent}>
                                        <div className={s.historyInfo}>
                                            <div className={s.historyNameRow}>
                                                <h3 className={s.historyName}>{item.nombre}</h3>
                                                <span className={s.historyBadge}>{item.fecha}</span>
                                                {item.status === 'vendido' && (
                                                    <span className={classNames(s.historyBadge, s.historyBadgeVendido)}>VENDIDO</span>
                                                )}
                                            </div>
                                            <div className={s.historyPrices}>
                                                Costo: {formatMoney(item.costoPuro)} | <span className={s.historyPriceHL}>Precio Sugerido: {formatMoney(item.total)}</span>
                                            </div>
                                        </div>

                                        <div className={s.historyActions}>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className={s.historyActionBtn}
                                                style={item.status === 'vendido' ? { background: "rgba(46,125,50,0.1)", color: "var(--brand-green)", borderColor: "rgba(46,125,50,0.2)" } : undefined}
                                                onClick={() => updateHistorialStatus(index, item.status === 'vendido' ? 'pendiente' : 'vendido')}
                                                title={item.status === 'vendido' ? "Marcar como pendiente" : "Marcar como vendido"}
                                            >
                                                <CheckCircle size={14} />
                                                {item.status === 'vendido' ? "Vendido" : "Marcar Venta"}
                                            </Button>


                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className={s.historyActionBtn}
                                                onClick={() => setDetailItem(item)}
                                                title="Ver detalle completo"
                                            >
                                                <Eye size={18} />
                                            </Button>

                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className={s.historyActionBtn}
                                                onClick={() => {
                                                    setDownloadItem(item);
                                                    setShowDownloadModal(true);
                                                }}
                                                title="Descargar Ticket"
                                            >
                                                <Download size={18} />
                                            </Button>

                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className={s.historyDeleteBtn}
                                                style={{ color: "var(--brand-red)" }}
                                                onClick={() => setDeleteIndex(index)}
                                            >
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>

                    <footer className={s.footer}>
                        <p>© 2024 Donatte Donut • Calculadora vNext</p>
                    </footer>
                </div>

                <ConfirmModal
                    isOpen={deleteIndex !== null}
                    title="Eliminar Registro"
                    description="¿Estás seguro de que quieres eliminar este presupuesto del historial? Esta acción no se puede deshacer."
                    confirmText="Eliminar"
                    variant="danger"
                    onConfirm={confirmDelete}
                    onCancel={() => setDeleteIndex(null)}
                />

                <HistoryDetailModal
                    isOpen={detailItem !== null}
                    onClose={() => setDetailItem(null)}
                    item={detailItem}
                />

                <DownloadModal
                    isOpen={showDownloadModal}
                    onClose={() => {
                        setShowDownloadModal(false);
                        setDownloadItem(null);
                    }}
                    onSelect={(type) => {
                        if (downloadItem) handleDownload(downloadItem, type);
                    }}
                />

                {downloadItem && (
                    <div style={{ position: 'absolute', left: -9999 }}>
                        <TicketCliente data={downloadItem} innerRef={ticketClienteRef} />
                        <TicketInterno data={downloadItem} innerRef={ticketInternoRef} />
                    </div>
                )}
            </div>
        </AuthCheck >
    );
}

