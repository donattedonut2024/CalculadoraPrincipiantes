import React from "react";
import styles from "./Select.module.css";
import { classNames } from "@/lib/utils";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
    ({ className, label, id, children, ...props }, ref) => {
        const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

        return (
            <div className={styles.wrapper}>
                {label && (
                    <label htmlFor={selectId} className={styles.label}>
                        {label}
                    </label>
                )}
                <select
                    ref={ref}
                    id={selectId}
                    className={classNames(styles.select, className)}
                    {...props}
                >
                    {children}
                </select>
            </div>
        );
    }
);

Select.displayName = "Select";

export { Select };
