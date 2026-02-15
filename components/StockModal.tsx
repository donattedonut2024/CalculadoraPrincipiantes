"use client";

import React from "react";
import { useData } from "@/context/DataContext";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/Card";
import { Input } from "./ui/Input";
import { Button } from "./ui/Button";
import { X } from "lucide-react";
import s from "./StockModal.module.css";

interface StockModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function StockModal({ isOpen, onClose }: StockModalProps) {
    const { materiales, updateMaterialStock } = useData();

    if (!isOpen) return null;

    return (
        <div className={s.overlay}>
            <Card className={s.modal}>
                <CardHeader className={s.header}>
                    <CardTitle>📦 Control de Stock</CardTitle>
                    <button className={s.closeBtn} onClick={onClose}>
                        <X size={16} />
                    </button>
                </CardHeader>
                <CardContent className={s.body}>
                    <div className={s.bodyStack}>
                        <p className={s.description}>Ajusta las cantidades reales de tus insumos.</p>
                        {materiales.map((mat, i) => (
                            <div key={i} className={s.itemRow}>
                                <span className={s.itemName}>{mat.nombre}</span>
                                <div>
                                    <Input
                                        type="number"
                                        value={mat.stock}
                                        onChange={(e) => updateMaterialStock(i, parseInt(e.target.value) || 0)}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
                <div className={s.footer}>
                    <Button variant="brand" onClick={onClose} style={{ width: "100%" }}>Listo</Button>
                </div>
            </Card>
        </div>
    );
}
