"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sun, Moon, MoreVertical, LogOut } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { supabase } from "@/lib/supabase";
import styles from "./Header.module.css";

export function Header() {
    const { theme, toggleTheme } = useTheme();
    const router = useRouter();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push("/login");
    };

    const navItems = [
        { label: "Inicio", href: "/" },
        { label: "Catálogo", href: "/catalogo" },
        { label: "Constructor Kits", href: "/kits" },
        { label: "Historial", href: "/historial" },
        { label: "Estadísticas", href: "/dashboard" },
        { label: "Configuración", href: "/config" },
    ];

    return (
        <header className={styles.header}>
            <div>
                <Link href="/" className={styles.logoLink}>
                    <div className={styles.logoWrap}>
                        <h1 className={styles.logoTitle}>🍩 Calculadora Donatte</h1>
                        <span className={styles.logoSubtitle}>vNext Premium</span>
                    </div>
                </Link>
            </div>

            <div className={styles.menuContainer} ref={menuRef}>
                <button className={styles.themeBtn} onClick={toggleTheme} title="Cambiar tema">
                    {theme === "light" ? <Moon size={20} fill="currentColor" /> : <Sun size={20} fill="currentColor" />}
                </button>

                {/* Mobile Dots Menu */}
                <button className={styles.dotsBtn} onClick={() => setMenuOpen(!menuOpen)}>
                    <MoreVertical size={20} />
                </button>

                {/* Desktop Menu */}
                <div className={styles.nav}>
                    {navItems.map((item, idx) => (
                        <Link key={idx} href={item.href}>
                            <button className={styles.navBtn}>{item.label}</button>
                        </Link>
                    ))}
                    <button className={styles.navBtn} onClick={handleLogout} style={{ color: "var(--brand-red)" }}>
                        <LogOut size={16} />
                    </button>
                </div>

                {/* Dropdown Menu (Mobile) */}
                {menuOpen && (
                    <div className={styles.dropdown}>
                        {navItems.map((item, idx) => (
                            <Link key={idx} href={item.href} onClick={() => setMenuOpen(false)}>
                                <button className={styles.dropdownItem}>{item.label}</button>
                            </Link>
                        ))}
                        <button
                            className={styles.dropdownItem}
                            onClick={handleLogout}
                            style={{ color: "var(--brand-red)", borderTop: "1px solid var(--border-light)" }}
                        >
                            <LogOut size={16} /> Cerrar Sesión
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}
