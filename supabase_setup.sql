-- ==========================================
-- CONFIGURACIÓN DE BASE DE DATOS PARA CALCULADORA
-- Ejecutar este script en el Editor SQL de Supabase
-- ==========================================

-- 1. TABLA DE CONFIGURACIÓN (1:1 con usuario)
CREATE TABLE IF NOT EXISTS public.configuracion (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  hora NUMERIC DEFAULT 0,
  desgaste NUMERIC DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 2. TABLA DE MATERIALES
CREATE TABLE IF NOT EXISTS public.materiales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  precio NUMERIC DEFAULT 0,
  stock NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 3. TABLA DE PRODUCTOS
CREATE TABLE IF NOT EXISTS public.productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  precio NUMERIC DEFAULT 0,
  detalle TEXT,
  ganancia NUMERIC DEFAULT 0,
  ganancia_porc NUMERIC DEFAULT 0,
  costo NUMERIC DEFAULT 0,
  manual BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 4. TABLA DE HISTORIAL (Presupuestos)
CREATE TABLE IF NOT EXISTS public.historial (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  fecha TEXT NOT NULL,
  total_mat NUMERIC DEFAULT 0,
  total_desgaste NUMERIC DEFAULT 0,
  total_mano NUMERIC DEFAULT 0,
  minutos INTEGER DEFAULT 0,
  diseno NUMERIC DEFAULT 0,
  costo_puro NUMERIC DEFAULT 0,
  ganancia_porc NUMERIC DEFAULT 0,
  ganancia NUMERIC DEFAULT 0,
  total NUMERIC DEFAULT 0,
  es_combo BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'pendiente',
  datos_json JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 5. HABILITAR ROW LEVEL SECURITY (RLS)
ALTER TABLE public.configuracion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materiales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historial ENABLE ROW LEVEL SECURITY;

-- 6. POLÍTICAS DE SEGURIDAD (Cada usuario ve solo lo suyo)

-- Configuración
CREATE POLICY "Config: Todo sobre su propia data" ON public.configuracion 
FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Materiales
CREATE POLICY "Materiales: Todo sobre su propia data" ON public.materiales 
FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Productos
CREATE POLICY "Productos: Todo sobre su propia data" ON public.productos 
FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Historial
CREATE POLICY "Historial: Todo sobre su propia data" ON public.historial 
FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 7. TRIGGER PARA CREAR CONFIG POR DEFECTO AL REGISTRARSE
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.configuracion (user_id, hora, desgaste)
  VALUES (new.id, 0, 0);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Borrar trigger si ya existe para evitar errores en re-ejecución
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
