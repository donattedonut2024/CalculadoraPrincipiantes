import { Material, Producto, DatosGlobales, ConfigObj } from "@/types";
import { supabase } from "@/lib/supabase";

export interface BackupData {
    materiales: Material[];
    productos: Producto[];
    historial: DatosGlobales[];
    config: ConfigObj;
    version?: string;
    date?: string;
}

export interface PersistenceService {
    getMateriales(): Promise<Material[] | null>;
    saveMateriales(materiales: Material[]): Promise<void>;

    getProductos(): Promise<Producto[] | null>;
    saveProductos(productos: Producto[]): Promise<void>;

    getHistorial(): Promise<DatosGlobales[] | null>;
    saveHistorial(historial: DatosGlobales[]): Promise<void>;

    getConfig(): Promise<ConfigObj | null>;
    saveConfig(config: ConfigObj): Promise<void>;

    importBackup(data: BackupData): Promise<void>;
}

class SupabasePersistence implements PersistenceService {
    private async getUserId() {
        const { data: { session } } = await supabase.auth.getSession();
        return session?.user?.id;
    }

    async getMateriales(): Promise<Material[] | null> {
        const userId = await this.getUserId();
        if (!userId) return null;

        const { data, error } = await supabase
            .from('materiales')
            .select('*')
            .eq('user_id', userId);

        if (error) {
            console.error('Error fetching materiales:', error);
            return null;
        }
        return data as Material[];
    }

    async saveMateriales(materiales: Material[]): Promise<void> {
        const userId = await this.getUserId();
        if (!userId) return;

        // Simplistic approach: delete all and insert new ones for this user
        // In a real app we might want to sync individual items, but this matches previous logic
        await supabase.from('materiales').delete().eq('user_id', userId);

        if (materiales.length > 0) {
            const toInsert = materiales.map(m => ({
                user_id: userId,
                nombre: m.nombre,
                precio: m.precio,
                stock: m.stock
            }));
            await supabase.from('materiales').insert(toInsert);
        }
    }

    async getProductos(): Promise<Producto[] | null> {
        const userId = await this.getUserId();
        if (!userId) return null;

        const { data, error } = await supabase
            .from('productos')
            .select('*')
            .eq('user_id', userId);

        if (error) {
            console.error('Error fetching productos:', error);
            return null;
        }
        return data.map(p => ({
            ...p,
            gananciaPorc: p.ganancia_porc
        })) as Producto[];
    }

    async saveProductos(productos: Producto[]): Promise<void> {
        const userId = await this.getUserId();
        if (!userId) return;

        await supabase.from('productos').delete().eq('user_id', userId);

        if (productos.length > 0) {
            const toInsert = productos.map(p => ({
                user_id: userId,
                nombre: p.nombre,
                precio: p.precio,
                detalle: p.detalle,
                ganancia: p.ganancia,
                ganancia_porc: p.gananciaPorc,
                costo: p.costo,
                manual: p.manual
            }));
            await supabase.from('productos').insert(toInsert);
        }
    }

    async getHistorial(): Promise<DatosGlobales[] | null> {
        const userId = await this.getUserId();
        if (!userId) return null;

        const { data, error } = await supabase
            .from('historial')
            .select('*')
            .eq('user_id', userId)
            .order('fecha', { ascending: false });

        if (error) {
            console.error('Error fetching historial:', error);
            return null;
        }
        return data.map(h => ({
            ...h,
            totalMat: h.total_mat,
            totalDesgaste: h.total_desgaste,
            totalMano: h.total_mano,
            costoPuro: h.costo_puro,
            gananciaPorc: h.ganancia_porc,
            ...(h.datos_json || {})
        })) as DatosGlobales[];
    }

    async saveHistorial(historial: DatosGlobales[]): Promise<void> {
        const userId = await this.getUserId();
        if (!userId) return;

        await supabase.from('historial').delete().eq('user_id', userId);

        if (historial.length > 0) {
            const toInsert = historial.map(h => ({
                user_id: userId,
                nombre: h.nombre,
                fecha: h.fecha,
                total_mat: h.totalMat,
                total_desgaste: h.totalDesgaste,
                total_mano: h.totalMano,
                minutos: h.minutos,
                diseno: h.diseno,
                costo_puro: h.costoPuro,
                ganancia_porc: h.gananciaPorc,
                ganancia: h.ganancia,
                total: h.total,
                es_combo: h.esCombo,
                status: h.status,
                datos_json: h // We store full object for safety
            }));
            await supabase.from('historial').insert(toInsert);
        }
    }

    async getConfig(): Promise<ConfigObj | null> {
        const userId = await this.getUserId();
        if (!userId) return null;

        const { data, error } = await supabase
            .from('configuracion')
            .select('*')
            .eq('user_id', userId)
            .maybeSingle();

        if (error) {
            console.error('Error fetching config:', error);
            return null;
        }

        if (!data) return { hora: 0, desgaste: 0 };
        return {
            hora: data.hora || 0,
            desgaste: data.desgaste || 0
        } as ConfigObj;
    }

    async saveConfig(config: ConfigObj): Promise<void> {
        const userId = await this.getUserId();
        if (!userId) return;

        await supabase.from('configuracion').upsert({
            user_id: userId,
            hora: config.hora,
            desgaste: config.desgaste
        });
    }

    async importBackup(data: BackupData): Promise<void> {
        if (data.materiales) await this.saveMateriales(data.materiales);
        if (data.productos) await this.saveProductos(data.productos);
        if (data.historial) await this.saveHistorial(data.historial);
        if (data.config) await this.saveConfig(data.config);
    }
}

export const persistenceService: PersistenceService = new SupabasePersistence();
