"use client";

import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { classNames } from "@/lib/utils";
import s from "./Toast.module.css";

type ToastType = "success" | "error" | "warning" | "info";

interface Toast {
    id: number;
    message: string;
    type: ToastType;
    exiting?: boolean;
}

interface ToastContextValue {
    toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({ toast: () => { } });

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const [mounted, setMounted] = useState(false);
    const idRef = useRef(0);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    const toast = useCallback((message: string, type: ToastType = "info") => {
        const id = ++idRef.current;
        setToasts((prev) => [...prev, { id, message, type }]);

        // Start exit animation after 2.5s
        setTimeout(() => {
            setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)));
        }, 2500);

        // Remove after exit animation (0.3s)
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 2800);
    }, []);

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            {mounted &&
                createPortal(
                    <div className={s.container}>
                        {toasts.map((t) => (
                            <div
                                key={t.id}
                                className={classNames(s.toast, s[t.type], t.exiting ? s.toastExiting : undefined)}
                            >
                                {t.message}
                            </div>
                        ))}
                    </div>,
                    document.body
                )}
        </ToastContext.Provider>
    );
}
