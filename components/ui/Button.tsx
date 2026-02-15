"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import styles from "./Button.module.css";
import { classNames } from "@/lib/utils";

type ButtonVariant = "default" | "brand" | "mint" | "purple" | "outline" | "ghost" | "link" | "danger";
type ButtonSize = "default" | "sm" | "lg" | "icon";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    isLoading?: boolean;
    asChild?: boolean;
}

const variantMap: Record<ButtonVariant, string> = {
    default: styles.default,
    brand: styles.brand,
    mint: styles.mint,
    purple: styles.purple,
    outline: styles.outline,
    ghost: styles.ghost,
    link: styles.link,
    danger: styles.danger,
};

const sizeMap: Record<ButtonSize, string> = {
    default: styles.sizeDefault,
    sm: styles.sizeSm,
    lg: styles.sizeLg,
    icon: styles.sizeIcon,
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "default", size = "default", isLoading, disabled, children, ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={classNames(
                    styles.button,
                    variantMap[variant],
                    sizeMap[size],
                    className
                )}
                disabled={disabled || isLoading}
                {...props}
            >
                {isLoading && <Loader2 className={styles.spinner} size={16} />}
                {children}
            </button>
        );
    }
);

Button.displayName = "Button";
