"use client";

import React, { useState, useEffect, useRef } from "react";
import { useData } from "@/context/DataContext";
import { useCalculator } from "@/hooks/useCalculator";
import { ItemPresupuesto, DatosGlobales } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import { Input } from "./ui/Input";
import { Select } from "./ui/Select";
import { Button } from "./ui/Button";
import { Plus, Trash, Calculator, Package, Save, ChevronDown, ChevronUp, BookOpen } from "lucide-react";
import { formatMoney, classNames, copyToClipboard } from "@/lib/utils";
import { CalculatorResult } from "./CalculatorResult";
import { useToast } from "./ui/Toast";
import { InputModal } from "./ui/InputModal";
import Link from "next/link";
import { DownloadModal } from "./DownloadModal";
import { TicketCliente, TicketInterno } from "./Tickets";
import html2canvas from "html2canvas";
import s from "./CalculatorForm.module.css";

interface CalculatorFormProps {
    onOpenStock?: () => void;
}

export function CalculatorForm({ onOpenStock }: CalculatorFormProps) {
    const { materiales, productos, config, addHistorial, addMaterial, addProducto } = useData();
    const { calculate } = useCalculator();
    const { toast } = useToast();

    const [nombre, setNombre] = useState("");
    const [items, setItems] = useState<ItemPresupuesto[]>([]);
    const [selectedMatIndex, setSelectedMatIndex] = useState("");
    const [selectedProdIndex, setSelectedProdIndex] = useState("");
    const [cant, setCant] = useState("1");
    const [costoUnitarioManual, setCostoUnitarioManual] = useState("");
    const [showNewMatForm, setShowNewMatForm] = useState(false);
    const [newMatNombre, setNewMatNombre] = useState("");
    const [newMatPrecio, setNewMatPrecio] = useState("");
    const [newMatStock, setNewMatStock] = useState("");
    const [showManualProd, setShowManualProd] = useState(false);
    const [manProdNombre, setManProdNombre] = useState("");
    const [manProdPrecio, setManProdPrecio] = useState("");
    const [manProdDetalle, setManProdDetalle] = useState("");
    const [manProdCant, setManProdCant] = useState("1");
    const [desgasteCant, setDesgasteCant] = useState("");
    const [minutos, setMinutos] = useState("30");
    const [diseno, setDiseno] = useState("");
    const [ganancia, setGanancia] = useState("35");
    const [resultado, setResultado] = useState<DatosGlobales | null>(null);
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [showDownloadModal, setShowDownloadModal] = useState(false);

    const ticketClienteRef = useRef<HTMLDivElement>(null);
    const ticketInternoRef = useRef<HTMLDivElement>(null);

    const num = (v: string) => Number(v) || 0;

    useEffect(() => {
        // No longer setting desgasteCosto from config since we'll use config.desgaste directly
    }, [config]);

    useEffect(() => {
        if (selectedMatIndex !== "") {
            const mat = materiales[parseInt(selectedMatIndex)];
            if (mat) queueMicrotask(() => setCostoUnitarioManual(String(mat.precio)));
        } else {
            queueMicrotask(() => setCostoUnitarioManual(""));
        }
    }, [selectedMatIndex, materiales]);

    const handleAddItem = (type: 'material' | 'producto' | 'manual_prod') => {
        let newItem: ItemPresupuesto | null = null;
        const c = num(cant);
        if (type === 'material' && selectedMatIndex !== "") {
            const mat = materiales[parseInt(selectedMatIndex)];
            const precioUnit = num(costoUnitarioManual) || mat.precio;
            newItem = { nombre: c > 1 ? `${mat.nombre} (x${c})` : mat.nombre, precio: precioUnit * c, cantidad: c };
            setSelectedMatIndex(""); setCostoUnitarioManual(""); setCant("1");
        } else if (type === 'producto' && selectedProdIndex !== "") {
            const prod = productos[parseInt(selectedProdIndex)];
            newItem = { nombre: c > 1 ? `📦 ${prod.nombre} (x${c})` : `📦 ${prod.nombre}`, precio: prod.precio * c, cantidad: c };
            setSelectedProdIndex(""); setCant("1");
        } else if (type === 'manual_prod') {
            if (!manProdNombre || !manProdPrecio) return toast("Ingresa nombre y precio", "warning");
            const precio = num(manProdPrecio);
            const mc = num(manProdCant);
            newItem = { nombre: mc > 1 ? `📦 ${manProdNombre} (x${mc})` : `📦 ${manProdNombre}`, precio: precio * mc, cantidad: mc };
            setManProdNombre(""); setManProdPrecio(""); setManProdDetalle(""); setManProdCant("1");
        }
        if (newItem) setItems([...items, newItem]);
    };

    const handleQuickAddMaterial = () => {
        if (!newMatNombre || !newMatPrecio) return toast("Faltan datos para el nuevo insumo", "warning");
        addMaterial({ nombre: newMatNombre, precio: num(newMatPrecio), stock: num(newMatStock) });
        setNewMatNombre(""); setNewMatPrecio(""); setNewMatStock(""); setShowNewMatForm(false);
        toast("Material agregado correctamente", "success");
    };

    const handleSaveManualProd = () => {
        if (!manProdNombre || !manProdPrecio) return toast("Faltan datos del producto", "warning");
        addProducto({ nombre: manProdNombre, precio: num(manProdPrecio) });
        toast("¡Producto guardado en catálogo!", "success");
    };

    const removeItem = (index: number) => { const n = [...items]; n.splice(index, 1); setItems(n); };

    const handleCalculate = () => {
        if (!nombre.trim()) return toast("Ingresá el nombre del proyecto antes de calcular", "error");
        if (!config.hora || config.hora <= 0) return toast("Debes configurar tu Precio por Hora en Configuración", "warning");
        if (!config.desgaste || config.desgaste <= 0) return toast("Debes configurar tu Costo de Desgaste en Configuración", "warning");

        const res = calculate(nombre, items, config.desgaste, num(desgasteCant), config.hora, num(minutos), num(diseno), num(ganancia));
        setResultado(res);
    };

    const handleSave = () => {
        if (resultado) {
            addHistorial({ ...resultado, status: 'pendiente', esPresupuesto: true, id: Date.now() });
            toast("¡Guardado en Historial!", "success");
        }
    };

    const handleSaveAsProduct = () => {
        if (!resultado) return;
        setShowSaveModal(true);
    };

    const confirmSaveProduct = (nombreProducto: string) => {
        if (nombreProducto && resultado) {
            addProducto({
                nombre: nombreProducto,
                precio: resultado.total,
                ganancia: resultado.ganancia,
                gananciaPorc: resultado.gananciaPorc,
                costo: resultado.costoPuro,
                detalle: "Creado desde Calculadora"
            });
            toast("¡Producto guardado en tu base de datos! 📦", "success");
            setShowSaveModal(false);
        }
    };

    const handleWhatsapp = () => {
        if (!resultado) return;
        const nombrePedido = nombre || "Tu Pedido";
        const totalStr = formatMoney(resultado.total);
        const texto = `Hola! 👋 Muchas gracias por tu consulta.\n\nTe paso el presupuesto por: *${nombrePedido}* 🍩\n\n✨ *TOTAL: ${totalStr}*\n\n✅ Incluye diseño, materiales y armado artesanal.\n⏳ Presupuesto válido por 48hs.\n\nTrabajamos con 50% de seña para congelar el precio y reservar fecha.\n\n¿Te paso los datos para abonar? 💖`;

        copyToClipboard(texto).then((success) => {
            if (success) {
                toast("Copiado al portapapeles 📲", "success");
            } else {
                toast("Error al copiar el texto", "error");
            }
        });
    };


    const generateImage = async (ref: React.RefObject<HTMLDivElement | null>, fileName: string) => {
        if (!ref.current) return;

        // Position fixed to ensure it's in the viewport for capture if needed, 
        // though our CSS puts it at -9999px which also works.
        const canvas = await html2canvas(ref.current, {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff"
        });

        const link = document.createElement('a');
        link.download = `${fileName}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
    };

    const handleDownloadCliente = () => {
        if (!resultado) return;
        toast("Generando ticket para cliente...", "info");
        generateImage(ticketClienteRef, `Presupuesto-${nombre || "Cliente"}`);
    };

    const handleDownloadInterno = () => {
        if (!resultado) return;
        toast("Generando ficha interna...", "info");
        generateImage(ticketInternoRef, `Ficha-Interna-${nombre || "Pedido"}`);
    };

    return (
        <div className={s.grid}>
            <div className={s.stack}>
                {/* Card 1: Proyecto */}
                <Card className={s.cardPink}>
                    <CardHeader>
                        <CardTitle className={classNames(s.cardTitle, s.titlePink)}>1. Proyecto / Producto</CardTitle>
                    </CardHeader>
                    <CardContent className={s.contentSpaced}>
                        <Input label="Nombre del Proyecto" placeholder="Ej: Kit Cumpleaños" value={nombre} onChange={e => setNombre(e.target.value)} />
                    </CardContent>
                </Card>

                {/* Card 2: Materiales */}
                <Card className={s.cardMint}>
                    <CardHeader style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 8 }}>
                        <CardTitle className={classNames(s.cardTitle, s.titleMint)}>2. Materiales</CardTitle>
                        <button className={s.newInsumoBtn} onClick={() => setShowNewMatForm(!showNewMatForm)}>
                            {showNewMatForm ? "Cancelar" : "+ Nuevo Insumo"}
                        </button>
                    </CardHeader>
                    <CardContent className={s.contentTight}>
                        {/* Quick Add Form */}
                        {showNewMatForm && (
                            <div className={s.quickAddBox}>
                                <strong className={s.quickAddTitle}>✨ Nuevo Insumo Express</strong>
                                <div className={s.quickAddGrid}>
                                    <Input placeholder="Nombre" value={newMatNombre} onChange={e => setNewMatNombre(e.target.value)} />
                                    <Input placeholder="Precio $" type="number" value={newMatPrecio} onChange={e => setNewMatPrecio(e.target.value)} />
                                </div>
                                <div className={s.quickAddRow}>
                                    <Input placeholder="Stock Inicial" type="number" value={newMatStock} onChange={e => setNewMatStock(e.target.value)} />
                                    <Button onClick={handleQuickAddMaterial} size="sm" variant="mint">Guardar</Button>
                                </div>
                            </div>
                        )}

                        {/* 2.1 Insumos */}
                        <div>
                            <h3 className={classNames(s.sectionTitle, s.sectionMint)}>2.1 Insumos (Papel, Tinta...)</h3>
                            <div className={s.stack} style={{ gap: 12 }}>
                                <div className={s.row}>
                                    <div className={s.flex1}>
                                        <Select value={selectedMatIndex} onChange={e => setSelectedMatIndex(e.target.value)}>
                                            <option value="">Selecciona insumo...</option>
                                            {materiales.map((m, i) => (<option key={i} value={i}>{m.nombre} - ${m.precio}</option>))}
                                        </Select>
                                    </div>
                                    <button className={s.stockBtn} onClick={onOpenStock} title="Ver Stock">
                                        <Package size={24} />
                                    </button>
                                </div>
                                <div className={s.row}>
                                    <div className={s.flex1}>
                                        <Input label="Cant." type="number" min="1" value={cant} onChange={e => setCant(e.target.value)} placeholder="1" />
                                    </div>
                                    <div className={s.flex2}>
                                        <Input label="Costo Unit. ($)" type="number" value={costoUnitarioManual} onChange={e => setCostoUnitarioManual(e.target.value)} placeholder="$ Auto" />
                                    </div>
                                    <div style={{ paddingBottom: 4, marginTop: "auto" }}>
                                        <Button onClick={() => handleAddItem('material')} className={s.addBtn} variant="brand">
                                            <Plus size={32} />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <hr className={s.separator} />

                        {/* 2.2 Productos */}
                        <div>
                            <h3 className={classNames(s.sectionTitle, s.sectionPurple)} style={{ marginTop: 16 }}>2.2 Mis Productos (Ya calculados)</h3>

                            <Link href="/catalogo">
                                <button className={s.catalogBtn}>
                                    <BookOpen size={18} /> Ver Catálogo Completo
                                </button>
                            </Link>

                            <div className={s.stack} style={{ gap: 12 }}>
                                <div className={s.rowEnd}>
                                    <div className={s.flex1}>
                                        <Select value={selectedProdIndex} onChange={e => setSelectedProdIndex(e.target.value)}>
                                            <option value="">Selecciona guardado...</option>
                                            {productos.map((p, i) => (<option key={i} value={i}>{p.nombre} - ${p.precio}</option>))}
                                        </Select>
                                    </div>
                                    <div style={{ paddingBottom: 4 }}>
                                        <Button onClick={() => handleAddItem('producto')} className={s.addBtn} variant="mint">
                                            <Plus size={32} />
                                        </Button>
                                    </div>
                                </div>

                                {/* Manual Product Entry */}
                                <div className={s.accordion}>
                                    <div className={s.accordionHeader} onClick={() => setShowManualProd(!showManualProd)}>
                                        <span className={s.accordionLabel}>
                                            <span className={s.accordionBadge}>?</span>
                                            O agrega manual
                                        </span>
                                        {showManualProd ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                    </div>
                                    {showManualProd && (
                                        <div className={s.accordionBody}>
                                            <div className={s.row}>
                                                <div className={s.flex1}><Input placeholder="Nombre del producto" value={manProdNombre} onChange={e => setManProdNombre(e.target.value)} /></div>
                                                <div style={{ width: 96 }}><Input placeholder="$ Precio" type="number" value={manProdPrecio} onChange={e => setManProdPrecio(e.target.value)} /></div>
                                            </div>
                                            <div className={s.row}>
                                                <div className={s.flex1}><Input placeholder="Detalles (Opcional)" value={manProdDetalle} onChange={e => setManProdDetalle(e.target.value)} /></div>
                                                <button className={s.saveBtn} onClick={handleSaveManualProd} title="Guardar en Catálogo"><Save size={20} /></button>
                                            </div>
                                            <button className={s.manualAddBtn} onClick={() => handleAddItem('manual_prod')}>Agregar Opción Manual</button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Items List */}
                        <div style={{ marginTop: 24 }}>
                            <h4 className={s.itemsTitle}>Items Agregados:</h4>
                            <div className={s.itemsList}>
                                {items.length === 0 ? (
                                    <div className={s.itemsEmpty}>
                                        <Package size={32} />
                                        <span className={s.itemsEmptyText}>Aún no agregaste materiales</span>
                                    </div>
                                ) : (
                                    <div className={s.stack} style={{ gap: 0 }}>
                                        {items.map((item, idx) => (
                                            <div key={idx} className={s.itemRow}>
                                                <div className={s.itemLeft}>
                                                    <span className={s.itemBadge}>{idx + 1}</span>
                                                    <span className={s.itemName}>{item.nombre}</span>
                                                </div>
                                                <div className={s.itemRight}>
                                                    <span className={s.itemPrice}>{formatMoney(item.precio)}</span>
                                                    <button onClick={() => removeItem(idx)} className={s.itemDelete}><Trash size={16} /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Card 3: Costos y Tiempos */}
                <Card className={s.cardOrange}>
                    <CardHeader>
                        <CardTitle className={classNames(s.cardTitle, s.titleOrange)}>3. Costos y Tiempos</CardTitle>
                    </CardHeader>
                    <CardContent className={s.contentTight}>
                        <div className={s.grid2}>
                            <Input label="Cant. Hojas" type="number" value={desgasteCant} onChange={e => setDesgasteCant(e.target.value)} />
                        </div>
                        <div className={s.grid2}>
                            <Input label="Minutos Trabajo" type="number" value={minutos} onChange={e => setMinutos(e.target.value)} />
                            <Input label="Costo Diseño" type="number" value={diseno} onChange={e => setDiseno(e.target.value)} />
                        </div>
                    </CardContent>
                </Card>

                {/* Card 4: Rentabilidad */}
                <Card className={s.profitCard}>
                    <div className={s.profitBg1} />
                    <div className={s.profitBg2} />
                    <CardContent className={s.profitContent}>
                        <label className={s.profitLabel}>Rentabilidad Deseada</label>
                        <div className={s.profitRow}>
                            <Input type="number" value={ganancia} onChange={e => setGanancia(e.target.value)} />
                            <span className={s.profitPercent}>%</span>
                        </div>
                        <button className={s.calculateBtn} onClick={handleCalculate}>
                            <Calculator size={24} /> CALCULAR PRECIO
                        </button>
                    </CardContent>
                </Card>
            </div>

            <div className={s.stack}>
                <CalculatorResult
                    resultado={resultado}
                    onSave={handleSave}
                    onSaveAsProduct={handleSaveAsProduct}
                    onDownload={() => setShowDownloadModal(true)}
                    onWhatsapp={handleWhatsapp}
                />
            </div>

            <InputModal
                isOpen={showSaveModal}
                title="Guardar como Producto"
                description="Ingresa un nombre para identificar este cálculo en tu catálogo."
                initialValue={resultado?.nombre || ""}
                placeholder="Nombre del producto"
                confirmText="Guardar"
                onConfirm={confirmSaveProduct}
                onCancel={() => setShowSaveModal(false)}
            />


            <DownloadModal
                isOpen={showDownloadModal}
                onClose={() => setShowDownloadModal(false)}
                onSelect={(type) => {
                    if (type === 'cliente') handleDownloadCliente();
                    else handleDownloadInterno();
                }}
            />

            {resultado && (
                <>
                    <TicketCliente data={resultado} innerRef={ticketClienteRef} />
                    <TicketInterno data={resultado} innerRef={ticketInternoRef} />
                </>
            )}
        </div>
    );
}
