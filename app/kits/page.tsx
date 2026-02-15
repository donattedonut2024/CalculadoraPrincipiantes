"use client";

import React from "react";
import { Header } from "@/components/Header";
import { KitGenerator } from "@/components/KitGenerator/KitGenerator";
import { AuthCheck } from "@/components/AuthCheck";
import { Button } from "@/components/ui/Button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import s from "../page.module.css";

export default function KitsPage() {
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

                    <div className={s.kitsWrap}>
                        <div className={s.kitsHeader}>
                            <h2 className={s.kitsTitle}>Generador de Flyers</h2>
                            <p className={s.kitsSubtitle}>Crea imágenes promocionales para tus redes sociales en segundos.</p>
                        </div>
                        <KitGenerator />
                    </div>

                    <footer className={s.footer}>
                        <p>© 2024 Donatte Donut • Calculadora vNext</p>
                    </footer>
                </div>
            </div>
        </AuthCheck>
    );
}
