"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button";
import { Input } from "./Input"; // Corrected import path
import s from "./InputModal.module.css";

interface InputModalProps {
    isOpen: boolean;
    title: string;
    description?: string;
    initialValue?: string;
    placeholder?: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: (value: string) => void;
    onCancel: () => void;
}

export function InputModal({
    isOpen,
    title,
    description,
    initialValue = "",
    placeholder,
    confirmText = "Guardar",
    cancelText = "Cancelar",
    onConfirm,
    onCancel
}: InputModalProps) {
    const [value, setValue] = useState(initialValue);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        queueMicrotask(() => {
            setMounted(true);
            if (isOpen) setValue(initialValue);
        });
    }, [isOpen, initialValue]);

    if (!isOpen || !mounted) return null;

    const handleConfirm = () => {
        onConfirm(value);
        setValue("");
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") handleConfirm();
        if (e.key === "Escape") onCancel();
    };

    return createPortal(
        <div className={s.overlay}>
            <div className={s.modal} onClick={(e) => e.stopPropagation()}>
                <div className={s.header}>
                    <h3 className={s.title}>{title}</h3>
                </div>
                <div className={s.body}>
                    {description && <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>{description}</p>}
                    <Input
                        autoFocus
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        placeholder={placeholder}
                        onKeyDown={handleKeyDown}
                    />
                </div>
                <div className={s.footer}>
                    <Button variant="ghost" onClick={onCancel}>
                        {cancelText}
                    </Button>
                    <Button variant="brand" onClick={handleConfirm} disabled={!value.trim()}>
                        {confirmText}
                    </Button>
                </div>
            </div>
        </div>,
        document.body
    );
}
