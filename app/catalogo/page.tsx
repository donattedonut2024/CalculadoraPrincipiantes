"use client";

import React, { useState } from "react";
import { Header } from "@/components/Header";
import { AuthCheck } from "@/components/AuthCheck";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { ArrowLeft, Search, Edit2, Trash2, Save, X } from "lucide-react";
import Link from "next/link";
import { useData } from "@/context/DataContext";
import { useToast } from "@/components/ui/Toast";
import { Producto } from "@/types";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { InstagramModal } from "@/components/InstagramModal";
import { Instagram } from "lucide-react";
import { formatMoney, copyToClipboard } from "@/lib/utils";
import s from "./page.module.css";
import globalStyles from "../page.module.css";

export default function CatalogoPage() {
    const { productos, updateProducto, deleteProducto } = useData();
    const { toast } = useToast();
    const [search, setSearch] = useState("");
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [editForm, setEditForm] = useState<Partial<Producto>>({});
    const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
    const [showInstaModal, setShowInstaModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);

    const filtered = productos.filter(p =>
        p.nombre.toLowerCase().includes(search.toLowerCase()) ||
        p.detalle?.toLowerCase().includes(search.toLowerCase())
    );

    const handleStartEdit = (index: number) => {
        setEditingIndex(index);
        setEditForm(productos[index]);
    };

    const handleSaveEdit = () => {
        if (editingIndex === null) return;
        updateProducto(editingIndex, editForm as Producto);
        setEditingIndex(null);
        toast("Producto actualizado", "success");
    };

    const handleDeleteClick = (index: number) => {
        setDeleteIndex(index);
    };

    const confirmDelete = () => {
        if (deleteIndex !== null) {
            deleteProducto(deleteIndex);
            toast("Producto eliminado", "error");
            setDeleteIndex(null);
        }
    };

    const handleInstagram = (estilo: 'vendedor' | 'emocional' | 'minimal' | 'ia') => {
        if (!selectedProduct) return;
        const nombrePedido = selectedProduct.nombre;
        const totalStr = formatMoney(selectedProduct.precio);
        const descText = selectedProduct.detalle || "Este hermoso producto artesanal";

        let textoFinal = "";
        if (estilo === 'ia') {
            textoFinal = `Actúa como un experto en marketing de redes sociales para un emprendimiento de papelería creativa y kits de fiesta. Escribe un caption (texto) atractivo para Instagram para vender este producto:\n\nProducto: ${nombrePedido}\nDescripción: ${descText}\nPrecio: ${totalStr}\n\nUsa emojis, hashtags como #DonatteDonut #PapeleriaCreativa y un tono divertido pero profesional. Haz llamados a la acción para que comenten o manden mensaje.`;
        } else if (estilo === 'vendedor') {
            textoFinal = `¡ATENCIÓN! 🚨 ${nombrePedido} disponible YA.\n\n✨ ${descText}\n\n🔥 PRECIO: ${totalStr}\n\nNo te cuelgues que vuelan. 🏃‍♀️\n¡Pedilo ahora por mensaje directo! 💌\n#DonatteDonut #Oferta`;
        } else if (estilo === 'emocional') {
            textoFinal = `Hacemos cada detalle con mucho amor 💖\n\n${nombrePedido} listo para celebrar momentos únicos. ✨\n\n${descText}\n\nValor: ${totalStr}\n\nGracias por dejarnos ser parte de sus festejos. 🥰\nConsultanos para tu evento! 👇\n#PapeleriaConAmor #DonatteDonut`;
        } else if (estilo === 'minimal') {
            textoFinal = `${nombrePedido} ✨\n\n${descText}\n\n▫️ ${totalStr}\n\nInfo y pedidos al DM 📩\n#DonatteDonut`;
        }

        copyToClipboard(textoFinal).then((success) => {
            if (success) {
                if (estilo === 'ia') {
                    toast("¡Prompt Copiado! 🧠 Úsalo en ChatGPT/Gemini", "success");
                } else {
                    toast("Texto copiado para Instagram 📸", "success");
                }
            } else {
                toast("Error al copiar el texto", "error");
            }
            setShowInstaModal(false);
        });
    };

    return (
        <AuthCheck>
            <div className={globalStyles.page}>
                <div className={globalStyles.container}>
                    <Header />

                    <div className={globalStyles.backRow}>
                        <Link href="/">
                            <Button variant="ghost" size="sm">
                                <ArrowLeft size={16} /> Volver al Inicio
                            </Button>
                        </Link>
                    </div>

                    <div className={s.catalogStack}>
                        <Card>
                            <CardHeader>
                                <CardTitle>Catálogo de Productos</CardTitle>
                                <CardDescription>Gestiona tus productos calculados y guardados</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className={s.searchBox}>
                                    <Input
                                        placeholder="Buscar producto..."
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                        icon={<Search size={18} />}
                                    />
                                </div>

                                {editingIndex !== null && (
                                    <div className={s.editForm}>
                                        <h4 className={s.editTitle}>Editar Producto</h4>
                                        <div className={s.formGrid}>
                                            <Input
                                                label="Nombre"
                                                value={editForm.nombre || ""}
                                                onChange={e => setEditForm({ ...editForm, nombre: e.target.value })}
                                            />
                                            <Input
                                                label="Precio ($)"
                                                type="number"
                                                value={String(editForm.precio || 0)}
                                                onChange={e => setEditForm({ ...editForm, precio: Number(e.target.value) })}
                                            />
                                            <Input
                                                label="Detalles"
                                                value={editForm.detalle || ""}
                                                onChange={e => setEditForm({ ...editForm, detalle: e.target.value })}
                                            />
                                            <div className={s.formActions}>
                                                <Button onClick={handleSaveEdit} variant="brand" size="sm">
                                                    <Save size={16} /> Guardar
                                                </Button>
                                                <Button onClick={() => setEditingIndex(null)} variant="ghost" size="sm">
                                                    <X size={16} /> Cancelar
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className={s.list}>
                                    {filtered.length > 0 ? (
                                        filtered.map((prod, idx) => (
                                            <div key={idx} className={s.item}>
                                                <div className={s.info}>
                                                    <span className={s.name}>{prod.nombre}</span>
                                                    <div className={s.meta}>
                                                        <span>${prod.precio}</span>
                                                        {prod.ganancia !== undefined && (
                                                            <span className={s.profit}>Ganancia: ${prod.ganancia}</span>
                                                        )}
                                                    </div>
                                                    {prod.detalle && <span className={s.detail}>{prod.detalle}</span>}
                                                </div>
                                                <div className={s.actions}>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => {
                                                            setSelectedProduct(prod);
                                                            setShowInstaModal(true);
                                                        }}
                                                        title="Compartir en Instagram"
                                                        style={{ color: "var(--brand-pink)" }}
                                                    >
                                                        <Instagram size={18} />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" onClick={() => handleStartEdit(idx)}>
                                                        <Edit2 size={16} />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(idx)} style={{ color: "var(--status-error-text)" }}>
                                                        <Trash2 size={16} />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className={s.empty}>
                                            {search ? "No se encontraron productos para tu búsqueda" : "Aún no tienes productos en tu catálogo"}
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>



                    <ConfirmModal
                        isOpen={deleteIndex !== null}
                        title="Eliminar Producto"
                        description="¿Estás seguro de que quieres eliminar este producto del catálogo? Esta acción no se puede deshacer."
                        confirmText="Eliminar"
                        variant="danger"
                        onConfirm={confirmDelete}
                        onCancel={() => setDeleteIndex(null)}
                    />

                    <InstagramModal
                        isOpen={showInstaModal}
                        onClose={() => {
                            setShowInstaModal(false);
                            setSelectedProduct(null);
                        }}
                        onCopy={handleInstagram}
                    />

                    <footer className={globalStyles.footer}>
                        <p>© 2024 Donatte Donut • Calculadora vNext</p>
                    </footer>
                </div >
            </div >
        </AuthCheck >
    );
}
