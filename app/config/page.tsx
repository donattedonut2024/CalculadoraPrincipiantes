"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { AuthCheck } from "@/components/AuthCheck";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { ArrowLeft, Save, Upload, Download } from "lucide-react";
import Link from "next/link";
import { useData } from "@/context/DataContext";
import { useToast } from "@/components/ui/Toast";
import { persistenceService, BackupData } from "@/services/persistence";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import s from "../page.module.css";

export default function ConfigPage() {
    const { config, updateConfig, materiales, productos, historial } = useData();
    const { toast } = useToast();

    const [horaInput, setHoraInput] = useState(String(config.hora));
    const [desgasteInput, setDesgasteInput] = useState(String(config.desgaste));

    const [importData, setImportData] = useState<BackupData | null>(null);
    const [showImportAudit, setShowImportAudit] = useState(false);

    useEffect(() => {
        setHoraInput(String(config.hora));
        setDesgasteInput(String(config.desgaste));
    }, [config]);

    const handleSaveConfig = () => {
        updateConfig({
            hora: Number(horaInput) || 0,
            desgaste: Number(desgasteInput) || 0
        });
        toast("Configuración guardada", "success");
    };

    const handleBackupDownload = () => {
        const backup = { materiales, productos, historial, config, version: "vNext-1.0", date: new Date().toISOString() };
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `backup-donatte-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
    };

    const handleBackupUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const content = e.target?.result as string;
                    const data = JSON.parse(content);
                    setImportData(data);
                    setShowImportAudit(true);
                } catch { toast("Error al leer el archivo de backup", "error"); }
            };
            reader.readAsText(file);
        }
    };

    const confirmImport = async () => {
        if (importData) {
            await persistenceService.importBackup(importData);
            window.location.reload();
        }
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
                    </div>

                    <div className={s.configStack}>
                        <Card>
                            <CardHeader>
                                <CardTitle>Configuración General</CardTitle>
                                <CardDescription>Valores por defecto para tus cálculos</CardDescription>
                            </CardHeader>
                            <CardContent className={s.configInputStack}>
                                <Input label="Valor de Hora ($)" type="number" value={horaInput} onChange={e => setHoraInput(e.target.value)} />
                                <Input label="Costo Desgaste Base ($)" type="number" value={desgasteInput} onChange={e => setDesgasteInput(e.target.value)} />
                                <Button onClick={handleSaveConfig} variant="brand" style={{ width: "100%" }}>
                                    <Save size={16} /> Guardar Cambios
                                </Button>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Copia de Seguridad</CardTitle>
                                <CardDescription>Exporta o importa todos tus datos</CardDescription>
                            </CardHeader>
                            <CardContent className={s.configInputStack}>
                                <Button onClick={handleBackupDownload} variant="outline" style={{ width: "100%" }}>
                                    <Download size={16} /> Descargar Backup (JSON)
                                </Button>

                                <div className={s.configUploadWrap}>
                                    <input type="file" accept=".json" className={s.configHiddenInput} id="backup-upload" onChange={handleBackupUpload} />
                                    <label htmlFor="backup-upload">
                                        <Button variant="outline" style={{ width: "100%", cursor: "pointer", pointerEvents: "none" }}>
                                            <span><Upload size={16} /> Importar Backup</span>
                                        </Button>
                                    </label>
                                </div>
                                <p className={s.configNote}>Nota: Importar borrará los datos actuales.</p>
                            </CardContent>
                        </Card>
                    </div>

                    <footer className={s.footer}>
                        <p>© 2024 Donatte Donut • Calculadora vNext</p>
                    </footer>
                </div>

                <ConfirmModal
                    isOpen={showImportAudit}
                    title="⚠️ Importar Backup"
                    description="Al importar un backup se REEMPLAZARÁN todos los datos actuales (productos, historial y configuración). Esta acción no se puede deshacer. ¿Estás seguro de continuar?"
                    confirmText="Importar y Reemplazar"
                    variant="danger"
                    onConfirm={confirmImport}
                    onCancel={() => { setShowImportAudit(false); setImportData(null); }}
                />
            </div>
        </AuthCheck>
    );
}
