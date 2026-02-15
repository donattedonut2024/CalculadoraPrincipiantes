"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import { CalculatorForm } from "@/components/CalculatorForm";
import { HistoryList } from "@/components/HistoryList";
import { UnitCalculator } from "@/components/Tools/UnitCalculator";
import { A4Calculator } from "@/components/Tools/A4Calculator";
import { StockModal } from "@/components/StockModal";
import { AuthCheck } from "@/components/AuthCheck";
import s from "./page.module.css";

export default function Home() {
  const [showStock, setShowStock] = useState(false);

  return (
    <AuthCheck>
      <div className={s.page}>
        <div className={s.container}>
          <Header />
          <div className={s.mainLayout}>
            <CalculatorForm onOpenStock={() => setShowStock(true)} />
            <div className={s.sidebar}>
              <UnitCalculator />
              <A4Calculator />
              <HistoryList />
            </div>
          </div>
          <footer className={s.footer}>
            <p>© 2024 Donatte Donut • Calculadora vNext</p>
          </footer>
        </div>
      </div>
      <StockModal isOpen={showStock} onClose={() => setShowStock(false)} />
    </AuthCheck>
  );
}
