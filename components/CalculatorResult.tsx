import React from "react";
import { DatosGlobales } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import { Button } from "./ui/Button";
import { Download, Save, Share2 } from "lucide-react";
import { formatMoney, classNames } from "@/lib/utils";
import s from "./CalculatorResult.module.css";

interface CalculatorResultProps {
    resultado: DatosGlobales | null;
    onSave: () => void;
    onDownload: () => void;
    onWhatsapp: () => void;
    onSaveAsProduct: () => void;
}

export function CalculatorResult({ resultado, onSave, onDownload, onWhatsapp, onSaveAsProduct }: CalculatorResultProps) {
    if (!resultado) return null;

    return (
        <Card className={s.card}>
            <CardHeader className={s.header}>
                <CardTitle className={s.title}>Resultado Final</CardTitle>
            </CardHeader>
            <CardContent className={s.content}>
                {/* Detail */}
                <div className={s.detailBox}>
                    <h4 className={s.detailTitle}>Detalle Interno</h4>
                    <div>
                        {resultado.listaMateriales.length > 0 ? (
                            resultado.listaMateriales.map((mat, i) => (
                                <div key={i} className={s.detailRow}>
                                    <span>{mat.nombre}</span>
                                    <span>{formatMoney(mat.precio)}</span>
                                </div>
                            ))
                        ) : (
                            <span className={s.muted}>Sin materiales</span>
                        )}
                    </div>

                    <div className={s.detailSpacer}>
                        <div className={classNames(s.detailRow, s.noBorder)}>
                            <span>Desgaste + Tinta:</span>
                            <span>{formatMoney(resultado.totalDesgaste)}</span>
                        </div>
                        <div className={classNames(s.detailRow, s.noBorder)}>
                            <span>Mano de Obra ({resultado.minutos} min):</span>
                            <span>{formatMoney(resultado.totalMano)}</span>
                        </div>
                        <div className={classNames(s.detailRow, s.noBorder)}>
                            <span>Diseño:</span>
                            <span>{formatMoney(resultado.diseno)}</span>
                        </div>
                    </div>

                    <hr className={s.divider} />

                    <div className={classNames(s.detailRow, s.bold, s.noBorder)}>
                        <span>Costo Total:</span>
                        <span>{formatMoney(resultado.costoPuro)}</span>
                    </div>
                    <div className={classNames(s.detailRow, s.bold, s.green, s.noBorder)}>
                        <span>Tu Ganancia ({resultado.gananciaPorc}%):</span>
                        <span>{formatMoney(resultado.ganancia)}</span>
                    </div>
                </div>

                {/* Price */}
                <div className={s.priceSection}>
                    <span className={s.priceLabel}>Precio de Venta Sugerido</span>
                    <div className={s.priceValue}>{formatMoney(resultado.total)}</div>
                </div>

                {/* Actions */}
                <div className={s.actions}>
                    <Button variant="brand" className={s.actionWide} onClick={onWhatsapp}>
                        <Share2 size={16} /> WhatsApp
                    </Button>
                    <Button variant="mint" onClick={onSave}>
                        <Save size={16} /> Guardar Historial
                    </Button>
                    <Button variant="ghost" className={s.actionWide} onClick={onSaveAsProduct} style={{ border: '2px dashed var(--brand-purple)', color: 'var(--brand-purple)' }}>
                        <Save size={16} /> Guardar como Producto
                    </Button>
                    <Button variant="outline" className={s.actionWide} onClick={onDownload} style={{ border: '2px solid var(--text-muted)', color: 'var(--text-muted)' }}>
                        <Download size={16} /> Descargar Ticket
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
