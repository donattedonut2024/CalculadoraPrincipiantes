"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import styles from "./AuthCheck.module.css";
import { supabase } from "@/lib/supabase";

export function AuthCheck({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [isAuth, setIsAuth] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                setIsAuth(true);
            } else {
                router.push("/login");
            }
            setLoading(false);
        };

        checkUser();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' && session) {
                setIsAuth(true);
            } else if (event === 'SIGNED_OUT') {
                setIsAuth(false);
                router.push("/login");
            }
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [router]);

    if (loading) {
        return (
            <div className={styles.loading}>
                <Loader2 className={styles.spinner} />
            </div>
        );
    }

    if (!isAuth) return null;

    return <>{children}</>;
}
