export interface Material {
    id?: string | number; // Some legacy might be index based
    nombre: string;
    precio: number;
    stock: number;
}

export interface Producto {
    nombre: string;
    precio: number;
    detalle?: string;
    ganancia?: number;
    gananciaPorc?: number;
    costo?: number;
    manual?: boolean;
}

export interface ItemPresupuesto {
    nombre: string;
    precio: number;
    cantidad?: number; // Helper for logic
}

export interface DatosGlobales {
    nombre: string;
    fecha: string;
    listaMateriales: ItemPresupuesto[];
    totalMat: number;
    totalDesgaste: number;
    totalMano: number;
    minutos: number;
    diseno: number;
    costoPuro: number;
    gananciaPorc: number;
    ganancia: number;
    total: number;
    esCombo: boolean;
    precioReal?: number;
    descTexto?: string;
    status?: 'pendiente' | 'vendido' | 'modelo';
    esPresupuesto?: boolean;
    id?: number;
}

export interface ConfigObj {
    hora: number;
    desgaste: number;
}
