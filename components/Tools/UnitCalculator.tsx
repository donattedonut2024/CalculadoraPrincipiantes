"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { formatMoney } from "@/lib/utils";
import s from "./UnitCalculator.module.css";

export function UnitCalculator() {
    const [precio, setPrecio] = useState("");
    const [cant, setCant] = useState("");
    const [resultado, setResultado] = useState<string | null>(null);

    const [usadas, setUsadas] = useState("");
    const [totalUsado, setTotalUsado] = useState<string | null>(null);

    const calcularUnitario = () => {
        const p = parseFloat(precio);
        const c = parseFloat(cant);
        if (p && c) {
            setResultado(formatMoney(p / c) + " c/u");
        }
    };

    const calcularUsado = () => {
        const p = parseFloat(precio);
        const c = parseFloat(cant);
        const u = parseFloat(usadas);
        if (p && c && u) {
            const costo = (p / c) * u;
            setTotalUsado("Costo: " + formatMoney(costo));
        }
    };

    return (
        <Card className={s.wrapper}>
            <CardHeader style={{ paddingBottom: 8 }}>
                <CardTitle className={s.title}>🍬 Calc. Unitaria</CardTitle>
            </CardHeader>
            <CardContent className={s.content}>
                <div className={s.grid}>
                    <Input placeholder="$ Paquete" type="number" value={precio} onChange={e => setPrecio(e.target.value)} />
                    <Input placeholder="Cant. trae" type="number" value={cant} onChange={e => setCant(e.target.value)} />
                </div>
                <Button variant="mint" size="sm" onClick={calcularUnitario} style={{ width: "100%" }}>
                    Calcular Unidad
                </Button>
                {resultado && <div style={{ textAlign: "center", fontWeight: 700, color: "var(--brand-mint)" }}>{resultado}</div>}

                <div className={s.result}>
                    <p className={s.resultLabel}>¿Cuántas usaste?</p>
                    <div style={{ display: "flex", gap: 8 }}>
                        <Input placeholder="Cant." type="number" value={usadas} onChange={e => setUsadas(e.target.value)} />
                        <Button variant="outline" size="sm" onClick={calcularUsado}>Ver Costo</Button>
                    </div>
                    {totalUsado && <div style={{ marginTop: 8, textAlign: "center", fontWeight: 700, color: "var(--brand-pink)" }}>{totalUsado}</div>}
                </div>
            </CardContent>
        </Card>
    );
}
