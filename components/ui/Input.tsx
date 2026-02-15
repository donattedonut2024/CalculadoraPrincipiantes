import React from "react";
import styles from "./Input.module.css";
import { classNames } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, id, icon, ...props }, ref) => {
        const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

        return (
            <div className={styles.wrapper}>
                {label && (
                    <label htmlFor={inputId} className={styles.label}>
                        {label}
                    </label>
                )}
                <div className={styles.inputGroup}>
                    {icon && <div className={styles.icon}>{icon}</div>}
                    <input
                        ref={ref}
                        id={inputId}
                        className={classNames(
                            styles.input,
                            icon ? styles.withIcon : undefined,
                            className
                        )}
                        {...props}
                    />
                </div>
            </div>
        );
    }
);

Input.displayName = "Input";

export { Input };
