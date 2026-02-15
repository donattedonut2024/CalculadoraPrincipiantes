"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Lock, Mail } from "lucide-react";
import s from "../page.module.css";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const { error: authError } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (authError) {
                setError(authError.message === "Invalid login credentials"
                    ? "Credenciales inválidas"
                    : authError.message
                );
            } else {
                router.push("/");
            }
        } catch (err) {
            setError("Ocurrió un error inesperado");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={s.loginPage}>
            <div className={s.loginWrap}>
                <div className={s.loginHeader}>
                    <h1 className={s.loginTitle}>🍩 Calculadora Donatte</h1>
                    <p className={s.loginSubtitle}>Gestión de costos y stock</p>
                </div>

                <Card>
                    <CardHeader style={{ textAlign: "center" }}>
                        <CardTitle style={{ fontSize: 24 }}>Bienvenido</CardTitle>
                        <CardDescription>Ingresa tus credenciales para acceder</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleLogin} className={s.loginForm}>
                            <div className={s.loginInputWrap}>
                                <Mail className={s.loginIcon} />
                                <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ paddingLeft: 40 }} required />
                            </div>
                            <div className={s.loginInputWrap} style={{ marginTop: 12 }}>
                                <Lock className={s.loginIcon} />
                                <Input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} style={{ paddingLeft: 40 }} required />
                            </div>
                            {error && <div className={s.loginError}>{error}</div>}
                            <Button type="submit" variant="brand" size="lg" isLoading={isLoading} style={{ width: "100%", fontWeight: 700, marginTop: 16 }}>
                                INGRESAR
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
