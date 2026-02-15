/**
 * Concatena nombres de clases CSS, filtrando valores falsy.
 * Reemplazo de cn()/clsx sin dependencia de Tailwind.
 */
export function classNames(...inputs: (string | undefined | null | false)[]): string {
    return inputs.filter(Boolean).join(" ");
}

export function formatMoney(amount: number) {
    const val = Math.round(amount);
    return "$" + val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * Copia texto al portapapeles con fallback para contextos no seguros o tablets.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        } else {
            // Fallback para tablets o HTTP
            const textArea = document.createElement("textarea");
            textArea.value = text;
            textArea.style.position = "fixed";
            textArea.style.left = "-999999px";
            textArea.style.top = "-999999px";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            const successful = document.execCommand('copy');
            document.body.removeChild(textArea);
            return successful;
        }
    } catch (err) {
        console.error("Error al copiar:", err);
        return false;
    }
}
