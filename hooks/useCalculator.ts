import { ItemPresupuesto, DatosGlobales } from "@/types";

export function useCalculator() {
    const calculate = (
        nombre: string,
        materiales: ItemPresupuesto[],
        costoDesgaste: number,
        cantDesgaste: number,
        valorHora: number,
        minutos: number,
        diseno: number,
        gananciaPorc: number
    ): DatosGlobales => {

        const totalMat = materiales.reduce((sum, item) => sum + item.precio, 0);
        const totalDesgaste = costoDesgaste * cantDesgaste;
        const totalMano = (valorHora / 60) * minutos;

        const costoPuro = totalMat + totalDesgaste + totalMano + diseno;
        const gananciaDinero = costoPuro * (gananciaPorc / 100);
        const precioFinal = costoPuro + gananciaDinero;

        return {
            nombre: nombre || "Presupuesto sin nombre",
            fecha: new Date().toLocaleDateString(),
            listaMateriales: [...materiales],
            totalMat,
            totalDesgaste,
            totalMano,
            minutos,
            diseno,
            costoPuro,
            gananciaPorc,
            ganancia: gananciaDinero,
            total: precioFinal,
            esCombo: false
        };
    };

    return { calculate };
}
