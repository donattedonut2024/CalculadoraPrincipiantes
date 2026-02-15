"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { ConfigObj, Material, Producto, DatosGlobales } from "@/types";
import { persistenceService } from "@/services/persistence";
import { supabase } from "@/lib/supabase";

interface DataContextType {
    materiales: Material[];
    productos: Producto[];
    historial: DatosGlobales[];
    config: ConfigObj;

    // Actions
    addMaterial: (mat: Material) => void;
    updateMaterialStock: (index: number, newStock: number) => void;
    deleteMaterial: (index: number) => void;

    addProducto: (prod: Producto) => void;
    updateProducto: (index: number, prod: Producto) => void;
    deleteProducto: (index: number) => void;

    addHistorial: (item: DatosGlobales) => void;
    updateHistorialStatus: (index: number, status: 'pendiente' | 'vendido' | 'modelo') => void;
    deleteHistorial: (index: number) => void;
    clearHistorial: () => void;

    updateConfig: (newConfig: Partial<ConfigObj>) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
    const [materiales, setMateriales] = useState<Material[]>([]);
    const [productos, setProductos] = useState<Producto[]>([]);
    const [historial, setHistorial] = useState<DatosGlobales[]>([]);
    const [config, setConfig] = useState<ConfigObj>({ hora: 0, desgaste: 0 });

    const loadData = React.useCallback(async () => {
        const savedMats = await persistenceService.getMateriales();
        if (savedMats) {
            setMateriales(savedMats.map((m: Material) => ({ ...m, stock: m.stock ?? 0 })));
        }

        const savedProds = await persistenceService.getProductos();
        if (savedProds) setProductos(savedProds);

        const savedHist = await persistenceService.getHistorial();
        if (savedHist) setHistorial(savedHist);

        const savedConfig = await persistenceService.getConfig();
        if (savedConfig) setConfig((prev) => ({ ...prev, ...savedConfig }));
    }, []);

    // Load from persistence on mount and on auth change
    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (session) {
                loadData();
            }
        });

        // Initial load
        loadData();

        return () => {
            subscription.unsubscribe();
        };
    }, [loadData]);

    // Persist helpers
    const saveMats = async (mats: Material[]) => {
        setMateriales(mats);
        await persistenceService.saveMateriales(mats);
    };

    const saveProds = async (prods: Producto[]) => {
        setProductos(prods);
        await persistenceService.saveProductos(prods);
    };

    const saveHist = async (hist: DatosGlobales[]) => {
        setHistorial(hist);
        await persistenceService.saveHistorial(hist);
    };

    const saveConfig = async (cfg: ConfigObj) => {
        setConfig(cfg);
        await persistenceService.saveConfig(cfg);
    };

    // Actions implementations
    const addMaterial = (mat: Material) => saveMats([...materiales, mat]);

    const updateMaterialStock = (index: number, newStock: number) => {
        const newMats = [...materiales];
        newMats[index].stock = newStock;
        saveMats(newMats);
    };

    const deleteMaterial = (index: number) => {
        const newMats = [...materiales];
        newMats.splice(index, 1);
        saveMats(newMats);
    };

    const addProducto = (prod: Producto) => saveProds([...productos, prod]);

    const updateProducto = (index: number, prod: Producto) => {
        const newProds = [...productos];
        newProds[index] = prod;
        saveProds(newProds);
    };

    const deleteProducto = (index: number) => {
        const newProds = [...productos];
        newProds.splice(index, 1);
        saveProds(newProds);
    };

    const addHistorial = (item: DatosGlobales) => saveHist([item, ...historial]);

    const updateHistorialStatus = async (index: number, status: 'pendiente' | 'vendido' | 'modelo') => {
        const newHist = [...historial];
        const item = { ...newHist[index] }; // spread to avoid direct mutation
        const oldStatus = item.status;
        item.status = status;
        newHist[index] = item;

        // Stock logic
        if (status === 'vendido' && oldStatus !== 'vendido') {
            // Deduct stock
            const newMats = [...materiales];
            item.listaMateriales.forEach(prod => {
                let nombreBase = prod.nombre;
                let cantidad = 1;
                const match = prod.nombre.match(/(.*?) \(x(\d+)\)/);
                if (match) {
                    nombreBase = match[1];
                    cantidad = parseInt(match[2]);
                }

                const matIndex = newMats.findIndex(m => m.nombre === nombreBase);
                if (matIndex !== -1) {
                    newMats[matIndex].stock -= cantidad;
                }
            });
            await saveMats(newMats);
        } else if (status !== 'vendido' && oldStatus === 'vendido') {
            // Return stock
            const newMats = [...materiales];
            item.listaMateriales.forEach(prod => {
                let nombreBase = prod.nombre;
                let cantidad = 1;
                const match = prod.nombre.match(/(.*?) \(x(\d+)\)/);
                if (match) {
                    nombreBase = match[1];
                    cantidad = parseInt(match[2]);
                }
                const matIndex = newMats.findIndex(m => m.nombre === nombreBase);
                if (matIndex !== -1) {
                    newMats[matIndex].stock += cantidad;
                }
            });
            await saveMats(newMats);
        }

        await saveHist(newHist);
    };

    const deleteHistorial = (index: number) => {
        const newHist = [...historial];
        newHist.splice(index, 1);
        saveHist(newHist);
    };

    const clearHistorial = () => saveHist([]);

    const updateConfig = (newConfig: Partial<ConfigObj>) => saveConfig({ ...config, ...newConfig });

    return (
        <DataContext.Provider
            value={{
                materiales,
                productos,
                historial,
                config,
                addMaterial,
                updateMaterialStock,
                deleteMaterial,
                addProducto,
                updateProducto,
                deleteProducto,
                addHistorial,
                updateHistorialStatus,
                deleteHistorial,
                clearHistorial,
                updateConfig,
            }}
        >
            {children}
        </DataContext.Provider>
    );
}

export const useData = () => {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error("useData must be used within a DataProvider");
    }
    return context;
};

