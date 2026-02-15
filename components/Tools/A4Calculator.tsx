"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import s from "./A4Calculator.module.css";

export function A4Calculator() {
    const [ancho, setAncho] = useState("");
    const [alto, setAlto] = useState("");
    const [resultado, setResultado] = useState<string | null>(null);

    const calcular = () => {
        const w = parseFloat(ancho);
        const h = parseFloat(alto);
        if (!w || !h) return;

        const A4_W = 21;
        const A4_H = 29.7;

        const v = Math.floor(A4_W / w) * Math.floor(A4_H / h);
        const hor = Math.floor(A4_H / w) * Math.floor(A4_W / h);

        setResultado(`Vertical: ${v} u. | Horizontal: ${hor} u.`);
    };

    return (
        <Card className={s.wrapper}>
            <CardHeader style={{ paddingBottom: 8 }}>
                <CardTitle className={s.title}>✏️ Papel A4</CardTitle>
            </CardHeader>
            <CardContent className={s.content}>
                <div className={s.grid}>
                    <Input placeholder="Ancho (cm)" type="number" value={ancho} onChange={e => setAncho(e.target.value)} />
                    <Input placeholder="Alto (cm)" type="number" value={alto} onChange={e => setAlto(e.target.value)} />
                </div>
                <Button variant="brand" size="sm" onClick={calcular} style={{ width: "100%" }}>
                    Calcular A4
                </Button>
                {resultado && (
                    <div className={s.resultBox}>{resultado}</div>
                )}
            </CardContent>
        </Card>
    );
}
