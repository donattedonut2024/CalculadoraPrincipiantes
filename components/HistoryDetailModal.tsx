import React from "react";
import { X, Clock, Target, Sparkles, TrendingUp } from "lucide-react";
import { DatosGlobales } from "@/types";
import { formatMoney } from "@/lib/utils";
import { Button } from "./ui/Button";
import s from "./HistoryDetailModal.module.css";

interface HistoryDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    item: DatosGlobales | null;
}

export function HistoryDetailModal({ isOpen, onClose, item }: HistoryDetailModalProps) {
    if (!isOpen || !item) return null;

    return (
        <div className={s.overlay} onClick={onClose}>
            <div className={s.modal} onClick={e => e.stopPropagation()}>
                <button className={s.close} onClick={onClose}>
                    <X size={20} />
                </button>

                <div className={s.header}>
                    <h3 id="mTitulo" className={s.title}>{item.nombre}</h3>
                    <p id="mFecha" className={s.date}>{item.fecha}</p>
                </div>

                <div className={s.body}>
                    <div className={s.section}>
                        <h4 className={s.sectionTitle}>Materiales / Items</h4>
                        <ul id="mMateriales" className={s.materialList}>
                            {item.listaMateriales && item.listaMateriales.length > 0 ? (
                                item.listaMateriales.map((m, i) => (
                                    <li key={i}>
                                        <span>{m.nombre}</span>
                                        <strong>{formatMoney(m.precio)}</strong>
                                    </li>
                                ))
                            ) : (
                                <li>Sin detalles</li>
                            )}
                        </ul>
                    </div>

                    {!item.esCombo ? (
                        <div id="detallesNormales" className={s.details}>
                            <div className={s.detailRow}>
                                <div className={s.detailIcon}><Clock size={16} /></div>
                                <div className={s.detailText}>
                                    <span>Mano de Obra</span>
                                    <strong id="mManoDetalle">⏱️ {item.minutos} min (${formatMoney(item.totalMano)})</strong>
                                </div>
                            </div>
                            <div className={s.detailRow}>
                                <div className={s.detailIcon}><Target size={16} /></div>
                                <div className={s.detailText}>
                                    <span>Desgaste + Tinta</span>
                                    <strong id="mDesgaste">{formatMoney(item.totalDesgaste)}</strong>
                                </div>
                            </div>
                            <div className={s.detailRow}>
                                <div className={s.detailIcon}><Sparkles size={16} /></div>
                                <div className={s.detailText}>
                                    <span>Diseño</span>
                                    <strong id="mDiseno">{formatMoney(item.diseno)}</strong>
                                </div>
                            </div>
                            <div className={s.detailRow}>
                                <div className={s.detailIcon}><TrendingUp size={16} /></div>
                                <div className={s.detailText}>
                                    <span>Ganancia</span>
                                    <strong id="mGanancia">{formatMoney(item.ganancia)} ({item.gananciaPorc}%)</strong>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div id="detallesCombo" className={s.details}>
                            <div className={s.detailRow}>
                                <div className={s.detailText}>
                                    <span>Total de Lista</span>
                                    <strong id="cTotalLista">{formatMoney(item.precioReal || 0)}</strong>
                                </div>
                            </div>
                            <div className={s.detailRow}>
                                <div className={s.detailText}>
                                    <span>Oferta / Descuento</span>
                                    <strong id="cDescuento" style={{ color: "var(--brand-pink)" }}>
                                        {item.descTexto || "Oferta Aplicada"}
                                    </strong>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className={s.totalSection}>
                        <span>PRECIO DE VENTA</span>
                        <div id="mTotal" className={s.totalPrice}>{formatMoney(item.total)}</div>
                    </div>
                </div>

                <div className={s.footer}>
                    <Button onClick={onClose} variant="brand" className={s.closeBtn}>Cerrar</Button>
                </div>
            </div>
        </div>
    );
}
