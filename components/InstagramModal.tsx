import React from "react";
import { X, Instagram, Sparkles, MessageCircle, Heart, AlignLeft } from "lucide-react";
import { Button } from "./ui/Button";
import s from "./InstagramModal.module.css";

interface InstagramModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCopy: (style: 'vendedor' | 'emocional' | 'minimal' | 'ia') => void;
}

export function InstagramModal({ isOpen, onClose, onCopy }: InstagramModalProps) {
    if (!isOpen) return null;

    return (
        <div className={s.overlay} onClick={onClose}>
            <div className={s.modal} onClick={e => e.stopPropagation()}>
                <button className={s.close} onClick={onClose}>
                    <X size={20} />
                </button>

                <div className={s.header}>
                    <Instagram className={s.iconInsta} />
                    <h3 className={s.title}>Generador de Textos</h3>
                </div>

                <p className={s.description}>Elige el estilo de tu post para copiar el texto:</p>

                <div className={s.grid}>
                    <Button
                        variant="brand"
                        className={s.btnOption}
                        onClick={() => onCopy('vendedor')}
                    >
                        <MessageCircle size={18} className={s.btnIcon} />
                        <div className={s.btnText}>
                            <strong>Venta Directa</strong>
                            <span>Corto y al pie</span>
                        </div>
                    </Button>

                    <Button
                        variant="brand"
                        className={s.btnOption}
                        onClick={() => onCopy('emocional')}
                        style={{ backgroundColor: 'var(--brand-pink)', color: 'white' }}
                    >
                        <Heart size={18} className={s.btnIcon} />
                        <div className={s.btnText}>
                            <strong>Emocional</strong>
                            <span>Storytelling</span>
                        </div>
                    </Button>

                    <Button
                        variant="outline"
                        className={s.btnOption}
                        onClick={() => onCopy('minimal')}
                    >
                        <AlignLeft size={18} className={s.btnIcon} />
                        <div className={s.btnText}>
                            <strong>Minimalista</strong>
                            <span>Estético y limpio</span>
                        </div>
                    </Button>

                    <div className={s.aiSection}>
                        <div className={s.aiHeader}>
                            <Sparkles size={16} className={s.aiIcon} />
                            <span>Generar con IA Real</span>
                        </div>
                        <p className={s.aiDescription}>
                            Copia este prompt y pégalo en ChatGPT/Gemini junto con la foto.
                        </p>
                        <Button
                            variant="brand"
                            className={s.btnAi}
                            onClick={() => onCopy('ia')}
                        >
                            ✨ Copiar Prompt para IA
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
