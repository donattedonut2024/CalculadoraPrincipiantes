"use client";

import React, { useState, useRef } from "react";
import { useData } from "@/context/DataContext";
import { useToast } from "@/components/ui/Toast";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Download, Upload, Image as ImageIcon } from "lucide-react";
import html2canvas from "html2canvas";
import Image from "next/image";
import s from "./KitGenerator.module.css";

export function KitGenerator() {
    const { addProducto } = useData();
    const { toast } = useToast();
    const [title, setTitle] = useState("KIT IMPRIMIBLE");
    const [subtitle, setSubtitle] = useState("Incluye banderines, wrappers, toppers y más!");
    const [price, setPrice] = useState("1500");
    const [discount, setDiscount] = useState("0");
    const [date, setDate] = useState("");
    const [image, setImage] = useState<string | null>(null);
    const canvasRef = useRef<HTMLDivElement>(null);

    const discountedPrice = Math.round(Number(price) * (1 - Number(discount) / 100));

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => setImage(e.target?.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleDownload = async () => {
        if (canvasRef.current) {
            const canvas = await html2canvas(canvasRef.current, { scale: 2, useCORS: true, backgroundColor: null });
            const link = document.createElement("a");
            link.download = `flyer-${title.toLowerCase().replace(/\s+/g, '-')}.png`;
            link.href = canvas.toDataURL("image/png");
            link.click();
        }
    };

    const handleSaveToCatalog = () => {
        addProducto({
            nombre: title,
            precio: discountedPrice,
            detalle: subtitle
        });
        toast("¡Kit guardado en el Catálogo!", "success");
    };


    return (
        <Card className={s.card}>
            <CardContent className={s.content} style={{ paddingTop: 24 }}>
                <h4 className={s.title}>🎁 Constructor de Kits</h4>
                <div className={s.instructionBox}>Agrega productos, personaliza y descarga.</div>

                <Input label="Título Principal" value={title} onChange={e => setTitle(e.target.value)} />
                <Input label="Subtítulo / Detalles" value={subtitle} onChange={e => setSubtitle(e.target.value)} />

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <Input label="Precio ($)" value={price} onChange={e => setPrice(e.target.value)} />
                    <Input label="Descuento (%)" type="number" value={discount} onChange={e => setDiscount(e.target.value)} />
                </div>

                <Input label="Válido hasta (Opcional)" type="date" value={date} onChange={e => setDate(e.target.value)} />

                <div className={s.uploadBox}>
                    <input type="file" id="img-upload" onChange={handleImageUpload} style={{ display: "none" }} />
                    <label htmlFor="img-upload" className={s.uploadLabel}>
                        <Upload size={24} />
                        <span className={s.uploadText}>📂 O Subir Imagen Propia...</span>
                    </label>
                </div>

                {/* Canvas Preview */}
                <div className={s.previewWrap}>
                    <div ref={canvasRef} className={s.canvas}>
                        <div className={s.flyerCard}>
                            <p className={s.canvasSubtitle}>OFERTA ESPECIAL</p>
                            <h2 className={s.canvasTitle}>{title}</h2>
                            <div className={s.canvasImage}>
                                {image ? (
                                    <div className={s.canvasImgWrapper}>
                                        <Image src={image} alt="Preview" fill className={s.canvasImg} unoptimized />
                                    </div>
                                ) : (
                                    <div className={s.canvasPlaceholder}><ImageIcon size={40} /></div>
                                )}
                                <div className={s.canvasPrice}>${discountedPrice}</div>
                            </div>
                            <div className={s.canvasFooter}>
                                <p className={s.canvasFooterText}>{subtitle}</p>
                            </div>
                            <div className={s.canvasBrand}>
                                {date && (
                                    <div className={s.expiration}>
                                        VÁLIDO HASTA: {date.split('-').reverse().join('-')}
                                    </div>
                                )}
                                <span className={s.instaHandle}>@donattedonut</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ display: "flex", gap: "12px", marginTop: "12px" }}>
                    <Button variant="brand" size="lg" onClick={handleDownload} style={{ flex: 1 }}>
                        <Download size={16} /> DESCARGAR FLYER
                    </Button>
                    <Button variant="ghost" size="lg" onClick={handleSaveToCatalog} style={{ flex: 1, border: "2px solid var(--brand-purple)", color: "var(--brand-purple)" }}>
                        📚 GUARDAR EN CATÁLOGO
                    </Button>
                </div>

            </CardContent>
        </Card>
    );
}
