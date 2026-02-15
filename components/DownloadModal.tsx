import React from "react";
import { X, FileText, ClipboardList } from "lucide-react";
import { Button } from "./ui/Button";
import s from "./DownloadModal.module.css";

interface DownloadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (type: 'cliente' | 'interno') => void;
}

export function DownloadModal({ isOpen, onClose, onSelect }: DownloadModalProps) {
    if (!isOpen) return null;

    return (
        <div className={s.overlay} onClick={onClose}>
            <div className={s.modal} onClick={e => e.stopPropagation()}>
                <button className={s.close} onClick={onClose}>
                    <X size={20} />
                </button>

                <div className={s.header}>
                    <FileText className={s.iconTitle} />
                    <h3 className={s.title}>¿Qué deseas descargar?</h3>
                </div>

                <div className={s.grid}>
                    <Button
                        variant="outline"
                        className={s.btnOption}
                        onClick={() => { onSelect('cliente'); onClose(); }}
                    >
                        <FileText size={24} className={s.btnIcon} style={{ color: '#0288d1' }} />
                        <div className={s.btnText}>
                            <strong>Ticket Cliente</strong>
                            <span>Presupuesto limpio para enviar</span>
                        </div>
                    </Button>

                    <Button
                        variant="outline"
                        className={s.btnOption}
                        onClick={() => { onSelect('interno'); onClose(); }}
                    >
                        <ClipboardList size={24} className={s.btnIcon} style={{ color: '#7b1fa2' }} />
                        <div className={s.btnText}>
                            <strong>Ficha Interna</strong>
                            <span>Detalle de costos y ganancia</span>
                        </div>
                    </Button>
                </div>

                <div className={s.footer}>
                    <Button variant="ghost" onClick={onClose} className={s.cancelBtn}>Cancelar</Button>
                </div>
            </div>
        </div>
    );
}
